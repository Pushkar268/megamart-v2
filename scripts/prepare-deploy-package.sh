#!/usr/bin/env bash
# Prepare a deploy folder from CI artifacts.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ARTIFACTS="${1:-$ROOT/artifacts}"
OUT="${2:-$ROOT/deploy}"

rm -rf "$OUT"
mkdir -p "$OUT/apps/api" "$OUT/apps/web"

cp "$ROOT/package.json" "$ROOT/package-lock.json" "$OUT/"
cp "$ROOT/scripts/remote-deploy.sh" "$OUT/"
chmod +x "$OUT/remote-deploy.sh"

# API
cp -R "$ARTIFACTS/api-dist/dist" "$OUT/apps/api/"
cp -R "$ARTIFACTS/api-dist/prisma" "$OUT/apps/api/"
cp "$ARTIFACTS/api-dist/package.json" "$OUT/apps/api/"
cp "$ARTIFACTS/api-dist/nest-cli.json" "$OUT/apps/api/" 2>/dev/null || true
cp "$ARTIFACTS/api-dist/tsconfig.json" "$OUT/apps/api/" 2>/dev/null || true

# Web static files (already built)
cp -R "$ARTIFACTS/web-dist/." "$OUT/apps/web/"

echo "Deploy package ready at $OUT"
