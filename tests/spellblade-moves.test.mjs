import test from 'node:test';import assert from 'node:assert/strict';
import { newRun,step } from '../src/engine.js';import { choosePolicy } from './policy.mjs';import { ROTATION } from '../src/skills.js';

// The spring guardian of a real run, with a level 1 skill in hand and its shell and habits out of the way.
function gate(seed){let s=newRun(seed,'spellblade',3,1),n=0;while(!(s.battle?.enemyId==='spring')&&n++<400){if(s.scene==='death')return null;s=step(s,choosePolicy(s,0,{rerolls:'free'})).state;}return s.battle?s:null;}
function dealt(s,id,build){const z=structuredClone(s);build?.(z);Object.assign(z.battle,{enemyShield:0,opening:0,lastStrike:null,edgeTired:0,stack:0});const hp=z.battle.hp;return hp-step(z,{type:'battle',id}).state.battle.hp;}

test('a spellblade skill or ultimate is worth more than the free basic attack',()=>{
  const sums={basic:0,flurry:0,ult:0};let runs=0;
  for(let seed=1;seed<=24;seed++){const s=gate(seed*991+17);if(!s)continue;runs++;
    sums.basic+=dealt(s,'arcslash');
    sums.flurry+=dealt(s,'flurry',z=>{z.build.actives.flurry??=1;z.build.uses.flurry=5;delete z.battle.cooldowns.flurry;});
    sums.ult+=dealt(s,'ultSpellblade',z=>{z.battle.ult=ROTATION.ultMax;z.supplies.sand=12;});}
  assert.ok(runs>=16);assert.ok(sums.flurry>sums.basic*1.1,JSON.stringify(sums));assert.ok(sums.ult>sums.basic*1.1,JSON.stringify(sums));
});
