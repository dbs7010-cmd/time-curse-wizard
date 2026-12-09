import { branchOf,hasSigil } from './branches.js';
import { SKILLS, passiveLevel, skillLevel, talentOf, focusBoost, ACTIVE_LIMIT, isTalentStart, legendOf, josa } from './skills.js';
import { hasSynergy,PASSIVE_LIMIT } from './builds.js';
import { maxUses,remainingUses } from './resources.js';

// Tunable numbers for the five talents' combat rules (balance lives here, not in the code paths).
export const TALENT_RULES={
  resonanceBoost:1,resonanceBurn:6,          // 마법사 공명: every 3rd attack spell ×2 and embers 6
  linkBoost:.4,linkShield:5,                // 마법기사 연계: blade↔magic switch +40% and shield 5
  guardShield:1,guardCounter:1,              // 수호자: guarding adds shield 1 and counter 1
  shieldCounter:1,shieldCounterPower:.05,     // 수호자 반격: each blow caught on the shield answers 1 + 5% power
  curseHeal:.25,                              // 네크로맨서 저주: curse ticks heal 25% of their damage
  deviceBase:5,devicePower:.3,idleDevice:0,  // 연금술사 장치: per device 5 + 30% power each charged turn
  armorCap:.55,reservoir:.1,
  corpseLimit:2,corpseHp:.2,corpseAttack:.12,corpsePower:.1,  // 네크로맨서 시체: from a fallen normal enemy
  corpseShare:.1,corpseGrowth:.04,corpseLevelMax:8,corpseMend:.05,  // takes 10% of each blow; +4% per win up to Lv.8
  weaken:.2,                                 // 쇠약: enemy damage −20%
  reagentBurst:2.5,                          // 연금술사 약물: both reagents on the enemy → detonation +250%
  evadeChance:.5,                            // 독 안개 회피: 50% per hit
  toxinPower:.4,
  throneGuard:.06,throneAttack:.2,throneSpill:.5};  // 시체 군주: corpses take every blow, −6% taken and +20% attack per level; half the surplus healing mends them                            // 독: each tick adds 40% of power
