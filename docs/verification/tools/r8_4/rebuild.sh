#!/bin/sh
# Run from any scratch directory. Never write into the frozen source directory.
set -eu
ROOT="$(cd "$1" && pwd)"
OUT="${2:-$ROOT/docs/verification/20261202_1500_claim-ledger-r8-4.csv}"
TOOLS="$ROOT/docs/verification/tools/r8_4"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT HUP INT TERM
export PYTHONDONTWRITEBYTECODE=1
SPECS="spec_a spec_b spec_c spec_d"
(cd "$ROOT/packages/seed" && pnpm exec node --import tsx "$TOOLS/dump.ts" "$WORK/contents.json")
python3 "$TOOLS/ledger_build.py" "$WORK/contents.json" "$WORK/ledger.csv" $SPECS
python3 "$TOOLS/numcheck.py" "$WORK/contents.json" $SPECS
python3 "$TOOLS/datecheck.py" "$WORK/contents.json" $SPECS
cp "$WORK/ledger.csv" "$OUT"
