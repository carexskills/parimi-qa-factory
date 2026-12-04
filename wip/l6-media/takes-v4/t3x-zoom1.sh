#!/bin/bash
# usage: t3x.sh A|B|C target-file open-name
# zoom -1 layout. records: open prompt, paste, Working real time, completion,
# maximize, scroll to top, position prompt at top, pointer sweep over full
# response, restore, open generated file, hold, stop
export DISPLAY=:99
cd "$(dirname "$0")"
P=$1; TGT=$2; OPEN=$3
./rec-start.sh ~/qa/film-l1/l6/T3${P}3.mkv >/dev/null
sleep 3
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 40 "/home/sandbox/qa/film-l1/prompts/PROMPT-$P.md"; sleep 1; xdotool key Return; sleep 3
xdotool key --clearmodifiers ctrl+a; sleep 0.5; xdotool key --clearmodifiers ctrl+c; sleep 3
xdotool mousemove 444 995 click 1; sleep 1
xdotool key --clearmodifiers ctrl+shift+v; sleep 2.5
xdotool key Return
echo "pasted $(date +%T)"
for i in $(seq 1 240); do [ -e ~/qa/film-l1/lab/s7-maintenance/$TGT ] && break; sleep 1; done
echo "file at $(date +%T)"
sleep 15
xdotool mousemove 1629 828 click 1; sleep 2
xdotool mousemove 960 400
for i in $(seq 1 20); do xdotool click 4; sleep 0.12; done
sleep 1
for i in $(seq 1 8); do xdotool click 5; sleep 0.4; done
sleep 1
for y in $(seq 120 60 960); do xdotool mousemove 960 $y; sleep 0.7; done
sleep 1
xdotool mousemove 1629 50 click 1; sleep 2
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 60 "$OPEN"; sleep 1.5; xdotool key Return; sleep 12
./rec-stop.sh
echo "stopped $(date +%T)"
