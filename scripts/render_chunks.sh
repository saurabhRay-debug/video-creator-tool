#!/bin/bash
# Render a video in restartable chunks (each chunk its own Chrome), then join and mux.
# Usage: bash scripts/render_chunks.sh <slug under videos/> <final name> [chunks=8] [parallel=4]
# A chunk that dies (e.g. ffmpeg killed) is retried up to 3 times; finished chunks are kept.
cd "$(dirname "$0")/.." ; export PATH=~/.local/bin:$PATH
SLUG=$1; NAME=$2; N=${3:-8}; P=${4:-4}; D=videos/$SLUG; mkdir -p $D/out
DUR=$(node -e "const b=require('./$D/beats.json');console.log((b.at(-1).end+1.2).toFixed(3))")
run() { i=$1; a=$(node -e "console.log(($DUR*$i/$N).toFixed(3))"); b=$(node -e "console.log(($DUR*($i+1)/$N).toFixed(3))")
  for try in 1 2 3; do [ -s $D/out/part_$i.mp4 ] && return 0
    node render.mjs $SLUG --range $a,$b --out part_$i.tmp.mp4 > $D/out/part_$i.log 2>&1 && mv $D/out/part_$i.tmp.mp4 $D/out/part_$i.mp4 && echo "$SLUG part $i/$N done" && return 0
    echo "$SLUG part $i failed (try $try)"; done; return 1; }
export -f run; export SLUG N D DUR
seq 0 $((N-1)) | xargs -P $P -I{} bash -c 'run {}'
for i in $(seq 0 $((N-1))); do [ -s $D/out/part_$i.mp4 ] || { echo "$SLUG MISSING part $i"; exit 1; }; echo "file 'part_$i.mp4'"; done > $D/out/parts.txt
(cd $D/out && ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy video_silent.mp4) || exit 1
(cd $D && ffmpeg -v error -y -i out/video_silent.mp4 -i mix.m4a -map 0:v -map 1:a -c:v copy -af "apad,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/$NAME.mp4) && echo "$SLUG DONE out/$NAME.mp4"
