import { newRun, normalizeRun, validRun, currentNode, primarySkill } from '../src/engine.js';
import { SKILLS } from '../src/skills.js';
import { ENEMIES, NORMAL_ENEMIES, CHAPTERS } from '../src/content.js';
import { FREE_TALENTS } from '../src/services.js';

export const SPRING_SAVE_KEY='tcw.spring-preview.run.v1';
export const SPRING_SETTINGS_KEY='tcw.spring-preview.settings.v1';
export const MAX_PLAYABLE_STAGE=CHAPTERS.length-1;
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])):value;
const sameRun=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));

export function createSpringRun(seed,talent='mage') {
  if(!FREE_TALENTS.includes(talent))throw new Error('이 버전에서는 마법사와 마법기사로 시작할 수 있어요.');
  return newRun(seed,talent);
}

export function encodeSpringSave(state,{enemyId=null}={}) {
  const clean=structuredClone(state),death=clean.scene==='death';
  if(death)clean.scene='story';
  if(!FREE_TALENTS.includes(clean.talent)||clean.stage>MAX_PLAYABLE_STAGE||!validRun(clean))throw new Error('여정을 저장할 수 없어요.');
  // Death's engine result is a new, empty run. Never serialize the defeated run.
  if(death&&!sameRun(clean,newRun(clean.rng,clean.talent)))throw new Error('초기화된 여정만 저장할 수 있어요.');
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
      const state=newRun(rng,talent);state.scene='death';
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
  0:['열세 살에 받은 시간의 저주. 내게 한 해가 흐르면, 바깥세상에는 백 년이 흐른다.','스물셋이 된 지금, 단서를 찾아 시간의 탑으로 향한다.'],
  1:['“숲의 가시가 움직여. 꽃뿔의 수호자도 평소와 달라.”','약초사는 작은 주머니와 바늘을 내려놓았다.'],
  3:['돌다리 너머에서는 포자가 빛난다. 강기슭의 지름길에는 가시뿌리가 움직인다.'],
  5:['꽃잎 사이로 마법의 결을 다듬는다. 다가올 싸움에 무엇을 준비할까.'],
  6:['나무 그늘 너머로 꽃뿔이 보인다. 수호자를 만나기 전, 마지막으로 숨을 고른다.'],
};
const labels={
  0:['숲길을 묻는다','천천히 길을 나선다'],
  1:['약초를 챙긴다','여행복을 손본다'],
  3:['돌다리를 건넌다','강기슭 지름길로 간다'],
  5:['기본기를 다듬는다','여행복에 이끼를 덧댄다'],
  6:['차를 마시며 쉰다','여분의 약초를 산다'],
};

// Presentation copy only: effects, prerequisites, flags and route stay in content.js.
export function springStory(state) {
  const node=currentNode(state),legacy=node.legacyIndex;
  if(state.stage>0){
    const season=CHAPTERS[state.stage].season,reverse=CHAPTERS[state.stage].reverse;
    const arrival={summer:'짙어진 나뭇잎 아래, 돌다리에 짧은 그림자가 드리운다. 봄의 책을 품고 여름의 숲으로 향한다.',autumn:'붉은 잎이 돌다리를 덮는다. 바람이 넘기는 가을의 문장을 찾아 숲으로 들어간다.',winter:'강물이 얼고 발자국 소리가 또렷해진다. 마지막 마법서가 잠든 눈의 숲으로 향한다.'};
    const copy={0:reverse?node.text.slice(0,1):[arrival[season]],4:['손끝의 결을 다듬는다. 다가올 싸움에 무엇을 준비할까.'],5:['나무 너머에서 수호자의 기척이 느껴진다. 마지막으로 짐을 정리한다.']};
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
