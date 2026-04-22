import { eq, inArray } from "drizzle-orm";
import {
  db,
  cartsTable,
  cartItemsTable,
  productsTable,
  promoCodesTable,
} from "@workspace/db";

const FREE_SHIP_THRESHOLD = 50;
const SHIP_COST = 6.95;

export async function getOrCreateCart(ownerKey: string) {
  let [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.ownerKey, ownerKey));
  if (!cart) {
    [cart] = await db
      .insert(cartsTable)
      .values({ ownerKey })
      .returning();
  }
  return cart;
}

export async function buildCartResponse(ownerKey: string) {
  const cart = await getOrCreateCart(ownerKey);
  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.cartId, cart.id));

  const productIds = items.map((i) => i.productId);
  const products = productIds.length
    ? await db
        .select()
        .from(productsTable)
        .where(inArray(productsTable.id, productIds))
    : [];
  const pmap = new Map(products.map((p) => [p.id, p]));

  const lineItems = items
    .map((it) => {
      const p = pmap.get(it.productId);
      if (!p) return null;
      return {
        id: it.id,
        productId: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        price: Number(p.price),
        imageUrl: p.imageUrl,
        quantity: it.quantity,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = lineItems.reduce(
    (s, i) => s + i.price * i.quantity,
    0,
  );

  let discount = 0;
  let promoCode: string | undefined;
  if (cart.promoCode) {
    const [promo] = await db
      .select()
      .from(promoCodesTable)
      .where(eq(promoCodesTable.code, cart.promoCode));
    if (promo) {
      const min = promo.minSubtotal ? Number(promo.minSubtotal) : 0;
      if (subtotal >= min) {
        if (promo.discountType === "percent") {
          discount = +(subtotal * (Number(promo.discountValue) / 100)).toFixed(
            2,
          );
        } else {
          discount = Number(promo.discountValue);
        }
        promoCode = promo.code;
      }
    }
  }
  const itemCount = lineItems.reduce((s, i) => s + i.quantity, 0);
  const shipping =
    itemCount === 0
      ? 0
      : subtotal - discount >= FREE_SHIP_THRESHOLD
        ? 0
        : SHIP_COST;

  const total = Math.max(0, +(subtotal - discount + shipping).toFixed(2));

  return {
    items: lineItems,
    subtotal: +subtotal.toFixed(2),
    discount: +discount.toFixed(2),
    shipping: +shipping.toFixed(2),
    total,
    itemCount,
    promoCode,
  };
}
