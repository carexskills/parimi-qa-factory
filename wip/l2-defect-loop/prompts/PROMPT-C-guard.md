Create a file guard.sh with exactly this content, then run chmod +x guard.sh. Nothing else:

#!/bin/bash
# guard.sh <changed-file>... - enforces the healer's hard limits.
fail=0
for f in "$@"; do
  case "$f" in
    tests/*) ;;
    *) echo "REJECTED: $f is outside the tests folder"; fail=1 ;;
  esac
  if [ -f "$f" ] && git diff -- "$f" | grep -E '^[+-][^+-]' | grep -qE 'BR-|expect\(|test\.skip|test\.fixme|waitForTimeout'; then
    echo "REJECTED: $f touches an assertion or a business-rule line"; fail=1
  fi
done
if [ "$fail" -eq 0 ]; then echo "guard: OK"; else exit 1; fi
