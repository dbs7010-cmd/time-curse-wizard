# 시간과 저주와 마법사 — project instructions

## Start here

Read `docs/SPRING_PLAY.md`, `docs/REFERENCE_TRIAL.md` and `docs/CURRENT.md` before editing. The earlier
visuals were rejected by the user. Passing tests does not make those visuals an
accepted target. Keep the full existing game and the isolated encounter separate.

Use the installed project-local skills in `.agents/skills/`: `game-studio` routes
the work, then `web-game-foundations`, `phaser-2d-game`, `game-ui-frontend`, and
`game-playtest` as applicable. Supporting files live in `.agents/references` and
`.agents/scripts`. `.agents/README.md` records the official source and connection
limits. Local skill files are not proof that an app plugin is connected.

## Reference and scope

- Actually inspect supplied material. Record source timestamps, observed behavior,
  interpretation and unknowns separately. Frame samples are not full video/audio
  viewing. Do not invent a complete skill database or unobserved monetization rules.
- First make one convincing, playable encounter. Judge it with screenshots and
  actual inputs before expanding assets, seasons or systems. Do not call visual
  quality DONE merely because functionality tests pass.
- Preserve working simulation and saves. No full rewrite or unrelated refactor.
  The engine owns rules; Phaser adapts its events; DOM owns readable HUD text.
- Proceed autonomously within the authorized scope. Do not repeatedly request
  approvals. Report genuinely blocked decisions and continue independent work.

## User's visual requirements

- Fairytale illustration, coherent light and material across hero, enemy and world.
- Visible face, shoulders and spell hand; no full-body sliding or excessive crop.
- Actual opposing faces/eyelines. Inspect the image; do not guess facing from names.
- Distinct fixed appearance per talent, same young male protagonist underneath.
- Keep HP, next enemy move with light/medium/heavy strength, short results and
  skills readable. Show uses and cooldown together. Details belong behind a tap.
- Do not cram every screen into one viewport. Scroll and contextual panels are
  allowed. Avoid generic dashboard cards, ornamental filler and long battle prose.
- Short, synchronized cast/impact/damage feedback; reduced motion and fast mode.

## LOCKED rules

- One 23-year-old man, cursed at 13; his year equals 100 outside years.
- Humans took magic from demons; Time Demon, Time Tower, master's research and
  the accident at 13 matter. Four seasonal books; former lover's return matters.
  Do not invent the missing canonical final boss identity or ending.
- Spring → summer → autumn → winter → winter → autumn → summer → spring → final boss.
- Death completely resets the run, growth, skills, equipment, choices, relations
  and the character/world's memory. No permanent stats. Only the player remembers.
- Five talents. Mage and magic knight free; guardian, necromancer and alchemist
  paid unlock targets. Account unlock/purchase rights are separate from run growth.
- Mage begins with Fireball only. The trial fixture must reach later skills through
  legal engine actions, not injected growth.
- Original game code, art, audio, icons and wording must not be extracted/copied.
- Never mark real ads, purchases, restore, cloud saves or native mobile validation
  DONE using mocks, adapters or browser emulation alone.

## Validation

Run `npm ci` when dependencies are missing, `npm run check`, `npm test`,
`npm run build`. For trial changes run `python3 tests/trial_browser_checks.py`
against the served build (override `TRIAL_URL` when needed). Inspect screenshots,
not only DOM assertions. Offer the managed preview; open it only on request.

For the free-talents spring entry (`trial/play.html`), also run
`python3 tests/spring_browser_checks.py` (`SPRING_URL` overrides the server) and
`python3 tests/spring_pwa_checks.py` when changing loading/cache behavior. The latter
uses the delivered legacy ZIP, configurable with `LEGACY_BUILD_ZIP`. Do not replace
the full game's existing entry, stores or account save keys with this preview.

The same entry now follows all eight seasons to the final threshold. Also run
`python3 tests/summer_browser_checks.py` for seasonal travel, random enemies,
replacement, ad unavailability, save restoration and death; run
`python3 tests/summer_presentation_checks.py` for summer ambience and audio changes.
For later seasons run `python3 tests/seasonal_browser_checks.py`, followed by
`python3 tests/seasonal_offline_checks.py` (the latter resumes an actual checkpoint
captured by the former). Do not invent the missing canonical final boss or ending.
The latest scope and evidence live in `docs/SEASONAL_PLAY.md` and
`docs/validation/seasonal-play.json`. Earlier spring/summer reports are historical.
