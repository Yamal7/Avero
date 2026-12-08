#!/usr/bin/env bash
# Vercel: kod 0 pomija wdrożenie, kod 1 je uruchamia.
# Pomijamy commit, który zmienia tylko docs/, design/, output/ albo tmp/.
set -euo pipefail
if ! git rev-parse --verify HEAD^ >/dev/null 2>&1; then
  exit 1
fi
if git diff --quiet HEAD^ HEAD -- . ':(exclude)docs' ':(exclude)design' ':(exclude)output' ':(exclude)tmp'; then
  exit 0
fi
exit 1
