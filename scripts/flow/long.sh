#!/bin/zsh
# ONE command for long-video Flow batches (owner 2026-12-03: "fast download, no confusion, no mistakes"):
#   zsh scripts/flow/long.sh <ep dir> <batch.txt>          send + approve + download + 1080p + check sheet
#   SKIP_SEND=1 zsh scripts/flow/long.sh <ep dir> <batch>  batch already sent → only download/check
#   zsh scripts/flow/long.sh <ep dir> b1.txt b2.txt b3.txt   several batches: sends them one after another, then ONE download loop for all
# Steps: 1 kill stray download/send loops (one script on the Flow tab at a time) · 2 Flow tab to front, Agent on
#        3 send_safe (no Backspace/Select-all) · 4 approve ONLY the prompt whose cost line names this batch's clip count
#        5 get_clips.mjs every 30 s for all missing ids; the Flow caption is matched to the prompts (BATCH=) so a mixed-up file
#          is saved under its TRUE id (2026-12-03: row buttons shifted files by one id)
#        6 upscale every clip to 1920x1080 in parallel (lanczos + unsharp) → <ep>/clips1080/<ID>.mp4
#        7 strips/check.jpg (4 frames per clip, in order) + duplicate check → look at it before editing.
set -u
cd /Users/a1989/video-gen
D=$1; shift
if [ $# -gt 1 ]; then   # several batches: send each (no download), then one combined download
  for b in $@; do MAXR=0 zsh $0 $D $b | grep -E "▶|✓|✗"; done
  cat $@ > $D/flow/_all.txt; SKIP_SEND=1 exec zsh $0 $D $D/flow/_all.txt
fi
B=$1
# 2026-12-03: Flow takes max 24 generations per request ("please choose 24 or fewer") → auto-split big batches into chunks of 20
if [ -z "${SKIP_SEND:-}" ] && [ $(grep -c '^\[[A-Z0-9]*\]' $B) -gt 20 ]; then
  P=($(node -e 'const fs=require("fs"),f=process.argv[1],t=fs.readFileSync(f,"utf8"),i=t.indexOf("\n\n["),head=t.slice(0,i+2),items=t.slice(i+2).split(/\n\n(?=\[)/).filter(x=>x.trim());const out=[];for(let k=0;k<items.length;k+=20){const ch=items.slice(k,k+20),o=f.replace(/\.txt$/,`_p${k/20+1}.txt`);fs.writeFileSync(o,head.replace(/exactly \d+ separate/,`exactly ${ch.length} separate`)+ch.join("\n\n")+"\n");out.push(o)}console.log(out.join(" "))' $B))
  echo "✂ $B has more than 20 prompts → ${#P} parts"; exec zsh $0 $D ${P[@]}
fi
IDS=($(grep -o '^\[[A-Z0-9]*\]' $B | tr -d '[]')); N=${#IDS}
SUF=""; [[ ${IDS[1]} == *B ]] && SUF=B && IDS=(${IDS[@]%B})
mkdir -p $D/clips $D/clips1080
echo "▶ $N clips: ${IDS[*]}"
[ -z "${FLOW_PORT:-}" ] && { pkill -f dl_search.mjs; pkill -f flow_ep.sh; pkill -f agent_batches.mjs; pkill -f get_ids.sh; pkill -f get_clips.mjs; } 2>/dev/null   # own Chrome (FLOW_PORT set) → never kill the other chats' Flow scripts
if [ -z "${SKIP_SEND:-}" ]; then
  scripts/flow/_front.sh >/dev/null 2>&1
  node scripts/flow/_agent_on.mjs /tmp/long_agent.png >/dev/null 2>&1
  node scripts/flow/send_safe.mjs $B || { echo "✗ send failed"; exit 1; }
  NO=0   # project may auto-approve: 4 checks (~40 s) with no Approve button → go on
  for i in $(seq 1 18); do
    node -e 'setTimeout(()=>{},10000)'
    R=$(node scripts/flow/_approve_any.mjs 2>&1)
    case "$R" in "approved"*" $N video"*) echo "✓ $R"; break;; "no approve button"*) NO=$((NO+1)); [ $NO -ge 4 ] && { echo "✓ no approval needed (auto-approve)"; break; };; esac
  done
