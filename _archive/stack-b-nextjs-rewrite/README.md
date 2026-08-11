# Archived: Next.js / Fastify rewrite ("Stack B")

This directory holds code that was merged into `main` via PRs #9–#11
(`feat/initial-scaffold`, `feat/azure-infra`, `feat/azure-keyvault-auth`) as a
parallel rewrite of the working application: a Next.js 14 App Router frontend
(`web/app`), a Fastify backend (`api/index.ts`, `api/routes/`), and a second,
simpler Prisma schema (`packages-db`) with its own auth helper library
(`packages-auth`).

It was moved here rather than deleted because:

- It is real, working code (the order-creation flow in particular is
  correctly transactional) — not a stub.
- It was never finished: no inventory, purchase orders, suppliers,
  customers, reports, or user/RBAC administration exist in this stack.
- It was coexisting in the *same* directories as the working NestJS/Vite
  application, silently breaking both builds (see the tsconfig/package.json
  regressions this caused, fixed in the same change that created this
  archive).
- `packages-db`'s Prisma schema has never been migrated against any
  database.
- `next@14.2.5` currently carries a **critical** authorization-bypass
  advisory (Next.js Middleware) — this code must not be reactivated as-is
  without a dependency upgrade and a fresh security review.

**Do not import from this directory into the active application.** If this
direction is revived, treat it as a deliberate, separate project decision —
not something to silently re-wire back in.
