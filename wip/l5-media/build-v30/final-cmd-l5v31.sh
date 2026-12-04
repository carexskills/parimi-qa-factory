#!/bin/bash
cd /home/sandbox/qa/film-l1/build
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i final-inputs-l5v31.txt \
 -i audio/l5/N01.wav -i audio/l5/N02.wav -i audio/l5/N03.wav -i audio/l5/N04.wav -i audio/l5/N05.wav \
 -i audio/l5/N06.wav -i audio/l5/N07.wav -i audio/l5/N08.wav -i audio/l5/N09.wav -i audio/l5/N09b.wav -i audio/l5/N10.wav \
 -i /home/sandbox/qa/film-l1/brand/SIA_intro_new.mp4 -i /home/sandbox/qa/film-l1/brand/SIA_outro_new.mp4 \
 -filter_complex_script audio-filter-l5-v30.txt -map 0:v -map '[aout]' \
 -c:v copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0 \
 -c:a aac -b:a 192k -ar 48000 -movflags +faststart 7.5-v3.1.mp4
echo FINAL DONE > /tmp/final-l5b.done
