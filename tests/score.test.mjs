import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step } from '../src/engine.js';
import { scoreParts, runScore, SCORE } from '../src/score.js';
import { choosePolicy } from './policy.mjs';

test('a run scores its foes, guardians (later lands worth more), the ending and achievements, times the difficulty',()=>{
  const s=newRun(3,'mage',3);assert.equal(runScore(s),0);
  s.flags.kills=4;s.completed=[0,1];assert.equal(runScore(s),Math.round((40+100+200)*1.6));
  s.scene='finale';s.stage=3;s.completed=[0,1,2,3];assert.equal(scoreParts(s,{achievements:2}).total,Math.round((40+1000+SCORE.ending+400)*1.6));
});

test('ordinary wins count toward the score as the run goes',()=>{
  let s=newRun(11,'spellblade',1);
  for(let n=0;n<200&&!(s.flags.kills>=2);n++)s=step(s,choosePolicy(s,1)).state;
  assert.ok(s.flags.kills>=2);assert.ok(runScore(s)>0);
});
