# EC2 Deployment

## Prereqs
- Node.js 20 LTS
- PM2
- PostgreSQL reachable from the instance
- Nginx (recommended) for TLS termination

## API on EC2
1. Copy `apps/api` to `/opt/megamart/api`
2. Copy `.env.example` → `.env` and set production values:
   - `NODE_ENV=production`
   - `DATABASE_URL=...`
   - `JWT_SECRET=` strong random secret (required; weak/default secret refuses to boot)
   - `JWT_EXPIRES_IN=8h`
   - `CORS_ORIGINS=https://your-app-domain`
   - `LOGIN_RATE_MAX` / `LOGIN_RATE_WINDOW_MS` as needed
3. Build and run:
   ```bash
   cd /opt/megamart/api
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npm run build
   pm2 start dist/main.js --name megamart-api
   pm2 save
   ```
4. Health check: `curl -s http://127.0.0.1:3000/health` → `{ "status": "ok" }`

## Web (static)
1. Build `apps/web` with `VITE_API_BASE_URL` pointing at your public API path (e.g. `/api`)
2. Serve `dist/` via Nginx
3. Proxy `/api` → `http://127.0.0.1:3000`

## Nginx / TLS checklist
- Terminate HTTPS on Nginx; set HSTS there
- Proxy only needed methods; do not expose Node port publicly
- Forward `Authorization` and `Idempotency-Key`
- Separate stage vs prod env files; never commit `.env`

## Rollback
- `pm2 restart megamart-api` after restoring previous `dist/` or git tag
- Keep DB migrations forward-only; restore from snapshot if a migration must be undone

## Smoke after deploy
1. `GET /health`
2. `POST /auth/login` with a known user
3. `GET /users/me/access` with Bearer token
4. Create a tiny sale in staging and confirm stock decrements
