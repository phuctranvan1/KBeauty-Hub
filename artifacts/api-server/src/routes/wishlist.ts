import { Router, type IRouter } from "express";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, wishlistItemsTable, productsTable } from "@workspace/db";
import {
  AddWishlistItemBody,
  RemoveWishlistItemParams,
  ListWishlistResponse,
} from "@workspace/api-zod";
import { ensureGuestCookie, getOwnerKey } from "../lib/auth";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

router.get("/wishlist", async (req, res): Promise<void> => {
  const ownerKey = getOwnerKey(req);
  if (!ownerKey) {
    res.json(ListWishlistResponse.parse({ items: [], productIds: [] }));
    return;
  }
  const rows = await db
    .select()
    .from(wishlistItemsTable)
    .where(eq(wishlistItemsTable.ownerKey, ownerKey))
    .orderBy(desc(wishlistItemsTable.createdAt));
  const ids = rows.map((r) => r.productId);
  const products = ids.length
    ? await db
        .select()
        .from(productsTable)
        .where(inArray(productsTable.id, ids))
    : [];
  const pmap = new Map(products.map((p) => [p.id, p]));
  const items = rows
    .map((r) => pmap.get(r.productId))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map(serializeProduct);
  res.json(
    ListWishlistResponse.parse({
      items,
      productIds: ids,
    }),
  );
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddWishlistItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  await db
    .insert(wishlistItemsTable)
    .values({ ownerKey, productId: parsed.data.productId })
    .onConflictDoNothing();
  await sendList(ownerKey, res);
});

router.delete("/wishlist/:productId", async (req, res): Promise<void> => {
  const parsed = RemoveWishlistItemParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const ownerKey = ensureGuestCookie(req, res);
  await db
    .delete(wishlistItemsTable)
    .where(
      and(
        eq(wishlistItemsTable.ownerKey, ownerKey),
        eq(wishlistItemsTable.productId, parsed.data.productId),
      ),
    );
  await sendList(ownerKey, res);
});

async function sendList(
  ownerKey: string,
  res: import("express").Response,
): Promise<void> {
  const rows = await db
    .select()
    .from(wishlistItemsTable)
    .where(eq(wishlistItemsTable.ownerKey, ownerKey))
    .orderBy(desc(wishlistItemsTable.createdAt));
  const ids = rows.map((r) => r.productId);
  const products = ids.length
    ? await db
        .select()
        .from(productsTable)
        .where(inArray(productsTable.id, ids))
    : [];
  const pmap = new Map(products.map((p) => [p.id, p]));
  const items = rows
    .map((r) => pmap.get(r.productId))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map(serializeProduct);
  res.json(
    ListWishlistResponse.parse({
      items,
      productIds: ids,
    }),
  );
}

export default router;
