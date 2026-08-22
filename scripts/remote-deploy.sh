#!/usr/bin/env bash
# Runs on the target EC2 host after rsync.
# Usage: remote-deploy.sh <DEPLOY_PATH> <PM2_APP_NAME>
set -euo pipefail

DEPLOY_PATH="${1:?Deploy path required}"
PM2_NAME="${2:-megamart-api}"

cd "$DEPLOY_PATH/apps/api"

echo "==> Installing API production dependencies"
npm install --omit=dev --no-audit --no-fund

echo "==> Prisma generate + migrate"
npx prisma generate
npx prisma migrate deploy

cd "$DEPLOY_PATH"

if pm2 describe "$PM2_NAME" >/dev/null 2>&1; then
  echo "==> Reloading PM2 app: $PM2_NAME"
  pm2 reload "$PM2_NAME" --update-env
else
  echo "==> Starting PM2 app: $PM2_NAME"
  # Script path is resolved relative to --cwd, so it must be dist/main.js
  # here, not apps/api/dist/main.js (that duplicated the apps/api segment).
  pm2 start dist/main.js --name "$PM2_NAME" --cwd "$DEPLOY_PATH/apps/api"
fi

pm2 save

echo "==> Reloading Nginx (in case config changed)"
sudo systemctl reload nginx || true

echo "==> Local health check"
sleep 2
curl -fsS "http://127.0.0.1:${PORT:-3000}/health" || true

echo "==> Deploy finished: $PM2_NAME"
