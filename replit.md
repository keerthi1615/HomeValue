# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Artifacts

- **`artifacts/property-pro`** (web, `/property-pro/`) — **Aangan Property Pro**: full-stack platform helping Indian middle-class homeowners boost residential property value. Public site shows curated enhancement ideas and accepts property submissions for personalized reports; admin portal at `/property-pro/admin` manages recommendations and incoming property submissions. Money in lakhs (₹), areas in carpet sqft, BHK config. No emojis.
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
- **Build**: esbuild (CJS bundle)
- **Frontend**: React 19, Vite 7, Tailwind, shadcn/ui, wouter, TanStack Query, Recharts

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/scripts run seed:property-pro` — seed Property Pro recommendations + sample properties (idempotent: skips if data already exists)

## Property Pro – Domain Notes

- `recommendationsTable`: catalog of property improvements (kitchen, lighting, painting, etc.) with `costMin`/`costMax` in **rupees**, `valueUpliftPercent`, `difficulty`, `timeWeeks`, `propertyTypes[]`, `roiScore` (0-100), `imageUrl`, `isFeatured`.
- `propertiesTable`: user submissions with `currentValueLakhs`, `renovationBudgetLakhs` (both in **lakhs**), `primaryGoal`, `status` (new → in_review → completed).
- Personalized matching (`/api/properties/:id/recommendations`): filters by `propertyType` membership (or `any`/empty) and `costMin <= budget*100000`, greedy-sorts by ROI, returns up to 8 picks. Falls back to top 3 by ROI if nothing fits the budget.
- Admin section is unauthenticated for this build; gate later if needed.
- Seed images live in `artifacts/property-pro/public/seed/` and are served at `/property-pro/seed/<slug>.png`.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
