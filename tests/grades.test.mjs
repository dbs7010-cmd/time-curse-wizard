import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step, validRun } from '../src/engine.js';
import { learnSkill } from '../src/combat-skills.js';
import { GRADES, EPIC, gradeName, legendOf, legendOptions, legendName, fusable, rewardInfo, skillPool, guardFactor, focusBoost } from '../src/skills.js';
import { maxUses } from '../src/resources.js';

function battle(seed = 5) {
  let s = newRun(seed, 'mage');
  for (const action of [{ type: 'choose', index: 0 }, { type: 'continue' }, { type: 'choose', index: 1 }, { type: 'continue' }]) s = step(s, action).state;
  return s;
}
function toEpic(s, id) { while ((s.build.actives[id] || (id === 'guard' ? s.build.basics?.guard || 1 : 0)) < EPIC) learnSkill(s, id); return s; }
function fuseReward(s, id) { s.scene = 'reward'; s.battle = null; s.reward = { offers: ['fuse:' + id, 'heart'], kind: 'skill', boss: false, rerolls: 1 }; return s; }

test('picking the same skill raises its grade up to epic', () => {
  const s = newRun(3, 'mage');
  assert.deepEqual(GRADES, ['일반', '고급', '희귀', '에픽', '레전더리']);
  const names = [gradeName(s, 'fireball')];
  for (let n = 0; n < 3; n++) { learnSkill(s, 'fireball'); names.push(gradeName(s, 'fireball')); }
  assert.deepEqual(names, ['일반', '고급', '희귀', '에픽']);
  assert.throws(() => learnSkill(s, 'fireball'));
  assert.ok(!skillPool(s, 'active').includes('fireball'));
  assert.deepEqual(fusable(s), ['fireball']);
});

test('an epic skill fuses into one of two legendary forms through a reward', () => {
  for (const pick of [0, 1]) {
    let s = fuseReward(toEpic(battle(), 'fireball'), 'fireball');
    assert.ok(validRun(s));
    const info = rewardInfo(s, 'fuse:fireball'); assert.equal(info.type, 'fusion'); assert.equal(info.options.length, 2);
    assert.throws(() => step(s, { type: 'take', index: 0 }));
    s = step(s, { type: 'take', index: 0, legend: pick }).state;
    const key = legendOptions('fireball')[pick].key;
    assert.equal(legendOf(s, 'fireball'), key); assert.equal(gradeName(s, 'fireball'), '레전더리');
    assert.ok(legendName('fireball', key).endsWith('파이어볼'));
    assert.deepEqual(fusable(s), []); assert.ok(validRun(s));
  }
});

test('legendary forms change the actual fight', () => {
  const plain = toEpic(battle(9), 'fireball');
  const surge = structuredClone(plain); surge.build.legend = { fireball: 'surge' };
  const echo = structuredClone(plain); echo.build.legend = { fireball: 'echo' };
  const dmg = s => step(s, { type: 'battle', id: 'fireball' }).events.filter(e => e.type === 'hit' && e.target === 'enemy').reduce((a, e) => a + e.amount, 0);
  for (const s of [plain, surge, echo]) { s.battle.hp = s.battle.maxHp = 999; }
  assert.ok(dmg(surge) > dmg(plain)); assert.ok(dmg(echo) > dmg(plain));
  const g = newRun(1); toEpic(g, 'guard'); assert.equal(guardFactor(g), .15); g.build.legend = { guard: 'bulwark' }; assert.equal(guardFactor(g), .1);
  const f = newRun(1); toEpic(f, 'focus'); const before = focusBoost(f); f.build.legend = { focus: 'clarity' }; assert.ok(Math.abs(focusBoost(f) - before - .4) < 1e-9);
  const c = newRun(1); toEpic(c, 'comet'); const uses = maxUses(c, 'comet'); c.build.legend = { comet: 'echo' }; assert.equal(maxUses(c, 'comet'), uses + 2);
});

test('legendary saves are checked: only epic skills, only their two forms', () => {
  const s = toEpic(newRun(4), 'fireball');
  assert.ok(validRun({ ...s, build: { ...s.build, legend: { fireball: 'surge' } } }));
  assert.ok(!validRun({ ...s, build: { ...s.build, legend: { fireball: 'spring' } } }));
  assert.ok(!validRun({ ...s, build: { ...s.build, legend: { focus: 'clarity' } } }));
});
