#!/bin/bash
B=/home/sandbox/qa/film-l1/build
BR=/home/sandbox/qa/film-l1/brand
/usr/bin/ffmpeg -nostdin -y \
 -stream_loop -1 -i $B/body-l2-v31.mp4 \
 -i $B/audio/l2/N01.wav -i $B/audio/l2/N02.wav -i $B/audio/l2/N03.wav -i $B/audio/l2/N04.wav -i $B/audio/l2/N05.wav \
 -i $B/audio/l2/N06.wav -i $B/audio/l2/N07.wav -i $B/audio/l2/N08.wav -i $B/audio/l2/N09.wav -i $B/audio/l2/N10.wav \
 -i $BR/SIA_intro_new.mp4 -i $BR/SIA_outro_new.mp4 \
 -filter_complex_script $B/audio-filter-l2-v31.txt \
 -filter_complex "[0:v]trim=0:194.2,setpts=PTS-STARTPTS[bv];[11:v]setpts=PTS-STARTPTS[iv];[12:v]setpts=PTS-STARTPTS[ov];[iv][bv][ov]concat=n=3:v=1:a=0[vout]" \
 -map "[vout]" -map "[aout]" \
 -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -g 60 -bf 0 \
 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
 -c:a aac -b:a 192k -ar 48000 -shortest $B/7.2-v3.1.mp4
echo MUX DONE > /tmp/mux31.done
