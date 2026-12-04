#!/bin/bash
# kill the current codex terminal and start a fresh codex session in a new terminal
export DISPLAY=:99
xdotool mousemove 1843 867 click 1; sleep 2
xdotool key --clearmodifiers ctrl+shift+grave; sleep 3
xdotool type --delay 25 'CODEX_HOME=$HOME/qa/codex-home exec $HOME/qa/tools/codex/node_modules/.bin/codex'
xdotool key Return; sleep 9
xdotool key Escape; sleep 2
echo "new session up $(date +%T)"
