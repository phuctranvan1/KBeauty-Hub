import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db, ordersTable, cartItemsTable, cartsTable } from "@workspace/db";
import {
  CheckoutBody,
  GetOrderParams,
  GetOrderResponse,
  ListOrdersResponse,
  LookupOrderBody,
  LookupOrderResponse,
} from "@workspace/api-zod";
import { ensureGuestCookie, getOwnerKey } from "../lib/auth";
import { buildCartResponse } from "../lib/cart";
import { awardPoints } from "../lib/loyalty";

const router: IRouter = Router();

function genOrderNumber() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `KB-${Date.now().toString(36).toUpperCase()}-${n}`;
}

function serializeOrder(o: typeof ordersTable.$inferSelect) {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    email: o.email,
    shippingName: o.shippingName,
    shippingAddress: o.shippingAddress,
    shippingCity: o.shippingCity,
    shippingZip: o.shippingZip,
    shippingCountry: o.shippingCountry,
    phone: o.phone ?? undefined,
    items: o.items,
    subtotal: Number(o.subtotal),
    discount: Number(o.discount),
    shipping: Number(o.shipping),
    total: Number(o.total),
    paymentMethod: o.paymentMethod,
    promoCode: o.promoCode ?? undefined,
    createdAt: o.createdAt.toISOString(),
  };
}

router.post("/checkout", async (req, res): Promise<void> => {
  const parsed = CheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await buildCartResponse(ownerKey);
  if (cart.items.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const orderNumber = genOrderNumber();
  const [order] = await db
    .insert(ordersTable)
    .values({
      orderNumber,
      ownerKey,
      status: "paid",
      email: parsed.data.email,
      shippingName: parsed.data.shippingName,
      shippingAddress: parsed.data.shippingAddress,
      shippingCity: parsed.data.shippingCity,
      shippingZip: parsed.data.shippingZip,
      shippingCountry: parsed.data.shippingCountry,
      phone: parsed.data.phone ?? null,
      paymentMethod: parsed.data.paymentMethod,
      promoCode: cart.promoCode ?? null,
      items: cart.items.map((i) => ({
        productId: i.productId,
        name: i.name,
        brand: i.brand,
        price: i.price,
        quantity: i.quantity,
        imageUrl: i.imageUrl,
      })),
      subtotal: String(cart.subtotal),
      discount: String(cart.discount),
      shipping: String(cart.shipping),
      total: String(cart.total),
    })
    .returning();

  // Clear cart
  const [cartRow] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.ownerKey, ownerKey));
  if (cartRow) {
    await db
      .delete(cartItemsTable)
      .where(eq(cartItemsTable.cartId, cartRow.id));
    await db
      .update(cartsTable)
      .set({ promoCode: null })
      .where(eq(cartsTable.id, cartRow.id));
  }

  // Award loyalty points (only for signed-in users via ownerKey starting with "user:")
  await awardPoints(ownerKey, Number(cart.total), order.orderNumber);

  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

router.get("/orders", async (req, res): Promise<void> => {
  const ownerKey = getOwnerKey(req);
  if (!ownerKey) {
    res.json(ListOrdersResponse.parse([]));
    return;
  }
  const rows = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.ownerKey, ownerKey))
    .orderBy(desc(ordersTable.createdAt));
  res.json(ListOrdersResponse.parse(rows.map(serializeOrder)));
});

router.post("/orders/lookup", async (req, res): Promise<void> => {
  const parsed = LookupOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(
      and(
        eq(ordersTable.orderNumber, parsed.data.orderNumber.trim()),
        eq(ordersTable.email, parsed.data.email.trim().toLowerCase()),
      ),
    );
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(LookupOrderResponse.parse(serializeOrder(order)));
});

router.get("/orders/:orderNumber", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.orderNumber, params.data.orderNumber));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

export default router;
