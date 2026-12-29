#!/bin/sh
# Local test server for the 시간과 저주와 마법사 test build: http://127.0.0.1:47301/ (close this window to stop).
cd "$(dirname "$0")" || exit 1
URL=http://127.0.0.1:47301/
( sleep 1; (command -v open >/dev/null && open "$URL") || (command -v xdg-open >/dev/null && xdg-open "$URL") ) &
exec python3 -m http.server 47301 --bind 127.0.0.1
