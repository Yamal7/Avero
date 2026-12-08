#!/usr/bin/env bash
# Start agenta: Docker, potem lokalny Supabase. supabase start kończy się, gdy stos działa.
set -euo pipefail
cd "$(dirname "$0")/.."
bash .cursor/ensure-docker.sh
exec pnpm exec supabase start -x studio,imgproxy,logflare,vector,edge-runtime,supavisor
