# Megamart POS — v2

A full-stack Point of Sale system built on a **Turborepo + pnpm** monorepo, deployed to **Azure App Service** with **PostgreSQL** and **Azure Key Vault** for secrets.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS |
| Backend | Fastify 4, TypeScript |
| Database | PostgreSQL via Prisma (Azure Flexible Server) |
| Auth | Custom JWT (HS256), keys in Azure Key Vault |
| Infra | Azure App Service B1, Bicep IaC |
| CI/CD | GitHub Actions → Azure Web Apps Deploy |

## Monorepo structure

```
megamart-v2/
├── apps/
│   ├── web/          # Next.js POS UI   (port 3000)
│   └── api/          # Fastify REST API  (port 4000)
├── packages/
│   ├── auth/         # JWT + Key Vault + bcrypt helpers
│   └── db/           # Prisma client + schema + seed
├── infra/
│   ├── main.bicep    # Azure infra (App Service + Postgres + KV access)
│   └── DEPLOY.md     # Step-by-step deployment guide
└── .github/
    └── workflows/    # CI/CD: deploy-web.yml, deploy-api.yml
```

## Local dev

### Prerequisites
- Node.js ≥ 20
- pnpm ≥ 9 (`npm i -g pnpm`)
- Docker (for local Postgres) or a Postgres connection string

### Setup

```bash
# 1. Install all dependencies
pnpm install

# 2. Copy env files
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env

# 3. Edit apps/api/.env — set DATABASE_URL and JWT_SECRET

# 4. Generate Prisma client + migrate
pnpm db:generate
pnpm --filter @megamart/db prisma migrate dev --name init

# 5. Seed sample data
pnpm --filter @megamart/db db:seed

# 6. Start everything
pnpm dev
```

Open http://localhost:3000 — log in with `admin@megamart.local` / `Megamart@123`.

## API routes

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /auth/login | — | Get JWT token |
| GET | /auth/me | cashier+ | Current user |
| GET | /products | cashier+ | List active products |
| POST | /products | manager+ | Create product |
| PATCH | /products/:id/stock | manager+ | Update stock |
| POST | /orders | cashier+ | Create order (debits stock) |
| GET | /orders | manager+ | List orders |
| POST | /orders/:id/void | manager+ | Void order (restores stock) |
| GET | /health | — | Health check |

## Deployment

See [`infra/DEPLOY.md`](infra/DEPLOY.md) for the full Azure deployment guide.

```bash
# Quick deploy (after first-time setup)
git push origin main   # triggers GitHub Actions automatically
```

## Environment variables

### apps/api
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AZURE_KEY_VAULT_URL` | Key Vault URL (prod) |
| `JWT_SECRET` | Signing key override (dev only) |
| `PORT` | API port (default 4000) |
| `WEB_ORIGIN` | CORS origin |

### apps/web
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Fastify API base URL |
