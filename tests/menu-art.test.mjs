import test from 'node:test';import assert from 'node:assert/strict';import { readFileSync } from 'node:fs';
import { B_MANIFEST,heroKey,illustrationKey } from '../trial/b-art.js';import { PROLOGUE_ART } from '../trial/prologue.js';
const app=readFileSync(new URL('../trial/app.js',import.meta.url),'utf8'),css=readFileSync(new URL('../trial/ds.css',import.meta.url),'utf8');

test('the first menu pictures are fetched from the title, not when their screen opens',()=>{
  assert.match(app,/busy=false;render\(\);if\(journeyMode&&!demoMode&&!state\)void warmMenuArt\(\)/);
  const warmed=app.slice(app.indexOf('function warmMenuArt()'),app.indexOf('function artPending('));
  for(const id of ['mage','spellblade','guardian','necromancer','alchemist']){assert.ok(warmed.includes("'"+id+"'"));assert.ok(B_MANIFEST[heroKey(id)]);}
  for(const name of PROLOGUE_ART)assert.ok(B_MANIFEST[illustrationKey(name)]);
});
test('a picture still on its way says so and leaves the title painting in view',()=>{
  assert.match(app,/그림 불러오는 중/);assert.match(css,/\.prologue-art:not\(\[data-ready\]\)\{background:transparent\}/);
});