export function normalizeCombat(b,talent) {
  for(const [key,value] of Object.entries({priority:0,curse:0,summons:0,devices:talent==='alchemist'?1:0,charges:0,deviceBoost:0,casts:0,bladeStreak:0,lastKind:'',focused:false,runeBonus:false,telegraphed:false,calmed:false,fbStack:0,seeds:0,lastSpell:'',eThorns:0,eCharge:0,eLast:'',hex:0,eMinions:0,eDevices:0,eReagent:0,poisonKind:'',toxin:0,weaken:0,evade:0,reagentA:false,reagentB:false}))if(b[key]===undefined)b[key]=value;
}
export function gainShield(state,amount) {
  const b=state.battle,cap=Math.min(80,Math.ceil(state.player.maxHp*.4));b.shield=Math.max(b.shield,Math.min(cap,b.shield+Math.round(amount*(1+TALENT_RULES.reservoir*passiveLevel(state,'reservoir')))));
}
export function chargeLimit(state){return 3+passiveLevel(state,'capacitor');}
export function resolveSkill(state,id,{random,hurtEnemy,heal,events,lines,enemyName='적'}) {
  const p=state.player,b=state.battle,data=SKILLS[id],level=skillLevel(state,id)||1,legend=legendOf(state,id);
  const healMul=legend==='spring'?1.6:1,shieldMul=legend==='bulwark'?1.6:1;
  const healSkill=amount=>{const before=p.hp;heal(Math.round(amount*healMul));if(legend==='ward')gainShield(state,Math.round((p.hp-before)/2));};
  if(Number.isFinite(remainingUses(state,id)))state.build.uses[id]=remainingUses(state,id)-1;
  if(data.cooldown)b.cooldowns[id]=data.cooldown;
  events.push({type:'cast',spell:id});
  if(data.healthCost){p.hp-=data.healthCost;events.push({type:'hit',target:'player',amount:data.healthCost,hp:p.hp,cost:true});}
  if(id==='bloom'){healSkill(25+Math.floor(p.power/2)+(level-1)*5);b.poison=0;}
  if(data.heal){healSkill(data.heal+(level-1)*5+Math.floor(p.power/4));b.poison=0;}
  if(id==='frost')gainShield(state,Math.round((16+(level-1)*4)*shieldMul));
  // 방패의 울림 is unlimited, so its shield only tops up to its size instead of stacking:
  // otherwise a guardian banks shield on every announced beat and outlasts any tell.
  if(id==='shieldbash')b.shield=Math.max(b.shield,Math.round(data.shield*shieldMul));
  else if(data.shield)gainShield(state,Math.round((data.shield+(level-1)*3)*shieldMul));
  if(data.shield||id==='frost')events.push({type:'guard',spellShield:true});
  if(data.summon)b.summons=Math.min(3,b.summons+data.summon);
  if(data.device){b.devices=Math.min(3,b.devices+data.device);if(hasSynergy(state,'modularNest'))gainShield(state,6);}
  if(data.charge)b.charges=Math.min(chargeLimit(state),b.charges+data.charge);
  if(id==='overclock')b.deviceBoost=3;
  if(data.evade)b.evade=Math.max(b.evade,data.evade);
  if(data.corpseMend)for(const m of state.minions||[])m.hp=Math.min(m.maxHp,m.hp+Math.ceil(m.maxHp*data.corpseMend));
  const branch=branchOf(state,id);
  let hits=data.hits||1;
  let totalDamage=0;
  if(data.base>0){
    let base=data.base*hits+p.power+(p.fireball-1)*3;
    // Branches change how the skill works (branches.js).
    if(branch==='split'||branch==='shower')hits=3;
    if(branch==='chain')hits+=2;
    if(branch==='gather')hits=1;
    base*=1+(level-1)*.2;
    if(id==='returnStrike'){base+=Math.min(35,b.shield*data.shieldDamage);b.shield=Math.floor(b.shield*(hasSynergy(state,'stillWater')?.75:.5));}
    // Alchemist — 약물: a red and a blue reagent on the enemy make the next detonation burst.
    const burst=Boolean(data.detonate&&b.reagentA&&b.reagentB);if(burst){b.reagentA=b.reagentB=false;lines.push('두 시약이 엉겨 붙어 터진다.');}
    if(data.detonate){if(hasSynergy(state,'combustion')){base+=Math.floor(b.burn*b.burnTurns*.5);b.burn=0;b.burnTurns=0;}base+=b.charges*(data.detonate+passiveLevel(state,'blastSalt')*3);b.charges=0;}
    let boost=1;
    if(burst)boost+=TALENT_RULES.reagentBurst;
    if(legend==='surge')boost+=.6;
    const focused=b.focused;if(focused)boost+=.25*passiveLevel(state,'focusLens');
    const piercing=focused&&id==='comet'&&hasSynergy(state,'glassFocus');
    if(data.kind==='blade'){
      b.bladeStreak=Math.min(3,b.bladeStreak+1);
      boost+=.08*b.bladeStreak*passiveLevel(state,'edgeDrive');
      if(b.runeBonus){boost+=.25;b.runeBonus=false;}
    }else b.bladeStreak=0;
    // Talent rules, each visible in the hero's status and named in the log.
    // Spellblade — 연계: switching between blade and magic strikes harder and raises a small shield.
    if(b.lastKind&&b.lastKind!==data.kind&&state.talent==='spellblade'){boost+=TALENT_RULES.linkBoost+.15*passiveLevel(state,'pairedRunes');gainShield(state,TALENT_RULES.linkShield+(hasSynergy(state,'crossedRunes')?5:0));lines.push('검과 마법이 맞물린다.');}
    b.lastKind=data.kind;b.focused=false;b.casts++;
    // Mage — 공명: every third attack spell bursts, hits harder and leaves embers.
    const resonance=state.talent==='mage'&&b.casts%(hasSigil(state,'sigilEcho')?2:3)===0;
    // Sigils: rules that make a moment worth acting in.
    if(hasSigil(state,'sigilForesight')&&b.telegraphed)boost+=.25;
    if(hasSigil(state,'sigilCalm')&&b.calmed){boost+=.6;b.calmed=false;lines.push('고요히 받아 낸 힘을 실었다.');}
    if(hasSigil(state,'sigilEmber')&&b.burnTurns>0)boost+=.2;
    if(branch==='gather')boost+=.35;
    if(branch==='stoke'){b.fbStack=b.lastSpell==='fireball'?Math.min(3,b.fbStack+1):0;boost+=.3*b.fbStack;}
    if(branch==='seed'){b.seeds++;if(b.seeds>=4){boost+=2;b.seeds=0;lines.push('심어 둔 불씨가 한꺼번에 터진다.');}}
    if(branch==='shatter'&&b.enemyShield>0){boost+=.8;}
    const scatter=hasSigil(state,'sigilScatter')&&hits>=2?2:0;
    if(resonance){boost+=TALENT_RULES.resonanceBoost;lines.push('공명이 터진다.');}
    for(let i=0;i<hits;i++){
      if(b.hp<=0)break;
      const critical=random()<.12+.07*passiveLevel(state,'precision');
      const amount=Math.max(1,Math.round((base/hits*boost+scatter+Math.floor(random()*5)-2)*(critical?1.5:1)));
      totalDamage+=hurtEnemy(amount,id,critical,{hit:i,hits,pierce:piercing||branch==='pierce'});
    }
    if(branch==='shatter'&&b.enemyShield>0){b.enemyShield=0;b.eThorns=0;lines.push('보호막이 산산이 부서졌다.');}
    if((branch==='split'||branch==='kindle')&&b.hp>0){b.burn=Math.max(b.burn,2+level+(branch==='kindle'?hits-1:0));b.burnTurns=Math.max(b.burnTurns,2);}
    if(legend==='echo'&&b.hp>0)totalDamage+=hurtEnemy(Math.max(1,Math.round(base*boost*.5)),'echo',false);
    if(passiveLevel(state,'runeLeech'))heal(Math.floor(totalDamage*.04*passiveLevel(state,'runeLeech')));
    if(b.hp>0&&b.casts%3===0&&passiveLevel(state,'echoRune'))totalDamage+=hurtEnemy(Math.round(base*.22*passiveLevel(state,'echoRune')),'echo',false);
    if(b.hp>0&&data.kind==='blade'&&b.bladeStreak===3&&hasSynergy(state,'afterimage')){totalDamage+=hurtEnemy(Math.round(base*.2),'echo');b.bladeStreak=0;}
    if(b.casts%3===0&&hasSynergy(state,'braidEcho')){for(const key of Object.keys(b.cooldowns))b.cooldowns[key]=Math.max(0,b.cooldowns[key]-1);if(!b.echoRefundUsed&&Number.isFinite(remainingUses(state,id))){state.build.uses[id]=Math.min(maxUses(state,id),state.build.uses[id]+1);b.echoRefundUsed=true;}}
    if(id==='runeEdge')b.runeBonus=true;
    let burn=p.burn+passiveLevel(state,'embers')*2+(data.burn||0)+(id==='sunburst'?7:0)+(data.detonate?passiveLevel(state,'blastSalt')*2:0);
    if(resonance)burn=Math.max(burn,TALENT_RULES.resonanceBurn);
    if(burn){b.burn=Math.max(b.burn,burn);b.burnTurns=3;}
    if(data.reagent){if(!b.reagentA)b.reagentA=true;else b.reagentB=true;}
    if(data.toxin)b.toxin=Math.min(20,b.toxin+data.toxin);
    if(data.weaken)b.weaken=Math.max(b.weaken,data.weaken);
    if(data.curse)b.curse=Math.min(hasSynergy(state,'deepInscription')?14:10,b.curse+data.curse+passiveLevel(state,'graveInk'));
    if(data.drain){const amount=Math.round(totalDamage*(data.drain+.05*(level-1)));if(hasSynergy(state,'borrowedBreath'))gainShield(state,Math.min(8,Math.max(0,amount-(p.maxHp-p.hp))));heal(amount);}
  }
  lines.push(totalDamage?data.name+josa(data.name,'이','가')+' '+enemyName+'에게 꽂혔다. '+totalDamage+' 피해.':data.name+josa(data.name,'을','를')+' 펼쳤다.');
  return {guard:Boolean(data.guard),skip:id==='gale',counter:(data.counter||0)+(data.counter?3*passiveLevel(state,'mirrorEdge'):0)+(legend==='thorn'?5:0)};
}

