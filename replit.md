# Vitalé Mobile

A React Native / Expo health-coaching app: nutrition tracking, lab tests, program management, community, and an AI coach — all in one place.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mobile run dev` — run the Expo app (uses PORT from workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed demo data (idempotent, upserts)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo ~54, expo-router ~6, React Native 0.81.5
- API: Express 5 (port 8080, mounted at `/api`)
- DB: PostgreSQL + Drizzle ORM (`lib/db/src/schema/`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/`)
- Build: esbuild (CJS bundle for API server)
- Lab provider: Thyrocare adapter (mock by default; set `THYROCARE_MOCK=false` + real creds to go live)

## Where things live

- `lib/db/src/schema/` — all Drizzle table definitions (source of truth for DB shape)
  - `lab.ts` — labPackages, labBookings, labTests, labReports, labReportResults, coachLabRecommendations
  - `users.ts` — users, coaches, coachDataAccessAudit
  - `shop.ts` — products, variants, orders, cart
- `lib/api-spec/` — OpenAPI spec + Orval codegen config
- `artifacts/api-server/src/routes/` — Express route handlers
  - `labs.ts` — 13 lab routes (home, packages, booking, reports, simulate)
  - `orders.ts` — orders list, detail, invoice PDF, cancel, reorder
  - `shop.ts` — product / cart routes
- `artifacts/mobile/app/(tabs)/` — Expo Router tab screens
- `artifacts/mobile/app/(tabs)/resources/lab/` — all lab screens (home, package detail, booking wizard, confirmation, reports list, report detail)
- `artifacts/mobile/app/my-orders.tsx`, `app/order/[id].tsx`, `app/invoices.tsx` — profile order screens
- `scripts/src/seed.ts` — idempotent seed with all demo data

## Architecture decisions

- **Contract-first API**: OpenAPI spec → Orval generates React Query hooks + Zod schemas. Mobile always consumes generated hooks; never hand-rolls fetch calls.
- **Money in paise**: all price columns are integers in paise (₹ = paise / 100) to avoid floating-point rounding.
- **Thyrocare mock adapter**: `THYROCARE_MOCK=true` (default) returns deterministic fake order IDs so the full booking flow works without real API credentials.
- **Demo auth**: mobile sends `x-user-id: demo-user-1` header; API trusts it without a JWT. Replace with real Clerk/Replit Auth before production.
- **Section-grouped reports**: lab report results carry a `section` string; the report detail screen groups rows by section and shows an "N abnormal" badge per group.
- **DPDP share-with-coach**: toggling "Share with Coach" on a report creates/deletes a row in `coachDataAccessAudit` and flips `sharedWithCoach` on the report — satisfying India's Digital Personal Data Protection Act consent model.

## Product

- **Home**: daily nutrition rings, streak, coach program banner, today's meal plan
- **Community**: coach posts, comments, reactions
- **Programs**: coach-assigned programs with lesson content
- **Resources → Lab Tests**: Thyrocare-powered home-collection lab test marketplace
  - Lab Home: hero + trust strip + popular packages + coach recommendations + recent reports
  - Package Detail: quick-facts grid, tests list grouped by section, "Why This Test?" accordion, "Recommended For" chips, sticky Book CTA
  - Booking Wizard (4 steps): patient details → slot picker → fasting reminder → Razorpay payment → confirmation
  - Lab Reports: list with abnormal badge; detail with section grouping, flag badges, PDF download, DPDP share-with-coach toggle
- **Profile**: gamification stats, badges, My Programs, My Recipes, Health Profile, Settings + **Orders & Reports section** (My Orders, Lab Reports, Invoices)

## User preferences

- Keep UI language premium but accessible — no jargon, human copy.
- Money always displayed as ₹ (rupees), stored as paise integers in DB.
- Demo user: `demo-user-1`, demo coach: `coach-1`.
- All seed operations must be idempotent (`onConflictDoUpdate` / `onConflictDoNothing`).
- No `console.log` in server code — use `req.log` / singleton `logger`.

## Gotchas

- **Always run seed after schema push**: `pnpm --filter @workspace/db run push` then `pnpm --filter @workspace/scripts run seed`.
- **Do NOT run `pnpm dev` at workspace root** — individual artifacts need `PORT` / `BASE_PATH` from workflow config.
- Expo Router route files cannot import other route files. All shared UI → `components/`.
- The shared reverse proxy routes `/api` to the API server; mobile app uses relative `/api` URLs (no hardcoded port).
- Typecheck leaf packages with `pnpm --filter @workspace/<name> run typecheck`, not `build` (build needs workflow env vars).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
- See `lib/db/src/schema/lab.ts` for the complete lab data model.
- See `artifacts/api-server/src/providers/thyrocare.ts` for the mock/real Thyrocare adapter.
