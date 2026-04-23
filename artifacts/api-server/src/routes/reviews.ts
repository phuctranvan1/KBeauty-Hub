import { Router, type IRouter } from "express";
import { eq, sql, avg, count, desc } from "drizzle-orm";
import { db, reviewsTable, productsTable, ordersTable } from "@workspace/db";
import {
  CreateReviewParams,
  CreateReviewBody,
  CreateReviewResponse,
} from "@workspace/api-zod";
import { getOwnerKey } from "../lib/auth";

const router: IRouter = Router();

router.post("/reviews/:productId", async (req, res): Promise<void> => {
  const params = CreateReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = CreateReviewBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const ownerKey = getOwnerKey(req);

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  // Verified if owner has an order containing this product
  let isVerified = false;
  if (ownerKey) {
    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.ownerKey, ownerKey));
    isVerified = orders.some((o) =>
      (o.items as { productId: number }[]).some(
        (i) => i.productId === product.id,
      ),
    );
  }

  const [created] = await db
    .insert(reviewsTable)
    .values({
      productId: product.id,
      ownerKey: ownerKey || null,
      author: body.data.author.trim(),
      rating: body.data.rating,
      title: body.data.title.trim(),
      body: body.data.body.trim(),
      skinType: body.data.skinType ?? null,
      imageUrls: body.data.imageUrls ?? [],
      isVerified,
    })
    .returning();

  // Recompute aggregates
  const [agg] = await db
    .select({
      avg: avg(reviewsTable.rating),
      cnt: count(reviewsTable.id),
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, product.id));
  if (agg) {
    await db
      .update(productsTable)
      .set({
        rating: String(Number(agg.avg ?? 0).toFixed(2)),
        reviewCount: Number(agg.cnt ?? 0),
      })
      .where(eq(productsTable.id, product.id));
  }

  res.json(
    CreateReviewResponse.parse({
      id: created.id,
      author: created.author,
      rating: created.rating,
      title: created.title,
      body: created.body,
      skinType: created.skinType ?? undefined,
      imageUrls: created.imageUrls ?? [],
      isVerified: created.isVerified,
      createdAt: created.createdAt.toISOString(),
    }),
  );
});

export default router;
