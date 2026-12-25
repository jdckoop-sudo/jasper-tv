#!/bin/bash
# Gebruik: werk/test.sh ta kr sk   (namen uit werk/tests). Nodig: python3 met playwright en Chrome.
cd "$(dirname "$0")/.." || exit 1; python3 -m http.server 8123 >/dev/null 2>&1 & S=$!; sleep 1; cd werk/tests
for t in "$@"; do echo "== $t"; PYTHONPATH=. timeout 170 python3 $t.py 2>&1 | grep -E "ERR|Error" | cut -c1-240 | head -4; done; kill $S; echo KLAAR
