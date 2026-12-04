#!/bin/bash
# T6-grep-tour: the four bounds greps on the real repo (~45s)
export DISPLAY=:99
cd "$(dirname "$0")"
./focus-term.sh
xdotool type --delay 50 'clear'; xdotool key Return; sleep 0.4
xdotool type --delay 70 'cd ~/qa/parimi-qa-factory'; xdotool key Return; sleep 0.8
xdotool type --delay 50 'clear'; xdotool key Return; sleep 0.4
./rec-start.sh ~/qa/film-l1/l5/T6-grep.mkv
xdotool type --delay 80 "grep -n 'concurrency' -A3 .github/workflows/factory.yml"; xdotool key Return; sleep 6
xdotool type --delay 80 "grep -n 'timeout-minutes' .github/workflows/factory.yml"; xdotool key Return; sleep 6
xdotool type --delay 80 "grep -n 'agent-running' scripts/*.cjs .github/workflows/*.yml"; xdotool key Return; sleep 7
xdotool type --delay 80 "grep -n 'LOCK_MS' -B1 -A1 scripts/jira-intake.cjs"; xdotool key Return; sleep 7
./rec-stop.sh
echo T6 done
