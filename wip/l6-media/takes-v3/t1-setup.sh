#!/bin/bash
export DISPLAY=:99
cd "$(dirname "$0")"
./focus-term.sh
xdotool type --delay 50 "cd ~/qa/film-l1/lab && export PS1='\W $ ' PROMPT_COMMAND='' && clear"; xdotool key Return; sleep 0.8
./rec-start.sh ~/qa/film-l1/l6/T1-setup.mkv
xdotool type --delay 90 'mkdir s7-maintenance && cd s7-maintenance'; xdotool key Return; sleep 2
xdotool type --delay 90 'bash --version | head -1; curl --version | head -1; jq --version'; xdotool key Return; sleep 6
./rec-stop.sh
echo T1 done
