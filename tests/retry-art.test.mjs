import test from 'node:test';import assert from 'node:assert/strict';import { readFileSync } from 'node:fs';
import { newRun,step } from '../src/engine.js';import { portraitEpisode } from '../trial/portrait-assets.js';

test('walking again in the second story loads the art of the land it starts in',()=>{
  const fell={...newRun(7,'mage',5,2),scene:'death'},next=step(fell,{type:'restart',seed:8}).state;
  assert.equal(next.stage,4);
  assert.notDeepEqual(portraitEpisode('mage',next.stage),portraitEpisode('mage',0));
  const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8'),body=app.slice(app.indexOf('async function restart()'),app.indexOf('async function startJourney('));
  assert.match(body,/portraitEpisode\(next\.talent,next\.stage\)/);
});
