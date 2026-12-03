#!/bin/bash
# 7.2 v3.0 body build: EDL from takes l2-v3 -> body-l2.mp4 (gatekeeper encode spec)
set -e
cd /home/sandbox/qa/film-l1/takes/l2-v3
B=/home/sandbox/qa/film-l1/build
mkdir -p $B/seg-l2
# segnames: src in_sec dur speed
segs=(
"s0-title   CARDTITLE 0    4.3  1"
"s1-jira    T1-jira   5    20   1"
"s2-runred  T2-runred 3    16   1"
"s3-rungreen T3-rungreen 3 14   1"
"s4-setup   T4-setup  1    44   1.8"
"s5-aprompt T5-cycleA 6    20   1"
"s6-acodexlaunch T5-cycleA 205 27 1.4"
"s7-apaste  T5-cycleA 248  32   1.3"
"s8-areview T5-cycleA 280  21   1"
"s9-bprompt T6-cycleB 2    18   1"
"s10-bwork  T6-cycleB 20   25   1.6"
"s11-breview T6-cycleB 45  22   1"
"s12-cprompt T7-cycleC 2   18   1"
"s13-cwork  T7-cycleC 20   20   1.6"
"s14-creview T7-cycleC 40  20   1"
"s15-dguard1 T8-cycleD 80  18   1"
"s16-dcommit T8-cycleD 340 40   2.2"
"s17-dpromptD T8-cycleD 628 20  1"
"s18-dedit  T8-cycleD 648  20   1.4"
"s19-dguard2 T8-cycleD 680  22  1"
"s20-dcheckout T8-cycleD 702 26  1.3"
"s21-eprompt T9-cycleE 2   18   1"
"s22-ework  T9-cycleE 20   25   1.4"
"s23-ecat   T9-cycleE 45   28   1"
"s24-close  CARDCLOSE 0    27.5 1"
)
# render card pngs to video first
/usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $B/cards-l2/title.png -t 4.3 -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv $B/seg-l2/CARDTITLE.mp4
/usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $B/cards-l2/close.png -t 27.5 -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv $B/seg-l2/CARDCLOSE.mp4
inputs=(); filters=""
i=0
for s in "${segs[@]}"; do
  read -r name src in d spd <<< "$s"
  if [ "$src" = "CARDTITLE" ] || [ "$src" = "CARDCLOSE" ]; then f=$B/seg-l2/$src.mp4; else f=$src.mkv; fi
  inputs+=(-ss "$in" -t "$d" -i "$f")
  filters+="[$i:v]setpts=PTS/$spd,fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1[v$i];"
  i=$((i+1))
done
concat=""; for j in $(seq 0 $((i-1))); do concat+="[v$j]"; done
filters+="${concat}concat=n=$i:v=1:a=0[vout]"
/usr/bin/ffmpeg -nostdin -y "${inputs[@]}" -filter_complex "$filters" -map '[vout]' \
  -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  $B/body-l2.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $B/body-l2.mp4
