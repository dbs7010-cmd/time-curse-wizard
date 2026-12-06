# Project-local Game Studio skills

Copied, without modifying the skill text, from OpenAI's official `openai/plugins`
repository, `plugins/game-studio` version **0.1.2**, commit
`981b02c0c44058b595f3b4180002c3ae3c806d40` (2026-12-06).

Source: https://github.com/openai/plugins/tree/981b02c0c44058b595f3b4180002c3ae3c806d40/plugins/game-studio

The upstream plugin manifest declares MIT. Skills, supporting references and
scripts retain their original relative layout. No Product Design files are copied.

These are project-local skills, **not a confirmed app plugin connection**. Native
Game Studio installation was blocked by the cloud CLI's remote catalog response
`451 no_biscuit_no_service`. Product Design's app installation was unconfirmed.

Use `game-studio` to route, `web-game-foundations` for boundaries,
`phaser-2d-game` for the trial renderer, `game-ui-frontend` for the HUD, and
`game-playtest` for screenshot-based validation. Existing simulation rules remain
in `src/engine.js`; do not rewrite them to fit the renderer.
