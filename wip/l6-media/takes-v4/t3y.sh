#!/bin/bash
# usage: t3y.sh A|B|C target-file open-name outname
# zoom -1 layout, NO SCROLLING: maximized bottom view at zoom -1 holds the
# whole exchange (~50 line viewport vs ~46-50 line exchange).
# records: open prompt, paste, Working real time, completion, maximize,
# pointer sweep over the complete response, restore, open generated file, stop
export DISPLAY=:99
cd "$(dirname "$0")"
P=$1; TGT=$2; OPEN=$3; OUT=${4:-T3${P}4}
./rec-start.sh ~/qa/film-l1/l6/${OUT}.mkv >/dev/null
sleep 3
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 40 "/home/sandbox/qa/film-l1/prompts/PROMPT-$P.md"; sleep 1; xdotool key Return; sleep 3
xdotool key --clearmodifiers ctrl+a; sleep 0.5; xdotool key --clearmodifiers ctrl+c; sleep 3
xdotool mousemove 700 990 click 1; sleep 1
xdotool key --clearmodifiers ctrl+shift+v; sleep 2.5
xdotool key Return
echo "pasted $(date +%T)"
for i in $(seq 1 240); do [ -e ~/qa/film-l1/lab/s7-maintenance/$TGT ] && break; sleep 1; done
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
