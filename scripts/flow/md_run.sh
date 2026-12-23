#!/bin/zsh
# Micro-drama fast runner v2 (2026-11-25). ONE command per batch:
#   scripts/flow/md_run.sh <episode dir> <batch.txt> <ref name> [<ref name> ...]
# 1 Flow Agent on · 2 attach refs (project media named like the ref) · 3 send_safe (no Backspace ever) · 4 auto-Approve the cost
# · 5 every 45 s download each finished [ID] at 720p into <dir>/clips (fetch_videos_detail) · 6 stop when all are in, or after
# 15 min, and list the missing ones (= Flow policy deletes → resend only those) · 7 QA: black-bar check + one contact sheet per
# clip in <dir>/qa (look at them for burned-in text before the preview).
set -u
cd /Users/a1989/video-gen
D=$1; B=$2; shift 2
IDS=($(grep -o '^\[[A-Z0-9]*\]' $B | tr -d '[]'))
echo "▶ ${#IDS} clips: ${IDS[*]}"
mkdir -p $D/clips $D/qa
node scripts/flow/_agent_on.mjs /tmp/md_agent.png >/dev/null 2>&1
[ $# -gt 0 ] && node scripts/flow/ingredient.mjs "$@" 2>&1 | grep -E 'added|not found'
node scripts/flow/send_safe.mjs $B || { echo "✗ send failed (see message above)"; exit 1; }
for i in $(seq 1 20); do
  node -e 'setTimeout(()=>{},45000)'
  node scripts/flow/_approve_any.mjs >/dev/null 2>&1
  MISS=(); for id in $IDS; do [ -f $D/clips/$id.mp4 ] || MISS+=$id; done
  [ ${#MISS} -eq 0 ] && break
  node -e 'const ids=process.argv.slice(1);console.log(JSON.stringify(ids.map(id=>({id,match:`[${id}]`}))))' $MISS > $D/qa/_map.json
  echo "  $(date +%T) $(node scripts/flow/_pending.mjs 2>/dev/null) · waiting for: ${MISS[*]}"
  scripts/flow/_front.sh; node scripts/flow/fetch_videos_detail.mjs $D/clips $D/qa/_map.json 2>&1 | grep -E '^saved|saved ' | sed 's/^/  /'
done
MISS=(); for id in $IDS; do [ -f $D/clips/$id.mp4 ] || MISS+=$id; done
[ ${#MISS} -gt 0 ] && echo "⚠ not made (Flow deleted / still pending): ${MISS[*]}"
for id in $IDS; do
  f=$D/clips/$id.mp4; [ -f $f ] || continue
  crop=$(ffmpeg -v info -i $f -vf cropdetect=24:2:0 -f null - 2>&1 | grep -o 'crop=[0-9:]*' | tail -1)
  ffmpeg -v error -y -i $f -vf "fps=1,scale=240:-1,tile=8x1" -frames:v 1 $D/qa/$id.jpg
  echo "  $id $crop"
done
echo "✓ done · sheets in $D/qa (check text), crop != 720:1280 means black bars"
