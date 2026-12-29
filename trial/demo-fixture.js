import {newRun,step} from '../src/engine.js';

// 3-minute boss demo (demo.html): the spring guardian on 어려움, reached by replaying recorded legal inputs
// from a fresh mage run (no injected skills, stats or saves). Recorded 2026-12-24 on 3fcd406;
// re-recorded 2026-12-30 for the derive rule (파이어볼 → 화염술 길 mid-spring) on seed 4: pure Fireball falls in 14 turns
// and reading the tells wins in about 17 (re-recorded for the v2 fight lengths, 6단계; picked so a reader wins well inside 3:00).
// In this fight pressing only Fireball falls in about seven turns; reading the guardian's tells and guarding
// its heavy blows wins in about twenty (engine check in tests/trial.test.mjs).
export const DEMO_SEED=4,DEMO_DIFFICULTY=3;
export const DEMO_APPROACH=[{"type":"choose","index":0},{"type":"battle","id":"fireball"},{"type":"battle","id":"guard"},{"type":"battle","id":"fireball"},{"type":"battle","id":"guard"},{"type":"battle","id":"fireball"},{"type":"take","index":1},{"type":"choose","index":0},{"type":"take","index":1},{"type":"battle","id":"iceLance"},{"type":"battle","id":"fireball"},{"type":"battle","id":"iceLance"},{"type":"take","index":1},{"type":"choose","index":0},{"type":"battle","id":"iceLance"},{"type":"battle","id":"fireball"},{"type":"battle","id":"guard"},{"type":"battle","id":"iceLance"},{"type":"take","index":1},{"type":"choose","index":0},{"type":"take","index":1},{"type":"battle","id":"iceLance"},{"type":"battle","id":"iceCage"},{"type":"battle","id":"iceLance"},{"type":"take","index":1},{"type":"startShard","index":0},{"type":"choose","index":0}];
export function createBossDemo(){return DEMO_APPROACH.reduce((s,a)=>step(s,a).state,newRun(DEMO_SEED,'mage',DEMO_DIFFICULTY));}
