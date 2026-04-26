# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Artifacts

- **`artifacts/property-pro`** (web, `/property-pro/`) — **HomeValue**: full-stack platform helping Indian middle-class homeowners boost residential property value. Public site shows curated enhancement ideas; logged-in users get personalized reports for properties they submit; admin portal at `/property-pro/admin` manages recommendations and incoming property submissions. Money in lakhs (₹), areas in carpet sqft, BHK config. No emojis.
- **`artifacts/trivia`** (web, `/`) — Trivia Blitz, an OpenAI-powered live trivia game.
- **`artifacts/api-server`** (api) — Shared Express + WebSocket backend serving both apps.
- **`artifacts/mockup-sandbox`** (design) — Vite-based component preview server.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 + ws
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: bcryptjs + JWT in HTTP-only cookie (`hv_session`); roles: `user`, `admin`
- **Frontend**: React 19, Vite 7, Tailwind, shadcn/ui, wouter, TanStack Query, Recharts

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/scripts run seed:property-pro` — seed HomeValue recommendations + sample properties (idempotent)

## HomeValue – Domain Notes

- `usersTable`: id, email (unique), passwordHash, name, role (user/admin), createdAt.
- `recommendationsTable`: catalog of property improvements with `costMin`/`costMax` in **rupees**, `valueUpliftPercent`, `difficulty`, `timeWeeks`, `propertyTypes[]`, `roiScore` (0-100), `imageUrl`, `isFeatured`.
- `propertiesTable`: user submissions with `userId` FK to users, `currentValueLakhs`, `renovationBudgetLakhs` (both in **lakhs**), `primaryGoal`, `status` (new → in_review → completed).
- Auth flow: cookie `hv_session` (JWT, 30d). `attachUser` middleware reads it on every request. `requireAuth`/`requireAdmin` guard endpoints. Frontend `AuthProvider` calls `/api/auth/me` once at boot; `<RequireAuth>` and `<RequireAdmin>` wrap protected routes.
- Personalized matching (`/api/properties/:id/recommendations`): filters by `propertyType` membership and `costMin <= budget*100000`, greedy-sorts by ROI, returns up to 8 picks. Falls back to top 3 by ROI if nothing fits.
- The shared `lib/api-client-react/src/custom-fetch.ts` sends `credentials: "include"` so the session cookie travels on every API call (essential — without it the api-server treats requests as anonymous).
- Set `AUTH_SECRET` env var in production. The dev-only fallback secret is in `artifacts/api-server/src/middlewares/auth.ts`.
- Seed images live in `artifacts/property-pro/public/seed/` and are served at `/property-pro/seed/<slug>.png`.

## Demo accounts (seeded)

- Admin: `admin@homevalue.in` / `admin12345`
- User: `riya@homevalue.in` / `riya12345` (has 2 sample properties)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
