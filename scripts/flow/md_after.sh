#!/bin/zsh
# Micro-drama step 2 (owner approved + "ban gaya"): ONE command → download every [ID] of the batch (720p), Scribe transcript of
# every clip in parallel (qa/<id>.txt = who said what, catches repeats / wrong speaker), 1-fps sheets, speech timings, optional
# ad-block compose, edit, open preview.  usage: scripts/flow/md_after.sh <episode dir> <batch.txt> [compose script]
# needs env ELEVENLABS_API_KEY (Scribe). Prints every transcript so the check is one read.
set -u
cd /Users/a1989/video-gen
D=$1; B=$2; CMP=${3:-}
IDS=($(grep -o '^\[[A-Z0-9]*\]' $B | tr -d '[]'))
mkdir -p $D/clips $D/qa
scripts/flow/_front.sh
node -e 'console.log(JSON.stringify(process.argv.slice(1).map(id=>({id,match:`[${id}]`}))))' $IDS > $D/qa/_map.json
node scripts/flow/fetch_videos_detail.mjs $D/clips $D/qa/_map.json 2>&1 | grep -c saved | sed 's/^/downloaded /'
cd $D
for c in $IDS; do [ -f clips/$c.mp4 ] || { echo "MISSING $c"; continue; }
  ( ffmpeg -v error -y -i clips/$c.mp4 -vn -c:a aac qa/$c.m4a && node /Users/a1989/video-gen/scripts/tools/stt.mjs qa/$c.m4a qa/$c.stt.json > qa/$c.txt 2>&1
    ffmpeg -v error -y -i clips/$c.mp4 -vf "fps=1,scale=200:-1,tile=8x1" -frames:v 1 qa/$c.jpg ) &
done; wait
for c in $IDS; do [ -f qa/$c.txt ] && echo "$c $(ffprobe -v error -show_entries stream=width,height -of csv=p=0 clips/$c.mp4 | head -1): $(tr '\n' ' ' < qa/$c.txt)"; done
[ -n "$CMP" ] && node $CMP | tail -1
node speech.mjs $(cd clips && ls *.mp4 | sed 's/\.mp4$//') >/dev/null
node edit.mjs
open "http://localhost:8000/$D/preview.html?v=$RANDOM"
