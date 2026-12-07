# 미술 검사

저장소 루트에서 실행합니다. Python3/Pillow/numpy/Playwright 및 Chromium이 필요합니다. 스크립트의 Chromium 경로는 /usr/bin/chromium이며 다른 환경에서는 실제 경로를 사용합니다.

```sh
TCW_ART_QA_ROOT="$PWD/art/b" TCW_ART_MASTER_ROOT="$PWD/art/b-source" python3 tools/art-qa/qa-expansion.py
TCW_ART_QA_ROOT="$PWD/art/b" python3 tools/art-qa/qa-visual-review.py
TCW_ART_QA_ROOT="$PWD/art/b" python3 tools/art-qa/qa-presentation.py
```

시전점 추가 검사: `TCW_ART_QA_ROOT="$PWD/art/b" TCW_ART_MASTER_ROOT="$PWD/art/b-source" python3 tools/art-qa/qa-cast-anchors.py`

위 검사는 실제 이미지·좌표·브라우저 조립을 확인합니다. 게임 전투·실기기·SDK 완료를 증명하지 않습니다. 저장소의 원본 index는 art/b-source/index.json입니다.
