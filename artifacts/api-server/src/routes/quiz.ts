import { Router, type IRouter } from "express";
import { sql, or, and, desc } from "drizzle-orm";
import { db, productsTable, skinQuizResultsTable } from "@workspace/db";
import { QuizRecommendBody, QuizRecommendResponse } from "@workspace/api-zod";
import { getOwnerKey } from "../lib/auth";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

const ROUTINE_STEPS = [
  { step: "Cleanse", category: "cleansers" },
  { step: "Tone", category: "toners-essences" },
  { step: "Treat", category: "serums" },
  { step: "Moisturize", category: "moisturizers" },
  { step: "Protect", category: "sunscreens" },
];

router.post("/quiz/recommend", async (req, res): Promise<void> => {
  const parsed = QuizRecommendBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { skinType, concerns, goal } = parsed.data;
  const ownerKey = getOwnerKey(req);

  // Score products: +3 if skinType matches, +2 per concern match, +1 popularity bucket
  const all = await db.select().from(productsTable);
  const scored = all
    .map((p) => {
      let score = 0;
      if ((p.skinTypes ?? []).includes(skinType)) score += 4;
      if ((p.skinTypes ?? []).includes("all")) score += 1;
      for (const c of concerns ?? []) {
        if ((p.concerns ?? []).includes(c)) score += 3;
      }
      score += Math.min(2, Math.floor((p.popularity ?? 0) / 50));
      if (p.isFeatured) score += 1;
      return { product: p, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  // Build a routine: pick 1 top-scored product per routine category if available.
  const routine: { step: string; product: ReturnType<typeof serializeProduct> }[] = [];
  for (const r of ROUTINE_STEPS) {
    const match = scored.find((s) => s.product.categorySlug === r.category);
    if (match) routine.push({ step: r.step, product: serializeProduct(match.product) });
  }

  // Recommendations: top 8 overall (excluding ones already in routine if possible)
  const inRoutine = new Set(routine.map((r) => r.product.id));
  const recommendations = scored
    .filter((s) => !inRoutine.has(s.product.id))
    .slice(0, 8)
    .map((s) => serializeProduct(s.product));

  // Persist quiz result (anonymous OK)
  await db.insert(skinQuizResultsTable).values({
    ownerKey: ownerKey || null,
    skinType,
    concerns: concerns ?? [],
    goal: goal ?? null,
    recommendedSlugs: [
      ...routine.map((r) => r.product.slug),
      ...recommendations.map((r) => r.slug),
    ],
  });

  res.json(
    QuizRecommendResponse.parse({
      skinType,
      concerns: concerns ?? [],
      goal: goal ?? undefined,
      routine,
      recommendations,
    }),
  );
});

export default router;
