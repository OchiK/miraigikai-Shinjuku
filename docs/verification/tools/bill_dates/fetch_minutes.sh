#!/bin/sh
# 会議録検索システムから、extract.py が読む会議録を保存する。使い方: fetch_minutes.sh <raw-json-dir>
# 保存済みのファイルは取り直さない。環境建設委員会の10月分が公開されたら council_id を足す。
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
councils=$(sed -n '/^PLENARY/,/^BILL/p' "$here/extract.py" | grep -oE '\b3[0-9]{3}\b' | sort -u)
[ -n "$councils" ] || { echo "council_id が読めない" >&2; exit 1; }
mkdir -p "$1"
cd "$1"
api=https://ssp.kaigiroku.net/dnp/search/minutes
for c in $councils; do
  [ -s "s$c.json" ] || curl -sf -X POST "$api/get_schedule" -d "tenant_id=211&council_id=$c" -o "s$c.json"
  for s in $(python3 -I -c 'import json,sys; print(*[x["schedule_id"] for x in json.load(open(sys.argv[1]))["council_schedules"]])' "s$c.json"); do
    [ -s "m$c-$s.json" ] || curl -sf -X POST "$api/get_minute" -d "tenant_id=211&council_id=$c&schedule_id=$s" -o "m$c-$s.json"
    sleep 0.3
  done
done
