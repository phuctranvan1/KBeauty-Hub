import { eq, sql } from "drizzle-orm";
import { db, loyaltyAccountsTable, loyaltyEventsTable } from "@workspace/db";

export const POINTS_PER_DOLLAR = 10;

export function tierFromLifetime(lifetime: number): string {
  if (lifetime >= 5000) return "luminous";
  if (lifetime >= 2000) return "radiant";
  if (lifetime >= 500) return "glow";
  return "bloom";
}

export function tierProgress(lifetime: number) {
  const thresholds = [
    { tier: "bloom", min: 0, next: 500 },
    { tier: "glow", min: 500, next: 2000 },
    { tier: "radiant", min: 2000, next: 5000 },
    { tier: "luminous", min: 5000, next: 5000 },
  ];
  const current = tierFromLifetime(lifetime);
  const t = thresholds.find((x) => x.tier === current)!;
  const toNext = Math.max(0, t.next - lifetime);
  const nextTier =
    thresholds[Math.min(thresholds.length - 1, thresholds.indexOf(t) + 1)].tier;
  return { tier: current, lifetime, toNext, nextTier };
}

export async function getOrCreateLoyaltyAccount(ownerKey: string) {
  let [acc] = await db
    .select()
    .from(loyaltyAccountsTable)
    .where(eq(loyaltyAccountsTable.ownerKey, ownerKey));
  if (!acc) {
    [acc] = await db
      .insert(loyaltyAccountsTable)
      .values({ ownerKey, points: 0, lifetimePoints: 0, tier: "bloom" })
      .returning();
  }
  return acc;
}

export async function awardPoints(
  ownerKey: string,
  amountSpent: number,
  orderNumber: string,
) {
  if (!ownerKey || !ownerKey.startsWith("user:")) return null;
  const points = Math.floor(amountSpent * POINTS_PER_DOLLAR);
  if (points <= 0) return null;
  const acc = await getOrCreateLoyaltyAccount(ownerKey);
  const newLifetime = acc.lifetimePoints + points;
  const newPoints = acc.points + points;
  await db
    .update(loyaltyAccountsTable)
    .set({
      points: newPoints,
      lifetimePoints: newLifetime,
      tier: tierFromLifetime(newLifetime),
      updatedAt: new Date(),
    })
    .where(eq(loyaltyAccountsTable.ownerKey, ownerKey));
  await db.insert(loyaltyEventsTable).values({
    ownerKey,
    pointsDelta: points,
    reason: `Earned from order ${orderNumber}`,
    orderNumber,
  });
  return { points, newBalance: newPoints };
}

export async function redeemPoints(
  ownerKey: string,
  points: number,
  reason: string,
) {
  const acc = await getOrCreateLoyaltyAccount(ownerKey);
  if (acc.points < points) {
    throw new Error("Insufficient points");
  }
  await db
    .update(loyaltyAccountsTable)
    .set({ points: acc.points - points, updatedAt: new Date() })
    .where(eq(loyaltyAccountsTable.ownerKey, ownerKey));
  await db.insert(loyaltyEventsTable).values({
    ownerKey,
    pointsDelta: -points,
    reason,
  });
  return acc.points - points;
}
