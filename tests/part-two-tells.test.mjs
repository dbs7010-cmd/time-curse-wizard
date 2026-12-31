import test from 'node:test';
import assert from 'node:assert/strict';
import {newRun,intent} from '../src/engine.js';
import {ENEMIES} from '../src/content.js';

// 2026-12-31 (민건님 19:37): the second story had lost the rule that a warned blow taken unguarded weighs far more.
const blow=(part,difficulty,growth,talent='mage')=>{
  const s=newRun(5,talent,difficulty,part);s.stage=part===2?7:3;s.scene='battle';if(growth)s.growth=1;else delete s.growth;
  const id='spring',pattern=ENEMIES[id].pattern,at=pattern.findIndex(m=>m.heavy),plain=pattern.findIndex(m=>m.multiplier===1.1);
  s.battle={enemyId:id,hp:900,maxHp:900,turn:1,index:at,enemyShield:0,telegraphed:true};const heavy=intent(s).damage/pattern[at].multiplier;
  s.battle.index=plain;return heavy/(intent(s).damage/pattern[plain].multiplier);
};
test('2장 · a warned big blow taken unguarded weighs 2.5 times a plain one, as in 1장',()=>{
  for(const difficulty of [5,6])for(const talent of ['mage','spellblade','guardian','necromancer','alchemist']){const ratio=blow(2,difficulty,true,talent);assert.ok(Math.abs(ratio-2.5)<.12,talent+' '+difficulty+' '+ratio);}
  assert.ok(Math.abs(blow(1,5,true)-2.5)<.12);
});
test('2장 · a run from before the growth rules keeps its old weights',()=>{assert.ok(Math.abs(blow(2,5,false)-1)<.12);});