export function learnSkill(state,id,replace) {
  const data=SKILLS[id];if(!data)throw new Error('알 수 없는 기술이에요.');
  if(data.talent!=='common'&&data.talent!==(state.talent||'mage')&&(data.type!=='active'||isTalentStart(id)||data.bound))throw new Error('이 재능의 기술이 아니에요.');
  if(data.book&&!state.player.books.includes(data.book))throw new Error('아직 그 계절의 책을 찾지 못했어요.');
  if(data.type==='basic'){
    state.build.basics??={};
    const level=state.build.basics[id]||1;if(level>=data.maxLevel)throw new Error('이미 최대로 다듬은 기술이에요.');
    state.build.basics[id]=level+1;state.supplies.guard+=3;
    return;
  }
  const pool=data.type==='passive'?state.build.passives:state.build.actives;
  const level=pool[id]||0;
  if(level>=data.maxLevel)throw new Error('이미 최대로 다듬은 기술이에요.');
  if(data.type==='passive'&&!level&&Object.keys(pool).length>=PASSIVE_LIMIT)throw new Error('패시브는 10종까지 배울 수 있어요. 배운 능력은 계속 강화할 수 있습니다.');
  if(data.type==='active'&&!level&&Object.keys(pool).length>=ACTIVE_LIMIT){
    if(!replace||replace===talentOf(state).start||!pool[replace])throw new Error('교체할 기존 기술을 먼저 골라주세요.');
    delete pool[replace];delete state.build.uses[replace];if(state.build.legend)delete state.build.legend[replace];
  }
  pool[id]=level+1;
  if(data.type==='active'&&id!==talentOf(state).start)state.build.uses[id]=level?Math.min(maxUses(state,id),(state.build.uses[id]??maxUses(state,id,level))+1):maxUses(state,id);
  if(['denseArmor','ironhide'].includes(id))state.player.armor=Math.min(20,state.player.armor+1);
  if(id==='renewal')state.player.regen=Math.max(state.player.regen,Math.min(8,state.player.regen+1));
  if(id==='vitality'){state.player.maxHp=Math.min(999,state.player.maxHp+12);state.player.hp=Math.min(state.player.maxHp,state.player.hp+12);}
}
