#!/bin/bash
set -e
B=/home/sandbox/qa/film-l1/build
T=/home/sandbox/qa/repo-wip/wip/l4-media/takes-v1
ENC="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
VF='fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1'
cd $B
card() { # outname pngname frames
  /usr/bin/ffmpeg -nostdin -y -loop 1 -framerate 30 -i $B/$2.png -vf "$VF" -frames:v $3 $ENC seg-l4/$1.mp4 -v error
  echo "$1 done" >> /tmp/body30.log
}
cut() { # name src in frames [tail]
  /usr/bin/ffmpeg -nostdin -y -ss "$3" -i $T/$2.mkv -vf "$VF$5" -frames:v $4 $ENC seg-l4/$1.mp4 -v error
  echo "$1 done" >> /tmp/body30.log
}
: > /tmp/body30.log
card s00  title 126
cut  s01  T1-preview-pp8         2.0   642
cut  s02  T2-setup-env           0.0   580
cut  s03  T2-setup-env          19.32  588
cut  s04  T4-T5-T8-codex-session 54.0  848
cut  s05  T4-T5-T8-codex-session 112.0 968
cut  s06  T6-run-comment         2.0   503
cut  s07  T7-run-label           2.0   702 ',tpad=stop_mode=clone:stop=126'
cut  s08a T4-T5-T8-codex-session 156.0 360
cut  s08b T9-factory-report     12.5   766
cut  s09  T9b-artifacts         18.5   472 ',tpad=stop_mode=clone:stop=31'
card s10a rule  240
card s10b close 364
rm -f seg-l4/list.txt
for f in s00 s01 s02 s03 s04 s05 s06 s07 s08a s08b s09 s10a s10b; do
  echo "file '$B/seg-l4/$f.mp4'" >> seg-l4/list.txt
done
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i seg-l4/list.txt -c:v copy body-l4-v30.mp4 -v error
echo "BUILD DONE" > /tmp/body30.done
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 body-l4-v30.mp4 >> /tmp/body30.done
ffprobe -v error -show_entries format=duration -of csv=p=0 body-l4-v30.mp4 >> /tmp/body30.done
