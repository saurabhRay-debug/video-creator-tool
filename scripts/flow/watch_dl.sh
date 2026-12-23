#!/bin/bash
# Auto-download: repeat fetch_list_id until <count> files with <prefix> exist in <dir> (or max rounds). bash scripts/flow/watch_dl.sh <dir> <prefix> <count>
D=$1; P=$2; N=$3
for r in $(seq 1 40); do
  node scripts/flow/fetch_list_id.mjs "$D" "$P" 2>&1 | grep -E "saved|pending" | tail -3
  H=$(ls "$D" | grep -c "^$P"); echo "round $r: $H/$N"
  [ "$H" -ge "$N" ] && break; sleep 60
done
