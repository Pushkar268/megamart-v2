# Setup

## Prereqs

- Node.js 20 LTS
- npm
- PostgreSQL (local or RDS)

Standards: see root [`AGENTS.md`](../AGENTS.md) and skill [`skills/secure-web-app`](../skills/secure-web-app/).

## Source of truth

- API: `apps/api` (NestJS + Prisma)
- Web: `apps/web` (React + Vite)

## API (local)

```bash
cd apps/api
npm install
cp .env.example .env   # set DATABASE_URL and JWT_SECRET
npx prisma generate
npx prisma migrate deploy   # or migrate dev if developing schema
npm run dev
```

- Health: `GET http://localhost:3000/health` → `{ "status": "ok" }`
- Default port: `3000` (`PORT` in `.env`)
- CORS: set `CORS_ORIGINS` (comma-separated). Local Vite origins are the default if unset.

## Web (local)

```bash
cd apps/web
npm install
cp .env.example .env   # VITE_API_BASE_URL=/api
npm run dev
```

- App: `http://localhost:5173`
- Vite proxies `/api/*` → `http://localhost:3000/*` (see `vite.config.ts`)

## Smoke path (Phase 0)

Run API and web, then:

1. **Health**

   ```bash
   curl -s http://localhost:3000/health
   ```

2. **Login** (replace credentials with a seeded user)

   ```bash
   curl -s -X POST http://localhost:3000/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"email":"YOUR_EMAIL","password":"YOUR_PASSWORD"}'
   ```

   Expect JSON with `accessToken` and `user`. After ~20 failed attempts from the same IP/email you receive `429`.

3. **Authenticated call**

   ```bash
   TOKEN='paste_access_token'
   curl -s http://localhost:3000/users/me/access \
     -H "Authorization: Bearer $TOKEN"
   ```

4. In the browser: open `/login`, sign in, confirm redirect into the app shell.

## Auth notes (Phase 1)

- JWT lifetime: `JWT_EXPIRES_IN` (default `8h`)
- Login rate limit: `LOGIN_RATE_MAX` / `LOGIN_RATE_WINDOW_MS`
- User list/create responses never include `passwordHash`
- Change-password requires a letter + number and min length 8

## Tests (Phase 6)

```bash
cd apps/api
npm test
```

Covers: role deny paths, login generic errors / inactive users, login rate limit, report date-range validation.

## Definition of Done (ship checklist)

- [ ] SEC: authn/authz on mutating routes; no secrets in repo/logs
- [ ] Correct: smoke path passes (health → login → me/access → one domain action)
- [ ] Tested: `npm test` in `apps/api` green
- [ ] Observability: request logs present; bodies scrubbed of password/token fields
- [ ] Deploy: `.env` production values set; `/health` OK behind Nginx/TLS
- [ ] Rollback path known (PM2 + previous build artifact)

## Security notes (SEC)

- Never commit `.env` (gitignored). Use `.env.example` only.
- Production requires a strong `JWT_SECRET` (API refuses default secret when `NODE_ENV=production`).
- Login form does not prefill credentials.
- Global ValidationPipe: whitelist + forbidNonWhitelisted.
- Baseline security headers set in API; put HSTS/CSP on Nginx in production.
- Structured HTTP logs redact password/token/secret fields (SEC-030).

## Nested `megamart/` folder

Ignore for day-to-day work. Use root `apps/api` and `apps/web` only.
