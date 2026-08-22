#!/usr/bin/env bash
# Prepare a deploy folder from CI artifacts.
#
# apps/api has no workspace:* dependencies (verified: it only depends on
# plain npm packages), so it can be installed standalone on the target host
# without needing the monorepo's root package.json/pnpm-lock.yaml at all —
# simpler and more robust than trying to reproduce the whole workspace on
# a single EC2 box.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ARTIFACTS="${1:-$ROOT/artifacts}"
OUT="${2:-$ROOT/deploy}"

rm -rf "$OUT"
mkdir -p "$OUT/apps/api" "$OUT/apps/web"

cp "$ROOT/scripts/remote-deploy.sh" "$OUT/"
chmod +x "$OUT/remote-deploy.sh"

# API
cp -R "$ARTIFACTS/api-dist/dist" "$OUT/apps/api/"
cp -R "$ARTIFACTS/api-dist/prisma" "$OUT/apps/api/"
cp "$ARTIFACTS/api-dist/package.json" "$OUT/apps/api/"

# Web static files (already built)
cp -R "$ARTIFACTS/web-dist/." "$OUT/apps/web/"

echo "Deploy package ready at $OUT"
