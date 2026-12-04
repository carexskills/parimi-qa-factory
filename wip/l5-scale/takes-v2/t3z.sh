#!/bin/bash
# usage: t3z.sh prompt-file lab-dir target-rel-path open-name outname
# zoom -2 layout, NO SCROLLING (maximized bottom view holds the exchange)
export DISPLAY=:99
P=$1; LAB=$2; TGT=$3; OPEN=$4; OUT=$5
cd /home/sandbox/qa/film-l1/l6
./rec-start.sh /home/sandbox/qa/film-l1/l6/${OUT}.mkv >/dev/null
sleep 3
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 40 "$P"; sleep 1; xdotool key Return; sleep 3
xdotool key --clearmodifiers ctrl+a; sleep 0.5; xdotool key --clearmodifiers ctrl+c; sleep 3
xdotool mousemove 940 1008 click 1; sleep 1
xdotool key --clearmodifiers ctrl+shift+v; sleep 2.5
xdotool key Return
echo "pasted $(date +%T)"
for i in $(seq 1 240); do [ -e "$LAB/$TGT" ] && break; sleep 1; done
echo "file at $(date +%T)"
sleep 15
xdotool mousemove 1883 867 click 1; sleep 2
xdotool mousemove 960 150
for y in $(seq 150 55 950); do xdotool mousemove 960 $y; sleep 0.7; done
sleep 1
xdotool mousemove 1884 48 click 1; sleep 2
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 60 "$OPEN"; sleep 1.5; xdotool key Return; sleep 12
./rec-stop.sh
echo "stopped $(date +%T)"
