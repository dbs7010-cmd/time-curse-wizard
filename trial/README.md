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

### 전투 길이

적 체력은 늘리고 공격은 낮춰 한 전투가 여러 번 주고받는 싸움이 되게 했습니다(`src/content.js`의 `FIGHT_PACE`: 체력 ×2.4·공격 ×0.65, 첫 봄은 체력 ×1.7·공격 ×0.5). 보통 난이도 평균 6.6(마법사)~9.4턴(수호자). 긴 전투에서는 저주·독·시체·보호막처럼 쌓이는 힘이 유리해져 재능마다 결과가 다릅니다. 이전 버전에서 전투 중에 저장한 세이브는 적의 남은 체력 비율을 유지한 채 새 체력으로 옮겨집니다(balanceVersion 5).

정책 봇 시뮬레이션(재능별 90판, 최종 보스 격파율, 전투 길이 연장 후; 표본이 작아 ±8%쯤 흔들림):

| 난이도 | 마법사 | 마법기사 | 수호자 | 네크로맨서 | 연금술사 |
|---|---|---|---|---|---|
| 쉬움 | 100% | 100% | 100% | 100% | 100% |
| 보통 | 76% | 86% | 90% | 87% | 80% |
| 어려움 | 57% | 63% | 79% | 70% | 77% |
| 악몽 | 42% | 37% | 61% | 50% | 46% |
| 종말 | 24% | 8% | 40% | 26% | 28% |

수호자(유료)는 어려움 이상에서 가장 높게 유지합니다(사용자 결정, 2026-12-08).

## 재능별 전투 규칙

수치는 `src/combat-skills.js`의 `TALENT_RULES` 한 곳에 모여 있습니다. 전투 중 상태 칩과 행동 기록에 항상 보입니다.

- 마법사 · 공명: 공격 마법 세 번째마다 피해 2배, 잔불 6.
- 마법기사 · 연계: 검술↔마법을 바꿔 쓰면 피해 +40%, 보호막 5. 시작 체력 100.
- 수호자 · 반격: 보호막으로 받아 낸 타격마다 1 + 마력 5% 되받아침. 방어 시 보호막 1·반격 1. 시작 체력 58, 방어 0.
- 네크로맨서 · 시체: 쓰러뜨린 일반 적을 보상 화면에서 시체로 일으킨다(최대 2, 보스 불가). 시체는 매 턴 공격하고, 받는 타격의 10%를 대신 맞는다. 살아남은 전투마다 +4%씩 강해진다(Lv.8까지). 쓰러진 시체는 영영 사라진다. 대신 시작 체력이 46으로 낮아 첫 봄이 가장 어렵다(종말 난이도 사망의 대부분이 첫 계절). 저주 피해의 25%를 흡수.
  - 시체 빌드: 패시브 「시체 군주」를 얻으면 시체가 타격을 전부 대신 받는다(앞 시체가 무너지면 다음 시체가). 레벨당 시체가 받는 피해 −6%·시체 공격 +20%, 주인공 체력이 가득해 넘친 회복의 절반이 시체로 간다. 「시체의 부름」(작은 피해 + 시체 체력 40%)과 「망령의 합창」(시체 공격 +2/레벨)으로 키운다.
  - 흑마법 빌드: 시체를 방패로 두고 쇠약의 숨(저주 1 + 적 피해 −20% 2턴)·붉은 잉크의 서약으로 직접 친다.
- 연금술사 · 약물: 시작 체력 140. 시작 기술 불꽃 코일(피해 21)이 시약을 묻힌다(붉은 → 푸른). 두 시약이 묻은 적을 압력꽃 폭발로 터뜨리면 피해 +250%. 1턴 붉은, 2턴 푸른, 3턴 폭발. 장치 자동 공격(장치마다 5 + 마력 30%)도 그대로.
  - 독 빌드: 독 안개(독 6 + 3턴 회피 50%), 불씨 약병(잔불 5 + 독 3). 독은 턴마다 중첩 + 마력 40% 피해, 1씩 줄어든다.
- 새 기술·패시브(쇠약의 숨·시체의 부름·시체 군주·독 안개·불씨 약병)는 그 재능 전용이라 다른 재능의 보상에 나오지 않는다.

봇은 사람보다 단순하게 고르므로 실제 클리어율과 다를 수 있습니다. 무료 재능(마법사·마법기사)은 1~3단계를 깰 수 있고, 4~5단계는 기술·능력치 운이 따라야 합니다.

### 새로고침 (4~5단계의 유료 이점, 겨울의 탑과 같은 구조)

- 무료 새로고침: 보상 화면마다 1번. 첫 번째 봄(1막)에는 누구나, 그 뒤에는 월패스가 있을 때만.
- 보석 새로고침: 보상 화면마다 **횟수 제한 없음**, 1번에 보석 20(`GEM_COSTS.refresh`). 원하는 기술·장비가 나올 때까지 찾는 것이 과금 고숙련자의 이점입니다.
- 보석 새로고침은 **보유 기술 강화**가 잘 나옵니다: 확률 ×3(`GEM_REFRESH.ownedBoost`), 그리고 강화할 수 있는 보유 기술이 있으면 최소 1개는 반드시 나옵니다(물품 보상 제외). 무료 새로고침과 처음 뜨는 보상은 그대로라 무과금 확률은 바뀌지 않습니다.
- 종말, 정책 봇이 보상마다 보석 새로고침 3번: 마법사 28→35%, 마법기사 12→18%, 수호자 38→52%, 네크로맨서 28→33%, 연금술사 28→23%(재능별 60판, 흔들림 범위 안). 봇은 고르는 실력이 낮아서 실제 고숙련자는 이보다 높을 것으로 봅니다.
- 보석 차감은 서버 장부(`ledger.spendGems`)만 할 수 있습니다. 장부가 없으면 보석은 그대로이고 보상도 바뀌지 않습니다.
- 보스 보정은 없습니다(사용자 결정). 종말 목표: 새로고침을 잘 쓰는 과금 고숙련자는 40~60%, 나머지는 지금 정도(위 표의 8~40%).
- 측정의 한계: 정책 봇은 보상을 잘 고르지 못해서, 보석 새로고침을 많이 써도 종말 격파율이 거의 그대로입니다(보상마다 3번: 11~42%). 미리 그 계절 끝까지 돌려 보고 고르는 근사 봇은 새로고침 3번으로 마법사·네크로맨서·연금술사 17%, 마법기사 46%, 수호자 67%(재능별 24판). 여정 끝까지 미리 보면 난수를 알아 버려 58~92%로 너무 높습니다. 그래서 40~60% 목표는 실제 사람 플레이로 확인해야 합니다. 이 근사가 맞다면 마법사·네크로맨서·연금술사는 과금 고숙련자에게도 아직 어렵습니다.

## 화면 흐름

타이틀 → 캐릭터 선택(큰 캐릭터 카드) → 프롤로그와 난이도 슬라이더 → 첫 번째 봄. 전투에서 적 이름·체력은 그림 위쪽에, 적의 다음 움직임은 행동 기록 맨 아래 줄에 나옵니다. 전투는 주인공이 왼쪽 아래 앞쪽, 적이 오른쪽 뒤쪽에 섭니다. 승리하면 같은 전장이 흐려지고 그 위에 기술 선택 창이 뜹니다. 계절 마법서도 수호자 전장 위에 같은 방식으로 뜹니다.
