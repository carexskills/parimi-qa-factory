#!/bin/bash
# T1-setup: minimal prompt, mkdir s7-scale, cd, node --version (~15s)
export DISPLAY=:99
cd "$(dirname "$0")"
./focus-term.sh
xdotool type --delay 50 "export PS1='\W $ '; PROMPT_COMMAND=''; clear"; xdotool key Return; sleep 0.8
./rec-start.sh ~/qa/film-l1/l5/T1-setup.mkv
xdotool type --delay 90 'mkdir s7-scale && cd s7-scale'; xdotool key Return; sleep 2
xdotool type --delay 90 'node --version'; xdotool key Return; sleep 5
./rec-stop.sh
echo T1 done
