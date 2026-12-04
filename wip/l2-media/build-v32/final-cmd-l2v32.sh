#!/bin/bash
cd /home/sandbox/qa/film-l1/build
/usr/bin/ffmpeg -nostdin -y -f concat -safe 0 -i final-inputs-l2v32.txt \
 -i audio/l2/N01.wav -i audio/l2/N02.wav -i audio/l2/N03.wav -i audio/l2/N04.wav -i audio/l2/N05.wav \
 -i audio/l2/N06.wav -i audio/l2/N07.wav -i audio/l2/N08.wav -i audio/l2/N09.wav -i audio/l2/N10.wav \
 -i audio/l2/F0.wav -i audio/l2/F1.wav -i audio/l2/F2.wav -i audio/l2/F3.wav -i audio/l2/F4.wav \
 -i /home/sandbox/qa/film-l1/brand/SIA_intro_new.mp4 -i /home/sandbox/qa/film-l1/brand/SIA_outro_new.mp4 \
 -filter_complex_script audio-filter-l2-v32.txt -map 0:v -map '[aout]' \
 -c:v copy -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0 \
 -c:a aac -b:a 192k -ar 48000 -movflags +faststart 7.2-v3.2.mp4
echo FINAL DONE > /tmp/final32.done
