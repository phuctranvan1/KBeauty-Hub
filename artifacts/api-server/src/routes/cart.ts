import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import {
  db,
  cartsTable,
  cartItemsTable,
  productsTable,
  promoCodesTable,
} from "@workspace/db";
import {
  AddCartItemBody,
  UpdateCartItemBody,
  UpdateCartItemParams,
  RemoveCartItemParams,
  ApplyPromoCodeBody,
  GetCartResponse,
} from "@workspace/api-zod";
import { ensureGuestCookie } from "../lib/auth";
import { buildCartResponse, getOrCreateCart } from "../lib/cart";

const router: IRouter = Router();

router.get("/cart", async (req, res): Promise<void> => {
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await buildCartResponse(ownerKey);
  res.json(GetCartResponse.parse(cart));
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const parsed = AddCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await getOrCreateCart(ownerKey);

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, parsed.data.productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(
      and(
        eq(cartItemsTable.cartId, cart.id),
        eq(cartItemsTable.productId, parsed.data.productId),
      ),
    );

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + parsed.data.quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({
      cartId: cart.id,
      productId: parsed.data.productId,
      quantity: parsed.data.quantity,
    });
  }

  const out = await buildCartResponse(ownerKey);
  res.json(GetCartResponse.parse(out));
});

router.patch("/cart/items/:itemId", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateCartItemBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await getOrCreateCart(ownerKey);

  if (body.data.quantity === 0) {
    await db
      .delete(cartItemsTable)
      .where(
        and(
          eq(cartItemsTable.id, params.data.itemId),
          eq(cartItemsTable.cartId, cart.id),
        ),
      );
  } else {
    await db
      .update(cartItemsTable)
      .set({ quantity: body.data.quantity })
      .where(
        and(
          eq(cartItemsTable.id, params.data.itemId),
          eq(cartItemsTable.cartId, cart.id),
        ),
      );
  }

  const out = await buildCartResponse(ownerKey);
  res.json(GetCartResponse.parse(out));
});

router.delete("/cart/items/:itemId", async (req, res): Promise<void> => {
  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await getOrCreateCart(ownerKey);
  await db
    .delete(cartItemsTable)
    .where(
      and(
        eq(cartItemsTable.id, params.data.itemId),
        eq(cartItemsTable.cartId, cart.id),
      ),
    );
  const out = await buildCartResponse(ownerKey);
  res.json(GetCartResponse.parse(out));
});

router.delete("/cart", async (req, res): Promise<void> => {
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await getOrCreateCart(ownerKey);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
  await db
    .update(cartsTable)
    .set({ promoCode: null })
    .where(eq(cartsTable.id, cart.id));
  res.status(204).end();
});

router.post("/promo/apply", async (req, res): Promise<void> => {
  const parsed = ApplyPromoCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  const cart = await getOrCreateCart(ownerKey);

  const code = parsed.data.code.trim().toUpperCase();
  const [promo] = await db
    .select()
    .from(promoCodesTable)
    .where(eq(promoCodesTable.code, code));
  if (!promo) {
    res.status(404).json({ error: "Invalid promo code" });
    return;
  }
  await db
    .update(cartsTable)
    .set({ promoCode: code })
    .where(eq(cartsTable.id, cart.id));
  const out = await buildCartResponse(ownerKey);
  res.json(GetCartResponse.parse(out));
});

export default router;
