import test from 'node:test';import assert from 'node:assert/strict';
import { newRun,step,itemGain } from '../src/engine.js';
import { rewardInfo,SKILLS } from '../src/skills.js';
import { EQUIPMENT } from '../src/builds.js';
import { skillPreview,attackOf,defenseOf } from '../src/combat-skills.js';
import { choosePolicy } from './policy.mjs';

const stats=s=>({power:attackOf(s),armor:defenseOf(s),crit:s.player.crit+5*(s.build.passives.precision||0),evade:s.player.evade+4*(s.build.passives.evasion||0),maxHp:s.player.maxHp});
function *rewards(talents,seeds,stages=2){
  for(const talent of talents)for(let seed=1;seed<=seeds;seed++){let s=newRun(seed,talent,2,1);
    for(let i=0;i<250&&s.scene!=='death'&&s.stage<stages;i++){if(s.scene==='reward')yield s;s=step(s,choosePolicy(s,0,{})).state;}}
}

test('an item card gives exactly the stats it shows, won or bought',()=>{
  let won=0,bought=0,split=0;
  for(const s of rewards(['mage','spellblade','guardian'],5))s.reward.offers.forEach((id,index)=>{
    if(!EQUIPMENT[id]||s.reward.boss)return;const run=structuredClone(s),shop=run.reward.kind==='shop';if(shop)run.player.coins=9999;
    let after;try{after=step(run,{type:'take',index}).state;}catch{return;}
    const g=itemGain(run,id),a=stats(run),b=stats(after);
    for(const k of Object.keys(a))assert.equal(g.total[k]||0,b[k]-a[k],id+' '+k);
    for(const k of Object.keys(g.total))assert.equal((g.item[k]||0)+(g.trait[k]||0),g.total[k],id+' parts');
    if(shop){bought++;assert.deepEqual(g.item,{},'a bought item adds only its trait');}else won++;
    if(Object.keys(g.total).some(k=>g.item[k]&&g.trait[k]))split++;
  });
  assert.ok(won>30&&bought>10&&split>5,[won,bought,split].join());
});

test('두꺼운 망토 says 25: 10 of its own and 15 from 체력 Lv1',()=>{
  const id=Object.keys(EQUIPMENT).find(k=>EQUIPMENT[k].title==='두꺼운 망토');let s;for(s of rewards(['mage'],1,1))break;
  s=structuredClone(s);delete s.build.passives.vitality;s.reward.kind='battle';s.reward.grades={};
  assert.deepEqual(itemGain(s,id),{total:{maxHp:25},item:{maxHp:10},trait:{maxHp:15}});
  assert.equal(s.build.passives.vitality,undefined,'looking at a card changes nothing');
});

test('a card for an item that no longer fits shows nothing instead of failing',()=>{
  let s;for(s of rewards(['mage'],1,1))break;s=structuredClone(s);s.build.passives={embers:1,echoRune:1,frostHeart:1,resonance:1,precision:1,evasion:1};
  const id=Object.keys(EQUIPMENT).find(k=>EQUIPMENT[k].passive==='vitality');assert.deepEqual(itemGain(s,id).total,{});
});

test('a skill card names the damage the first use really does, at the level the card gives',()=>{
  let checked=0;
  for(const s of rewards(['mage','spellblade'],14,1)){if(s.reward.kind==='shop'||s.reward.boss)continue;
    s.reward.offers.forEach((id,index)=>{const d=rewardInfo(s,id);if(d?.type!=='active'||!(SKILLS[d.skill].base>0)||s.build.actives[d.skill]===undefined&&Object.keys(s.build.actives).length>=5)return;
      let t;try{t=step(s,{type:'take',index}).state;}catch{return;}const p=skillPreview(s,d.skill,d.next).hits;
      for(let i=0;i<12&&t.scene!=='battle';i++){try{t=step(t,choosePolicy(t,0,{})).state;}catch{return;}if(t.scene==='death'||t.scene==='reward')return;}
      if(t.scene!=='battle'||t.battle.enemyShield||t.battle.turn!==1||attackOf(t)!==attackOf(s)||JSON.stringify(t.build.passives)!==JSON.stringify(s.build.passives))return;
      t.battle.hp=t.battle.maxHp=9999;t.player.crit=-1000;t.supplies.sand=9;let r;try{r=step(t,{type:'battle',id:d.skill});}catch{return;}
      const hits=r.events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===d.skill).map(e=>e.amount);if(hits.length!==p.length)return;
      hits.forEach((n,i)=>assert.ok(Math.abs(n-p[i])<=2,d.skill+' '+n+' vs '+p[i]));checked++;});}
  assert.ok(checked>=8,'checked '+checked);
});
