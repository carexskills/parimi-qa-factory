#!/bin/bash
export DISPLAY=:99
cd "$(dirname "$0")"
P=${1:-A}
./rec-start.sh ~/qa/film-l1/l6/T3$P.mkv
sleep 3
xdotool key --clearmodifiers ctrl+p; sleep 1
xdotool type --delay 40 "/home/sandbox/qa/film-l1/prompts/PROMPT-$P.md"; sleep 1; xdotool key Return; sleep 3
xdotool key --clearmodifiers ctrl+a; sleep 0.5; xdotool key --clearmodifiers ctrl+c; sleep 3
xdotool mousemove 444 978 click 1; sleep 1
xdotool key --clearmodifiers ctrl+shift+v; sleep 2.5
xdotool key Return
