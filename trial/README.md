# Reference-first encounter trial

The follow-up at `play.html` is a complete first-spring preview for the two free
talents, with fresh starts, original events, three fights, rewards, book acquisition,
separate local saves and full death reset. `index.html` retains the fixed encounter
fixture below. See `docs/SPRING_PLAY.md` and its validation record for current scope.

This is a separate trial at `/game/trial/index.html`; the previous application at `/game/`
is preserved. It is not a claim that the requested full game is complete.

## Brief fixed before implementation

- Fantasy: a young wizard faces a cursed spring guardian in one painted forest.
- View: locked, opposing diagonal eyelines; visible face and hands, no animated
  cutout bodies. One coherent painting avoids the rejected atlas/background seams.
- Materials: restrained dark forest HUD, warm paper-colored type, thin brass edges.
- Typography: local Pretendard. No paragraphs or development terms in battle.
- Verbs: read the forecast; cast, guard, focus or heal; inspect details only on demand.
- Information order: enemy HP and next move, painting, player HP, two result lines,
  then the five-slot skill bar: basic attack | guard | three free slots. Free slots take
  the talent's own skills, common skills, or (from the second season) other talents' skills.
  Herbs are an item chip beside the hero's status, not a slot.
- Grades: taking the same skill again raises it 일반 → 고급 → 희귀 → 에픽 (rim colour on the
  tile). An epic skill can be fused from a skill reward into one of two legendary forms. The battle screen fits one screen without scrolling.
- Motion: short projectiles, local impacts, separate damage numbers; no full-body
  sliding. Respect reduced motion and provide a faster combat option.
- State: reuse the existing pure engine. Animation consumes returned events;
  each impact updates its own HP bar. Inputs are locked until resolution finishes.
- Save boundary: the trial does not read or write the main game's run or account.

`fixture.js` reaches the guardian by replaying legal actions from a new seed-12
mage run. It does not inject skills or stats. Starting with Fireball is preserved.

The reference's 01:52–02:10 sequence was examined at two-second intervals, alongside
the prior 125ms timing sample at 01:57–01:59. This establishes visual/action
boundaries, not every frame or the source's audio. See `docs/REFERENCE_TRIAL.md`.

## Run

`npm ci && npm run build`, then serve `dist/`. The managed port-3000 server serves
this page at `/game/trial/index.html`. Phaser 3.90.0 is bundled locally by the build;
no runtime CDN is used. Main application and its service worker are unchanged.

## 난이도 (쉬움 · 보통 · 어려움 · 악몽 · 종말)

시작 화면에서 재능보다 먼저 고릅니다. 적의 체력·공격만 바뀌고 주인공은 모든 단계에서 똑같이 시작합니다(영구 성장 없음). 저장·재시작·사망 초기화 뒤에도 고른 난이도가 유지됩니다.

정책 봇 시뮬레이션(재능별 120판, 최종 보스 격파율, 재능 규칙 조정 후):

| 난이도 | 마법사 | 마법기사 | 수호자 | 네크로맨서 | 연금술사 |
|---|---|---|---|---|---|
| 쉬움 | 99% | 100% | 100% | 99% | 100% |
| 보통 | 73% | 86% | 86% | 75% | 78% |
| 어려움 | 43% | 66% | 78% | 53% | 47% |
| 악몽 | 21% | 40% | 52% | 28% | 25% |
| 종말 | 7% | 6% | 23% | 8% | 8% |

## 재능별 전투 규칙

수치는 `src/combat-skills.js`의 `TALENT_RULES` 한 곳에 모여 있습니다. 전투 중 상태 칩과 행동 기록에 항상 보입니다.

- 마법사 · 공명: 공격 마법 세 번째마다 피해 2배, 잔불 6.
- 마법기사 · 연계: 검술↔마법을 바꿔 쓰면 피해 +25%, 보호막 3.
- 수호자 · 반격: 보호막으로 받아 낸 타격마다 2 + 마력 10% 되받아침. 방어 시 보호막 1·반격 1. 시작 체력 66, 방어 0.
- 네크로맨서 · 흡수: 저주 피해의 절반만큼 체력 회복. 적 상태에 저주 수치 표시.
- 연금술사 · 장치: 충전이 있으면 장치마다 3 + 마력 30% 자동 피해. 장치·충전 수 표시.

봇은 사람보다 단순하게 고르므로 실제 클리어율과 다를 수 있습니다. 무료 재능(마법사·마법기사)은 1~3단계를 깰 수 있고, 4~5단계는 기술·능력치 운이 따라야 합니다.

### 새로고침 (4~5단계의 유료 이점, 겨울의 탑과 같은 구조)

- 첫 번째 봄(1막): 보상 새로고침 무료.
- 그 뒤: 보석을 써야 새로고침. 광고 새로고침은 없습니다. 활성 월패스는 새로고침을 포함하는 것으로 두었지만, 조건은 확정하지 않았습니다.
- 보석 차감은 서버 장부(`ledger.spendGems`)만 할 수 있습니다. 장부가 없으면 보석은 그대로이고 보상도 바뀌지 않습니다. 새로고침 한 번의 보석 값, 월패스 가격은 아직 정하지 않았습니다.
- 봇이 매 보상마다 새로고침을 쓰면 악몽 클리어율: 마법사 11%→21%, 마법기사 23%→33%. 종말은 거의 차이가 없습니다(5~8%).

## 화면 흐름

타이틀 → 캐릭터 선택(큰 캐릭터 카드) → 프롤로그와 난이도 슬라이더 → 첫 번째 봄. 전투에서 적 이름·체력은 그림 위쪽에, 적의 다음 움직임은 행동 기록 맨 아래 줄에 나옵니다. 전투는 주인공이 왼쪽 아래 앞쪽, 적이 오른쪽 뒤쪽에 섭니다. 승리하면 같은 전장이 흐려지고 그 위에 기술 선택 창이 뜹니다. 계절 마법서도 수호자 전장 위에 같은 방식으로 뜹니다.
