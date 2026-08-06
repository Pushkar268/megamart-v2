# Megamart Management Application

Monorepo for the Megamart POS / retail management app.

## Structure
- `apps/api` — Backend API (NestJS + PostgreSQL + Prisma)
- `apps/web` — Frontend (React + Vite)
- `docs` — Setup, deployment, and CI/CD notes
- `skills/secure-web-app` — EAES secure engineering skill (290 policies)
- `AGENTS.md` — Project profile for AI-assisted development
- `.github/workflows` — CI + Stage/Prod deploy pipelines

## Quick Start (local)
1. Install Node.js 20 LTS
2. Follow [docs/SETUP.md](docs/SETUP.md) (API + web + smoke path)

## CI/CD
See [docs/CICD.md](docs/CICD.md): develop → Stage → UAT approval on GitHub → Prod.
