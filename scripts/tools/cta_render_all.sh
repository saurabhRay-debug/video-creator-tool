#!/bin/zsh
# owner 2026-11-28: new CTA (scripts/tools/cta_v3.mjs) in every app ad; AD version ends ON the CTA (nothing after it) → ~/Downloads/Crack UPSC ad/<date>/
set -e
V=/Users/a1989/video-gen/videos; T=/Users/a1989/video-gen/scripts/tools; OUT=~/Downloads/"Crack UPSC ad"/$(date +%d-%m-%Y); mkdir -p "$OUT"
seema() { cd $V/seema-sabziwala/$1; [ -f out/ad_part2_v1.mp4 ] || cp out/ad_part2.mp4 out/ad_part2_v1.mp4
  SONG_AT=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$2) node $T/cta_v3.mjs ADS1 ADS2 ADS3
  ffmpeg -y -v error -i out/$2 -i out/ad_part2.mp4 -filter_complex '[0:v]fps=30,setsar=1[v0];[1:v]fps=30,setsar=1[v1];[0:a]aresample=48000[a0];[1:a]aresample=48000[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a];[a]loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false[ao]' -map '[v]' -map '[ao]' -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/$3"; echo "✓ $3"; }
block() { cd $V/$1; [ -f out/ad_part2_v1.mp4 ] || cp out/ad_part2.mp4 out/ad_part2_v1.mp4
  node $T/cta_v3.mjs ${=2}; node edit.mjs >/dev/null; node $T/edl_ad_end.mjs; node render_final.mjs | tail -1; cp out/$3 "$OUT/$4"; node edit.mjs >/dev/null; echo "✓ $4"; }
seema ep1_ad seema-sabziwala-ep1-ad.mp4 "1 - Seema Madam Ep 1 - App Ad.mp4"
seema ep2_ad seema-sabziwala-ep2-ad.mp4 "2 - Seema Madam Ep 2 - App Ad.mp4"
block seema-sabziwala/ep3 "EAD1 EAD2 EAD3" seema-sabziwala-ep3.mp4 "3 - Seema Madam Ep 3 - App Ad.mp4"
block up-police-app/ep1/v2 "VAD1 VAD2 VAD3" up-police-ep1.mp4 "4 - UP Police App Ad.mp4"
block rail-station-app/ep1 "SAD1 SAD2 SAD3" rail-station-ep1.mp4 "5 - Railway Station App Ad.mp4"
cd "$OUT"; for f in *.mp4; do echo "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" | cut -c1-5)s $f"; done