fi
# 5 download: every 30 s ONE get_clips call for ALL missing ids; caption → prompt check renames any file Flow mixed up
R_MAX=${MAXR:-40}; round=0
while (( round < R_MAX )); do round=$((round+1))   # (macOS seq 1 0 counts DOWN → never use seq here)
  MISS=(); for id in $IDS; do [ -s $D/clips/$id.mp4 ] || MISS+=$id$SUF; done
  [ ${#MISS} -eq 0 ] && { echo "✓ all ${N} clips"; break; }
  echo "$(date +%T) round $round · missing ${#MISS}: ${MISS[*]}"
  OUT=$(BATCH=$B node scripts/flow/get_fast.mjs $D/clips ${MISS[@]} 2>&1); echo "$OUT" | grep -vE ': (PENDING|exists)|^BUSY' | sed 's/^/   /'
  # 2026-12-05 owner: "jo nahi bana / nahi mila, usko turant dobara banne do, khojne mein time waste mat karo"
  #   → resend FAILED ids at once; resend still-missing ids when Flow shows nothing Queued/Generating (2 rounds in a row). Max 2 resends per id.
  BUSY=$(echo "$OUT" | grep -o '^BUSY [0-9]*' | awk '{print $2}'); [ "${BUSY:-1}" = 0 ] && IDLE=$((${IDLE:-0}+1)) || IDLE=0
  RS=($(echo "$OUT" | grep -E '^[A-Z0-9]+: FAILED' | cut -d: -f1)); [ ${IDLE:-0} -ge 2 ] && RS=(${MISS[@]}) && IDLE=0
  RS2=(); for id in $RS; do id=${id%B}; c=$(grep -c "^$id$" $D/flow/_resent.txt 2>/dev/null); [ ${c:-0} -lt 2 ] && [ ! -s $D/clips/$id.mp4 ] && RS2+=$id; done
  if [ ${#RS2} -gt 0 ]; then
    echo "↻ resend ${#RS2}: ${RS2[*]}"; printf '%s\n' $RS2 >> $D/flow/_resent.txt
    node -e 'const fs=require("fs"),[f,o,...ids]=process.argv.slice(1),t=fs.readFileSync(f,"utf8"),i=t.indexOf("\n\n["),head=t.slice(0,i+2),items=t.slice(i+2).split(/\n\n(?=\[)/).filter(x=>ids.some(id=>x.startsWith("["+id+"]")));fs.writeFileSync(o,head.replace(/exactly \d+ separate/,`exactly ${items.length} separate`)+items.join("\n\n")+"\n")' $B $D/flow/_resend.txt $RS2
    node scripts/flow/send_safe.mjs $D/flow/_resend.txt && for i in 1 2 3 4 5 6; do node -e 'setTimeout(()=>{},8000)'; R=$(node scripts/flow/_approve_any.mjs 2>&1); case "$R" in approved*) echo "✓ resend $R"; break;; esac; done
  fi
  for f in $D/clips/*B.mp4(N); do mv $f ${f%B.mp4}.mp4; done
  node scripts/flow/name_by_caption.mjs $D/clips $B 2>&1 | grep -E '^(ok|CHECK)' | sed 's/^/   ↳ /'   # 2026-12-05: caption-named files → ID
  MISS=(); for id in $IDS; do [ -s $D/clips/$id.mp4 ] || MISS+=$id; done; [ ${#MISS} -eq 0 ] || node -e 'setTimeout(()=>{},20000)'
done
S=$D/strips; mkdir -p $S; L=()
for id in $IDS; do [ -s $D/clips/$id.mp4 ] && { ffmpeg -v error -y -ss 0.5 -i $D/clips/$id.mp4 -vf "fps=0.5,scale=200:-1,tile=4x1" -frames:v 1 $S/$id.jpg; L+=(-i $S/$id.jpg); }; done
[ ${#L} -gt 2 ] && ffmpeg -v error -y $L -filter_complex "vstack=$(( ${#L} / 2 ))" $S/check.jpg
md5 -q $D/clips/*.mp4 | sort | uniq -d | sed 's/^/⚠ DUPLICATE /'
for id in $IDS; do
  [ -s $D/clips/$id.mp4 ] && [ ! -s $D/clips1080/$id.mp4 ] && \
    { CR=$(ffmpeg -ss 2 -i $D/clips/$id.mp4 -t 3 -vf cropdetect=24:2:0 -f null - 2>&1 | grep -o 'crop=[0-9:]*' | sort | uniq -c | sort -rn | head -1 | awk '{print $2}')
      VF="scale=1920:1080:flags=lanczos"   # 2026-12-03: Flow sometimes bakes black bars into a clip → crop them, then fill 16:9
      [ -n "$CR" ] && [ "${CR#crop=}" != "1280:720:0:0" ] && VF="$CR,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080" && echo "  ✂ $id black bars cut ($CR)"
      ffmpeg -v error -y -i $D/clips/$id.mp4 -vf "$VF,unsharp=5:5:0.6" -c:v libx264 -crf 16 -preset fast -c:a copy $D/clips1080/$id.mp4; } &
done; wait
for id in $IDS; do [ -s $D/clips/$id.mp4 ] || echo "⚠ MISSING $id"; done
echo "✓ 1080p clips: $D/clips1080 · check: $D/strips/check.jpg"
