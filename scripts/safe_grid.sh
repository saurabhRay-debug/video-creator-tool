# bash scripts/safe_grid.sh <qa dir> <out.jpg> <from s> <to s>: tiles stills (numeric order) with safe-zone lines at y 384 / 1536
d=$1; out=$2; from=$3; to=$4
ls $d | grep '^still_' | sed 's/still_\(.*\)\.png/\1/' | sort -n | awk -v a=$from -v b=$to '$1>=a && $1<=b' > $d/.list
n=$(wc -l < $d/.list | tr -d ' ')
args=""; i=0; for t in $(cat $d/.list); do args="$args -i $d/still_$t.png"; i=$((i+1)); done
ffmpeg -v error -y $args -filter_complex "$(for j in $(seq 0 $((n-1))); do printf "[$j:v]scale=270:480,drawbox=y=96:w=iw:h=2:color=red@0.9:t=fill,drawbox=y=384:w=iw:h=2:color=red@0.9:t=fill[v$j];"; done; for j in $(seq 0 $((n-1))); do printf "[v$j]"; done; printf "xstack=inputs=$n:layout="; for j in $(seq 0 $((n-1))); do c=$((j%6)); r=$((j/6)); printf "%s" "$((c*270))_$((r*480))"; [ $j -lt $((n-1)) ] && printf "|"; done)" -frames:v 1 $out
