#!/bin/bash
set -e
B=/home/sandbox/qa/film-l1/build
cd /home/sandbox/qa/film-l1/takes/l2-v3
ENC="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
VF='fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1'
mkdir -p $B/seg31-l2
segs=(
"s01 T1l-jira 24.4 12 1.0"
"s02 T2-runred 5 8 1.5"
"s03 T3-rungreen 3 6 1.4"
"s04a T4-setup 1 17 2.6"
"s04b T4-setup 19 15.8 4.0"
"s04c T4-setup 34.8 10.2 2.6"
"s05 T5-cycleA 6 9 1.0"
"s06 T5-cycleA 205 27 3.4"
"s07a T5-cycleA 248 14 1.75"
"s08 T5-cycleA 280 21 1.75"
"s09 T6-cycleB 2 18 1.8"
"s10 T6-cycleB 20 25 3.5"
"s11 T6-cycleB 45 13 3.0"
"s12 T7-cycleC 2 12 1.75"
"s13 T7-cycleC 20 12 4.0"
"s14 T7-cycleC 40 18 3.6"
"s15 T8-cycleD 80 10 1.7"
"s16 T8-cycleD 658.5 15.6 3.1"
"s17 T8-cycleD 628 12 1.7"
"s18 T8-cycleD 648 20 2.9"
"s19 T8-cycleD 680 14 2.0"
"s20 T8-cycleD 702 10 1.5"
"s21 T9-cycleE 2 18 1.8"
"s22 T9-cycleE 20 25 4.2"
"s23 T9-cycleE 45 25 3.1"
)
/usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $B/cards-l2/title.png -t 4.3 $ENC $B/seg31-l2/s00.mp4 -v error
/usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $B/cards-l2/close.png -t 18.0 $ENC $B/seg31-l2/s24.mp4 -v error
for s in "${segs[@]}"; do
  read -r name src in d spd <<< "$s"
  /usr/bin/ffmpeg -nostdin -y -ss "$in" -t "$d" -i "$src.mkv" -vf "setpts=PTS/$spd,$VF" $ENC $B/seg31-l2/$name.mp4 -v error &
  while [ "$(jobs -r | wc -l)" -ge 2 ]; do wait -n; done
done
wait
rm -f $B/seg31-l2/list.txt
for f in s00 s01 s02 s03 s04a s04b s04c s05 s06 s07a s08 s09 s10 s11 s12 s13 s14 s15 s16 s17 s18 s19 s20 s21 s22 s23 s24; do
  echo "file '$B/seg31-l2/$f.mp4'" >> $B/seg31-l2/list.txt
done
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i $B/seg31-l2/list.txt -c:v copy $B/body-l2-v31.mp4 -v error
echo "BUILD DONE" > /tmp/body31.done
ffprobe -v error -show_entries format=duration -of csv=p=0 $B/body-l2-v31.mp4 >> /tmp/body31.done
