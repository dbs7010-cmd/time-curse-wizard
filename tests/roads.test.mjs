import test from 'node:test';
import assert from 'node:assert/strict';
import {roadOrder} from '../trial/journey.js';
import {newRun} from '../src/engine.js';

test('roads keep every choice once, stay put on a reload, and do not favour the first line',()=>{
  const top=[0,0];
  for(let seed=1;seed<=200;seed++)for(let node=0;node<10;node++){
    const s={...newRun(seed*7919,'mage'),node},choices=[{},{}],order=roadOrder(s,choices);
    assert.deepEqual([...order].sort(),[0,1]);
    assert.deepEqual(roadOrder(structuredClone(s),choices),order);
    top[order[0]]++;
  }
  assert.ok(Math.abs(top[0]-top[1])<200,`first line: ${top}`);
});

test('a closed road stays under the open ones',()=>{
  for(let seed=1;seed<=50;seed++){const s=newRun(seed*7919,'mage');assert.equal(roadOrder(s,[{locked:'x'},{},{}]).at(-1),0);}
});
