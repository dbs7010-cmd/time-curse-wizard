# Current project instructions for Codex / Claude

This handoff supersedes the historical art and intent-label instructions in docs/handoff/HISTORICAL_AGENTS.md. Follow latest user decisions in docs/handoff/01-GAME-CONCEPT.md; do not restore earlier rejected visuals.

- Use the existing ESM engine + Phaser 3 + DOM HUD. No full rewrite. Rules/state belong to src/engine.js and related rules modules; rendering consumes results.
- Entry: trial/play.html. Original source branch codex/reference-first-trial, base63e0ff69b85d59a208eeace41fac47371df92d91. Published handoff is on main. main now includes the game, latest art and this handoff.
- Same23-year-old protagonist, five talents. Mage and spellblade FREE; guardian/necro/alchemist paid unlocks. No permanent run growth. Reset all run state on death; account entitlements persist separately.
- Nine required stages: spring/summer/autumn/winter/winter/autumn/summer/spring/final boss. Existing core currently ends after eight at threshold; do not claim a complete ending.
- Approved B art is art/b/, clean ink / three-value cel shading / matte detailed cartoon fantasy. Latest talent expressions/hairstyles are fixed. Do not restore old semi-realistic art from stale guidance.
- Hero left faces right, enemy right faces left. Face/hands/weapons visible, contain not crop. Use annotated manifest/atlas, actual sizes and cast anchors. Read PRESENTATION_GUIDE.md before porting Canvas2D presentation to Phaser.
- Enemy action prose is the prediction clue. Hide pre-action light/medium/heavy answer labels and exact damage in visible AND accessibility UI; retain internal mechanics and after-action damage.
- Minimal combat UI: HP, concise enemy clue/result, status icons, skills. Long details in separate views. Real button states,44px input targets, reduced-motion, synchronous impact/HP/audio.
- Reuse saves/migrations and sound. Preserve119-test baseline; add meaningful tests for new rules. Browser captures are required to assess the real game; art viewers and counts are not gameplay completion.
- Lazyload current talent/chapter/enemy. Existing PWA precaches all files: change policy before adding96MiB art. Dispose textures/caches.
- No fake ad/purchase/restore success. Preserve verified adapter boundaries; actual SDK/ledger/store tests remain unimplemented. Do not invent prices/pass benefits or major ending revelations.
- References are private analysis inputs; do not ship or push copyrighted original frames/video/guide into public game assets.

Read CLAUDE.md and docs/handoff/00-START-HERE.md before changes. Work autonomously within this scope; do not repeatedly seek approval for reversible implementation.
