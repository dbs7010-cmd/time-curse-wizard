# Claude Code: 시간과 저주와 마법사

## 최신 추가 미술

**2026-12-15 V2**: 길별 방어15＋공용 자세3, 상점7, 모래시계1, **모닥불 대신 돌수로·물시계 쉼터**1 — 현재27개. 방어/자세18개는 `art-runtime/skill/`에도 있습니다. [최신 전달 안내](docs/IMAGE_DELIVERY.md#dec15delivery)의 길별 매핑과 새 쉼터를 사용하세요. 실제 게임 연결은 Claude 작업입니다.

[클로드용 추가 미술 전달 안내](docs/IMAGE_DELIVERY.md)를 먼저 읽으세요. 최종 보스·누락스킬·물품·장비·문장·FX·엔딩·스토어 그림과 PNG원본을 추가했습니다. 기존 진행 중인 게임 브랜치에서는 안내의 선택 파일 가져오기와 인덱스 갱신을 사용합니다.

이 저장소의 main에 코드·최신 B미술·PNG원본·인계 지침이 있습니다. 별도 ZIP은 필요하지 않습니다.

먼저 AGENTS.md, docs/handoff/00-START-HERE.md와01~07문서, art/b/CLAUDE_HANDOFF.md 및 PRESENTATION_GUIDE.md를 실제로 읽습니다. 최신 사용자 지시는 과거 HISTORICAL 문서보다 우선합니다.

첫 실행 작업은 docs/handoff/05-FIRST-TASKS.md P0: 기존 엔진을 살려 /trial/play.html의 봄 전투에 art/b 원화를 연결하고, 행동 전 공격강도의 정답·정확 피해를 가시UI/aria에서 없애세요. 짧은 적 묘사로 판단하고 실제 충돌·HP·피해·음향을 동기화합니다. art/b-source는 같은 선택 원화의 원본PNG입니다.

Node20+Python3, npm ci → npm run check → npm test → npm run build → npm run dev. 기본주소 http://localhost:3001/trial/play.html. 게임은 아직 구미술을 사용합니다. 큰 art폴더를 기존PWA전체precache에 추가하지 않습니다.

단일23세 주인공·재능5종·무료 마법사/마법기사·유료 나머지3종, 사망 완전 초기화/영구능력치 없음,9단계 계절 순서를 유지합니다. 실제 코어는8계절 뒤threshold까지이므로 최종 보스·엔딩은 미구현입니다. 실SDK/실기기/가격·사업 결정의 미확정도 숨기지 마세요. 불필요한 승인을 반복하지 말고 가능한 구현·테스트·빌드까지 진행합니다.
