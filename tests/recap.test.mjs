// The death screen's recap: where the run ended, what felled it, one tell to watch, and the best record.
import test from 'node:test';
import assert from 'node:assert/strict';
import { runRecap, dangerMove } from '../src/recap.js';
import { ENEMIES } from '../src/content.js';
import { newRun, engineNewRun } from './start.mjs';

test('the danger move is a heavy blow when there is one, and always has a tell',()=>{
  for(const [id,e] of Object.entries(ENEMIES)){const m=dangerMove(e);if(!m)continue;assert.ok(m.tell,id);
    if([...(e.pattern||[]),...(e.phaseTwo||[])].some(x=>x.heavy&&x.tell&&x.multiplier>0))assert.ok(m.heavy,id+' prefers a heavy blow');}
  assert.equal(dangerMove(ENEMIES.thorn).name,'가시 돌진');
});

test('a run felled in battle names its place, its foe and a tell; the best record compares runs',()=>{
  const s=newRun(7,'mage',3,1);s.id='run-b';s.scene='battle';s.battle={enemyId:'thorn',hp:40,maxHp:40,index:0,turn:1};s.flags={...(s.flags||{}),kills:4};
  const first=runRecap(s,[]);
  assert.ok(first.where.length>0,'where');assert.equal(first.killer,ENEMIES.thorn.name);assert.equal(first.hint.move,'가시 돌진');
  assert.equal(first.first,true);assert.equal(first.newBest,false,'no "new best" on the very first run');
  const better=runRecap(s,[{id:'old',score:1}]);assert.equal(better.newBest,true);
  const worse=runRecap(s,[{id:'old',score:999999}]);assert.equal(worse.newBest,false);assert.equal(worse.best,999999);
  assert.equal(runRecap(s,[{id:'run-b',score:999999}]).first,true,'the same run is not its own record');
  const away={...s,scene:'map',battle:null};const r=runRecap(away,[]);assert.equal(r.killer,null);assert.equal(r.hint,null);
  assert.equal(runRecap(null),null);
});
