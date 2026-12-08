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

정책 봇 시뮬레이션(재능별 120판, 최종 보스 격파율):

| 난이도 | 마법사 | 마법기사 | 수호자 | 네크로맨서 | 연금술사 |
|---|---|---|---|---|---|
| 쉬움 | 99% | 100% | 100% | 97% | 97% |
| 보통 | 59% | 80% | 98% | 70% | 73% |
| 어려움 | 40% | 62% | 85% | 32% | 42% |
| 악몽 | 11% | 23% | 72% | 13% | 14% |
| 종말 | 7% | 8% | 38% | 0% | 4% |

봇은 사람보다 단순하게 고르므로 실제 클리어율과 다를 수 있습니다. 무료 재능(마법사·마법기사)은 1~3단계를 깰 수 있고, 4~5단계는 기술·능력치 운이 따라야 합니다. 4~5단계에서 유료가 주는 이점은 아직 정하지 않았습니다. 영구 능력치는 금지이므로 후보는 유료 재능(예: 수호자) 정도이고, 가격은 정해지지 않았습니다.
