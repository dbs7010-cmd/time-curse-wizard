// 2026-12-30 (엉성이님 06:53): a new run now opens with random basic-attack and defence picks. Most tests were written
// against a run that holds the talent's own first attack and its own defence, so this starts runs that way through the
// engine's own newRun options. Tests of the picks themselves use the engine's newRun directly.
import { newRun as engineNewRun, step, startShardOffers } from '../src/engine.js';
import { TALENTS, TALENT_GUARDS, PATHS } from '../src/skills.js';
// 2026-12-30 (LOYOON RE-DESIGN v1.2): tests of the fixed chapter layout keep the first spring's own nodes; route tests
// (routes.test.mjs) start runs with the two places.
export const homeOpts=talent=>({basic:TALENTS[talent].start,guard:TALENT_GUARDS[talent].kind,routes:false});
export function newRun(seed,talent='mage',difficulty,part,opts){return engineNewRun(seed,talent,difficulty,part,opts?{routes:false,...opts}:homeOpts(talent));}
export { engineNewRun };
// A run that holds path i's basic attack (and that line's defence) and has derived it, the way a v2 test needs it.
export function derived(talent,i,seed=11){
  const key=Object.keys(PATHS[talent])[i],p=PATHS[talent][key];
  const s=engineNewRun(seed,talent,undefined,undefined,{basic:p.start,guard:(p.guard||TALENT_GUARDS[talent]).kind,routes:false});
  s.build.actives[p.start]=3;const at=startShardOffers(s).indexOf('derive:'+p.start);if(at<0)throw new Error('no derive card');
  return step(s,{type:'startShard',index:at}).state;
}
