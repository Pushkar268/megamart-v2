#!/usr/bin/env bash
# push-to-github.sh
# Pushes code to GitHub — main gets a clean base commit, then the scaffold
# goes on feat/initial-scaffold so a PR can be raised.
#
# Usage:
#   cd /path/to/megamart-v2
#   bash push-to-github.sh
#
# Requirements:
#   - git installed
#   - GitHub credentials configured (gh auth login, SSH key, or HTTPS token)

set -e

REMOTE="https://github.com/Pushkar268/megamart-v2.git"
BASE_BRANCH="main"
FEATURE_BRANCH="feat/initial-scaffold"

echo "==> Initialising git repo..."
git init -b "$BASE_BRANCH"

echo "==> Setting remote origin..."
git remote add origin "$REMOTE" 2>/dev/null || git remote set-url origin "$REMOTE"

# ── Step 1: push an empty base to main ──────────────────────────
echo "==> Creating empty base commit on $BASE_BRANCH..."
git commit --allow-empty -m "chore: init repo"
git push -u origin "$BASE_BRANCH"

# ── Step 2: create feature branch with all scaffold files ────────
echo "==> Switching to $FEATURE_BRANCH..."
git checkout -b "$FEATURE_BRANCH"

echo "==> Staging all files..."
git add -A

echo "==> Creating scaffold commit..."
git commit -m "feat: Megamart POS monorepo initial scaffold

## What's included

### apps/web — Next.js 14 POS UI
- Login page with JWT session (httpOnly cookie)
- /pos split-screen: product grid + cart
- Product search, category filter, keyboard shortcut (/)
- Cart with qty controls, discount %, 5% GST calc
- Checkout modal: Cash / Card / UPI / Wallet
- Print-ready receipt with 'New Order' flow
- Next.js middleware auth guard

### apps/api — Fastify 4 REST API
- POST /auth/login, GET /auth/me
- GET/POST /products, PATCH /products/:id/stock
- POST /orders (atomic: creates order + debits stock)
- GET /orders, POST /orders/:id/void (restores stock)
- GET /health

### packages/auth
- JWT HS256 sign/verify via jose
- Azure Key Vault secret retrieval (DefaultAzureCredential)
- bcrypt password helpers
- Fastify requireAuth / requireRole middleware

### packages/db
- Prisma schema: User, Session, Product, Category, Order, OrderItem
- Azure PostgreSQL Flexible Server compatible
- Dev seed with admin user + sample products

### infra/
- Bicep: App Service Plan B1, web + api App Services, Postgres B1ms
- Managed Identity on API app for Key Vault access
- main.bicepparam for environment config

### .github/workflows/
- deploy-web.yml: builds Next.js standalone → Azure App Service
- deploy-api.yml: compiles TS → zips → Azure App Service
- Both trigger on push to main (path-filtered)

Closes #0"

echo "==> Pushing $FEATURE_BRANCH..."
git push -u origin "$FEATURE_BRANCH"

echo ""
echo "✅  Done! Branch '$FEATURE_BRANCH' pushed."
echo ""
echo "    Create PR at:"
echo "    https://github.com/Pushkar268/megamart-v2/compare/main...$FEATURE_BRANCH"
