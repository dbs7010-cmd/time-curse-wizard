import { newRun, normalizeRun, validRun, currentNode, primarySkill } from '../src/engine.js';
import { SKILLS } from '../src/skills.js';
import { ENEMIES, NORMAL_ENEMIES, CHAPTERS, DIFFICULTIES, DEFAULT_DIFFICULTY } from '../src/content.js';
import { FREE_TALENTS } from '../src/services.js';

export const SPRING_SAVE_KEY='tcw.spring-preview.run.v1';
export const SPRING_SETTINGS_KEY='tcw.spring-preview.settings.v1';
export const MAX_PLAYABLE_STAGE=CHAPTERS.length-1;
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])):value;
const sameRun=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));

export function createSpringRun(seed,talent='mage',difficulty) {
  if(!FREE_TALENTS.includes(talent))throw new Error('이 버전에서는 마법사와 마법기사로 시작할 수 있어요.');
  return newRun(seed,talent,difficulty);
}

export function encodeSpringSave(state,{enemyId=null}={}) {
  const clean=structuredClone(state),death=clean.scene==='death';
  if(death)clean.scene='story';
  if(!FREE_TALENTS.includes(clean.talent)||clean.stage>MAX_PLAYABLE_STAGE||!validRun(clean))throw new Error('여정을 저장할 수 없어요.');
  // Death's engine result is a new, empty run. Never serialize the defeated run.
  if(death&&!sameRun(clean,newRun(clean.rng,clean.talent,clean.difficulty)))throw new Error('초기화된 여정만 저장할 수 있어요.');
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
      if(!Number.isInteger(rng)||rng<=0||rng>0xffffffff||!FREE_TALENTS.includes(talent))return null;
      const level=saved.state?.difficulty??DEFAULT_DIFFICULTY;
      if(!DIFFICULTIES[level]||!Number.isInteger(level))return null;
      const state=newRun(rng,talent,level);state.scene='death';
      return {state,enemyId:null};
    }
    const state=normalizeRun(saved.state);
    if(!state||!FREE_TALENTS.includes(state.talent)||state.stage>MAX_PLAYABLE_STAGE||!validRun(state))return null;
    const enemyId=saved.enemyId||null;
    if(enemyId&&!ENEMIES[enemyId])return null;
    if(state.scene==='reward'){
      const node=currentNode(state);
      if(enemyId!==node.enemy&&!node.alternates?.includes(enemyId)&&!node.encounters?.includes(enemyId)&&!(state.stage>0&&NORMAL_ENEMIES.includes(node.enemy)&&NORMAL_ENEMIES.includes(enemyId)))return null;
    }
    return {state,enemyId};
  }catch{return null;}
}

const prose={
  1:['“숲의 가시가 요즘 움직여. 꽃뿔의 수호자도 평소와 달라.”','그가 기억하는 물레방앗간 주인은 이제 없다. 약초사는 작은 주머니와 바늘을 내려놓았다.'],
  3:['돌다리 위에서 리본을 맨 소녀가 물에 뜬 꽃잎을 건지고 있다. “처음 보는 얼굴이네.”','그녀는 리본 끝을 잘라 그의 소매에 묶어 준다. “숲에 간다며. 돌아오면 어느 길이었는지 말해 줘.” 다리 너머로는 이끼숲과 강기슭 지름길이 보인다.'],
};
const labels={
  0:['숲 소식을 묻는다','곧장 숲으로 향한다'],
  1:['약초를 챙긴다','여행복을 손본다'],
  3:['돌다리를 건넌다','강기슭 지름길로 간다'],
  5:['기본기를 다듬는다','여행복에 이끼를 덧댄다'],
  6:['차를 마시며 쉰다','여분의 약초를 산다'],
};

// Presentation copy only: effects, prerequisites, flags and route stay in content.js.
export function springStory(state) {
  const node=currentNode(state),legacy=node.legacyIndex;
  if(state.stage>0){
    // Story copy now lives in content.js (STORY_BEATS); only the choice labels are shortened here.
    const copy={};
    return {...node,text:node.random?node.text:copy[legacy]||node.text,choices:node.choices?.map((choice,index)=>({...choice,label:legacy===0?['숲으로 향한다','책장을 살핀다'][index]:legacy===4&&index===0?SKILLS[primarySkill(state)].name+' 다듬기':choice.label.replaceAll('파이어볼',SKILLS[primarySkill(state)].name),result:legacy===0&&index===0?'돌길을 따라 숲으로 들어섰다.':choice.result}))};
  }
  return {
    ...node,
    title:legacy===0?'첫걸음':node.title,
    text:prose[legacy]||node.text||[],
    choices:node.choices?.map((choice,index)=>({...choice,label:legacy===5&&index===0?SKILLS[primarySkill(state)].name+' 다듬기':labels[legacy]?.[index]||choice.label})),
  };
}

export function freshSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]||712423;}
