# Setup

## Prereqs
- Node.js 20 LTS
- npm
- PostgreSQL (RDS or local)

## API (local)
1. `cd apps/api`
2. `npm install`
3. `cp .env.example .env` and update values
4. `npm run dev`

Health check: `http://localhost:3000/health`
