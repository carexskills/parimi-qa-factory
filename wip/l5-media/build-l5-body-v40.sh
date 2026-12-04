#!/bin/bash
set -e
B=/home/sandbox/qa/film-l1/build
S=$B/seg-l5
N=$B/seg-l5v40
L=/home/sandbox/qa/film-l1/l6
ENC="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
VF='fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1'
mkdir -p $N; cd $B
cut() { [ -f $N/$1.mp4 ] && return; /usr/bin/ffmpeg -nostdin -y -ss "$3" -i $L/$2.mkv -vf "$VF" -frames:v $4 $ENC $N/$1.mp4 -v error; echo "$1 done" >> /tmp/body-l5v40.log; }
: > /tmp/body-l5v40.log
cut s04a L5A1 6.0 810
cut s04b L5A1 97.4 255
cut s04c L5A1 123.0 255
cut s05  L5R1 2.0 720
cut s07a L5B1 3.0 780
cut s07b L5B1 57.5 240
cut s07c L5B1 76.0 255
rm -f $N/list.txt
for f in $S/s00 $S/s01 $S/s02 $S/s03 $N/s04a $N/s04b $N/s04c $N/s05 $S/s06 $N/s07a $N/s07b $N/s07c $S/s08a $S/s08b $S/s09a $S/s09b $S/s09c $S/s10a $S/s10b; do echo "file '$f.mp4'" >> $N/list.txt; done
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i $N/list.txt -c:v copy body-l5-v40.mp4 -v error
echo "BUILD DONE" > /tmp/body-l5v40.done
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 body-l5-v40.mp4 >> /tmp/body-l5v40.done
ffprobe -v error -show_entries format=duration -of csv=p=0 body-l5-v40.mp4 >> /tmp/body-l5v40.done
