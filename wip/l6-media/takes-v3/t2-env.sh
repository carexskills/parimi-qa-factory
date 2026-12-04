#!/bin/bash
export DISPLAY=:99
cd "$(dirname "$0")"
./focus-term.sh
xdotool type --delay 40 'source ~/.l6env; clear'; xdotool key Return; sleep 1
./rec-start.sh ~/qa/film-l1/l6/T2-env.mkv
xdotool type --delay 90 'export JIRA_BASE_URL=https://********'; xdotool key Return; sleep 1.2
xdotool type --delay 90 'export JIRA_CLOUD_ID=********'; xdotool key Return; sleep 1.2
xdotool type --delay 90 'export JIRA_EMAIL=********'; xdotool key Return; sleep 1.2
xdotool type --delay 90 'export JIRA_API_TOKEN=********'; xdotool key Return; sleep 4
./rec-stop.sh
echo T2 done
