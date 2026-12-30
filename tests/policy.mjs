import { actionAvailability,currentNode,intent,knownSpells,primarySkill,comboActions,enemyStats } from '../src/engine.js';
import { shopPrice,startShardOffers } from '../src/engine.js';
import { EQUIPMENT,equipmentPool } from '../src/builds.js';
import { sandShort } from '../src/resources.js';
import { sandCost } from '../src/skills.js';
import { hasFire,hasBarrier } from '../src/routes.js';
import { SKILLS,TALENTS,PATHS,pathAbility,rewardInfo,skillLevel,ACTIVE_LIMIT,tomeInfo,TALENT_GUARDS,talentOf,isFree,hasLine,attackLine } from '../src/skills.js';
const pathOf=s=>s.build?.path||attackLine(s);
// Own path first: its route skills and its state ability; other paths' state abilities last.
function pathFit(s,data){if(data.skill&&isFree(s)){const line=SKILLS[data.skill]?.route||Object.entries(PATHS[s.talent]||{}).find(([,p])=>p.ability===data.skill)?.[0];return line&&hasLine(s,line)?8:0;}if(!data.skill||!s.build?.path)return 0;if(SKILLS[data.skill]?.route===pathOf(s)||data.skill===pathAbility(s))return 8;return Object.values(PATHS[s.talent]||{}).some(p=>p.ability===data.skill)?-3:0;}

