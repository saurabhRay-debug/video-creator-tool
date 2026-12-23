#!/bin/zsh
# One command: Flow batch → all clips downloaded → speech timings → edit → preview. (micro-drama fast system, 2026-11-20)
# usage: scripts/flow/flow_ep.sh <episode dir> <batch.txt> "<ref asset 1>" ["<ref 2>" ...]
#   env FLOW_PROJECT = Flow project URL (default: current account's project). Needs edit.mjs + speech.mjs + preview.html in <episode dir>.
# Steps: 1 go to project home (Agent panel) · 2 attach refs · 3 send batch + auto-Approve · 4 poll every 30 s, download every [ID] that is
# ready (720p) into <dir>/clips · 5 stop when all are in or after 12 min, list the ones Flow deleted (policy) so only those get a new prompt
# · 6 speech.mjs on every clip → edit.mjs → open preview.
set -u
cd /Users/a1989/video-gen
D=$1; B=$2; shift 2
P=${FLOW_PROJECT:-https://flow.google.com/u/1/project/ba7de42e-d75b-4982-a803-1f8e00eb8b04}
T=/tmp/flow_ep_$$.png
IDS=($(grep -o '^\[[A-Z0-9]*\]' $B | tr -d '[]'))
echo "▶ ${#IDS} clips: ${IDS[*]}"
node scripts/flow/_goto.mjs "$P" $T >/dev/null 2>&1 || { echo "✗ Flow tab not reachable (Chrome port 9333)"; exit 1; }
node scripts/flow/_agent_on.mjs >/dev/null 2>&1
node scripts/flow/ingredient.mjs "$@" 2>&1 | grep -E 'added|not found'
( node scripts/flow/agent_batches.mjs $B 2>&1 | tail -2 ) & SP=$!; ( sleep 100; pkill -f "agent_batches.mjs $B" ) & wait $SP   # auto-approve on = no Approve button; never let it hang
mkdir -p $D/clips
for i in $(seq 1 24); do
  node -e 'setTimeout(()=>{},30000)'
  MISS=(); for id in $IDS; do [ -f $D/clips/$id.mp4 ] || MISS+=$id; done
  [ ${#MISS} -eq 0 ] && break
  Q720=1 node scripts/flow/dl_search.mjs $D/clips $MISS 2>&1 | grep saved
  echo "  $(date +%T) waiting for: ${MISS[*]}"
done
MISS=(); for id in $IDS; do [ -f $D/clips/$id.mp4 ] || MISS+=$id; done
[ ${#MISS} -gt 0 ] && echo "⚠ not made (probably deleted by Flow policy): ${MISS[*]}: re-send only these with a softer prompt"
cd $D && node speech.mjs $(cd clips && ls *.mp4 | sed 's/\.mp4$//') | tail -n +1 >/dev/null && node edit.mjs && open "http://localhost:8000/$D/preview.html" 2>/dev/null
echo "✓ done: preview open"
