// 2026-12-30 (LOYOON RE-DESIGN v1.2): the first spring's two places (src/routes.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { step, currentNode, validRun, intent, newRun } from '../src/engine.js';
import { hasFire, hasBarrier, ROUTE_COST } from '../src/routes.js';
import { choosePolicy } from './policy.mjs';
import { encodeSpringSave, decodeSpringSave } from '../trial/journey.js';

const FIRE={basic:'fireball',guard:'veil'},PLAIN={basic:'boneCharge',guard:'boneWall'};
// Plays legal moves until the run stands on a node, picking the route choices given.
function walk(s,plan,until){
  for(let n=0;n<600&&!until(s);n++){
    const node=s.scene==='story'?currentNode(s):null;let a;
    if(node?.route&&node.route!=='rest'){const c=node.choices,i=c.findIndex(x=>(x.routePlace&&x.routePlace===plan.place)||(x.routeWay&&x.routeWay===plan.way)||(plan.keeper==='side'&&x.routeSide)||(plan.keeper==='help'&&x.routeHelp));a=i>=0?{type:'choose',index:i}:choosePolicy(s,0,{rerolls:false});}
    else a=choosePolicy(s,0,{rerolls:false});
    s=step(s,a).state;if(s.scene==='death')break;
  }
  assert.ok(until(s),'legal play reaches the checkpoint');return s;
}
const at=(stage,node)=>s=>s.stage===stage&&s.node===node&&['story','battle'].includes(s.scene)&&!s.reward;

test('a new first-story run walks the two places; a second-story run and the old layout do not',()=>{
  const s=newRun(5,'mage',2,1,FIRE);assert.equal(s.routes,1);assert.ok(validRun(s));
  assert.equal(newRun(5,'mage',2,2,FIRE).routes,undefined);
  assert.equal(newRun(5,'mage',2,1,{...FIRE,routes:false}).routes,undefined);
  const fork=currentNode(walk(s,{},at(0,2)));
  assert.equal(fork.route,'fork');assert.deepEqual(fork.choices.map(c=>c.routePlace).sort(),['dike','sluice']);
  // Place info only: a danger line, no reward, cost or recommendation.
  for(const c of fork.choices){assert.ok(c.tip&&!/추천|보상|정답/.test(c.tip));assert.equal(c.reward,undefined);}
  // The top button is not always the same place.
  const tops=new Set();for(let seed=1;seed<=12;seed++){const f=currentNode(walk(newRun(seed,'mage',2,1,FIRE),{},at(0,2)));tops.add(f.choices[0].routePlace);}
  assert.equal(tops.size,2);
});

test('the dike: fire burns the web (sand), a blade pays health, crawling gets ambushed',()=>{
  const base=walk(newRun(7,'mage',2,1,FIRE),{place:'dike'},at(0,3));
  assert.ok(hasFire(base));const node=currentNode(base),burn=node.choices.find(c=>c.routeWay==='burn');
  assert.equal(burn.locked,'');assert.match(burn.tip,/^모래 4/);
  const sand=base.supplies.sand,burnt=walk(base,{place:'dike',way:'burn'},at(0,4));
  assert.equal(burnt.route.way,'burn');assert.equal(burnt.supplies.sand,sand-ROUTE_COST.burnSand);
  assert.equal(burnt.battle.enemyId,'vineMantis');assert.equal(burnt.battle.priority,1);assert.ok(burnt.battle.burn>0);assert.ok(burnt.battle.hp<burnt.battle.maxHp);
  const hp=base.player.hp,cut=walk(base,{place:'dike',way:'cut'},at(0,4));
  assert.equal(cut.player.hp,hp-Math.round(base.player.maxHp*ROUTE_COST.cutHp));assert.equal(cut.battle.hp,cut.battle.maxHp);assert.ok(!cut.battle.priority);
  const crept=walk(base,{place:'dike',way:'creep'},at(0,4));
  assert.ok(crept.battle.ambushed>0);assert.equal(crept.player.hp,hp-crept.battle.ambushed);assert.equal(crept.supplies.sand,sand);
  // Without fire the burn stays on the screen, closed, so the next run knows what fire would open.
  const plain=walk(newRun(7,'necromancer',2,1,PLAIN),{place:'dike'},at(0,3));
  assert.ok(!hasFire(plain));const closed=currentNode(plain).choices.find(c=>c.routeWay==='burn');
  assert.equal(closed.locked,'불 기술 없음');assert.throws(()=>step(plain,{type:'choose',index:currentNode(plain).choices.findIndex(c=>c.routeWay==='burn')}),/불 기술 없음/);
  // The dike ends at the burnt reed bed: a fork, not a second fight.
  const reeds=walk(cut,{place:'dike',way:'cut'},at(0,5));assert.equal(reeds.scene,'story');assert.equal(currentNode(reeds).choices.length,2);
});

