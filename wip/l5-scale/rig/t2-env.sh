#!/bin/bash
# T2-env: three export NAMES visible, values masked (~15s). Real env sourced off-camera.
export DISPLAY=:99
cd "$(dirname "$0")"
./focus-term.sh
xdotool type --delay 50 'clear'; xdotool key Return; sleep 0.6
./rec-start.sh ~/qa/film-l1/l5/T2-env.mkv
xdotool type --delay 90 'export JIRA_BASE_URL=https://********'; xdotool key Return; sleep 1.5
xdotool type --delay 90 'export JIRA_EMAIL=********'; xdotool key Return; sleep 1.5
xdotool type --delay 90 'export JIRA_API_TOKEN=********'; xdotool key Return; sleep 5
./rec-stop.sh
echo T2 done
