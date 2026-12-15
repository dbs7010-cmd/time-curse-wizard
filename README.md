# 시간과 저주와 마법사

## 최신 추가 미술

**2026-12-15 V2**: 길별 방어15＋공용 자세3, 상점7, 모래시계1, **모닥불 대신 돌수로·물시계 쉼터**1 — 현재27개. 방어/자세18개는 `art-runtime/skill/`에도 있습니다. [최신 전달 안내](docs/IMAGE_DELIVERY.md#dec15delivery)의 길별 매핑과 새 쉼터를 사용하세요. 실제 게임 연결은 Claude 작업입니다.

[클로드용 추가 미술 전달 안내](docs/IMAGE_DELIVERY.md)를 먼저 읽으세요. 최종 보스·누락스킬·물품·장비·문장·FX·엔딩·스토어 그림과 PNG원본을 추가했습니다. 기존 진행 중인 게임 브랜치에서는 안내의 선택 파일 가져오기와 인덱스 갱신을 사용합니다.

모바일 세로형 턴제 텍스트 로그라이크 RPG입니다. 이 저장소의 **main**에 기존 게임 코드, 최신 B안 이미지, 선택한 PNG 원본, 클로드 인계 문서를 함께 모았습니다. ZIP을 따로 전달하지 않고 저장소 하나를 연결하면 됩니다.

**클로드는 먼저 [CLAUDE.md](CLAUDE.md)와 [인계 시작 안내](docs/handoff/00-START-HERE.md)를 읽으세요.**

## 들어 있는 것

| 경로 | 내용 |
|---|---|
| `src/`, `trial/`, `assets/` | 기존 Phaser3/JS 게임·8계절 진행·48스킬·사운드 |
| `art/b/` | 최신 B안 실행용 원화106개, 아틀라스330프레임, SVG30개, 폰트·UI·FX·주석466개 |
| `art/b-source/` | 같은 선택 원화의 원본PNG106장과 SHA256 |
| `docs/handoff/` | 확정 콘셉트·코드 상태·레퍼런스 분석·실패 원인·남은 작업·검증 |
| `tools/art-qa/` | 미술 파일·좌표·실제 브라우저 검수 스크립트 |

## 실행

Node20이상·Python3이 필요합니다.

```sh
git clone https://github.com/dbs7010-cmd/time-curse-wizard.git
cd time-curse-wizard
npm ci
npm run check
npm test
npm run build
npm run dev
```

게임: `http://localhost:3001/trial/play.html`. `dist/`가 있으면 빌드 결과를 우선하므로 수정 후 다시 빌드하세요. 원래 전체 UI는 `/`, 구 시험 화면은 `/trial/index.html`입니다.

미술 검수는 별도 터미널에서 `python3 -m http.server 8765 --directory art/b`를 실행하고 `http://localhost:8765/preview/expansion.html`을 엽니다. 재능·계절 장소·버튼·전투 배치·표시 보정 예시를 볼 수 있습니다.

## 현재 상태와 다음 작업

기존 소스119개 단위 검사·웹 빌드·브라우저 기본 조작 검증을 통과했습니다. 최신 미술도 파일·주석·UI·효과·배치·시전점 검수를 마쳤습니다. **최신 B이미지는 art/에 준비된 상태이며 현재 게임 로더는 아직 구미술을 사용합니다.** 클로드의 첫 작업은 새 미술을 실제 봄 전투에 연결하고, 행동 전 강/중/약 정답·정확 피해 노출을 없애는 것입니다.

일반40+강화귀환40의 새 몬스터 전투 데이터,9번째 정식 최종 보스/엔딩,실 광고·결제·복원,네이티브/휴대폰 검증은 남았습니다. 자세한 [문제·BLOCKED 기록](docs/handoff/04-BLOCKERS-AND-DECISIONS.md)과 [구현 순서](docs/handoff/05-FIRST-TASKS.md)를 따르세요.

전체 이미지·PNG원본·SVG·폰트가 빠짐없이 있는지는 저장소 루트에서 `python3 tools/verify-handoff.py`로 검사할 수 있습니다.

## 핵심 규칙

같은23세 주인공·재능5종. 마법사와 마법기사는 무료, 나머지3종은 유료 해금 대상입니다. 봄→여름→가을→겨울→겨울→가을→여름→봄→최종 보스. 사망하면 회차 전체가 초기화되며 영구 능력치 성장은 없습니다. 계정의 구매/해금 권한은 별도입니다.

최신 승인 B화풍은 깔끔한 잉크선·3단 셀 명암·디테일한 카툰 판타지입니다. 옛 반실사 지시는 역사 자료로만 보존합니다.

## 출처

우리 게임 일러스트는 자체 생성 원본이며 [에셋 사용 안내](art/b/ASSET_LICENSES.md)를 동봉했습니다. SUIT/Pretendard의 OFL문서를 유지합니다. 기존 음악은 자체 작곡/합성, Phaser는 MIT의존성입니다. 《겨울의 탑》 원본 영상·공략·이미지는 비공개 분석 자료이므로 이 공개 저장소에는 넣지 않았으며, [관찰 근거와 미확인 범위](docs/handoff/03-REFERENCE-EVIDENCE.md)만 기록했습니다.
