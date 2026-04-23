import { Router, type IRouter } from "express";
import { and, asc, desc, eq, ilike, or, sql, count, gte, lte } from "drizzle-orm";
import {
  db,
  productsTable,
  categoriesTable,
  bannersTable,
  reviewsTable,
} from "@workspace/db";
import {
  ListProductsQueryParams,
  ListProductsResponse,
  ListCategoriesResponse,
  ListBannersResponse,
  TrendingProductsResponse,
  ListReviewsParams,
  ListReviewsResponse,
  GetProductParams,
  GetProductResponse,
} from "@workspace/api-zod";
import { serializeProduct, serializeProductDetail } from "../lib/serializers";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const cats = await db
    .select()
    .from(categoriesTable)
    .orderBy(categoriesTable.sortOrder);
  const counts = await db
    .select({ slug: productsTable.categorySlug, c: count() })
    .from(productsTable)
    .groupBy(productsTable.categorySlug);
  const map = new Map(counts.map((c) => [c.slug, Number(c.c)]));
  const data = cats.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    imageUrl: c.imageUrl ?? undefined,
    productCount: map.get(c.slug) ?? 0,
  }));
  res.json(ListCategoriesResponse.parse(data));
});

router.get("/banners", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(bannersTable)
    .orderBy(bannersTable.sortOrder);
  const data = rows.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    imageUrl: b.imageUrl,
    ctaLabel: b.ctaLabel,
    ctaHref: b.ctaHref,
    accentColor: b.accentColor ?? undefined,
  }));
  res.json(ListBannersResponse.parse(data));
});

router.get("/products/trending", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(productsTable)
    .orderBy(desc(productsTable.popularity))
    .limit(8);
  res.json(TrendingProductsResponse.parse(rows.map(serializeProduct)));
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const q = parsed.data;
  const conditions = [] as ReturnType<typeof eq>[];
  if (q.q)
    conditions.push(
      or(
        ilike(productsTable.name, `%${q.q}%`),
        ilike(productsTable.brand, `%${q.q}%`),
        ilike(productsTable.description, `%${q.q}%`),
      )!,
    );
  if (q.category) conditions.push(eq(productsTable.categorySlug, q.category));
  if (q.skinType)
    conditions.push(
      sql`${productsTable.skinTypes}::jsonb @> ${JSON.stringify([q.skinType])}::jsonb` as any,
    );
  if (q.concern)
    conditions.push(
      sql`${productsTable.concerns}::jsonb @> ${JSON.stringify([q.concern])}::jsonb` as any,
    );
  if (q.minPrice != null)
    conditions.push(gte(productsTable.price, String(q.minPrice)) as any);
  if (q.maxPrice != null)
    conditions.push(lte(productsTable.price, String(q.maxPrice)) as any);
  if (q.featured) conditions.push(eq(productsTable.isFeatured, true));
  if (q.bestseller) conditions.push(eq(productsTable.isBestseller, true));

  const whereExpr = conditions.length ? and(...conditions) : undefined;

  let orderBy;
  switch (q.sort) {
    case "newest":
      orderBy = desc(productsTable.createdAt);
      break;
    case "priceAsc":
      orderBy = asc(productsTable.price);
      break;
    case "priceDesc":
      orderBy = desc(productsTable.price);
      break;
    case "rating":
      orderBy = desc(productsTable.rating);
      break;
    default:
      orderBy = desc(productsTable.popularity);
  }

  const rows = await db
    .select()
    .from(productsTable)
    .where(whereExpr as any)
    .orderBy(orderBy);

  res.json(
    ListProductsResponse.parse({
      items: rows.map(serializeProduct),
      total: rows.length,
    }),
  );
});

router.get("/products/:slug", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [p] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.slug, params.data.slug));
  if (!p) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const related = await db
    .select()
    .from(productsTable)
    .where(
      and(
        eq(productsTable.categorySlug, p.categorySlug),
        sql`${productsTable.id} <> ${p.id}`,
      ),
    )
    .limit(4);
  res.json(GetProductResponse.parse(serializeProductDetail(p, related)));
});

router.get("/reviews/:productId", async (req, res): Promise<void> => {
  const params = ListReviewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const rows = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, params.data.productId))
    .orderBy(desc(reviewsTable.createdAt));
  const data = rows.map((r) => ({
    id: r.id,
    author: r.author,
    rating: r.rating,
    title: r.title,
    body: r.body,
    skinType: r.skinType ?? undefined,
    imageUrls: r.imageUrls ?? [],
    isVerified: r.isVerified,
    createdAt: r.createdAt.toISOString(),
  }));
  res.json(ListReviewsResponse.parse(data));
});

export default router;
