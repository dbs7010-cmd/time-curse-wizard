import test from 'node:test';
import assert from 'node:assert/strict';
import { step, validRun } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { learnSkill } from '../src/combat-skills.js';
import { GRADES, EPIC, gradeName, legendOf, legendOptions, legendName, fusable, rewardInfo, tomeInfo, skillPool, guardFactor, focusBoost } from '../src/skills.js';
import { choosePolicy } from './policy.mjs';
import { maxUses } from '../src/resources.js';

function battle(seed = 5) {
  let s = newRun(seed, 'mage');
  for (const action of [{ type: 'choose', index: 0 }]) s = step(s, action).state;
  return s;
}
function toEpic(s, id) { while ((s.build.actives[id] || (id === 'guard' ? s.build.basics?.guard || 1 : 0)) < EPIC) learnSkill(s, id); return s; }
function onPath(s, path) { s.build.path = path; return s; }
function chapterWith(s, offers) { s.scene = 'chapter'; s.completed = [s.stage]; s.pendingEnemy = null; s.battle = null; s.reward = null; s.tomes = { offers, taken: false }; return s; }

test('picking the same skill raises its grade up to epic', () => {
  const s = newRun(3, 'mage');
  // 2026-12-10 (user): Lv1–3, then a rare legendary.
  assert.deepEqual(GRADES, ['Lv1', 'Lv2', 'Lv3', '레전더리']);
  // 2026-12-30 (핵심 루프 v2): skills now climb Lv1~5.
  learnSkill(s, 'mend');
  const names = [gradeName(s, 'mend')];
  for (let n = 0; n < 4; n++) { learnSkill(s, 'mend'); names.push(gradeName(s, 'mend')); }
  assert.deepEqual(names, ['Lv1', 'Lv2', 'Lv3', 'Lv4', 'Lv5']);
  assert.throws(() => learnSkill(s, 'mend'));
  assert.ok(!skillPool(s, 'active').includes('mend'));
  assert.deepEqual(fusable(s), ['mend']);
  // The basic attack grows too, and only one skill per run turns legendary.
  assert.ok(skillPool(s, 'active').includes('fireball'));
  s.build.legend = { mend: 'spring' }; assert.deepEqual(fusable(toEpic(s, 'fireball')), []);
});

test('an epic skill fuses into one of two legendary forms through a spellbook between seasons', () => {
  for (const pick of [0, 1]) {
    let s = chapterWith(toEpic(onPath(battle(), 'fire'), 'comet'), ['fuse:comet']);
    assert.ok(validRun(s));
    const info = rewardInfo(s, 'fuse:comet'); assert.equal(info.type, 'fusion'); assert.equal(info.options.length, 2);
    assert.throws(() => step(s, { type: 'tome', index: 0 }));
    s = step(s, { type: 'tome', index: 0, legend: pick }).state;
    assert.throws(() => step(s, { type: 'tome', index: 0, legend: pick }));
    const key = legendOptions('comet')[pick].key;
    assert.equal(legendOf(s, 'comet'), key); assert.equal(gradeName(s, 'comet'), '레전더리');
    assert.ok(legendName('comet', key).endsWith('유리별 낙하'));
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
  const g = newRun(1); toEpic(g, 'guard'); assert.equal(guardFactor(g), .2); g.build.legend = { guard: 'bulwark' }; assert.equal(guardFactor(g), .1);
  const f = newRun(1); toEpic(f, 'focus'); const before = focusBoost(f); f.build.legend = { focus: 'clarity' }; assert.ok(Math.abs(focusBoost(f) - before - .4) < 1e-9);
  const c = newRun(1); toEpic(c, 'comet'); const uses = maxUses(c, 'comet'); c.build.legend = { comet: 'echo' }; assert.equal(maxUses(c, 'comet'), uses + 2);
});

test('legendary saves are checked: only epic skills, only their two forms', () => {
  const s = toEpic(newRun(4), 'fireball');
  assert.ok(validRun({ ...s, build: { ...s.build, legend: { fireball: 'surge' } } }));
  assert.ok(!validRun({ ...s, build: { ...s.build, legend: { fireball: 'spring' } } }));
  assert.ok(!validRun({ ...s, build: { ...s.build, legend: { focus: 'clarity' } } }));
});

test('a season ends with up to three graded spellbooks; one may be taken, or none', () => {
  let s = newRun(3, 'mage', 1), checked = 0; // 쉬움: the test is about the spellbooks, not surviving 보통's heavier warned blows
  for (let n = 0; n < 900 && s.scene !== 'death' && s.scene !== 'threshold' && checked < 3; n++) {
    if (s.scene === 'chapter' && s.tomes && !s.tomes.taken) {
      assert.ok(s.tomes.offers.length <= 3); // empty once every skill is at Lv3
      for (const id of s.tomes.offers) { const info = tomeInfo(s, id); assert.ok(info); if (info.type === 'tome') { assert.ok(info.grade >= 2 && info.grade <= 4); assert.ok(info.next > info.level); } }
      assert.throws(() => step(s, { type: 'tome', index: 7 }));
      checked++;
    }
    s = step(s, choosePolicy(s, 2, { rerolls: 'free' })).state;
    assert.ok(validRun(s));
  }
  assert.ok(checked > 0);
});

test('a spellbook raises an owned skill to its grade, or teaches a new one at that grade', () => {
  const s = chapterWith(battle(4), ['tome:fireball:3', 'tome:comet:3', 'tome:guard:2']);
  const raised = step(s, { type: 'tome', index: 0 }).state; assert.equal(raised.build.actives.fireball, 3);
  const learned = step(s, { type: 'tome', index: 1 }).state; assert.equal(learned.build.actives.comet, 3);
  const guarded = step(s, { type: 'tome', index: 2 }).state; assert.equal(guarded.build.basics.guard, 2);
  const left = step(s, { type: 'travel' }).state; assert.equal(left.tomes, undefined);
});
