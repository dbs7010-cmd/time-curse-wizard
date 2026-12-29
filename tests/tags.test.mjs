// 2026-12-30 (엉성이님 핵심 루프 v2 2단계): synergy tags. Two of a tag switch on its first bonus, four its second, and each
// bonus changes the actual fight (설계 3절).
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, step } from '../src/engine.js';
import { SKILLS, PATHS, TALENTS } from '../src/skills.js';
import { TAGS, PATH_TAG, tagsOf, tagCounts, tagTier, tagPower, tagHeal, tagEvade, tagCrit, tagChips } from '../src/tags.js';
import { chargeLimit, deviceVolley, addBurn, addChill } from '../src/combat-skills.js';
import { corpseLimit } from '../src/skills.js';

const derived=(talent,i)=>{const s=newRun(11,talent);s.build.actives[TALENTS[talent].start]=3;return step(s,{type:'startShard',index:i}).state;};
const toBattle=s=>{while(s.scene!=='battle')s=step(s,{type:'choose',index:0}).state;return s;};
// Give a run n tagged items of a tag (its path's route skills first, then its path trait), without battle.
function withTag(s,tag,n){
  const ids=Object.entries(SKILLS).filter(([id,d])=>!d.retired&&tagsOf(id).includes(tag)&&(d.talent===s.talent||d.talent==='common')&&!s.build.actives[id]&&!s.build.passives[id]);
  for(const [id,d] of ids){if((tagCounts(s)[tag]||0)>=n)break;if(d.type==='passive')s.build.passives[id]=1;else s.build.actives[id]=1;}
  return s;
}

test('every skill and trait carries a tag (cores count half for each path tag)',()=>{
  for(const [id,d] of Object.entries(SKILLS)){if(d.retired||!['active','passive'].includes(d.type)||d.core)continue;assert.ok(tagsOf(id).length>=1,id);}
  assert.equal(Object.keys(TAGS).length,19);
  const s=newRun(3,'mage');assert.ok(s.build.passives.resonance,'the core trait comes with the talent');assert.equal(tagCounts(s).burn,1.5,'파이어볼 + 공명 half');assert.equal(tagCounts(s).frost,.5);
  assert.equal(tagTier(s,'burn'),0);s.build.passives.embers=1;assert.equal(tagTier(s,'burn'),1);
  assert.ok(tagChips(s).some(c=>c.label==='화상 2/4'));
});

for(const [path,tag] of Object.entries(PATH_TAG))test(TAGS[tag].name+': two and four of the tag make its skills hit harder in battle',()=>{
  const talent=Object.keys(PATHS).find(t=>PATHS[t][path]),i=Object.keys(PATHS[talent]).indexOf(path);
  const base=toBattle(derived(talent,i)),id=PATHS[talent][path].start;base.battle.hp=base.battle.maxHp=99999;
  const hit=s=>step(structuredClone(s),{type:'battle',id}).events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id).reduce((a,e)=>a+e.amount,0);
  const two=withTag(structuredClone(base),tag,2),four=withTag(structuredClone(base),tag,4);
  assert.equal(tagTier(two,tag),1);assert.equal(tagTier(four,tag),2);assert.ok(tagPower(four,id)>tagPower(two,id)&&tagPower(two,id)>tagPower(base,id)||tagTier(base,tag)>0);
  const [a,b,c]=[hit(base),hit(two),hit(four)];
  if(a>0)assert.ok(c>a,tag+' '+a+' → '+c);
});

test('start-of-battle bonuses: shield, curse, charge, path stack, burn cap',()=>{
  const fight=(talent,i,tag,n)=>{const s=withTag(derived(talent,i),tag,n);return toBattle(s).battle;};
  assert.ok(fight('guardian',0,'shield',2).shield>=10);
  assert.ok(fight('necromancer',1,'curse',2).curse>=2);
  assert.ok(fight('mage',1,'charge',2).casts>=1);
  assert.ok((fight('spellblade',0,'edge',2).stack||0)>=1);
  const b=fight('mage',0,'burn',2);assert.ok(b.burnCap>=13);
});

test('burn and frost at four: every burn adds one more, every chill adds one more',()=>{
  const b={burn:0,burnTurns:0,burnPlus:1,burnCap:20};addBurn(b,3);assert.equal(b.burn,4);
  const s=toBattle(withTag(derived('mage',2),'frost',4));assert.equal(s.battle.chillPlus,1);addChill(s,1,[]);assert.equal(s.battle.chill,2);
});

test('corpse, reagent and device bonuses raise their limits and volleys',()=>{
  const n=derived('necromancer',0),base=corpseLimit(n);assert.equal(corpseLimit(withTag(n,'corpse',4)),base+1);
  const a=derived('alchemist',0),cap=chargeLimit(a);assert.equal(chargeLimit(withTag(structuredClone(a),'blast',2)),cap+1);
  const m=toBattle(derived('alchemist',2));m.battle.devices=6;const v=deviceVolley(m).amount,mm=withTag(structuredClone(m),'device',2);assert.ok(deviceVolley(mm).amount>v);
});

test('common tags: heal, evade, crit and power',()=>{
  const s=newRun(3,'mage');assert.equal(tagHeal(s),1);s.build.actives.mend=1;s.build.passives.renewal=1;assert.equal(tagHeal(s),1.2);
  const e=newRun(3,'mage');e.build.actives.gale=1;e.build.passives.evasion=1;assert.equal(tagEvade(e),.05);
  const c=newRun(3,'mage');c.build.passives.precision=1;assert.equal(tagCrit(c),0);
  const p=newRun(3,'mage');p.build.passives.might=1;p.build.passives.vitality=1;assert.ok(tagPower(p,'fireball')>tagPower(newRun(3,'mage'),'fireball'));
});
