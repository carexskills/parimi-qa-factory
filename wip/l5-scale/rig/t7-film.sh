#!/bin/bash
export DISPLAY=:99
cd "$(dirname "$0")"
pkill -9 xfce4-screensaver 2>/dev/null
./rec-start.sh ~/qa/film-l1/l5/T7-quota.mkv
node film-t7.mjs
./rec-stop.sh
echo T7 filmed
