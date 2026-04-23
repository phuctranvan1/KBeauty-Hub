import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, loyaltyAccountsTable, loyaltyEventsTable } from "@workspace/db";
import { GetLoyaltyResponse } from "@workspace/api-zod";
import { getOwnerKey } from "../lib/auth";
import {
  getOrCreateLoyaltyAccount,
  tierProgress,
} from "../lib/loyalty";

const router: IRouter = Router();

router.get("/loyalty", async (req, res): Promise<void> => {
  const ownerKey = getOwnerKey(req);
  if (!ownerKey || !ownerKey.startsWith("user:")) {
    res.status(401).json({ error: "Sign in to view loyalty" });
    return;
  }
  const acc = await getOrCreateLoyaltyAccount(ownerKey);
  const events = await db
    .select()
    .from(loyaltyEventsTable)
    .where(eq(loyaltyEventsTable.ownerKey, ownerKey))
    .orderBy(desc(loyaltyEventsTable.createdAt))
    .limit(20);
  const progress = tierProgress(acc.lifetimePoints);
  res.json(
    GetLoyaltyResponse.parse({
      points: acc.points,
      lifetimePoints: acc.lifetimePoints,
      tier: progress.tier,
      nextTier: progress.nextTier,
      pointsToNextTier: progress.toNext,
      events: events.map((e) => ({
        id: e.id,
        pointsDelta: e.pointsDelta,
        reason: e.reason,
        orderNumber: e.orderNumber ?? undefined,
        createdAt: e.createdAt.toISOString(),
      })),
    }),
  );
});

export default router;
