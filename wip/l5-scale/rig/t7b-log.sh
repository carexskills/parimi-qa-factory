#!/bin/bash
# T7b: terminal - gh run summary + quota log lines (GH_TOKEN typed off-camera via vault path, never echoed)
export DISPLAY=:99
cd "$(dirname "$0")"
./focus-term.sh
xdotool type --delay 40 'export GH_TOKEN=$(cat ~/.vault/github-pat-qa-factory-secrets-7c1d4c/password); clear'; xdotool key Return; sleep 1
./rec-start.sh ~/qa/film-l1/l5/T7b-log.mkv
xdotool type --delay 70 'gh run view 46315373074 -R carexskills/parimi-qa-factory'; xdotool key Return; sleep 8
xdotool type --delay 70 "gh run view 46315373074 -R carexskills/parimi-qa-factory --log-failed | grep -m3 -i 'quota\|##\[error\]'"; xdotool key Return; sleep 9
./rec-stop.sh
echo T7b done
