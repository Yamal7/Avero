#!/usr/bin/env bash
# Vercel: kod 0 pomija wdrożenie, kod 1 je uruchamia.
# Pomijamy commit, który zmienia tylko dokumentację albo konfigurację agentów.
set -euo pipefail
if ! git rev-parse --verify HEAD^ >/dev/null 2>&1; then
  exit 1
fi
if git diff --quiet HEAD^ HEAD -- . \
  ':(exclude)docs' \
  ':(exclude)design' \
  ':(exclude)output' \
  ':(exclude)tmp' \
  ':(exclude).github' \
  ':(exclude).cursor' \
  ':(exclude).claude' \
  ':(exclude)rdzen' \
  ':(exclude)AGENTS.md' \
  ':(exclude)CLAUDE.md' \
  ':(exclude)README.md'
then
  exit 0
fi
exit 1
