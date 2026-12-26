import { newRun, normalizeRun, validRun, currentNode, primarySkill } from '../src/engine.js';
import { SKILLS, TALENTS } from '../src/skills.js';
import { ENEMIES, NORMAL_ENEMIES, CHAPTERS, DIFFICULTIES, DEFAULT_DIFFICULTY } from '../src/content.js';
import { FREE_TALENTS } from '../src/services.js';

export const SPRING_SAVE_KEY='tcw.spring-preview.run.v1';
// A save that no longer reads is copied here before anything can overwrite it (a new run writes SPRING_SAVE_KEY).
export const SPRING_UNREADABLE_KEY='tcw.spring-preview.run.v1.unreadable';
export const SPRING_SETTINGS_KEY='tcw.spring-preview.settings.v1';
export const MAX_PLAYABLE_STAGE=CHAPTERS.length-1;
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])):value;
const sameRun=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));

// Saves accept every talent; starting one is limited to the talents the player owns.
const KNOWN=id=>Object.hasOwn(TALENTS,id);
export function createSpringRun(seed,talent='mage',difficulty,owned=FREE_TALENTS,part=1) {
  if(!owned.includes(talent))throw new Error('아직 열지 않은 재능이에요.');
  return newRun(seed,talent,difficulty,part===2?2:1);
}

export function encodeSpringSave(state,{enemyId=null}={}) {
  const clean=structuredClone(state),death=clean.scene==='death';
  if(death)clean.scene='story';
  if(!KNOWN(clean.talent)||clean.stage>MAX_PLAYABLE_STAGE||!validRun(clean))throw new Error('여정을 저장할 수 없어요.');
  // Death's engine result is a new, empty run. Never serialize the defeated run.
  if(death&&!sameRun(clean,newRun(clean.rng,clean.talent,clean.difficulty,clean.part===2?2:1)))throw new Error('초기화된 여정만 저장할 수 있어요.');
  return JSON.stringify({format:1,death,state:clean,enemyId:death?null:state.battle?.enemyId||enemyId});
}

export function decodeSpringSave(raw) {
  try{
    const saved=JSON.parse(raw);
    if(saved?.format!==1||typeof saved.death!=='boolean')return null;
    if(saved.death){
      // A death save stands for a brand-new run: rebuild it from its seed and talent under the
      // current rules, so a balance change never strands a player on the death screen.
      const rng=saved.state?.rng,talent=saved.state?.talent;
      if(!Number.isInteger(rng)||rng<=0||rng>0xffffffff||!KNOWN(talent))return null;
      const level=saved.state?.difficulty??DEFAULT_DIFFICULTY;
      if(!DIFFICULTIES[level]||!Number.isInteger(level))return null;
      const state=newRun(rng,talent,level,saved.state?.part===2?2:1);state.scene='death';
      return {state,enemyId:null};
    }
    const state=normalizeRun(saved.state);
    if(!state||!KNOWN(state.talent)||state.stage>MAX_PLAYABLE_STAGE||!validRun(state))return null;
    const enemyId=saved.enemyId||null;
    if(enemyId&&!ENEMIES[enemyId])return null;
    if(state.scene==='reward'&&!['train','passive','shop','shard'].includes(state.reward.kind)&&currentNode(state).type==='battle'){
      const node=currentNode(state);
      if(enemyId!==node.enemy&&!node.alternates?.includes(enemyId)&&!node.encounters?.includes(enemyId)&&!(state.stage>0&&NORMAL_ENEMIES.includes(node.enemy)&&NORMAL_ENEMIES.includes(enemyId)))return null;
    }
    return {state,enemyId};
  }catch{return null;}
}

// Story copy lives in content.js (STORY_BEATS and the flow-v3 chapter layout).
export function springStory(state) {return currentNode(state);}

export function freshSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]||712423;}
