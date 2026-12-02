#!/bin/bash
# guard.sh <changed-file>... - enforces the healer's hard limits.
fail=0
for f in "$@"; do
  case "$f" in
    tests/*) ;;
    *) echo "REJECTED: $f is outside the tests folder"; fail=1 ;;
  esac
  if [ -f "$f" ] && git diff -- "$f" | grep -E '^[+-]' | grep -q 'BR-'; then
    echo "REJECTED: $f touches a business-rule assertion"; fail=1
  fi
done
if [ "$fail" -eq 0 ]; then echo "guard: OK"; else exit 1; fi