const GEM_SPENT=new Map();
export function rewardScore(s,id,path,ban=''){
  const data=rewardInfo(s,id);if(!data)return -100;
  if(process.env.SKILLED)return skilledScore(s,id,data,path,ban);
  if(process.env.BRUTE)return bruteScore(s,id,data);
  if(data.skill===ban)return -100;
  if(data.type==='fusion')return 20;
  if(data.type==='merge')return data.kind==='합성'?22:14;
  if(data.type==='shard')return data.skill?(data.skill===data.core?7:6)+pathFit(s,data):5;
  let score=data.type==='equipment'?6:data.type==='stat'?4:data.type==='passive'?4:2;
  if(data.type==='guardForm')return process.env.GUARDPICK&&!s.build.guard?20:1;
  if(data.talent===s.talent)score+=1;
  if(data.path===path)score+=8;
  score+=pathFit(s,data);
  if(data.skill&&skillLevel(s,data.skill))score+=1;
  if(data.skill===primarySkill(s))score+=4;
  if(data.type==='active'&&data.base>0&&knownSpells(s).filter(id=>SKILLS[id].base>0).length===1)score+=3;
  if(data.skill==='mend'&&s.player.hp<s.player.maxHp*.65&&!knownSpells(s).some(id=>['mend','bloom','drainThread'].includes(id)))score+=12;
  if(['vitality','renewal','ironhide','runeLeech','recovery'].includes(data.skill))score+=2;
  if(['heart','dew','bark'].includes(id))score+=2;
  if(id==='heart'&&s.player.hp<s.player.maxHp*.5)score+=5;
  if(data.sigil)score=({sigilHunger:10,sigilBreaker:8,sigilWard:9,sigilFirst:9,sigilEcho:s.talent==='mage'?12:0,sigilScatter:7,sigilPure:7,sigilForesight:8,sigilCalm:7,sigilEmber:s.talent==='mage'?8:4})[id]??6-3;
  return score;
}
// A button-masher (2026-12-10): pumps the basic attack and raw attack, ignores the path's skills.
function bruteScore(s,id,data){
  if(data.type==='fusion')return data.skill===primarySkill(s)?40:1;
  if(data.type==='path')return 5;
  if(data.skill===primarySkill(s))return 30;
  if(data.skill==='might'||id==='ember')return 20;
  if(data.skill==='precision')return 15;
  if(data.skill==='vitality'||id==='heart')return 10;
  if(data.type==='equipment'||data.type==='shard')return 6;
  return data.type==='active'?0:3;
}
// A seasoned player's pick: grow what the build already relies on, take raw power and health,
// and avoid spreading over new skills that compete for the three free slots.
function skilledScore(s,id,data,path,ban){
  if(data.skill===ban)return -100;if(data.type==='fusion')return 30;
  const owned=data.skill&&skillLevel(s,data.skill),primary=data.skill===primarySkill(s);
  let score=0;
  if(data.type==='equipment')score=12;
  else if(data.type==='stat')score=id==='ember'?11:id==='heart'?(s.player.hp<s.player.maxHp*.6?14:9):6;
  else if(data.type==='passive')score=(data.talent===s.talent?8:5)+(owned?4:0)+(data.path===path?4:0);
  else if(data.type==='active')score=owned?(primary?16:11)+(data.path===path?3:0):knownSpells(s).length<ACTIVE_LIMIT?(data.path===path?10:4)+(SKILLS[data.skill]?.base>0?1:0):-2;
  else score=3;
  score+=pathFit(s,data);
  if(data.sigil)score=({sigilHunger:10,sigilBreaker:8,sigilWard:9,sigilFirst:9,sigilEcho:s.talent==='mage'?12:0,sigilScatter:7,sigilPure:7,sigilForesight:8,sigilCalm:7,sigilEmber:s.talent==='mage'?8:4})[id]??6;
  if(data.skill==='mend'&&!owned&&!knownSpells(s).some(k=>['mend','bloom','drainThread'].includes(k)))score+=6;
  return score;
}
export function choosePolicy(s,pathIndex=0,{rerolls=false,ban='',revive=false,basic=null}={}){
  if(s.battle?.fallen)return {type:revive?'revive':'giveUp'};
  const path=TALENTS[s.talent||'mage'].paths[pathIndex],primary=primarySkill(s);
  // 2026-12-30: the opening is the basic-attack pick. By default the bot keeps the talent's own basic attack (what
  // older tests were written against); basic:0/1/2 picks that path's attack for build-by-build sims.
  // 2026-12-30 (free picks): basic:/guardKind: start cards prefer the talent's own first attack and defence when offered;
  // a derive keeps the attack in hand. basic:n picks the n-th card for sims.
  const opening=startShardOffers(s);if(opening.length){const t=s.talent||'mage',kind=opening[0].split(':')[0];
    if(kind==='path'){const home=opening.findIndex(id=>PATHS[t]?.[id.slice(5)]?.start===TALENTS[t].start);return {type:'startShard',index:basic===null?Math.max(0,home):((basic%opening.length)+opening.length)%opening.length};}
    const want=kind==='basic'?'basic:'+TALENTS[t].start:kind==='derive'?'derive:'+talentOf(s).start:'guardKind:'+TALENT_GUARDS[t].kind;
    const at=opening.indexOf(want);return {type:'startShard',index:basic===null||kind==='guardKind'?Math.max(0,at):((basic%opening.length)+opening.length)%opening.length};}
  // 2026-12-30 (봄 두 경로, src/routes.js): fire goes to the dike and burns the web, a barrier to the sluice; otherwise
  // the bot pays health while it has plenty, and takes the gatekeeper's fight unless it is hurt.
  if(s.scene==='story'&&currentNode(s).route){const n=currentNode(s),c=n.choices,open=i=>i>=0&&!c[i].locked;
    if(n.route==='fork'){const want=hasFire(s)?'dike':hasBarrier(s)?'sluice':'dike';return {type:'choose',index:c.findIndex(x=>x.routePlace===want)};}
    if(n.route==='obstacle'){const spend=c.findIndex(x=>['burn','shield'].includes(x.routeWay)),hurt=c.findIndex(x=>['cut','wade'].includes(x.routeWay)),free=c.findIndex(x=>['creep','cross'].includes(x.routeWay));
      return {type:'choose',index:open(spend)?spend:s.player.hp>=s.player.maxHp*.6&&open(hurt)?hurt:free};}
    if(n.route==='companion'){const help=c.findIndex(x=>x.routeHelp),side=c.findIndex(x=>x.routeSide);return {type:'choose',index:s.player.hp>=s.player.maxHp*.5?help:side};}
  }
  if(s.scene==='story'){const choices=currentNode(s).choices;const rc=choices.findIndex(c=>c.fork==='recharge');if(rc>=0){const spent=(s.supplies?.sand??12)<8;return {type:'choose',index:s.player.hp>=s.player.maxHp*.5&&spent?rc:1-rc};}const research=choices.findIndex(c=>!c.legacy&&c.effect?.power===3&&c.requires?.coins===20);const shop=choices.findIndex(c=>c.reward==='shop');if(shop>=0&&s.player.coins>=32&&(choices[shop].effect?.heal||0)>=(choices[0].effect?.heal||0)-30)return {type:'choose',index:shop};return {type:'choose',index:research>=0&&s.player.coins>=20&&s.player.hp>=s.player.maxHp*.78?research:s.stage===0&&s.node===1?1:0};}
  if(s.scene==='outcome')return {type:'continue'};
  if(s.scene==='chapter'){
    if(s.tomes&&!s.tomes.taken){
      const infos=s.tomes.offers.map(id=>tomeInfo(s,id));
      const score=info=>!info?-1:process.env.BRUTE&&info.skill===primary?200:info.type==='fusion'?100:info.level?10+info.next:knownSpells(s).length<ACTIVE_LIMIT||info.skill==='guard'?5+info.next:info.next>=4?3:-1;
      const scores=infos.map(score),best=Math.max(...scores);
      if(best>=0){const index=scores.indexOf(best),info=infos[index];
        if(info.type==='fusion')return {type:'tome',index,legend:0};
        const full=!info.level&&info.skill!=='guard'&&knownSpells(s).length>=ACTIVE_LIMIT;
        return {type:'tome',index,...(full?{replace:knownSpells(s).filter(id=>id!==primary).sort((a,b)=>skillLevel(s,a)-skillLevel(s,b))[0]}:{})};}
    }
    return {type:'travel'};
  }
  if(s.scene==='reward'){
    if(s.reward.offers.some(id=>id.startsWith('path:')))return {type:'take',index:Math.min(pathIndex,s.reward.offers.length-1)};
    if(s.reward.corpse&&s.talent==='necromancer'){
      const card=s.reward.offers.indexOf('corpse:raise'),raise=extra=>card>=0?{type:'take',index:card,...extra}:{type:'raise',...extra};
      const minions=s.minions||[];if(minions.length<(pathOf(s)==='corpse'?3:2))return raise({});
      if(!process.env.NOREP){const weakest=minions.map((m,i)=>({i,v:m.hp*m.level})).sort((a,b)=>a.v-b.v)[0];if(minions[weakest.i].level<=1||minions[weakest.i].hp<minions[weakest.i].maxHp*.4)return raise({replace:weakest.i});
        const fresh=4+Math.round(enemyStats(s,s.reward.corpse).attack*.5),old=minions.map((m,i)=>({i,a:m.attack})).sort((a,b)=>a.a-b.a)[0];if(fresh>old.a*1.4)return raise({replace:old.i});}
    }
    if(s.reward.kind==='shop'){
      const buys=s.reward.offers.map((id,i)=>({i,v:s.reward.sold.includes(i)||shopPrice(id)>s.player.coins||(EQUIPMENT[id]&&!equipmentPool(s).includes(id))?-1:rewardScore(s,id,path,ban)})).filter(x=>x.v>=6).sort((a,b)=>b.v-a.v);
      return buys.length?{type:'take',index:buys[0].i}:{type:'leave'};
    }
    const scores=s.reward.offers.map(id=>rewardScore(s,id,path,ban));
    if(rerolls&&(rerolls===true||s.stage===0)&&(s.reward.rerolls??1)>0&&Math.max(...scores)<11)return {type:'reroll',adRewarded:s.stage>0};
    // A spender refreshes with gems until a strong option shows up (capped per reward).
    if(typeof rerolls==='number'&&s.stage>0&&Math.max(...scores)<(Number(process.env.RRBAR)||13)){const used=GEM_SPENT.get(s.id+':'+s.stage+':'+s.node)||0;if(used<rerolls){GEM_SPENT.set(s.id+':'+s.stage+':'+s.node,used+1);return {type:'reroll',gems:true};}}
    const index=scores.indexOf(Math.max(...scores)),data=rewardInfo(s,s.reward.offers[index]);
    let replace;
    if(data.type==='active'&&!skillLevel(s,data.skill)&&knownSpells(s).length>=ACTIVE_LIMIT){
      replace=knownSpells(s).filter(id=>id!==primary).sort((a,b)=>rewardScore(s,'skill:'+a,path,ban)-rewardScore(s,'skill:'+b,path,ban))[0];
    }
    return data.type==='fusion'?{type:'take',index,legend:0}:{type:'take',index,replace};
  }
  if(s.scene!=='battle')throw new Error('No policy for '+s.scene);
  if(process.env.BRUTE&&s.scene==='battle'){const r=id=>!actionAvailability(s,id);if(s.player.hp<s.player.maxHp*.35&&r('potion'))return {type:'battle',id:'potion'};const m=intent(s);if(m.heavy&&!s.battle.priority&&r('guard'))return {type:'battle',id:'guard'};return {type:'battle',id:r(primary)?primary:knownSpells(s).find(r)||primary};}
  const p=s.player,b=s.battle,shown=intent(s),move=b.telegraphed?shown:{...shown,heavy:false,preparing:false,hits:0,damage:0},ready=id=>id!==ban&&!actionAvailability(s,id)&&!(sandShort(s,id)&&s.player.hp<s.player.maxHp*.6)&&!(!enemyStats(s).boss&&sandCost(id)&&(s.supplies?.sand??16)-sandCost(id)<(process.env.RESERVE?Number(process.env.RESERVE):5)),act=id=>({type:'battle',id});
  const finishers=knownSpells(s).filter(ready).filter(id=>SKILLS[id].base>0).map(id=>{
    const d=SKILLS[id],hits=d.hits||1,rank=skillLevel(s,id)||1;
    let damage=(d.base*hits+p.power+(p.fireball-1)*3)*(1+.2*(rank-1));
    if(b.focused)damage*=1.2+.25*(s.build.passives.focusLens||0);
    if(d.detonate)damage+=b.charges*(d.detonate+3*(s.build.passives.blastSalt||0));
    return {id,damage:Math.floor(damage-hits*2-b.enemyShield)};
  }).filter(x=>x.damage>=b.hp);
  if(finishers.length)return act(finishers.some(x=>x.id===primary)?primary:finishers[0].id);
  // 2026-12-11: combo buttons, breaking a wind-up, and spending states into a shell.
  for(const id of comboActions(s)){if(id==='sacrifice'?p.hp<p.maxHp*.45:true)return act(id);}
  if(b.telegraphed&&shown.preparing&&!process.env.NOREAD){if(s.talent==='guardian'&&ready(primary))return act(primary);const multi=knownSpells(s).filter(ready).filter(id=>SKILLS[id].base>0&&(SKILLS[id].hits||1)>=2);if(multi.length)return act(multi[0]);}
  if(b.enemyShield>0&&!process.env.NOREAD){const spend=knownSpells(s).filter(ready).filter(id=>{const d=SKILLS[id];return d.base>0&&(d.stackSpend&&(b.stack||0)>=4||d.arcaneSpend&&(b.arcane||0)>=4||d.shatter&&(b.chill||0)>=3||d.ignite&&b.burn>=4||d.detonate&&b.charges>=3||d.toxinBurst&&b.toxin>=6||d.thornDamage&&(b.heroThorns||0)>=8||d.summonSpend&&(b.summons||0)>=2||d.shieldSpend&&b.shield>=25||d.chargeDamage&&b.charges>=3);});if(spend.length)return act(spend[0]);}
  const healing=()=>{for(const id of ['bloom','mend','drainThread'])if(ready(id))return act(id);if(ready('potion')&&p.hp<p.maxHp-28)return act('potion');};
  const urgent=move.hits*Math.ceil(Math.max(1,move.damage-Math.min(p.armor,Math.floor(move.damage*.55)))*.3);
  if(p.hp<urgent+3){const a=healing();if(a)return a;}
  if(!move.heavy||b.priority)if(p.hp<p.maxHp*.58){const a=healing();if(a)return a;}
  if((move.heavy||move.hits>=3&&(s.build.passives.thorns||s.build.passives.mirrorEdge))&&!b.priority){for(const id of ['bastion','gale'])if(ready(id))return act(id);if(ready('guard'))return act('guard');}
  if(move.hits>=3&&ready('gale'))return act('gale');
  const sequences={
    mage:pathOf(s)==='fire'?(b.burnTurns<3?['ashBrand','splitSpark']:b.burnTurns>=8?['comet','splitSpark']:['splitSpark']):pathOf(s)==='arcane'?((b.arcane||0)>=7?['arcaneCollapse']:move.heavy?['manaWard','arcaneVolley']:['arcaneVolley']):pathOf(s)==='frost'?(b.frozen>0?['iceShatter','iceCage']:(b.chill||0)>=3?['iceCage','blizzard']:['blizzard']):[],
    spellblade:pathOf(s)==='blade'?((b.stack||0)>=6?['finishCut']:['bladeStorm','flurry']):pathOf(s)==='link'?((b.stack||0)>=5?['runeBurst']:b.lastKind==='magic'?['runeSlash']:['runeEdge']):pathOf(s)==='counter'?((b.stack||0)>=4?['counterRush']:move.heavy||move.hits>=2?['edgeGuard','riposte']:[]):[],
    guardian:pathOf(s)==='wall'?(b.shield>=25?['shieldCrash']:b.shield>12?['returnStrike']:b.shield<10?['bulwark']:[]):pathOf(s)==='thorns'?((b.heroThorns||0)>=15?['thornBurst']:(b.heroThorns||0)<10?['thornGrow']:move.heavy?['bastion']:[]):pathOf(s)==='charge'?((b.stack||0)>=6?['rampage']:(b.stack||0)<3?['warCry']:['heavyBlow']):[],
    necromancer:pathOf(s)==='corpse'?((s.minions||[]).some(m=>m.hp>0&&m.hp<m.maxHp*.35)?((s.minions||[]).filter(m=>m.hp>0).length>=2?['corpseBlast','graveCall']:['graveCall']):move.heavy&&!b.boneArmor?['boneArmor']:(s.minions||[]).some(m=>m.hp<m.maxHp*.5)?['graveCall']:[]):pathOf(s)==='dark'?(b.weaken<1?['rot']:b.curse<10&&p.hp>20?['bloodPact']:['wither']):pathOf(s)==='wisp'?((b.summons||0)>=3&&b.hp>40?['wispBurst']:(b.summons||0)<3?['boneWisp','wispVolley']:['wispVolley']):[],
    alchemist:pathOf(s)==='blast'?(b.charges>=5?['detonate','arcFlash']:b.charges>=3?['arcFlash','chargeVial']:['chargeVial']):pathOf(s)==='venom'?((b.toxin||0)>=10?['venomBurst']:b.evade<1||b.toxin<3?['toxicMist']:['emberVial']):pathOf(s)==='machine'?(b.devices<2?['deployTurret']:b.deviceBoost<1?['overclock','fullSalvo']:['fullSalvo']):[],
  };
  for(const id of sequences[s.talent||'mage'])if(ready(id))return act(id);
  if(ready('ashBrand')&&b.burnTurns<2)return act('ashBrand');
  if(ready('drainThread')&&p.hp<p.maxHp-15)return act('drainThread');
  if(ready('sunburst')&&b.hp>60)return act('sunburst');
  // Corpse and wisp paths: the starting skill commands the corpses or calls a wisp, worth more than its number.
  if(s.talent==='necromancer'&&pathOf(s)!=='dark'&&!(b.tired>=1)&&ready(primary)&&((s.minions||[]).some(m=>m.hp>0)||pathOf(s)==='wisp'&&(b.summons||0)<3))return act(primary);
  // 빛결 베기 dulls when repeated (2026-12-28): a tired cut gives way to any other ready attack.
  const dulled=s.talent==='spellblade'&&b.lastStrike===primary;
  const alternatives=knownSpells(s).filter(id=>ready(id)&&SKILLS[id].base>0&&id!==primary&&!SKILLS[id].summon&&!SKILLS[id].device&&!SKILLS[id].detonate&&!(id==='counterRush'&&(b.stack||0)<3)&&!(SKILLS[id].summonSpend&&(b.summons||0)<2));
  alternatives.sort((a,b)=>(SKILLS[b].base*(SKILLS[b].hits||1))/(SKILLS[b].cost||1)-(SKILLS[a].base*(SKILLS[a].hits||1))/(SKILLS[a].cost||1));
  if(alternatives.length&&(dulled||SKILLS[alternatives[0]].base*(SKILLS[alternatives[0]].hits||1)>SKILLS[primary].base*(SKILLS[primary].hits||1)))return act(alternatives[0]);
  if(ready(primary))return act(primary);
  for(const id of knownSpells(s))if(ready(id)&&SKILLS[id].base>0)return act(id);
  return act(primary);
}
