#!/bin/bash
# rec-start.sh OUT.mkv - start x11grab of :99 (1920x1080) to OUT
OUT="$1"; [ -z "$OUT" ] && { echo "usage: rec-start OUT.mkv"; exit 1; }
pkill -9 xfce4-screensaver 2>/dev/null
setsid nohup /usr/bin/ffmpeg -y -f x11grab -video_size 1920x1080 -framerate 30 -i :99.0 \
  -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p "$OUT" >/tmp/rec-l6.log 2>&1 &
echo $! > /tmp/rec-l6.pid
sleep 2; tail -2 /tmp/rec-l6.log
