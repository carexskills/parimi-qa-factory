#!/bin/bash
cd /home/sandbox/qa/film-l1/build
OUT=${1:-7.3-v4.0.mp4}
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i final-inputs-l3v40.txt \
 -i audio/l3/N01.wav -i audio/l3/N02.wav -i audio/l3/N03.wav -i audio/l3/N04.wav -i audio/l3/N05.wav \
 -i audio/l3/N06.wav -i audio/l3/N07.wav -i audio/l3/N08.wav -i audio/l3/N09.wav \
 -i audio/l6/NB.wav -i audio/l6/NA.wav \
 -i /home/sandbox/qa/film-l1/brand/SIA_intro_new.mp4 -i /home/sandbox/qa/film-l1/brand/SIA_outro_new.mp4 \
 -filter_complex_script audio-filter-l3-v40.txt -map 0:v -map '[aout]' \
 -c:v copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0 \
 -c:a aac -b:a 192k -ar 48000 -movflags +faststart $OUT
