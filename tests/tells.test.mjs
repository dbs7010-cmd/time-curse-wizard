import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENEMIES, MOVE_TELLS } from '../src/content.js';
import { step, intent, enemyStats, chapter } from '../src/engine.js';
import { foeCues, moveKind } from '../src/tells.js';
import { newRun, engineNewRun } from './start.mjs';

const allMoves=()=>Object.entries(ENEMIES).flatMap(([id,e])=>[...e.pattern,...(e.phaseTwo||[])].map(move=>({id,move})));

test('every enemy action has its own prose tell, with no tier word or number in it',()=>{
  for(const {id,move} of allMoves()){
    assert.ok(MOVE_TELLS[move.name],id+' · '+move.name+' has no tell');
    assert.equal(move.tell,MOVE_TELLS[move.name]);
    assert.doesNotMatch(move.tell,/강공|중공|약공|준비|\d/,'tell gives the answer away: '+move.tell);
    assert.ok(move.tell.length<=45,'tell must stay short: '+move.tell);
  }
});

test('tells use learnable cue words: wind-ups curl up or gather, heavy blows use the whole body, multi-hits come in a row',()=>{
  for(const {move} of allMoves()){
    if(move.preparing)assert.match(move.tell,/웅크|두르|모은|포개/,move.name);
    else if(move.heavy)assert.match(move.tell,/온몸|크게|한껏|온 힘|온 무게|팽팽/,move.name);
    else if(move.hits>=3)assert.match(move.tell,/여러|잇달아/,move.name);
    else if(move.hits===2)assert.match(move.tell,/두 |여러|잇달아/,move.name);
  }
});

function bossFight(seed){
  let s=newRun(seed,'mage');
  for(const a of [{type:'choose',index:0}])s=step(s,a).state;
  s.node=chapter(s).nodes.length-1;s.battle.enemyId='spring';s.battle.hp=s.battle.maxHp=enemyStats(s).maxHp;
  s.player.hp=s.player.maxHp=999;
  return s;
}

test('enemy actions are not a fixed loop: different runs see different sequences',()=>{
  const sequences=new Set();
  for(const seed of [11,12,13,14,15,16]){
    let s=bossFight(seed);const names=[];
    // Each enemy action takes two beats: it is announced, then it lands.
    for(let i=0;i<16&&s.scene==='battle';i++){if(s.battle.telegraphed)names.push(intent(s).name);s=step(s,{type:'battle',id:s.supplies.guard>0?'guard':'fireball'}).state;}
    sequences.add(names.join('>'));
  }
  assert.ok(sequences.size>=3,'enemy order should vary between runs');
});

test('readable habits: a wind-up always leads into a heavy blow, and heavy blows never come twice in a row',()=>{
  for(const seed of [21,22,23,24,25]){
    let s=bossFight(seed),previous=null;
    for(let i=0;i<28&&s.scene==='battle';i++){
      const move=intent(s);
      if(!s.battle.telegraphed){s=step(s,{type:'battle',id:'fireball'}).state;continue;}
      if(previous?.preparing)assert.ok(move.heavy,'wind-up was not followed by a heavy blow');
      if(previous?.heavy)assert.ok(!move.heavy,'two heavy blows in a row');
      previous=move;
      s=step(s,{type:'battle',id:s.supplies.guard>0?'guard':'fireball'}).state;
    }
  }
});

test('the next enemy action is fixed by the saved state, so reloading cannot reroll it',()=>{
  const s=bossFight(31);
  const a=step(structuredClone(s),{type:'battle',id:'guard'}).state,b=step(structuredClone(s),{type:'battle',id:'guard'}).state;
  assert.equal(intent(a).name,intent(b).name);
});

test('battle screens never print the tier label or pre-action damage of the coming enemy action',()=>{
  for(const file of ['trial/app.js','src/experience.js']){
    const source=readFileSync(new URL('../'+file,import.meta.url),'utf8');
    assert.doesNotMatch(source,/move\.tier/,file+' shows the tier label');
    assert.doesNotMatch(source,/move\.damage/,file+' shows pre-action damage');
  }
});

test('the cues of the coming move say what the enemy does, never which button answers it, and do not depend on the difficulty',()=>{
  for(const {id,move} of allMoves()){
    const cues=foeCues(move);assert.ok(cues.length>=1&&cues.length<=2,id+' · '+move.name);assert.equal(cues[0].key,moveKind(move));
    for(const c of cues){assert.ok(c.icon&&c.name&&c.name.length<=8,c.key);assert.doesNotMatch(c.name+c.note,/막기|방어|끊|누르|약초|\d+ ?피해/,c.key+' names an answer');}
  }
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8');assert.doesNotMatch(app,/tellTag/);
});
