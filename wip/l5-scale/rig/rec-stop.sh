#!/bin/bash
PID=$(cat /tmp/rec-l5.pid); kill -INT $PID 2>/dev/null; sleep 3; kill -9 $PID 2>/dev/null; echo stopped
