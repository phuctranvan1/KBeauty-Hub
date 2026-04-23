# Soomu — K-Beauty Shop

A full-featured Korean cosmetics e-commerce web shop built on the pnpm monorepo template.

## Brand
"Soomu" (숨, "breath") — curated Korean beauty: serums, ampoules, cleansers, sheet masks, sunscreen, makeup. Voice: serene, tactile, Cheongdam-dong boutique meets Glossier polish.

## Architecture

- **Monorepo**: pnpm workspace (catalogs in `pnpm-workspace.yaml`).
- **API**: `artifacts/api-server` — Express + Clerk middleware + Drizzle/Postgres. Mounted under `/api` via path-based artifact routing.
- **Web**: `artifacts/kbeauty-shop` — React + Vite + Wouter + TanStack Query + shadcn/ui + Tailwind + Framer Motion + Clerk. Mounted at `/`.
- **Shared libs**:
  - `lib/api-spec` — OpenAPI 3.1 source of truth (`openapi.yaml`).
  - `lib/api-zod` — generated Zod schemas (`pnpm --filter @workspace/api-zod run codegen`).
  - `lib/api-client-react` — generated TanStack Query React hooks.
  - `lib/db` — Drizzle ORM schema (catalog, commerce, support).
- **Scripts**: `scripts/src/seed-shop.ts` seeds categories, products, banners, reviews, promo codes, and FAQs.

## Auth (Clerk)
- Custom-styled `/sign-in/*?` and `/sign-up/*?` routes; modal sign-in for header CTAs.
- Public browsing; only `/account` is gated.
- Guest cart via `kb_guest` httpOnly cookie; authenticated cart keyed by `user:{clerkUserId}`.

## API Surface (selected)
- `GET /api/categories`, `/api/banners`, `/api/products?...`, `/api/products/:slug`, `/api/products/trending`, `/api/reviews/:productId`
- Cart: `GET/DELETE /api/cart`, `POST /api/cart/items`, `PATCH/DELETE /api/cart/items/:itemId`, `POST /api/promo/apply`
- Orders: `POST /api/checkout`, `GET /api/orders`, `GET /api/orders/:orderNumber`, `POST /api/orders/lookup`
- Support: `GET /api/support/faqs`, `POST /api/support/contact`
- Chat: `POST /api/chat` — uses OPENAI_API_KEY when present, otherwise keyword-based fallback. Always returns product recommendations.

## Cart Math
- Free shipping at $50+ subtotal-after-discount; otherwise $6.95.
- Promo codes: `WELCOME10` (10%), `GLOW20` (20% over $80), `FREESHIP` ($6.95 off).

## Workflow Commands
- Seed DB: `pnpm --filter @workspace/scripts run seed-shop`
- DB push: `pnpm --filter @workspace/db run push`
- API codegen: `pnpm --filter @workspace/api-zod run codegen` (also rebuilds React hooks)
- Typecheck all libs: `pnpm -w run typecheck:libs`

## Pages
Home, Shop (filters/sort), Product detail, Category landings, Search, Cart, Checkout, Order confirmation, Account (Clerk-gated), Track (guest order lookup), Sign-in/up, About, Policy (tabbed), Contact, Support center (FAQ), 404.

Floating "Sora" AI chat widget on every page.

## Recent changes (April 2026)

Five new shopper features shipped:
- Wishlist: heart on product cards, /wishlist page, header badge. Per-user (Clerk) or guest cookie.
- Skin Quiz (/quiz): 3-step wizard → personalized 5-step routine via POST /quiz/recommend.
- Build-Your-Own Routine (/build-routine): pick one product per step, live bundle discount preview (3 = 10%, 5 = 15%). Discount auto-applied in cart.ts.
- Reviews with photos & verified badge: ReviewForm on product detail page; backend auto-flags isVerified when reviewer has matching order.
- Loyalty / Rewards: 10 pts per $1 at checkout (signed-in only). Tiers Bloom→Glow(500)→Radiant(2000)→Luminous(5000). New "Rewards" tab in /account.

### Conventions
- lib/api-zod/src/index.ts re-exports ONLY ./generated/api to avoid collisions with types module (zod consts share names with type aliases).
- LoyaltyEvent fields: pointsDelta, reason, orderNumber, createdAt. LoyaltyAccount.events (not recentEvents).
- Always declare hooks before any conditional early returns.
