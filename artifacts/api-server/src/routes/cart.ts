import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  carts,
  cartItems,
  products,
  productVariants,
  addresses,
  shopOrders,
  shopOrderItems,
  shopOrderEvents,
} from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware } from "../middlewares/auth";

const router: IRouter = Router();
router.use(authMiddleware);

function getUserId(req: any): string {
  return req.userId as string;
}

async function getOrCreateCart(userId: string) {
  const existing = await db
    .select()
    .from(carts)
    .where(eq(carts.userId, userId));
  if (existing[0]) return existing[0];
  const id = `cart-${userId}-${Date.now()}`;
  const [created] = await db.insert(carts).values({ id, userId }).returning();
  return created;
}

// ── Cart ────────────────────────────────────────────────────────────────────

// GET /cart
router.get("/cart", async (req, res) => {
  try {
    const userId = getUserId(req);
    const cart = await getOrCreateCart(userId);
    const items = await db
      .select({
        id: cartItems.id,
        qty: cartItems.qty,
        productId: cartItems.productId,
        variantId: cartItems.variantId,
        productName: products.name,
        productImages: products.images,
        productGstRate: products.gstRate,
        variantName: productVariants.name,
        pricePaise: productVariants.pricePaise,
        mrpPaise: productVariants.mrpPaise,
        stockQty: productVariants.stockQty,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
      .where(eq(cartItems.cartId, cart.id));

    res.json({ cartId: cart.id, items });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /cart (add item)
router.post("/cart", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { productId, variantId, qty = 1 } = req.body;
    if (!productId || !variantId) {
      res.status(400).json({ message: "productId and variantId required" });
      return;
    }
    const cart = await getOrCreateCart(userId);
    const existingItem = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.cartId, cart.id),
          eq(cartItems.variantId, variantId),
        ),
      );

    if (existingItem[0]) {
      const [updated] = await db
        .update(cartItems)
        .set({ qty: existingItem[0].qty + qty })
        .where(eq(cartItems.id, existingItem[0].id))
        .returning();
      res.json(updated);
    } else {
      const id = `ci-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const [created] = await db
        .insert(cartItems)
        .values({ id, cartId: cart.id, productId, variantId, qty })
        .returning();
      res.status(201).json(created);
    }
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// PATCH /cart/:itemId
router.patch("/cart/:itemId", async (req, res) => {
  try {
    const { qty } = req.body;
    if (qty <= 0) {
      await db.delete(cartItems).where(eq(cartItems.id, req.params.itemId));
      res.json({ deleted: true });
      return;
    }
    const [updated] = await db
      .update(cartItems)
      .set({ qty })
      .where(eq(cartItems.id, req.params.itemId))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /cart/:itemId
router.delete("/cart/:itemId", async (req, res) => {
  try {
    await db.delete(cartItems).where(eq(cartItems.id, req.params.itemId));
    res.json({ deleted: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── Addresses ───────────────────────────────────────────────────────────────

// GET /addresses
router.get("/addresses", async (req, res) => {
  try {
    const userId = getUserId(req);
    const rows = await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, userId));
    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /addresses
router.post("/addresses", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { label, name, phone, line1, line2, city, state, pincode, isDefault } =
      req.body;
    const id = `addr-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const [created] = await db
      .insert(addresses)
      .values({ id, userId, label, name, phone, line1, line2, city, state, pincode, isDefault: !!isDefault })
      .returning();
    res.status(201).json(created);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// PATCH /addresses/:id
router.patch("/addresses/:id", async (req, res) => {
  try {
    const updates: Record<string, any> = {};
    const fields = ["label", "name", "phone", "line1", "line2", "city", "state", "pincode", "isDefault"];
    for (const f of fields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    const [updated] = await db
      .update(addresses)
      .set(updates)
      .where(eq(addresses.id, req.params.id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /addresses/:id
router.delete("/addresses/:id", async (req, res) => {
  try {
    await db.delete(addresses).where(eq(addresses.id, req.params.id));
    res.json({ deleted: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── Orders ───────────────────────────────────────────────────────────────────

// POST /shop/orders/checkout
router.post("/orders/checkout", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { items: orderItems, addressId, discountPaise = 0, shippingPaise = 0 } = req.body;

    if (!orderItems?.length) {
      res.status(400).json({ message: "No items in order" });
      return;
    }

    // Server-side price verification
    let subtotalPaise = 0;
    let gstPaise = 0;
    const verifiedItems: any[] = [];

    for (const item of orderItems) {
      const variant = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, item.variantId));
      if (!variant[0]) {
        res.status(400).json({ message: `Variant ${item.variantId} not found` });
        return;
      }
      if (variant[0].stockQty < item.qty) {
        res.status(400).json({
          message: `Insufficient stock for ${item.name}. Available: ${variant[0].stockQty}`,
        });
        return;
      }
      const lineTotal = variant[0].pricePaise * item.qty;
      const lineGst = Math.round(lineTotal * ((item.gstRate ?? 18) / 100));
      subtotalPaise += lineTotal;
      gstPaise += lineGst;
      verifiedItems.push({ ...item, pricePaise: variant[0].pricePaise });
    }

    const totalPaise = subtotalPaise - discountPaise + shippingPaise + gstPaise;

    // Create order
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let razorpayOrderId: string | null = null;

    // Try Razorpay if keys are configured
    const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

    if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET) {
      try {
        const Razorpay = (await import("razorpay")).default;
        const rp = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
        const rpOrder = await rp.orders.create({
          amount: totalPaise,
          currency: "INR",
          receipt: orderId,
        });
        razorpayOrderId = rpOrder.id;
      } catch (rpErr) {
        req.log.warn({ rpErr }, "Razorpay order creation failed, proceeding without it");
      }
    }

    await db.insert(shopOrders).values({
      id: orderId,
      userId,
      addressId: addressId ?? null,
      status: razorpayOrderId ? "pending" : "paid",
      subtotalPaise,
      discountPaise,
      shippingPaise,
      gstPaise,
      totalPaise,
      razorpayOrderId,
    });

    // Insert order items
    for (const item of verifiedItems) {
      const itemId = `oi-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      await db.insert(shopOrderItems).values({
        id: itemId,
        orderId,
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        variantName: item.variantName,
        qty: item.qty,
        pricePaise: item.pricePaise,
        gstRate: item.gstRate ?? 18,
      });
    }

    await db.insert(shopOrderEvents).values({
      id: `ev-${Date.now()}`,
      orderId,
      status: razorpayOrderId ? "pending" : "paid",
      note: razorpayOrderId ? "Order created, awaiting payment" : "Order placed (test mode)",
    });

    res.json({
      orderId,
      razorpayOrderId,
      razorpayKey: RAZORPAY_KEY_ID ?? null,
      totalPaise,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /shop/orders/:id/verify-payment
router.post("/orders/:id/verify-payment", async (req, res) => {
  try {
    const { id: orderId } = req.params;
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, isTestMode } =
      req.body;

    const orderRows = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, orderId));
    const order = orderRows[0];
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    // Verify signature (skip in test mode or when no Razorpay keys)
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
    if (!isTestMode && RAZORPAY_KEY_SECRET && razorpaySignature) {
      const crypto = await import("crypto");
      const body = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expectedSig = crypto
        .createHmac("sha256", RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");
      if (expectedSig !== razorpaySignature) {
        res.status(400).json({ message: "Invalid payment signature" });
        return;
      }
    }

    // Decrement stock inside a "transaction" (Drizzle doesn't have explicit txn for all drivers, but we do sequential updates)
    const orderItemRows = await db
      .select()
      .from(shopOrderItems)
      .where(eq(shopOrderItems.orderId, orderId));

    for (const item of orderItemRows) {
      const variantRows = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, item.variantId));
      const variant = variantRows[0];
      if (variant) {
        await db
          .update(productVariants)
          .set({ stockQty: Math.max(0, variant.stockQty - item.qty) })
          .where(eq(productVariants.id, item.variantId));
      }
    }

    // Mark order as paid
    await db
      .update(shopOrders)
      .set({
        status: "paid",
        razorpayPaymentId,
        updatedAt: new Date(),
      })
      .where(eq(shopOrders.id, orderId));

    await db.insert(shopOrderEvents).values({
      id: `ev-${Date.now()}`,
      orderId,
      status: "paid",
      note: `Payment verified${isTestMode ? " (test mode)" : ""}`,
    });

    res.json({ success: true, orderId, status: "paid" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /webhooks/razorpay
router.post("/webhooks/razorpay", async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (secret) {
      const crypto = await import("crypto");
      const sig = req.headers["x-razorpay-signature"] as string;
      const expectedSig = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(req.body))
        .digest("hex");
      if (sig !== expectedSig) {
        res.status(400).json({ message: "Invalid webhook signature" });
        return;
      }
    }

    const { event, payload } = req.body;
    if (event === "payment.captured") {
      const paymentId = payload?.payment?.entity?.id;
      const rpOrderId = payload?.payment?.entity?.order_id;
      if (rpOrderId) {
        const orderRows = await db
          .select()
          .from(shopOrders)
          .where(eq(shopOrders.razorpayOrderId, rpOrderId));
        const order = orderRows[0];
        if (order && order.status !== "paid") {
          await db
            .update(shopOrders)
            .set({ status: "paid", razorpayPaymentId: paymentId, updatedAt: new Date() })
            .where(eq(shopOrders.id, order.id));
        }
      }
    }

    res.json({ received: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
