#!/bin/zsh
# zsh scripts/flow/get_ids.sh <clipsDir> <suffix> ID1 ID2 ...
# The ONE download system for Flow clips (IG shorts, 2026-12-02):
#  - waits until a row "[ID<suffix>]" shows "Omni" (finished), every 45 s, up to 30 min;
#  - downloads ONE id per row_dl call into its own temp folder (row_dl mislabels when it grabs many), saves <clipsDir>/<ID>.mp4;
#  - never downloads an id that already exists; at the end writes <clipsDir>/../strips/check.jpg (one 4-frame strip per id, in order)
#    so every clip is verified by eye before it goes into the edit.
cd /Users/a1989/video-gen
C=$1; SUF=$2; shift 2; IDS=($@); mkdir -p $C
for round in $(seq 1 40); do
  MISS=(); for id in $IDS; do [ -s $C/$id.mp4 ] || MISS+=$id; done
  [ ${#MISS} -eq 0 ] && { echo "ALL DONE"; break; }
  READY=$(SUF=$SUF node -e 'import("./scripts/flow/lib.mjs").then(async({flowPage})=>{const {browser,page}=await flowPage();const t=await page.evaluate(()=>document.body.innerText);const out=[];const re=new RegExp("\\[([A-Z]+\\d\\d[A-Z]?)\\][\\s\\S]*?(Created [^\\n]*\\n[^\\n]*)","g");let m;while((m=re.exec(t)))if(/Omni/.test(m[2]))out.push(m[1]);console.log([...new Set(out)].join(" "));browser.disconnect()})' 2>/dev/null)
  for id in $MISS; do
    [[ " $READY " == *" $id$SUF "* ]] || continue
    T=$C/_$id; mkdir -p $T
    node scripts/flow/row_dl.mjs $T /tmp/rowdl.png $id$SUF 2>&1 | grep -E "saved"
    F=$(ls $T 2>/dev/null | grep mp4 | head -1); [ -n "$F" ] && mv "$T/$F" $C/$id.mp4; rm -rf $T
  done
  echo "$(date +%T) round $round: missing ${#MISS}"
  node -e 'setTimeout(()=>{},45000)'
done
S=$C/../strips; mkdir -p $S; L=()
for id in $IDS; do [ -s $C/$id.mp4 ] && { ffmpeg -v error -y -ss 0.3 -i $C/$id.mp4 -vf "fps=0.5,scale=160:-1,tile=4x1" -frames:v 1 $S/$id.jpg; L+=(-i $S/$id.jpg); }; done
[ ${#L} -gt 2 ] && ffmpeg -v error -y $L -filter_complex "vstack=$(( ${#L} / 2 ))" $S/check.jpg
echo "check sheet: $S/check.jpg (order: $IDS)"; md5 -q $C/*.mp4 | sort | uniq -d | sed 's/^/DUPLICATE /'
