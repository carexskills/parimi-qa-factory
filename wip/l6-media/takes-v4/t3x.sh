#!/bin/bash
# usage: t3x.sh A|B|C target-file open-name
# records: open prompt, paste, Working (real time), completion,
# maximized full-response scroll top-to-bottom, restore, open generated file, hold, stop
export DISPLAY=:99
cd "$(dirname "$0")"
P=$1; TGT=$2; OPEN=$3
./rec-start.sh ~/qa/film-l1/l6/T3${P}2.mkv >/dev/null
sleep 3
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 40 "/home/sandbox/qa/film-l1/prompts/PROMPT-$P.md"; sleep 1; xdotool key Return; sleep 3
xdotool key --clearmodifiers ctrl+a; sleep 0.5; xdotool key --clearmodifiers ctrl+c; sleep 3
xdotool mousemove 444 978 click 1; sleep 1
xdotool key --clearmodifiers ctrl+shift+v; sleep 2.5
xdotool key Return
echo "pasted $(date +%T)"
for i in $(seq 1 240); do [ -e ~/qa/film-l1/lab/s7-maintenance/$TGT ] && break; sleep 1; done
echo "file at $(date +%T)"
sleep 15
# maximize panel
xdotool mousemove 1571 777 click 1; sleep 2
# scroll to top of response
xdotool mousemove 960 400
for i in $(seq 1 20); do xdotool click 4; sleep 0.15; done
sleep 1.5
# slow scroll down through the whole response
for i in $(seq 1 30); do xdotool click 5; sleep 0.5; done
sleep 1
# restore panel
xdotool mousemove 1571 52 click 1; sleep 2
# open generated file
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 60 "$OPEN"; sleep 1.5; xdotool key Return; sleep 12
./rec-stop.sh
echo "stopped $(date +%T)"
