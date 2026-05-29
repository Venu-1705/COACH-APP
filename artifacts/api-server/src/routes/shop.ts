import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  products,
  productVariants,
  productCategories,
  shopBanners,
  coachProductRecommendations,
  productReviews,
} from "@workspace/db/schema";
import { eq, and, gte, lte, desc, asc, ilike, or } from "drizzle-orm";

const router: IRouter = Router();

// GET /shop/home
router.get("/home", async (req, res) => {
  try {
    const [banners, categories, allProducts, recs] = await Promise.all([
      db
        .select()
        .from(shopBanners)
        .where(eq(shopBanners.isActive, true))
        .orderBy(asc(shopBanners.sortOrder)),
      db
        .select()
        .from(productCategories)
        .where(eq(productCategories.isActive, true))
        .orderBy(asc(productCategories.sortOrder)),
      db
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          shortDescription: products.shortDescription,
          images: products.images,
          avgRating: products.avgRating,
          reviewCount: products.reviewCount,
          isBestseller: products.isBestseller,
          isNewInStore: products.isNewInStore,
          isFeatured: products.isFeatured,
          gstRate: products.gstRate,
          benefits: products.benefits,
          createdAt: products.createdAt,
          variants: db.$count(productVariants, eq(productVariants.productId, products.id)),
        })
        .from(products)
        .where(eq(products.isActive, true)),
      db
        .select()
        .from(coachProductRecommendations)
        .where(eq(coachProductRecommendations.isActive, true))
        .orderBy(asc(coachProductRecommendations.sortOrder)),
    ]);

    // Fetch first variant for each product
    const productIds = allProducts.map((p) => p.id);
    const variantsMap = new Map<string, any>();
    if (productIds.length > 0) {
      for (const productId of productIds) {
        const v = await db
          .select()
          .from(productVariants)
          .where(
            and(
              eq(productVariants.productId, productId),
              eq(productVariants.isActive, true),
            ),
          )
          .orderBy(asc(productVariants.pricePaise));
        if (v.length > 0) variantsMap.set(productId, v);
      }
    }

    const withVariants = allProducts.map((p) => ({
      ...p,
      variants: variantsMap.get(p.id) ?? [],
    }));

    const bestsellers = withVariants
      .filter((p) => p.isBestseller)
      .slice(0, 8);

    const newInStore = withVariants
      .filter((p) => p.isNewInStore)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);

    // Offers: products where first variant has >=15% discount
    const offers = withVariants
      .filter((p) => {
        const v = p.variants[0];
        if (!v) return false;
        const disc = ((v.mrpPaise - v.pricePaise) / v.mrpPaise) * 100;
        return disc >= 15;
      })
      .slice(0, 6);

    const featured = withVariants.find((p) => p.isFeatured) ?? withVariants[0] ?? null;

    // Hydrate coach curated recs with product info
    const curatedWithProduct = await Promise.all(
      recs.map(async (rec) => {
        const product = withVariants.find((p) => p.id === rec.productId);
        return { ...rec, product };
      }),
    );

    res.json({
      banners,
      categories,
      bestsellers,
      offers,
      newInStore,
      coachCurated: curatedWithProduct,
      featured,
      stats: {
        users: "12K+",
        rating: "4.7",
        coaches: "200+",
        avgStreak: "9 days",
      },
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /shop/categories/:slug/products
router.get("/categories/:slug/products", async (req, res) => {
  try {
    const { slug } = req.params;
    const {
      sort = "default",
      minPrice,
      maxPrice,
      minDiscount,
      q,
      page = "1",
      limit = "20",
    } = req.query as Record<string, string>;

    const pageNum = parseInt(page, 10);
    const limitNum = Math.min(parseInt(limit, 10), 50);
    const offset = (pageNum - 1) * limitNum;

    let category = null;
    if (slug !== "all") {
      const cats = await db
        .select()
        .from(productCategories)
        .where(eq(productCategories.slug, slug));
      category = cats[0] ?? null;
      if (!category) {
        res.status(404).json({ message: "Category not found" });
        return;
      }
    }

    const conditions = [eq(products.isActive, true)];
    if (category) conditions.push(eq(products.categoryId, category.id));

    // Apply search
    if (q) {
      conditions.push(
        or(
          ilike(products.name, `%${q}%`),
          ilike(products.shortDescription, `%${q}%`),
        )!,
      );
    }

    let allProds = await db
      .select()
      .from(products)
      .where(and(...conditions));

    // Fetch variants for each product
    const variantsMap = new Map<string, any[]>();
    for (const p of allProds) {
      const vs = await db
        .select()
        .from(productVariants)
        .where(
          and(
            eq(productVariants.productId, p.id),
            eq(productVariants.isActive, true),
          ),
        )
        .orderBy(asc(productVariants.pricePaise));
      variantsMap.set(p.id, vs);
    }

    let withVariants = allProds.map((p) => ({
      ...p,
      variants: variantsMap.get(p.id) ?? [],
    }));

    // Filter by price
    if (minPrice) {
      const min = parseInt(minPrice, 10);
      withVariants = withVariants.filter(
        (p) => p.variants[0]?.pricePaise >= min,
      );
    }
    if (maxPrice) {
      const max = parseInt(maxPrice, 10);
      withVariants = withVariants.filter(
        (p) => p.variants[0]?.pricePaise <= max,
      );
    }

    // Filter by discount
    if (minDiscount) {
      const minDisc = parseInt(minDiscount, 10);
      withVariants = withVariants.filter((p) => {
        const v = p.variants[0];
        if (!v) return false;
        const disc = ((v.mrpPaise - v.pricePaise) / v.mrpPaise) * 100;
        return disc >= minDisc;
      });
    }

    // Sort
    if (sort === "price_asc") {
      withVariants.sort(
        (a, b) => (a.variants[0]?.pricePaise ?? 0) - (b.variants[0]?.pricePaise ?? 0),
      );
    } else if (sort === "price_desc") {
      withVariants.sort(
        (a, b) => (b.variants[0]?.pricePaise ?? 0) - (a.variants[0]?.pricePaise ?? 0),
      );
    } else if (sort === "rating") {
      withVariants.sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));
    } else if (sort === "newest") {
      withVariants.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }

    const total = withVariants.length;
    const paginated = withVariants.slice(offset, offset + limitNum);

    res.json({ category, products: paginated, total, page: pageNum, limit: limitNum });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /shop/products/:id
router.get("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.isActive, true)));
    const product = rows[0];
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    const [variants, reviews] = await Promise.all([
      db
        .select()
        .from(productVariants)
        .where(
          and(
            eq(productVariants.productId, id),
            eq(productVariants.isActive, true),
          ),
        )
        .orderBy(asc(productVariants.pricePaise)),
      db
        .select()
        .from(productReviews)
        .where(eq(productReviews.productId, id))
        .orderBy(desc(productReviews.createdAt))
        .limit(10),
    ]);

    res.json({ ...product, variants, reviews });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
