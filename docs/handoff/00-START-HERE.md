# 클로드 시작 안내 — GitHub 통합본

이 저장소 **main** 하나를 개발 환경에 연결하면 됩니다. 별도 ZIP을 받을 필요가 없습니다. 일반 채팅에 URL을 붙이는 것과 실행 가능한 개발 환경에서 clone하여 수정하는 것은 다릅니다. 파일을 실제로 읽고 실행 가능한 Claude Code 환경에서 작업하세요.

## 읽는 순서

루트 `CLAUDE.md` → `AGENTS.md` → 이 폴더01~07문서 → `art/b/CLAUDE_HANDOFF.md`·`art/b/PRESENTATION_GUIDE.md`. 복사할 첫 지시문은 `docs/handoff/CLAUDE_PROMPT.txt`입니다.

## 위치

- 기존 게임: `src/`, `trial/`, `assets/`. 기준 원본 커밋은63e0ff69b85d59a208eeace41fac47371df92d91. 원본 개발 브랜치 codex/reference-first-trial도 보존합니다.
- 최신 실행용 미술: `art/b/` (상대경로와 실제 frame좌표를 읽음).
- 선택 원본PNG106장: `art/b-source/`. sourceSha256은 `art/b/manifest.json` 및 `art/b-source/index.json`에서 확인.
- 설명/문제/우선순위: `docs/handoff/`.
- 기존 검사 기록: `docs/handoff/validation/`, 과거 전체 게임 기록: `docs/validation/`.

이전 ZIP안내의 ‘main은 README만’·‘이미지는GitHub에없음’은 통합 이전의 사실입니다. 이제 main에 소스·최신 미술·인계 문서가 함께 있습니다. 코드가 새 미술을 실제로 로드하도록 연결한 것은 아니므로 첫 P0 작업부터 진행하세요.

## 첫 실행

```sh
npm ci
npm run check
npm test
npm run build
npm run dev
```

기본 URL은 http://localhost:3001/trial/play.html. 원래 Cloud /game 프록시 경로를 다른 환경에서 그대로 가정하지 마세요. 미술 뷰어는 README의 별도 HTTP서버로 실행합니다. 앱 빌드에 전체 art를 복사해서 PWA선캐시가345MiB로 커지는 실수를 하지 마세요.

현재 main은 기존 코드와 미술을 **한 저장소에 모은 인계 상태**입니다. 최종 보스/엔딩·실SDK·실기기 출시가 끝났다고 보고하지 않습니다. 원작 영상/공략/초기 컨셉 이미지는 비공개 참조 원본으로 별도 보존했고, 공개 저장소에는 분석 문서만 넣었습니다.
