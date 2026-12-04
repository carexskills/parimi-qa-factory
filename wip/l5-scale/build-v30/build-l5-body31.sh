#!/bin/bash
set -e
B=/home/sandbox/qa/film-l1/build
W=/home/sandbox/qa/repo-wip/wip/l5-scale
T=$W/takes-v1
ENC="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
VF='fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1'
mkdir -p $B/seg-l5; cd $B
card() { /usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $W/cards/$2.png -vf "$VF" -frames:v $3 $ENC seg-l5/$1.mp4 -v error; echo "$1 done" >> /tmp/body-l5b.log; }
cut() { /usr/bin/ffmpeg -nostdin -y -ss "$3" -i $T/$2.mkv -vf "$VF$5" -frames:v $4 $ENC seg-l5/$1.mp4 -v error; echo "$1 done" >> /tmp/body-l5b.log; }
: > /tmp/body-l5b.log
card s00 title 126
cut s01 T5-queue 5.7 839
cut s02 T1-setup 0 461 ',tpad=stop_mode=clone:stop=131'
cut s03 T2-env 0 428
cut s04a T3-codex 3.0 415
cut s04b T3-codex 32.0 240
cut s04c T3-codex 40.5 231
cut s05 T3-codex 120.2 721
cut s06 T4-lock 2.0 643
cut s07a T3-codex 144.6 209
cut s07b T3-codex 166.5 510
cut s08a T6-grep 1.0 900
cut s08b T7b-log 8.0 443
cut s09a T9-crash 0.3 231
cut s09b T9-crash 8.3 348
cut s09c T9-crash 19.9 226 ',tpad=stop_mode=clone:stop=32'
card s10a rule 240
card s10b close 405
rm -f seg-l5/list.txt
for f in s00 s01 s02 s03 s04a s04b s04c s05 s06 s07a s07b s08a s08b s09a s09b s09c s10a s10b; do echo "file '$B/seg-l5/$f.mp4'" >> seg-l5/list.txt; done
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i seg-l5/list.txt -c:v copy body-l5-v31.mp4 -v error
echo "BUILD DONE" > /tmp/body-l5b.done
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 body-l5-v31.mp4 >> /tmp/body-l5b.done
ffprobe -v error -show_entries format=duration -of csv=p=0 body-l5-v31.mp4 >> /tmp/body-l5b.done