test('the sluice: a barrier saves the gatekeeper (guards), a swim pays health, the beams leave him behind',()=>{
  const base=walk(newRun(7,'mage',2,1,FIRE),{place:'sluice'},at(0,3));
  assert.ok(hasBarrier(base));const guards=base.supplies.guard,hp=base.player.hp;
  const kept=walk(base,{place:'sluice',way:'shield'},at(0,4));
  assert.equal(kept.supplies.guard,guards-ROUTE_COST.shieldGuard);assert.equal(kept.route.ally,true);assert.equal(currentNode(kept).route,'companion');
  const side=walk(kept,{keeper:'side'},s=>s.node>=6&&s.scene!=='reward');assert.equal(side.node,6);assert.equal(side.route.side,true);
  const helped=walk(kept,{keeper:'help'},at(0,5));assert.equal(helped.battle.enemyId,'brookToad');assert.equal(helped.battle.hp,Math.round(helped.battle.maxHp*ROUTE_COST.helpedHp));
  const swam=walk(base,{place:'sluice',way:'wade'},at(0,4));
  assert.equal(swam.player.hp,hp-Math.round(base.player.maxHp*ROUTE_COST.wadeHp));assert.equal(swam.route.ally,undefined);assert.equal(currentNode(swam).route,'companion');
  const crossed=walk(base,{place:'sluice',way:'cross'},at(0,4));assert.equal(crossed.battle.enemyId,'riverCrab');assert.equal(crossed.supplies.guard,guards);
  const plain=walk(newRun(7,'necromancer',2,1,PLAIN),{place:'sluice'},at(0,3));
  assert.ok(!hasBarrier(plain));assert.equal(currentNode(plain).choices.find(c=>c.routeWay==='shield').locked,'막는 방어 없음');
});

test('both places reach the same guardian, which meets each road differently',()=>{
  const boss=s=>s.scene==='battle'&&s.battle.enemyId==='spring';
  const dike=walk(newRun(7,'mage',2,1,FIRE),{place:'dike',way:'burn'},boss);
  const sluice=walk(newRun(7,'mage',2,1,FIRE),{place:'sluice',way:'shield',keeper:'help'},boss);
  assert.equal(dike.node,9);assert.equal(sluice.node,9);
  // A scorched bloom: the first wind-up it is allowed to finish raises no shield and gathers nothing.
  assert.equal(dike.battle.scorch,ROUTE_COST.scorch);assert.ok(dike.battle.burn>0);assert.equal(sluice.battle.scorch,undefined);
  let s=structuredClone(dike);s.battle.index=0;s.battle.priority=0;const before=s.battle.enemyShield;
  assert.ok(intent(s).preparing);let r=step(s,{type:'battle',id:'guard'});
  assert.equal(r.state.battle.enemyShield,before);assert.ok(!r.state.battle.charged);assert.ok(r.events.some(e=>e.type==='scorch'));
  // The gatekeeper takes the first heavy blow of the second act, once.
  s=structuredClone(sluice);assert.equal(s.battle.ally,1);
  s.battle.hp=Math.floor(s.battle.maxHp*.4);const two=[...Array(8).keys()].find(i=>{const t=structuredClone(s);t.battle.index=i;return intent(t).heavy&&intent(t).enraged;});
  assert.ok(two!==undefined,'the second act has a heavy blow');s.battle.index=two;s.battle.priority=0;
  const hp=s.player.hp;r=step(s,{type:'battle',id:'guard'});
  assert.ok(r.events.some(e=>e.type==='ally'));assert.equal(r.state.player.hp,hp);assert.equal(r.state.battle.ally,0);
});

test('a run mid-route saves and loads exactly, and a fall restarts a route-ready spring',()=>{
  for(const plan of [{place:'dike',way:'burn'},{place:'sluice',way:'shield',keeper:'help'}])for(const node of [3,4,5]){
    const s=walk(newRun(9,'mage',2,1,FIRE),plan,at(0,node));
    assert.ok(validRun(s));assert.deepEqual(decodeSpringSave(encodeSpringSave(s)).state,s);
    assert.deepEqual(currentNode(decodeSpringSave(encodeSpringSave(s)).state),currentNode(s));
  }
  let s=walk(newRun(9,'mage',2,1,FIRE),{place:'dike',way:'cut'},at(0,4));
  s.revives=2;s.player.hp=1;s.battle.hp=s.battle.maxHp=999;
  for(let n=0;n<40&&s.scene==='battle';n++)s=step(s,{type:'battle',id:'fireball'}).state;
  assert.equal(s.scene,'death');assert.equal(s.routes,1);assert.equal(s.route,undefined);assert.equal(s.node,0);
  assert.ok(!validRun({...newRun(9,'mage',2,1,FIRE),route:{place:'moon'}}));
  assert.ok(!validRun({...newRun(9,'mage',2,1,FIRE),route:{place:'dike',way:'shield'}}));
});

test('every talent clears the first spring on either place with legal play',()=>{
  const homes={mage:FIRE,spellblade:{basic:'arcslash',guard:'parry'},guardian:{basic:'shieldbash',guard:'hold'},necromancer:{basic:'darkBolt',guard:'boneWall'},alchemist:{basic:'venomDart',guard:'smoke'}};
  for(const [talent,opts] of Object.entries(homes))for(const place of ['dike','sluice']){
    let cleared=false;
    for(let seed=1;seed<=6&&!cleared;seed++){let s=newRun(seed*31,talent,2,1,opts);
      for(let n=0;n<900&&s.stage===0&&s.scene!=='death';n++){const node=s.scene==='story'?currentNode(s):null;
        const a=node?.route==='fork'?{type:'choose',index:node.choices.findIndex(c=>c.routePlace===place)}:choosePolicy(s,0,{rerolls:false});s=step(s,a).state;}
      cleared=s.scene!=='death'&&(s.stage>0||s.scene==='chapter');}
    assert.ok(cleared,talent+' clears spring via '+place);
  }
});
