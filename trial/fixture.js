import {newRun,step} from '../src/engine.js';

// Recorded legal inputs from a one-skill start; no injected growth or rights.
// Re-recorded when enemies switched from fixed loops to seeded, readable action choices,
// and again when fights were lengthened (sturdier, softer-hitting enemies),
// and again when focus was retired and enemies announce each blow a beat ahead,
// and again when every action became one enemy move (2026-12-09),
// and again when story training stopped opening a pick screen,
// and again for flow v3 (forks between fights, no result screen, 2026-12-10),
// and again when the basic attack lost its grades (skill-only rewards are declined for health),
// and again for flow v4 (ten nodes a season, the guardian's trail and a mending camp, 2026-12-15),
// and again when ability cards rolled grades (일반 +1 / 레어 +2 / 레전더리 +3, 2026-12-28): one fight ends a turn sooner.
// and again when road foes grew sturdier and 빛결 베기 dulled when repeated (2026-12-28),
// and again for the derive rule (2026-12-30, 핵심 루프 v2: 파이어볼 Lv3 or spring square 9 → 화염술 길),
// and again for the free picks (2026-12-30 06:53: the run starts holding 파이어볼 and 마력 장막; the derive keeps 파이어볼).
export const TRIAL_SEED=10;
export const APPROACH=[{"type":"choose","index":0},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"restReward"},{"type":"choose","index":0},{"type":"restReward"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"restReward"},{"type":"choose","index":0},{"type":"restReward"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"restReward"},{"type":"choose","index":0},{"type":"take","index":0},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"battle","id":"fireball"},{"type":"restReward"},{"type":"startShard","index":1},{"type":"choose","index":0}];
export function createTrial(){return APPROACH.reduce((s,a)=>step(s,a).state,newRun(TRIAL_SEED,'mage',undefined,undefined,{basic:'fireball',guard:'veil',routes:false}));}
