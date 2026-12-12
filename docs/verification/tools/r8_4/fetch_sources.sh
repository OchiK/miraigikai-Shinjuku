#!/bin/sh
# Live refresh for release monitoring. Explicit scratch destination is required.
# Never point this at the frozen backup. Rebuild does not call this script.
# SUB/SES DRIFT is expected after 2026-12-11: the ledger cites the 12-02 snapshots.
# Keep those pins even when checking the updated live pages for release monitoring.
set -eu
DEST="$1"
if [ -e "$DEST" ]; then
  echo "Destination must not exist: $DEST" >&2
  exit 1
fi
mkdir -p "$DEST"
python3 - "$DEST" "$(dirname "$0")" <<'PY'
import hashlib
from pathlib import Path
import subprocess
import sys
sys.path.insert(0,sys.argv[2])
from sources import SOURCES
out=Path(sys.argv[1]); seen=set(); drift=[]
for key,(url,name,expected) in SOURCES.items():
    if url in seen: continue
    seen.add(url)
    path=out/(name+('.pdf' if url.endswith('.pdf') else '.html'))
    subprocess.run(['curl','--fail','--location','--silent','--show-error',url,'-o',str(path)],check=True)
    actual=hashlib.sha256(path.read_bytes()).hexdigest()
    print(actual,path.name,'MATCH' if actual==expected else 'DRIFT')
    if actual!=expected: drift.append(key)
if drift: sys.exit('Source drift; review required: '+', '.join(drift))
PY
