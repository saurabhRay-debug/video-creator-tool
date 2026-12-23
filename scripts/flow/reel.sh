#!/bin/zsh
# ONE command per Flow batch (owner 2026-11-26: "system banao, galti na ho, turant do"):
#   ELEVENLABS_API_KEY=… scripts/flow/reel.sh <ep dir> <batch.txt>
# 1 Flow tab to front + Agent on · 2 send_safe · 3 approve ONLY the prompt whose cost line names this batch's clip count
# 4 every 45 s download each finished [ID] the moment it is ready (no blind 5-min wait) · 5 Scribe transcript + 3-frame gaze sheet
# per clip (qa/<id>.txt, qa/g_<id>.jpg, qa/gaze.jpg) · 6 compose_block.mjs if the dir has one · 7 speech + edit · 8 open the preview.
# Refs must already be uploaded in the open project (upload.mjs; a new account asks the owner for "I agree" once).
set -u
cd /Users/a1989/video-gen
D=$1; B=$2
IDS=($(grep -o '^\[[A-Z0-9]*\]' $B | tr -d '[]')); N=${#IDS}
mkdir -p $D/clips $D/qa
echo "▶ $N clips: ${IDS[*]}"
if [ -z "${SKIP_SEND:-}" ]; then   # SKIP_SEND=1: batch already sent + approved → only download / check / edit
scripts/flow/_front.sh >/dev/null 2>&1
node scripts/flow/_agent_on.mjs /tmp/reel_agent.png >/dev/null 2>&1
node scripts/flow/send_safe.mjs $B || { echo "✗ send failed"; exit 1; }
for i in $(seq 1 18); do
  node -e 'setTimeout(()=>{},10000)'
  R=$(node scripts/flow/_approve_any.mjs 2>&1)
  case "$R" in "approved"*" $N video"*) echo "✓ $R"; break;; esac
done
fi
for i in $(seq 1 ${MAXI:-40}); do
  MISS=(); for id in $IDS; do [ -f $D/clips/$id.mp4 ] || MISS+=$id; done
  [ ${#MISS} -eq 0 ] && break
  node -e 'setTimeout(()=>{},45000)'
  node -e 'console.log(JSON.stringify(process.argv.slice(1).map(id=>({id,match:`[${id}]`}))))' $MISS > $D/qa/_map.json
  scripts/flow/_front.sh >/dev/null 2>&1
  node scripts/flow/fetch_videos_detail.mjs $D/clips $D/qa/_map.json 2>&1 | grep -E '^saved|saved ' | sed "s/^/  $(date +%T) /"
done
cd $D
for c in $IDS; do [ -f clips/$c.mp4 ] || { echo "⚠ MISSING $c (Flow deleted / not done)"; continue; }
  ( ffmpeg -v error -y -i clips/$c.mp4 -vn -c:a aac qa/$c.m4a && node /Users/a1989/video-gen/scripts/tools/stt.mjs qa/$c.m4a qa/$c.stt.json > qa/$c.txt 2>&1
    ffmpeg -v error -y -i clips/$c.mp4 -vf "select='eq(n\,45)+eq(n\,105)+eq(n\,165)',scale=300:-1,tile=3x1" -frames:v 1 qa/g_$c.jpg ) &
done; wait
for c in $IDS; do [ -f qa/$c.txt ] && echo "$c: $(tr '\n' ' ' < qa/$c.txt)"; done
G=(); for c in $IDS; do [ -f qa/g_$c.jpg ] && [ "$(ffprobe -v error -show_entries stream=width -of csv=p=0 clips/$c.mp4)" -lt 1000 ] && G+=(-i qa/g_$c.jpg); done
[ ${#G} -gt 2 ] && ffmpeg -v error -y $G -filter_complex vstack=$(( ${#G} / 2 )) qa/gaze.jpg && echo "gaze sheet: $D/qa/gaze.jpg"
[ -f compose_block.mjs ] && node compose_block.mjs 2>&1 | tail -1
node speech.mjs $(cd clips && ls *.mp4 | sed 's/\.mp4$//') >/dev/null
node edit.mjs
open "http://localhost:8000/$D/preview.html?v=$RANDOM"
