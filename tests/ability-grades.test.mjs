import test from 'node:test';
import { levelCap } from '../src/skills.js';
import assert from 'node:assert/strict';
import { gradeOdds, ABILITY_GRADES } from '../src/content.js';
import { step, validRun, rewardGrade } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { EQUIPMENT } from '../src/builds.js';
import { rewardInfo } from '../src/skills.js';
import { choosePolicy } from './policy.mjs';

test('ability grade odds start at 70 / 25 / 5 and each refresh lifts rare and legendary up to their caps',()=>{
  assert.deepEqual(gradeOdds(0),{common:.7,rare:.25,legend:.05});
  const one=gradeOdds(1);assert.ok(one.rare>.25&&one.legend>.05);
  const top=gradeOdds(10);assert.equal(top.rare,ABILITY_GRADES.cap.rare);assert.equal(top.legend,ABILITY_GRADES.cap.legend);
  for(let n=0;n<=10;n++){const o=gradeOdds(n);assert.ok(Math.abs(o.common+o.rare+o.legend-1)<1e-9);}
});

function toItemReward(seed){
  let s=newRun(seed,'mage',2,1);
  for(let i=0;i<600&&s.scene!=='death';i++){
    if(s.scene==='reward'&&s.reward.grades&&s.reward.offers.some(id=>EQUIPMENT[id]&&s.reward.grades[id]))return s;
    s=step(s,s.scene==='threshold'?{type:'ascend'}:choosePolicy(s,0,{rerolls:'never',revive:true})).state;
  }
  return null;
}

test('an ability card in a battle reward carries a grade, shows it, and taking it adds that many levels',()=>{
  let found=0;
  for(let seed=1;seed<40&&found<6;seed++){
    const s=toItemReward(seed);if(!s)continue;
    const index=s.reward.offers.findIndex(id=>EQUIPMENT[id]);const id=s.reward.offers[index],grade=rewardGrade(s,id);
    assert.ok([1,2,3].includes(grade));assert.ok(validRun(s));
    const info=rewardInfo(s,id),passive=EQUIPMENT[id].passive,before=s.build.passives[passive]||0;
    assert.equal(info.next,Math.min(levelCap(s,passive),before+grade));
    const after=step(s,{type:'take',index}).state;assert.equal(after.build.passives[passive],Math.min(levelCap(s,passive),before+grade));found++;
  }
  assert.ok(found>=3);
});

test('a refresh counts up and re-rolls the grades; a forged grade or count is not a valid save',()=>{
  let s=null;for(let seed=1;seed<40&&!s;seed++){const t=toItemReward(seed);if(t&&t.stage===0)s=t;}
  assert.ok(s,'a first-spring item reward');
  const r=step(s,{type:'reroll'}).state;assert.equal(r.reward.refreshes,1);assert.ok(validRun(r));
  const bad=structuredClone(s);bad.reward.grades[Object.keys(bad.reward.grades)[0]]=4;assert.equal(validRun(bad),false);
  const bad2=structuredClone(s);bad2.reward.refreshes=99;assert.equal(validRun(bad2),false);
});
