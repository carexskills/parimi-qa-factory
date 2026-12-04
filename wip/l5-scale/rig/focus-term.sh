#!/bin/bash
export DISPLAY=:99
WID=$(xdotool search --class xfce4-terminal | tail -1)
[ -z "$WID" ] && { xfce4-terminal & sleep 2; WID=$(xdotool search --class xfce4-terminal | tail -1); }
xdotool windowmap $WID 2>/dev/null; xdotool windowactivate --sync $WID
xdotool windowsize $WID 1920 1080; xdotool windowmove $WID 0 0
sleep 0.6
