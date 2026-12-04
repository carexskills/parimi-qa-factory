#!/bin/bash
cd /home/sandbox/qa/film-l1/build
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i final-inputs-l2v31.txt \
 -i audio/l2/N01.wav -i audio/l2/N02.wav -i audio/l2/N03.wav -i audio/l2/N04.wav -i audio/l2/N05.wav \
 -i audio/l2/N06.wav -i audio/l2/N07.wav -i audio/l2/N08.wav -i audio/l2/N09.wav -i audio/l2/N10.wav \
 -i /home/sandbox/qa/film-l1/brand/SIA_intro_new.mp4 -i /home/sandbox/qa/film-l1/brand/SIA_outro_new.mp4 \
 -filter_complex_script audio-filter-l2-v31.txt -map 0:v -map '[aout]' \
 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart 7.2-v3.1.mp4
echo FINAL DONE > /tmp/final31.done
