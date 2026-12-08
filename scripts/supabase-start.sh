#!/usr/bin/env bash
# Trzy próby startu. W CI porty 55322 i 55324 bywają zajęte przez poprzedni przebieg.
set -euo pipefail
cd "$(dirname "$0")/.."
for _ in 1 2 3; do
  if pnpm exec supabase start -x studio,imgproxy,logflare,vector,edge-runtime,supavisor; then
    exit 0
  fi
  pnpm exec supabase stop --no-backup || true
  sleep 15
done
echo "supabase start nie wstał po 3 próbach" >&2
exit 1
