name: Deploy API → Azure App Service

on:
  push:
    branches: [main]
    paths:
      - 'apps/api/**'
      - 'packages/**'
      - 'pnpm-workspace.yaml'
      - 'package.json'
      - '.github/workflows/deploy-api.yml'

env:
  NODE_VERSION: '20'
  PNPM_VERSION: '9'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    environment: production

    steps:
      # ── Checkout ──────────────────────────────────────────────────────────
      - name: Checkout
        uses: actions/checkout@v4

      # ── pnpm + Node ───────────────────────────────────────────────────────
      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'

      # ── Install dependencies ───────────────────────────────────────────────
      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      # ── Generate Prisma client ─────────────────────────────────────────────
      - name: Generate Prisma client
        run: pnpm --filter @megamart/db prisma generate

      # ── Build NestJS API ───────────────────────────────────────────────────
      - name: Build API
        run: pnpm --filter megamart-api build
        # Equivalent to: cd apps/api && nest build
        # Output lands in apps/api/dist/

      # ── Assemble deployment package ────────────────────────────────────────
      # Azure App Service needs: dist/, node_modules/, package.json
      # We copy only production deps to keep the zip small.
      - name: Assemble deploy package
        run: |
          cd apps/api

          # Install only production dependencies into a clean folder
          mkdir -p deploy
          cp -r dist deploy/
          cp package.json deploy/

          # Copy Prisma client (needed at runtime)
          mkdir -p deploy/node_modules
          cp -r node_modules/@prisma deploy/node_modules/ 2>/dev/null || true
          cp -r node_modules/.prisma deploy/node_modules/ 2>/dev/null || true

          # Copy shared packages built output (if any)
          cp -r ../../node_modules deploy/node_modules_root 2>/dev/null || true

          # Install prod deps inside deploy/
          cd deploy
          npm install --omit=dev --ignore-scripts

      # ── Zip ───────────────────────────────────────────────────────────────
      - name: Zip deployment package
        run: |
          cd apps/api/deploy
          zip -r /tmp/api-deploy.zip . --exclude "*.map"

      # ── Run migrations (optional — remove if you run these manually) ───────
      - name: Run DB migrations
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
        run: pnpm --filter @megamart/db prisma migrate deploy

      # ── Login to Azure ────────────────────────────────────────────────────
      - name: Azure login
        uses: azure/login@v2
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}

      # ── Deploy to App Service ─────────────────────────────────────────────
      - name: Deploy to Azure App Service
        uses: azure/webapps-deploy@v3
        with:
          app-name: ${{ secrets.API_APP_NAME }}
          package: /tmp/api-deploy.zip
          startup-command: node dist/main.js

      # ── Logout ────────────────────────────────────────────────────────────
      - name: Azure logout
        if: always()
        run: az logout
