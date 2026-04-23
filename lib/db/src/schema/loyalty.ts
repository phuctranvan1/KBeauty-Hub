import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  index,
  uniqueIndex,
  jsonb,
} from "drizzle-orm/pg-core";

export const wishlistItemsTable = pgTable(
  "wishlist_items",
  {
    id: serial("id").primaryKey(),
    ownerKey: text("owner_key").notNull(),
    productId: integer("product_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    ownerProductIdx: uniqueIndex("wishlist_owner_product_idx").on(
      t.ownerKey,
      t.productId,
    ),
    ownerIdx: index("wishlist_owner_idx").on(t.ownerKey),
  }),
);

export const loyaltyAccountsTable = pgTable("loyalty_accounts", {
  ownerKey: text("owner_key").primaryKey(),
  points: integer("points").notNull().default(0),
  lifetimePoints: integer("lifetime_points").notNull().default(0),
  tier: text("tier").notNull().default("bloom"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const loyaltyEventsTable = pgTable(
  "loyalty_events",
  {
    id: serial("id").primaryKey(),
    ownerKey: text("owner_key").notNull(),
    pointsDelta: integer("points_delta").notNull(),
    reason: text("reason").notNull(),
    orderNumber: text("order_number"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    ownerIdx: index("loyalty_events_owner_idx").on(t.ownerKey),
  }),
);

export const skinQuizResultsTable = pgTable("skin_quiz_results", {
  id: serial("id").primaryKey(),
  ownerKey: text("owner_key"),
  skinType: text("skin_type").notNull(),
  concerns: jsonb("concerns").$type<string[]>().notNull().default([]),
  goal: text("goal"),
  recommendedSlugs: jsonb("recommended_slugs").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
