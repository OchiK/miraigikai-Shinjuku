#!/bin/sh
# Offline; run from a scratch directory outside the worktree.
set -eu
ROOT="$(cd "$1" && pwd)"
OUT="${2:-$ROOT/docs/verification/20261221_1800_claim-ledger-r8-4-giin.csv}"
TOOLS="$ROOT/docs/verification/tools/r8_4"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT HUP INT TERM
export PYTHONDONTWRITEBYTECODE=1
(cd "$ROOT/packages/seed" && pnpm exec node --import tsx "$TOOLS/dump_giin.ts" "$WORK/contents.json")
python3 "$TOOLS/ledger_build.py" "$WORK/contents.json" "$WORK/ledger.csv" spec_giin
python3 "$TOOLS/numcheck.py" "$WORK/contents.json" spec_giin
python3 "$TOOLS/datecheck.py" "$WORK/contents.json" spec_giin
cp "$WORK/ledger.csv" "$OUT"
