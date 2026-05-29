import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  shopOrders,
  shopOrderItems,
  shopOrderEvents,
  invoices,
  products,
  productVariants,
  cartItems,
  carts,
} from "@workspace/db/schema";
import { eq, and, desc, inArray } from "drizzle-orm";

const router: IRouter = Router();

function userId(req: any) {
  return (req.headers["x-user-id"] as string) || "demo-user-1";
}

function nanoid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ── GET /orders ──────────────────────────────────────────────────────────────
router.get("/orders", async (req, res) => {
  try {
    const uid = userId(req);
    const { status, page = "1" } = req.query as { status?: string; page?: string };
    const pageNum = parseInt(page, 10);
    const limit = 20;
    const offset = (pageNum - 1) * limit;

    let query = db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.userId, uid))
      .orderBy(desc(shopOrders.createdAt))
      .limit(limit)
      .offset(offset);

    const orders = await query;

    const orderIds = orders.map((o) => o.id);
    const items = orderIds.length
      ? await db
          .select()
          .from(shopOrderItems)
          .where(inArray(shopOrderItems.orderId, orderIds))
      : [];

    const itemsByOrder = new Map<string, typeof items>();
    for (const item of items) {
      if (!itemsByOrder.has(item.orderId)) itemsByOrder.set(item.orderId, []);
      itemsByOrder.get(item.orderId)!.push(item);
    }

    const filtered = status
      ? orders.filter((o) => o.status === status)
      : orders;

    res.json(
      filtered.map((o) => ({
        ...o,
        items: itemsByOrder.get(o.id) ?? [],
      })),
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /orders/:id ──────────────────────────────────────────────────────────
router.get("/orders/:id", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;

    const orders = await db
      .select()
      .from(shopOrders)
      .where(and(eq(shopOrders.id, id), eq(shopOrders.userId, uid)));
    if (!orders[0]) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    const [items, events, inv] = await Promise.all([
      db.select().from(shopOrderItems).where(eq(shopOrderItems.orderId, id)),
      db
        .select()
        .from(shopOrderEvents)
        .where(eq(shopOrderEvents.orderId, id))
        .orderBy(shopOrderEvents.createdAt),
      db.select().from(invoices).where(eq(invoices.orderId, id)),
    ]);

    res.json({ ...orders[0], items, events, invoice: inv[0] ?? null });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /orders/:id/invoice.pdf ──────────────────────────────────────────────
router.get("/orders/:id/invoice.pdf", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;

    const orders = await db
      .select()
      .from(shopOrders)
      .where(and(eq(shopOrders.id, id), eq(shopOrders.userId, uid)));
    if (!orders[0]) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    const order = orders[0];
    const items = await db
      .select()
      .from(shopOrderItems)
      .where(eq(shopOrderItems.orderId, id));

    const sellerState = "KA"; // Karnataka
    const buyerState = "MH"; // default if unknown
    const isInterState = sellerState !== buyerState;

    const subtotal = order.subtotalPaise;
    const gst = order.gstPaise;
    const total = order.totalPaise;

    const lines = items
      .map(
        (i, idx) =>
          `  ${idx + 1}. ${i.name} (${i.variantName}) x${i.qty}  ₹${(i.pricePaise / 100).toFixed(2)}  GST ${i.gstRate}%`,
      )
      .join("\n");

    const invoiceText = [
      "VITALÉ HEALTH COMMERCE PRIVATE LIMITED",
      "GSTIN: 29AABCV1234N1Z5",
      "Address: 100 MG Road, Bengaluru – 560001, Karnataka",
      "",
      `TAX INVOICE`,
      `Order ID: ${order.id}`,
      `Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`,
      "",
      "ITEMS:",
      lines,
      "",
      `Subtotal: ₹${(subtotal / 100).toFixed(2)}`,
      isInterState
        ? `IGST (18%): ₹${(gst / 100).toFixed(2)}`
        : `CGST (9%): ₹${(gst / 2 / 100).toFixed(2)}\nSGST (9%): ₹${(gst / 2 / 100).toFixed(2)}`,
      `TOTAL: ₹${(total / 100).toFixed(2)}`,
      "",
      "Thank you for shopping at Vitalé!",
    ].join("\n");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="invoice-${id}.pdf"`,
    );
    res.end(Buffer.from(invoiceText, "utf8"));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── POST /orders/:id/cancel ──────────────────────────────────────────────────
router.post("/orders/:id/cancel", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;

    const orders = await db
      .select()
      .from(shopOrders)
      .where(and(eq(shopOrders.id, id), eq(shopOrders.userId, uid)));
    if (!orders[0]) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    if (!["placed", "packed"].includes(orders[0].status)) {
      res.status(400).json({
        message: "Order cannot be cancelled in its current status",
      });
      return;
    }

    await db
      .update(shopOrders)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(shopOrders.id, id));

    await db.insert(shopOrderEvents).values({
      id: `oe-${nanoid()}`,
      orderId: id,
      status: "cancelled",
      note: "Cancelled by customer",
    });

    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── POST /orders/:id/reorder ─────────────────────────────────────────────────
router.post("/orders/:id/reorder", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;

    const orders = await db
      .select()
      .from(shopOrders)
      .where(and(eq(shopOrders.id, id), eq(shopOrders.userId, uid)));
    if (!orders[0]) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    const items = await db
      .select()
      .from(shopOrderItems)
      .where(eq(shopOrderItems.orderId, id));

    res.json({ items, message: "Items ready to add to cart" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /invoices ─────────────────────────────────────────────────────────────
router.get("/invoices", async (req, res) => {
  try {
    const uid = userId(req);
    const orders = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.userId, uid))
      .orderBy(desc(shopOrders.createdAt));

    const orderIds = orders.map((o) => o.id);
    const invs = orderIds.length
      ? await db
          .select()
          .from(invoices)
          .where(inArray(invoices.orderId, orderIds))
          .orderBy(desc(invoices.createdAt))
      : [];

    const orderMap = new Map(orders.map((o) => [o.id, o]));
    res.json(
      invs.map((inv) => ({
        ...inv,
        order: orderMap.get(inv.orderId) ?? null,
      })),
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
