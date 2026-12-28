import {newRun,step} from '../src/engine.js';

// 3-minute boss demo (demo.html): the spring guardian on 어려움, reached by replaying recorded legal inputs
// from a fresh seed-12 mage run (no injected skills, stats or saves). Recorded 2026-12-24 on 3fcd406.
// In this fight pressing only Fireball falls in about seven turns; reading the guardian's tells and guarding
// its heavy blows wins in about twenty (engine check in tests/trial.test.mjs).
export const DEMO_SEED=12,DEMO_DIFFICULTY=3;
export const DEMO_APPROACH=[{"type":"startShard","index":0},{"type":"choose","index":0},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"guard"},{"type":"battle","id":"fireball"},{"type":"battle","id":"guard"},{"type":"battle","id":"fireball"},{"type":"take","index":0},{"type":"choose","index":0},{"type":"take","index":0},{"type":"battle","id":"arcaneBolt"},{"type":"battle","id":"arcaneBolt"},{"type":"battle","id":"potion"},{"type":"battle","id":"arcaneBolt"},{"type":"take","index":1},{"type":"choose","index":0},{"type":"take","index":0},{"type":"battle","id":"arcaneBolt"},{"type":"battle","id":"arcaneBolt"},{"type":"battle","id":"fireball"},{"type":"take","index":1},{"type":"choose","index":0},{"type":"take","index":1},{"type":"battle","id":"arcaneBolt"},{"type":"battle","id":"arcaneBolt"},{"type":"battle","id":"potion"},{"type":"battle","id":"guard"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"take","index":0},{"type":"choose","index":1}];
export function createBossDemo(){return DEMO_APPROACH.reduce((s,a)=>step(s,a).state,newRun(DEMO_SEED,'mage',DEMO_DIFFICULTY));}
