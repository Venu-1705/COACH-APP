import { db } from "@workspace/db";
import {
  productCategories,
  products,
  productVariants,
  productReviews,
  shopBanners,
  coachProductRecommendations,
  labPackages,
  labTests,
  labReports,
  labReportResults,
  accessGrants,
  coachLabRecommendations,
} from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const DEMO_USER_ID = "demo-user-1";
const DEMO_COACH_ID = "coach-1";

async function seed() {
  console.log("🌱 Seeding database…");

  // ── Categories ──────────────────────────────────────────────────────────────
  const cats = [
    {
      id: "cat-protein",
      name: "Protein & Mass Gainers",
      slug: "protein",
      description: "High-quality whey, casein and plant-based proteins",
      imageUrl:
        "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400",
      sortOrder: 1,
    },
    {
      id: "cat-vitamins",
      name: "Vitamins & Supplements",
      slug: "vitamins",
      description: "Essential vitamins and mineral supplements",
      imageUrl:
        "https://images.unsplash.com/photo-1550572017-26b5655c75e9?w=400",
      sortOrder: 2,
    },
    {
      id: "cat-ayurveda",
      name: "Ayurveda & Herbs",
      slug: "ayurveda",
      description: "Ancient wisdom in modern formulations",
      imageUrl:
        "https://images.unsplash.com/photo-1611071536226-3aae5c93b7f7?w=400",
      sortOrder: 3,
    },
    {
      id: "cat-snacks",
      name: "Healthy Snacks & Foods",
      slug: "snacks",
      description: "Guilt-free snacking for every craving",
      imageUrl:
        "https://images.unsplash.com/photo-1543362906-acfc16c67564?w=400",
      sortOrder: 4,
    },
    {
      id: "cat-care",
      name: "Personal Care",
      slug: "personal-care",
      description: "Wellness products for daily care",
      imageUrl:
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400",
      sortOrder: 5,
    },
  ] as const;

  for (const cat of cats) {
    await db
      .insert(productCategories)
      .values(cat)
      .onConflictDoNothing({ target: productCategories.id });
  }
  console.log("  ✓ 5 categories");

  // ── Products ─────────────────────────────────────────────────────────────────
  const productData = [
    // Protein (5)
    {
      id: "prod-whey-1",
      name: "Whey Protein Isolate",
      slug: "whey-protein-isolate",
      shortDescription: "25g protein per serve, zero sugar",
      description:
        "Cold-processed whey isolate with 25g of pure protein per serving. No artificial colours or sweeteners. Available in Chocolate Fudge and Vanilla Bean.",
      categoryId: "cat-protein",
      brand: "Vitalé Nutrition",
      images: [
        "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600",
        "https://images.unsplash.com/photo-1579722820308-d74e571900a9?w=600",
      ],
      benefits: [
        "25g protein per serve",
        "Zero added sugar",
        "Instant mixability",
      ],
      tags: ["whey", "isolate", "protein"],
      isBestseller: true,
      isFeatured: true,
      avgRating: 46,
      reviewCount: 312,
      gstRate: 18,
    },
    {
      id: "prod-casein-1",
      name: "Micellar Casein",
      slug: "micellar-casein",
      shortDescription: "Slow-release overnight protein",
      description:
        "Slow-digesting micellar casein that delivers a sustained amino acid release for 7-8 hours — ideal before bed.",
      categoryId: "cat-protein",
      brand: "Vitalé Nutrition",
      images: [
        "https://images.unsplash.com/photo-1579722820308-d74e571900a9?w=600",
      ],
      benefits: ["8hr sustained release", "Anti-catabolic", "Creamy texture"],
      tags: ["casein", "protein", "night"],
      isBestseller: false,
      avgRating: 43,
      reviewCount: 87,
      gstRate: 18,
    },
    {
      id: "prod-plant-1",
      name: "Plant Protein Blend",
      slug: "plant-protein-blend",
      shortDescription: "Pea + rice + hemp — 22g protein",
      description:
        "Complete plant-based protein combining pea, brown rice, and hemp protein for a full amino acid profile. Vegan-certified.",
      categoryId: "cat-protein",
      brand: "Vitalé Nutrition",
      images: [
        "https://images.unsplash.com/photo-1610725664285-7c57e6eeac3f?w=600",
      ],
      benefits: ["Vegan certified", "Full amino profile", "No soy"],
      tags: ["vegan", "plant", "protein"],
      isNewInStore: true,
      avgRating: 44,
      reviewCount: 56,
      gstRate: 18,
    },
    {
      id: "prod-mass-1",
      name: "Mass Gainer Pro",
      slug: "mass-gainer-pro",
      shortDescription: "1200 kcal · 52g protein per serve",
      description:
        "High-calorie mass gainer with complex carbohydrates, MCT oil and 52g protein per serving. Designed for hardgainers.",
      categoryId: "cat-protein",
      brand: "Vitalé Nutrition",
      images: [
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600",
      ],
      benefits: ["1200 kcal per serve", "52g protein", "Digestive enzymes"],
      tags: ["mass", "gainer", "bulking"],
      isBestseller: true,
      avgRating: 42,
      reviewCount: 143,
      gstRate: 18,
    },
    {
      id: "prod-bcaa-1",
      name: "BCAA 2:1:1",
      slug: "bcaa-2-1-1",
      shortDescription: "Intra-workout recovery blend",
      description:
        "Branched-chain amino acids in the proven 2:1:1 ratio with electrolytes for hydration during training.",
      categoryId: "cat-protein",
      brand: "Vitalé Nutrition",
      images: [
        "https://images.unsplash.com/photo-1594911772125-07fc7a2d8d9f?w=600",
      ],
      benefits: ["Reduces soreness", "Electrolyte blend", "Intra-workout"],
      tags: ["bcaa", "amino", "recovery"],
      avgRating: 45,
      reviewCount: 201,
      gstRate: 18,
    },
    // Vitamins (5)
    {
      id: "prod-vitd-1",
      name: "Vitamin D3 + K2",
      slug: "vitamin-d3-k2",
      shortDescription: "5000 IU D3 with MK-7 K2",
      description:
        "High-potency Vitamin D3 (5000 IU) paired with Vitamin K2 (MK-7) to ensure calcium is directed to bones, not arteries.",
      categoryId: "cat-vitamins",
      brand: "Vitalé Essentials",
      images: [
        "https://images.unsplash.com/photo-1550572017-26b5655c75e9?w=600",
      ],
      benefits: ["Bone & immune health", "MK-7 form K2", "Vegetarian capsule"],
      tags: ["vitamin d", "vitamin k", "bones"],
      isBestseller: true,
      isNewInStore: false,
      avgRating: 48,
      reviewCount: 419,
      gstRate: 12,
    },
    {
      id: "prod-omega-1",
      name: "Omega-3 Fish Oil",
      slug: "omega-3-fish-oil",
      shortDescription: "1000mg EPA + DHA per serve",
      description:
        "Triple-strength, mercury-tested omega-3 fish oil delivering 1000mg combined EPA+DHA per serving. Enteric coated to prevent fishy burps.",
      categoryId: "cat-vitamins",
      brand: "Vitalé Essentials",
      images: [
        "https://images.unsplash.com/photo-1559494007-9f5847c49d94?w=600",
      ],
      benefits: ["Heart & brain health", "No fishy burps", "Mercury tested"],
      tags: ["omega3", "fish oil", "heart"],
      isBestseller: true,
      avgRating: 47,
      reviewCount: 287,
      gstRate: 12,
    },
    {
      id: "prod-magnesium-1",
      name: "Magnesium Glycinate",
      slug: "magnesium-glycinate",
      shortDescription: "Highly bioavailable sleep & calm support",
      description:
        "Chelated magnesium glycinate for superior absorption. Supports deep sleep, muscle relaxation and stress relief.",
      categoryId: "cat-vitamins",
      brand: "Vitalé Essentials",
      images: [
        "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=600",
      ],
      benefits: ["Improves sleep", "Reduces anxiety", "Chelated form"],
      tags: ["magnesium", "sleep", "calm"],
      isNewInStore: true,
      avgRating: 47,
      reviewCount: 192,
      gstRate: 12,
    },
    {
      id: "prod-multivit-1",
      name: "Daily Multivitamin",
      slug: "daily-multivitamin",
      shortDescription: "25 essential nutrients in one tablet",
      description:
        "Comprehensive once-daily multivitamin with 25 vitamins and minerals including methylated B12 and folate.",
      categoryId: "cat-vitamins",
      brand: "Vitalé Essentials",
      images: [
        "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600",
      ],
      benefits: ["25 nutrients", "Methylated B vitamins", "Once daily"],
      tags: ["multivitamin", "daily", "essential"],
      avgRating: 44,
      reviewCount: 321,
      gstRate: 12,
    },
    {
      id: "prod-probiotic-1",
      name: "Probiotic 50 Billion CFU",
      slug: "probiotic-50b",
      shortDescription: "10 clinically studied strains",
      description:
        "50 billion live cultures across 10 clinically studied strains including Lactobacillus and Bifidobacterium. Shelf-stable formula.",
      categoryId: "cat-vitamins",
      brand: "Vitalé Essentials",
      images: [
        "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=600",
      ],
      benefits: ["50B CFU guaranteed", "10 strains", "Gut & immune support"],
      tags: ["probiotic", "gut", "immune"],
      isBestseller: true,
      avgRating: 46,
      reviewCount: 178,
      gstRate: 12,
    },
    // Ayurveda (4)
    {
      id: "prod-ashwagandha-1",
      name: "KSM-66 Ashwagandha",
      slug: "ksm66-ashwagandha",
      shortDescription: "600mg full-spectrum root extract",
      description:
        "Clinically studied KSM-66 ashwagandha root extract at 600mg. Proven to reduce cortisol, improve strength and enhance sleep quality.",
      categoryId: "cat-ayurveda",
      brand: "Vitalé Herbs",
      images: [
        "https://images.unsplash.com/photo-1611071536226-3aae5c93b7f7?w=600",
      ],
      benefits: [
        "Reduces cortisol 27%",
        "Improves strength",
        "Better sleep quality",
      ],
      tags: ["ashwagandha", "adaptogen", "stress"],
      isBestseller: true,
      isFeatured: false,
      avgRating: 48,
      reviewCount: 534,
      gstRate: 12,
    },
    {
      id: "prod-turmeric-1",
      name: "Turmeric Curcumin C3",
      slug: "turmeric-curcumin-c3",
      shortDescription: "95% curcuminoids + BioPerine",
      description:
        "Certified C3 Complex turmeric with 95% curcuminoids and BioPerine (black pepper extract) for 2000% better absorption.",
      categoryId: "cat-ayurveda",
      brand: "Vitalé Herbs",
      images: [
        "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600",
      ],
      benefits: [
        "2000% better absorption",
        "Anti-inflammatory",
        "Joint support",
      ],
      tags: ["turmeric", "curcumin", "anti-inflammatory"],
      isNewInStore: true,
      avgRating: 47,
      reviewCount: 267,
      gstRate: 12,
    },
    {
      id: "prod-triphala-1",
      name: "Triphala Churna",
      slug: "triphala-churna",
      shortDescription: "Classic tridoshic digestive formula",
      description:
        "Traditional Ayurvedic formula of Amalaki, Bibhitaki and Haritaki. Gentle daily detox and digestive support.",
      categoryId: "cat-ayurveda",
      brand: "Vitalé Herbs",
      images: [
        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600",
      ],
      benefits: ["Gentle detox", "Digestive support", "Classic formula"],
      tags: ["triphala", "digestion", "ayurveda"],
      avgRating: 45,
      reviewCount: 89,
      gstRate: 12,
    },
    {
      id: "prod-shatavari-1",
      name: "Shatavari Root Extract",
      slug: "shatavari-root",
      shortDescription: "Women's hormonal balance support",
      description:
        "Concentrated Shatavari root extract standardised to 20% saponins. Traditional support for female hormonal health and lactation.",
      categoryId: "cat-ayurveda",
      brand: "Vitalé Herbs",
      images: [
        "https://images.unsplash.com/photo-1576426863848-c21f53c60b19?w=600",
      ],
      benefits: [
        "Hormonal balance",
        "Lactation support",
        "Standardised extract",
      ],
      tags: ["shatavari", "women", "hormones"],
      isNewInStore: true,
      avgRating: 46,
      reviewCount: 112,
      gstRate: 12,
    },
    // Snacks (5)
    {
      id: "prod-makhana-1",
      name: "Roasted Makhana",
      slug: "roasted-makhana",
      shortDescription: "High protein fox nuts — 4 flavours",
      description:
        "Crunchy roasted fox nuts (makhana) with 8g protein per serve. Available in Himalayan Salt, Masala, Peri Peri and Cheese & Herb.",
      categoryId: "cat-snacks",
      brand: "Vitalé Bites",
      images: [
        "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600",
      ],
      benefits: ["8g protein per serve", "Low GI", "Air popped"],
      tags: ["makhana", "snack", "high-protein"],
      isBestseller: true,
      isNewInStore: false,
      avgRating: 47,
      reviewCount: 623,
      gstRate: 5,
    },
    {
      id: "prod-bar-1",
      name: "Protein Bar Variety Pack",
      slug: "protein-bar-variety",
      shortDescription: "15g protein · No refined sugar",
      description:
        "Pack of 6 assorted protein bars with 15g protein each, sweetened with dates and stevia. No palm oil, no refined sugar.",
      categoryId: "cat-snacks",
      brand: "Vitalé Bites",
      images: [
        "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=600",
      ],
      benefits: ["15g protein", "No refined sugar", "6 flavours"],
      tags: ["protein bar", "snack", "no sugar"],
      isBestseller: true,
      avgRating: 45,
      reviewCount: 445,
      gstRate: 5,
    },
    {
      id: "prod-granola-1",
      name: "Low-Sugar Granola",
      slug: "low-sugar-granola",
      shortDescription: "Toasted oats, seeds & berries",
      description:
        "Artisan granola with whole rolled oats, pumpkin seeds, sunflower seeds, dried cranberries and a touch of honey. Only 4g sugar per serve.",
      categoryId: "cat-snacks",
      brand: "Vitalé Bites",
      images: [
        "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600",
      ],
      benefits: ["4g sugar per serve", "Prebiotic fibre", "No seed oils"],
      tags: ["granola", "breakfast", "oats"],
      avgRating: 44,
      reviewCount: 198,
      gstRate: 5,
    },
    {
      id: "prod-almonds-1",
      name: "Activated Almonds",
      slug: "activated-almonds",
      shortDescription: "Sprouted for better nutrient absorption",
      description:
        "Almonds soaked and dehydrated to break down phytic acid, dramatically improving mineral and nutrient absorption.",
      categoryId: "cat-snacks",
      brand: "Vitalé Bites",
      images: [
        "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600",
      ],
      benefits: ["Better absorption", "Anti-nutrient free", "Satisfying crunch"],
      tags: ["almonds", "nuts", "activated"],
      isNewInStore: true,
      avgRating: 46,
      reviewCount: 89,
      gstRate: 5,
    },
    {
      id: "prod-seeds-1",
      name: "Super Seed Mix",
      slug: "super-seed-mix",
      shortDescription: "Chia, flax, pumpkin & sunflower",
      description:
        "Premium blend of chia seeds, golden flaxseeds, pumpkin seeds and sunflower seeds. Rich in omega-3 and plant protein.",
      categoryId: "cat-snacks",
      brand: "Vitalé Bites",
      images: [
        "https://images.unsplash.com/photo-1501523460185-2aa5d2a0f981?w=600",
      ],
      benefits: ["Omega-3 rich", "6g protein per serve", "Versatile topping"],
      tags: ["seeds", "omega3", "superfood"],
      avgRating: 45,
      reviewCount: 156,
      gstRate: 5,
    },
    // Personal Care (5)
    {
      id: "prod-collagen-1",
      name: "Marine Collagen Peptides",
      slug: "marine-collagen",
      shortDescription: "5000mg hydrolysed — skin & joints",
      description:
        "Hydrolysed type I & III marine collagen from deep-sea fish with added Vitamin C for synthesis. Unflavoured, dissolves in any drink.",
      categoryId: "cat-care",
      brand: "Vitalé Glow",
      images: [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600",
      ],
      benefits: [
        "5000mg per serve",
        "Skin & joint support",
        "Marine source type I & III",
      ],
      tags: ["collagen", "skin", "joints"],
      isBestseller: true,
      avgRating: 47,
      reviewCount: 389,
      gstRate: 18,
    },
    {
      id: "prod-biotin-1",
      name: "Biotin 10000mcg",
      slug: "biotin-10000",
      shortDescription: "Hair, skin & nail growth",
      description:
        "High-dose Biotin (10,000 mcg) with added Bamboo extract (silica) and Zinc. Clinically studied doses for visible hair growth in 90 days.",
      categoryId: "cat-care",
      brand: "Vitalé Glow",
      images: [
        "https://images.unsplash.com/photo-1579091337633-a8b4b72a3428?w=600",
      ],
      benefits: [
        "10,000mcg dose",
        "Visible results in 90 days",
        "Hair + skin + nails",
      ],
      tags: ["biotin", "hair", "nails"],
      isNewInStore: true,
      avgRating: 46,
      reviewCount: 278,
      gstRate: 18,
    },
    {
      id: "prod-glutathione-1",
      name: "L-Glutathione + Vitamin C",
      slug: "l-glutathione-vc",
      shortDescription: "Master antioxidant for skin glow",
      description:
        "Reduced L-Glutathione (500mg) combined with Vitamin C (1000mg) to maximise bioavailability and antioxidant synergy.",
      categoryId: "cat-care",
      brand: "Vitalé Glow",
      images: [
        "https://images.unsplash.com/photo-1615490133411-faa5efcf6e80?w=600",
      ],
      benefits: ["Master antioxidant", "Skin brightening", "Immune support"],
      tags: ["glutathione", "antioxidant", "skin"],
      avgRating: 45,
      reviewCount: 167,
      gstRate: 18,
    },
    {
      id: "prod-hairvit-1",
      name: "Hair Vitality Complex",
      slug: "hair-vitality-complex",
      shortDescription: "12 nutrients for thick, strong hair",
      description:
        "Comprehensive hair supplement with Biotin, Iron, Zinc, Selenium, Vitamin D3 and specialised keratin precursors.",
      categoryId: "cat-care",
      brand: "Vitalé Glow",
      images: [
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600",
      ],
      benefits: ["12 nutrients", "Reduces shedding", "Keratin precursors"],
      tags: ["hair", "biotin", "keratin"],
      avgRating: 44,
      reviewCount: 203,
      gstRate: 18,
    },
  ];

  for (const p of productData) {
    await db
      .insert(products)
      .values(p)
      .onConflictDoNothing({ target: products.id });
  }
  console.log(`  ✓ ${productData.length} products`);

  // ── Variants ─────────────────────────────────────────────────────────────────
  const variantData = [
    // Whey Protein Isolate
    {
      id: "var-whey-500",
      productId: "prod-whey-1",
      name: "500g",
      sku: "VN-WPI-500",
      pricePaise: 179900,
      mrpPaise: 219900,
      stockQty: 120,
      weightG: 500,
    },
    {
      id: "var-whey-1000",
      productId: "prod-whey-1",
      name: "1kg",
      sku: "VN-WPI-1000",
      pricePaise: 299900,
      mrpPaise: 389900,
      stockQty: 85,
      weightG: 1000,
    },
    {
      id: "var-whey-2000",
      productId: "prod-whey-1",
      name: "2kg",
      sku: "VN-WPI-2000",
      pricePaise: 519900,
      mrpPaise: 699900,
      stockQty: 40,
      weightG: 2000,
    },
    // Casein
    {
      id: "var-casein-500",
      productId: "prod-casein-1",
      name: "500g",
      sku: "VN-CAS-500",
      pricePaise: 159900,
      mrpPaise: 199900,
      stockQty: 60,
      weightG: 500,
    },
    {
      id: "var-casein-1000",
      productId: "prod-casein-1",
      name: "1kg",
      sku: "VN-CAS-1000",
      pricePaise: 279900,
      mrpPaise: 349900,
      stockQty: 35,
      weightG: 1000,
    },
    // Plant Protein
    {
      id: "var-plant-500",
      productId: "prod-plant-1",
      name: "500g",
      sku: "VN-PP-500",
      pricePaise: 169900,
      mrpPaise: 209900,
      stockQty: 45,
      weightG: 500,
    },
    {
      id: "var-plant-1000",
      productId: "prod-plant-1",
      name: "1kg",
      sku: "VN-PP-1000",
      pricePaise: 289900,
      mrpPaise: 359900,
      stockQty: 28,
      weightG: 1000,
    },
    // Mass Gainer
    {
      id: "var-mass-1000",
      productId: "prod-mass-1",
      name: "1kg",
      sku: "VN-MG-1000",
      pricePaise: 159900,
      mrpPaise: 199900,
      stockQty: 50,
      weightG: 1000,
    },
    {
      id: "var-mass-3000",
      productId: "prod-mass-1",
      name: "3kg",
      sku: "VN-MG-3000",
      pricePaise: 399900,
      mrpPaise: 529900,
      stockQty: 22,
      weightG: 3000,
    },
    // BCAA
    {
      id: "var-bcaa-200",
      productId: "prod-bcaa-1",
      name: "200g",
      sku: "VN-BCAA-200",
      pricePaise: 89900,
      mrpPaise: 119900,
      stockQty: 90,
      weightG: 200,
    },
    // Vitamin D3
    {
      id: "var-vitd-60",
      productId: "prod-vitd-1",
      name: "60 capsules",
      sku: "VE-VD-060",
      pricePaise: 59900,
      mrpPaise: 79900,
      stockQty: 150,
    },
    {
      id: "var-vitd-120",
      productId: "prod-vitd-1",
      name: "120 capsules",
      sku: "VE-VD-120",
      pricePaise: 99900,
      mrpPaise: 139900,
      stockQty: 95,
    },
    // Omega-3
    {
      id: "var-omega-60",
      productId: "prod-omega-1",
      name: "60 softgels",
      sku: "VE-O3-060",
      pricePaise: 79900,
      mrpPaise: 99900,
      stockQty: 110,
    },
    {
      id: "var-omega-120",
      productId: "prod-omega-1",
      name: "120 softgels",
      sku: "VE-O3-120",
      pricePaise: 139900,
      mrpPaise: 179900,
      stockQty: 75,
    },
    // Magnesium
    {
      id: "var-mag-60",
      productId: "prod-magnesium-1",
      name: "60 capsules",
      sku: "VE-MG-060",
      pricePaise: 69900,
      mrpPaise: 89900,
      stockQty: 80,
    },
    // Multivitamin
    {
      id: "var-multi-30",
      productId: "prod-multivit-1",
      name: "30 tablets",
      sku: "VE-MV-030",
      pricePaise: 49900,
      mrpPaise: 64900,
      stockQty: 200,
    },
    {
      id: "var-multi-90",
      productId: "prod-multivit-1",
      name: "90 tablets",
      sku: "VE-MV-090",
      pricePaise: 129900,
      mrpPaise: 169900,
      stockQty: 140,
    },
    // Probiotic
    {
      id: "var-prob-30",
      productId: "prod-probiotic-1",
      name: "30 capsules",
      sku: "VE-PB-030",
      pricePaise: 89900,
      mrpPaise: 119900,
      stockQty: 70,
    },
    // Ashwagandha
    {
      id: "var-ashwa-60",
      productId: "prod-ashwagandha-1",
      name: "60 capsules",
      sku: "VH-AW-060",
      pricePaise: 79900,
      mrpPaise: 99900,
      stockQty: 130,
    },
    {
      id: "var-ashwa-120",
      productId: "prod-ashwagandha-1",
      name: "120 capsules",
      sku: "VH-AW-120",
      pricePaise: 139900,
      mrpPaise: 179900,
      stockQty: 85,
    },
    // Turmeric
    {
      id: "var-turmeric-60",
      productId: "prod-turmeric-1",
      name: "60 capsules",
      sku: "VH-TC-060",
      pricePaise: 69900,
      mrpPaise: 89900,
      stockQty: 95,
    },
    // Triphala
    {
      id: "var-triphala-100",
      productId: "prod-triphala-1",
      name: "100g",
      sku: "VH-TR-100",
      pricePaise: 29900,
      mrpPaise: 39900,
      stockQty: 120,
    },
    // Shatavari
    {
      id: "var-shatavari-60",
      productId: "prod-shatavari-1",
      name: "60 capsules",
      sku: "VH-SH-060",
      pricePaise: 64900,
      mrpPaise: 84900,
      stockQty: 75,
    },
    // Makhana
    {
      id: "var-makhana-70",
      productId: "prod-makhana-1",
      name: "70g",
      sku: "VB-MK-070",
      pricePaise: 9900,
      mrpPaise: 12900,
      stockQty: 300,
      weightG: 70,
    },
    {
      id: "var-makhana-200",
      productId: "prod-makhana-1",
      name: "200g",
      sku: "VB-MK-200",
      pricePaise: 24900,
      mrpPaise: 32900,
      stockQty: 180,
      weightG: 200,
    },
    // Protein Bars
    {
      id: "var-bar-6",
      productId: "prod-bar-1",
      name: "Pack of 6",
      sku: "VB-PB-006",
      pricePaise: 44900,
      mrpPaise: 54900,
      stockQty: 120,
      weightG: 360,
    },
    {
      id: "var-bar-12",
      productId: "prod-bar-1",
      name: "Pack of 12",
      sku: "VB-PB-012",
      pricePaise: 84900,
      mrpPaise: 104900,
      stockQty: 80,
      weightG: 720,
    },
    // Granola
    {
      id: "var-granola-400",
      productId: "prod-granola-1",
      name: "400g",
      sku: "VB-GR-400",
      pricePaise: 39900,
      mrpPaise: 49900,
      stockQty: 90,
      weightG: 400,
    },
    // Almonds
    {
      id: "var-almonds-250",
      productId: "prod-almonds-1",
      name: "250g",
      sku: "VB-AL-250",
      pricePaise: 34900,
      mrpPaise: 44900,
      stockQty: 110,
      weightG: 250,
    },
    // Seeds
    {
      id: "var-seeds-250",
      productId: "prod-seeds-1",
      name: "250g",
      sku: "VB-SS-250",
      pricePaise: 29900,
      mrpPaise: 39900,
      stockQty: 140,
      weightG: 250,
    },
    // Collagen
    {
      id: "var-collagen-200",
      productId: "prod-collagen-1",
      name: "200g",
      sku: "VG-MC-200",
      pricePaise: 149900,
      mrpPaise: 189900,
      stockQty: 65,
      weightG: 200,
    },
    // Biotin
    {
      id: "var-biotin-60",
      productId: "prod-biotin-1",
      name: "60 capsules",
      sku: "VG-BT-060",
      pricePaise: 69900,
      mrpPaise: 89900,
      stockQty: 88,
    },
    // Glutathione
    {
      id: "var-glut-60",
      productId: "prod-glutathione-1",
      name: "60 capsules",
      sku: "VG-GL-060",
      pricePaise: 129900,
      mrpPaise: 169900,
      stockQty: 50,
    },
    // Hair Vitality
    {
      id: "var-hairvit-30",
      productId: "prod-hairvit-1",
      name: "30 capsules",
      sku: "VG-HV-030",
      pricePaise: 89900,
      mrpPaise: 119900,
      stockQty: 75,
    },
    {
      id: "var-hairvit-90",
      productId: "prod-hairvit-1",
      name: "90 capsules",
      sku: "VG-HV-090",
      pricePaise: 229900,
      mrpPaise: 299900,
      stockQty: 45,
    },
  ];

  for (const v of variantData) {
    await db
      .insert(productVariants)
      .values(v)
      .onConflictDoNothing({ target: productVariants.id });
  }
  console.log(`  ✓ ${variantData.length} variants`);

  // ── Banners ───────────────────────────────────────────────────────────────────
  const banners = [
    {
      id: "banner-1",
      title: "New Year, New You",
      subtitle: "Up to 40% off on bestsellers",
      imageUrl:
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800",
      bgColor: "#0F4C2A",
      link: "/resources/shop",
      sortOrder: 1,
    },
    {
      id: "banner-2",
      title: "Coach-Curated Stacks",
      subtitle: "Personalised supplement protocols",
      imageUrl:
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
      bgColor: "#1E3A5F",
      link: "/resources/shop?filter=coach-curated",
      sortOrder: 2,
    },
    {
      id: "banner-3",
      title: "Lab Tests at Home",
      subtitle: "Book in 60 seconds · Results in 48hrs",
      imageUrl:
        "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800",
      bgColor: "#4C0F0F",
      link: "/resources/lab",
      sortOrder: 3,
    },
  ];

  for (const b of banners) {
    await db
      .insert(shopBanners)
      .values(b)
      .onConflictDoNothing({ target: shopBanners.id });
  }
  console.log("  ✓ 3 banners");

  // ── Coach Recommendations ─────────────────────────────────────────────────────
  const recs = [
    {
      id: "rec-1",
      coachId: DEMO_COACH_ID,
      coachName: "Dr Priya Sharma",
      coachAvatarUrl: null,
      productId: "prod-vitd-1",
      clinicalNote:
        "85% of my clients are deficient. I recommend D3+K2 for all who sit indoors >8hrs/day.",
      sortOrder: 1,
    },
    {
      id: "rec-2",
      coachId: DEMO_COACH_ID,
      coachName: "Dr Priya Sharma",
      coachAvatarUrl: null,
      productId: "prod-ashwagandha-1",
      clinicalNote:
        "Cortisol-driven weight gain responds well to KSM-66 in 12 weeks. Evidence-backed.",
      sortOrder: 2,
    },
    {
      id: "rec-3",
      coachId: DEMO_COACH_ID,
      coachName: "Dr Priya Sharma",
      coachAvatarUrl: null,
      productId: "prod-omega-1",
      clinicalNote:
        "Essential for reducing systemic inflammation — especially important for PCOD management.",
      sortOrder: 3,
    },
  ];

  for (const r of recs) {
    await db
      .insert(coachProductRecommendations)
      .values(r)
      .onConflictDoNothing({ target: coachProductRecommendations.id });
  }
  console.log("  ✓ 3 coach recommendations");

  // ── Reviews ───────────────────────────────────────────────────────────────────
  const reviews = [
    {
      id: "rev-1",
      productId: "prod-whey-1",
      userId: DEMO_USER_ID,
      rating: 5,
      title: "Best whey I've tried",
      body: "Mixes perfectly, no clumps, and the chocolate flavour is amazing. Been using for 3 months.",
      isVerified: true,
    },
    {
      id: "rev-2",
      productId: "prod-ashwagandha-1",
      userId: DEMO_USER_ID,
      rating: 5,
      title: "Noticed a real difference",
      body: "Stress levels down noticeably after 3 weeks. Sleep has improved dramatically.",
      isVerified: true,
    },
  ];

  for (const r of reviews) {
    await db
      .insert(productReviews)
      .values(r)
      .onConflictDoNothing({ target: productReviews.id });
  }
  console.log("  ✓ 2 reviews");

  // ── Lab Packages ──────────────────────────────────────────────────────────────
  const labPkgs = [
    {
      id: "lab-cbc",
      name: "Complete Blood Count",
      slug: "complete-blood-count",
      description: "Comprehensive blood panel covering RBC, WBC, platelets, haemoglobin and differentials.",
      testsCount: 22,
      pricePaise: 39900,
      mrpPaise: 59900,
      turnaroundDays: 1,
      popular: true,
      sampleType: "Blood",
      fastingRequired: false,
      whyThisTest: "CBC is the most fundamental diagnostic test. It reveals anaemia, infection, inflammation, clotting disorders, and nutritional deficiencies in a single draw.",
      recommendedFor: ["Women with fatigue", "Anyone with suspected anaemia", "Pre-operative screening", "Annual wellness check"],
      niche: "general",
      color: "#2563EB",
      thyrocareCode: "CBC",
      testNames: ["Haemoglobin", "WBC Count", "RBC Count", "Platelet Count", "MCV", "MCH", "MCHC", "Neutrophils", "Lymphocytes", "Monocytes", "Eosinophils", "Basophils"],
    },
    {
      id: "lab-thyroid",
      name: "Thyroid Panel (T3, T4, TSH)",
      slug: "thyroid-panel",
      description: "Complete thyroid function test including T3, T4, and TSH to assess thyroid health.",
      testsCount: 3,
      pricePaise: 59900,
      mrpPaise: 89900,
      turnaroundDays: 1,
      popular: true,
      sampleType: "Blood",
      fastingRequired: false,
      whyThisTest: "Thyroid dysfunction is the #1 undiagnosed condition in India, especially in women. Early detection prevents weight gain, hair loss, fatigue, and fertility issues.",
      recommendedFor: ["Women with unexplained weight gain", "Fatigue & brain fog sufferers", "PCOD patients", "Anyone with a family history of thyroid disease"],
      niche: "thyroid",
      color: "#8B5CF6",
      thyrocareCode: "THYROID3",
      testNames: ["TSH", "T3 (Total)", "T4 (Total)"],
    },
    {
      id: "lab-diabetes",
      name: "Diabetes Screening",
      slug: "diabetes-screening",
      description: "Fasting glucose, HbA1c, and insulin resistance markers for comprehensive diabetes risk assessment.",
      testsCount: 5,
      pricePaise: 79900,
      mrpPaise: 119900,
      turnaroundDays: 2,
      popular: true,
      sampleType: "Blood",
      fastingRequired: true,
      whyThisTest: "India has 77 million diabetics — the second highest in the world. Most have no idea. HbA1c reveals a 3-month glucose average, catching pre-diabetes before it's too late.",
      recommendedFor: ["Anyone above 30", "Family history of diabetes", "Overweight individuals", "PCOD patients", "Those with frequent thirst or urination"],
      niche: "diabetes",
      color: "#F59E0B",
      thyrocareCode: "DIABSCR",
      testNames: ["Fasting Blood Glucose", "HbA1c", "Fasting Insulin", "HOMA-IR", "Post-meal Glucose"],
    },
    {
      id: "lab-liver",
      name: "Liver Function Test",
      slug: "liver-function-test",
      description: "Full liver panel including ALT, AST, ALP, bilirubin and albumin.",
      testsCount: 8,
      pricePaise: 49900,
      mrpPaise: 74900,
      turnaroundDays: 1,
      popular: false,
      sampleType: "Blood",
      fastingRequired: true,
      whyThisTest: "Non-alcoholic fatty liver disease (NAFLD) affects 1 in 3 Indians and is mostly silent. LFT catches enzyme elevation before serious damage occurs.",
      recommendedFor: ["People taking long-term medications", "Alcohol consumers", "Obesity or belly fat", "Annual health check", "Jaundice history"],
      niche: "liver",
      color: "#F97316",
      thyrocareCode: "LFT",
      testNames: ["ALT (SGPT)", "AST (SGOT)", "ALP", "Total Bilirubin", "Direct Bilirubin", "Albumin", "Total Protein", "GGT"],
    },
    {
      id: "lab-vitd",
      name: "Vitamin D (25-OH)",
      slug: "vitamin-d-25oh",
      description: "Accurate 25-hydroxyvitamin D measurement — the gold standard for vitamin D status.",
      testsCount: 1,
      pricePaise: 79900,
      mrpPaise: 109900,
      turnaroundDays: 2,
      popular: false,
      sampleType: "Blood",
      fastingRequired: false,
      whyThisTest: "85% of urban Indians are Vitamin D deficient due to indoor lifestyles and sun avoidance. Deficiency drives fatigue, bone loss, poor immunity, and mood disorders.",
      recommendedFor: ["Office workers with low sunlight", "Women (esp. after 30)", "Anyone with bone pain", "Post-COVID recovery", "People with autoimmune conditions"],
      niche: "vitamin",
      color: "#EAB308",
      thyrocareCode: "VIT25OH",
      testNames: ["Vitamin D (25-Hydroxyvitamin D)"],
    },
    {
      id: "lab-comprehensive",
      name: "Comprehensive Health Checkup",
      slug: "comprehensive-health",
      description: "Full-body health assessment: CBC, lipid profile, thyroid, liver, kidney, diabetes, vitamin D and B12.",
      testsCount: 72,
      pricePaise: 149900,
      mrpPaise: 299900,
      turnaroundDays: 2,
      popular: true,
      sampleType: "Blood",
      fastingRequired: true,
      whyThisTest: "The annual full-body check is the single most impactful preventive health action you can take. Catches 90% of common lifestyle diseases early, when they are reversible.",
      recommendedFor: ["Annual health ritual", "Anyone above 30", "Pre-conception screening", "Post-illness recovery", "Corporate wellness"],
      niche: "general",
      color: "#22C55E",
      thyrocareCode: "AAROGYAM-C",
      testNames: ["CBC (22 tests)", "Lipid Profile", "Thyroid (T3, T4, TSH)", "Liver Function (8 tests)", "Kidney Function", "HbA1c", "Fasting Glucose", "Vitamin D", "Vitamin B12", "Iron Studies"],
    },
    {
      id: "lab-pcod",
      name: "PCOD / PCOS Hormonal Panel",
      slug: "pcod-hormonal-panel",
      description: "Comprehensive hormonal assessment for women with PCOD/PCOS — LH, FSH, Prolactin, Testosterone, AMH and thyroid.",
      testsCount: 9,
      pricePaise: 129900,
      mrpPaise: 199900,
      turnaroundDays: 2,
      popular: true,
      sampleType: "Blood",
      fastingRequired: false,
      whyThisTest: "PCOD affects 1 in 5 Indian women of reproductive age. This panel identifies the hormonal imbalance driving your symptoms — enabling targeted treatment.",
      recommendedFor: ["Irregular periods", "Acne and excess hair growth", "Difficulty conceiving", "Unexplained weight gain", "Women with insulin resistance"],
      niche: "pcod",
      color: "#EC4899",
      thyrocareCode: "PCOSPANEL",
      testNames: ["LH", "FSH", "LH:FSH Ratio", "Prolactin", "Total Testosterone", "Free Testosterone", "AMH", "TSH", "Fasting Insulin"],
    },
  ];

  for (const lp of labPkgs) {
    await db
      .insert(labPackages)
      .values(lp)
      .onConflictDoUpdate({
        target: labPackages.id,
        set: {
          sampleType: lp.sampleType,
          fastingRequired: lp.fastingRequired,
          whyThisTest: lp.whyThisTest,
          recommendedFor: lp.recommendedFor,
          niche: lp.niche,
          color: lp.color,
          thyrocareCode: lp.thyrocareCode,
          testNames: lp.testNames,
        },
      });
  }
  console.log(`  ✓ ${labPkgs.length} lab packages`);

  // ── Lab Tests ─────────────────────────────────────────────────────────────────
  const labTestData = [
    {
      id: "lt-tsh",
      packageId: "lab-thyroid",
      name: "TSH (Thyroid Stimulating Hormone)",
      code: "TSH",
      unit: "mIU/L",
      referenceRangeLow: 0.4,
      referenceRangeHigh: 4.0,
    },
    {
      id: "lt-t3",
      packageId: "lab-thyroid",
      name: "T3 (Triiodothyronine)",
      code: "T3",
      unit: "ng/dL",
      referenceRangeLow: 80,
      referenceRangeHigh: 200,
    },
    {
      id: "lt-t4",
      packageId: "lab-thyroid",
      name: "T4 (Thyroxine)",
      code: "T4",
      unit: "μg/dL",
      referenceRangeLow: 5.1,
      referenceRangeHigh: 14.1,
    },
    {
      id: "lt-vitd",
      packageId: "lab-vitd",
      name: "Vitamin D (25-OH)",
      code: "25OHD",
      unit: "ng/mL",
      referenceRangeLow: 30,
      referenceRangeHigh: 100,
    },
    {
      id: "lt-hb",
      packageId: "lab-cbc",
      name: "Haemoglobin",
      code: "HB",
      unit: "g/dL",
      referenceRangeLow: 12,
      referenceRangeHigh: 17.5,
    },
  ];

  // Add section to existing lab tests
  const labTestData2 = [
    { id: "lt-tsh", section: "Thyroid" },
    { id: "lt-t3", section: "Thyroid" },
    { id: "lt-t4", section: "Thyroid" },
    { id: "lt-vitd", section: "Vitamins" },
    { id: "lt-hb", section: "CBC" },
  ];

  for (const lt of labTestData) {
    const section = labTestData2.find((x) => x.id === lt.id)?.section ?? "General";
    await db
      .insert(labTests)
      .values({ ...lt, section })
      .onConflictDoUpdate({ target: labTests.id, set: { section } });
  }
  console.log("  ✓ 5 lab tests");

  // ── Demo Lab Report ───────────────────────────────────────────────────────────
  await db
    .insert(labReports)
    .values({
      id: "report-demo-1",
      bookingId: null,
      userId: DEMO_USER_ID,
      title: "Thyroid & Vitamin D Panel",
      reportDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      status: "ready",
      abnormalCount: 2,
      packageName: "Thyroid Panel (T3, T4, TSH)",
    })
    .onConflictDoUpdate({
      target: labReports.id,
      set: { abnormalCount: 2, packageName: "Thyroid Panel (T3, T4, TSH)" },
    });

  // 2 abnormal flags
  const resultRows = [
    {
      id: "rr-demo-1",
      reportId: "report-demo-1",
      testId: "lt-tsh",
      testName: "TSH (Thyroid Stimulating Hormone)",
      value: 6.8,
      unit: "mIU/L",
      referenceRangeLow: 0.4,
      referenceRangeHigh: 4.0,
      isAbnormal: true,
      flag: "high",
      section: "Thyroid",
    },
    {
      id: "rr-demo-2",
      reportId: "report-demo-1",
      testId: "lt-vitd",
      testName: "Vitamin D (25-OH)",
      value: 14.2,
      unit: "ng/mL",
      referenceRangeLow: 30,
      referenceRangeHigh: 100,
      isAbnormal: true,
      flag: "low",
      section: "Vitamins",
    },
    {
      id: "rr-demo-3",
      reportId: "report-demo-1",
      testId: "lt-t4",
      testName: "T4 (Thyroxine)",
      value: 8.3,
      unit: "μg/dL",
      referenceRangeLow: 5.1,
      referenceRangeHigh: 14.1,
      isAbnormal: false,
      flag: "normal",
      section: "Thyroid",
    },
    {
      id: "rr-demo-4",
      reportId: "report-demo-1",
      testId: "lt-t3",
      testName: "T3 (Triiodothyronine)",
      value: 1.3,
      unit: "ng/mL",
      referenceRangeLow: 0.8,
      referenceRangeHigh: 2.0,
      isAbnormal: false,
      flag: "normal",
      section: "Thyroid",
    },
  ];

  for (const rr of resultRows) {
    await db
      .insert(labReportResults)
      .values(rr)
      .onConflictDoUpdate({ target: labReportResults.id, set: { section: rr.section } });
  }
  console.log("  ✓ 1 demo lab report (2 abnormal flags)");

  // ── Coach Lab Recommendations ─────────────────────────────────────────────────
  const coachLabRecs = [
    {
      id: "clr-1",
      coachId: DEMO_COACH_ID,
      userId: DEMO_USER_ID,
      packageId: "lab-thyroid",
      note: "Your fatigue and hair shedding pattern strongly suggests subclinical hypothyroidism. Let's rule it out — TSH is the first step.",
    },
    {
      id: "clr-2",
      coachId: DEMO_COACH_ID,
      userId: DEMO_USER_ID,
      packageId: "lab-vitd",
      note: "85% of my clients have Vitamin D below 20 ng/mL. Combined with your sleep issues, I suspect this is a factor.",
    },
  ];

  for (const clr of coachLabRecs) {
    await db
      .insert(coachLabRecommendations)
      .values(clr)
      .onConflictDoNothing({ target: coachLabRecommendations.id });
  }
  console.log("  ✓ 2 coach lab recommendations");

  // ── Access Grants ─────────────────────────────────────────────────────────────
  await db
    .insert(accessGrants)
    .values({
      id: "ag-demo-1",
      userId: DEMO_USER_ID,
      coachId: DEMO_COACH_ID,
      dataCategoriesGranted: [
        "health_data",
        "meals",
        "programs",
        "lab_results",
      ],
    })
    .onConflictDoNothing({ target: accessGrants.id });
  console.log("  ✓ 1 access grant (lab_results included)");

  console.log("\n✅ Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
