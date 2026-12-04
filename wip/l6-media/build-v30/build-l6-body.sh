#!/bin/bash
set -e
B=/home/sandbox/qa/film-l1/build
W=/home/sandbox/qa/repo-wip/wip/l6-media
T=/home/sandbox/qa/film-l1/l6
ENC="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
VF='fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1'
mkdir -p $B/seg-l6; cd $B
card() { /usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $W/cards/$2.png -vf "$VF" -frames:v $3 $ENC seg-l6/$1.mp4 -v error; echo "$1 done" >> /tmp/body-l6.log; }
cut() { /usr/bin/ffmpeg -nostdin -y -ss "$3" -i $T/$2.mkv -vf "$VF$5" -frames:v $4 $ENC seg-l6/$1.mp4 -v error; echo "$1 done" >> /tmp/body-l6.log; }
: > /tmp/body-l6.log
card s00 title 126
cut s01a T4b-run 3.6 540 ',setpts=1.855*PTS'
cut s01b T3A 0 384
cut s02 T1-setup 2.4 492 ',setpts=1.93*PTS'
cut s03 T2-env 1.0 390
cut s04a T3A 9.0 300
cut s04b T3A 24.0 150 ',setpts=0.5*PTS'
cut s04c T3A 40.0 183
cut s05 T4b-run 3.6 474 ',setpts=1.63*PTS'
cut s06a T3B 9.0 300
cut s06b T3B 47.6 243
cut s07 T3D-row3 3.8 423 ',setpts=1.6*PTS'
cut s08a T3C 9.0 300
cut s08b T3C 30.0 150 ',setpts=0.5*PTS'
cut s08c T3C 48.0 351
card s09a rule 630
card s09b close 300
rm -f seg-l6/list.txt
for f in s00 s01a s01b s02 s03 s04a s04b s04c s05 s06a s06b s07 s08a s08b s08c s09a s09b; do echo "file '$B/seg-l6/$f.mp4'" >> seg-l6/list.txt; done
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i seg-l6/list.txt -c:v copy body-l6-v30.mp4 -v error
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 body-l6-v30.mp4 > /tmp/body-l6.done
ffprobe -v error -show_entries format=duration -of csv=p=0 body-l6-v30.mp4 >> /tmp/body-l6.done
