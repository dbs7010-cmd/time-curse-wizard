import { branchOf,hasSigil } from './branches.js';
import { SKILLS, passiveLevel, skillLevel, talentOf, focusBoost, ACTIVE_LIMIT, isTalentStart, legendOf, josa } from './skills.js';
import { hasSynergy,PASSIVE_LIMIT } from './builds.js';
import { maxUses,remainingUses } from './resources.js';

// Tunable numbers for the five talents' combat rules (balance lives here, not in the code paths).
export const TALENT_RULES={
  resonanceBoost:1,resonanceBurn:6,          // 마법사 공명: every 3rd attack spell ×2 and embers 6
  linkBoost:.8,linkShield:5,                // 마법기사 연계: blade↔magic switch +80% and shield 5
  guardShield:4,guardCounter:1,              // 수호자 버티기: shield 4 + power/4 (stacks) and counter 1
  parry:4,smokeTurns:2,                      // 마법기사 받아치기 counter 4 + 20% power; 연금술사 연막 evade 2 turns
  shieldCounter:1,shieldCounterPower:.05,     // 수호자 반격: each blow caught on the shield answers 1 + 5% power
  curseHeal:.25,                              // 네크로맨서 저주: curse ticks heal 25% of their damage
  deviceBase:3,devicePower:.3,idleDevice:0,  // 연금술사 장치: per device 3 + 30% power each charged turn
  armorCap:.55,reservoir:.1,
  corpseLimit:2,corpseHp:.35,corpseAttack:.6,corpseBase:5,corpsePower:.3,  // 네크로맨서 시체: from a fallen normal enemy
  corpseShare:.1,corpseGrowth:.04,corpseLevelMax:8,corpseMend:.05,  // takes 10% of each blow; +4% per win up to Lv.8
  weaken:.2,                                 // 쇠약: enemy damage −20%
  reagentBurst:1.2,                          // 연금술사 약물: both reagents on the enemy → detonation +120%
  evadeChance:.5,                            // 독 안개 회피: 50% per hit
  toxinPower:.4,
  chargeBlow:1,weakChain:.3,igniteRate:.6,   // chains: corpses +30% on a weakened enemy; 유리별 낙하 bursts 60% of the burn left
                                // 시체 돌격: each corpse hits for its full blow
  throneGuard:.06,throneAttack:.2,throneSpill:.5};  // 시체 군주: corpses take every blow, −6% taken and +20% attack per level; half the surplus healing mends them                            // 독: each tick adds 40% of power
export function normalizeCombat(b,talent) {
  for(const [key,value] of Object.entries({priority:0,curse:0,summons:0,devices:talent==='alchemist'?1:0,charges:0,deviceBoost:0,casts:0,bladeStreak:0,lastKind:'',focused:false,runeBonus:false,telegraphed:false,calmed:false,fbStack:0,seeds:0,lastSpell:'',eThorns:0,eCharge:0,eLast:'',hex:0,eMinions:0,eDevices:0,eReagent:0,poisonKind:'',toxin:0,weaken:0,evade:0,reagentA:false,reagentB:false}))if(b[key]===undefined)b[key]=value;
  if(b.burnTurns>0&&b.burn>0)b.burnTurns=b.burn;else{b.burn=0;b.burnTurns=0;}
}
// 화상 is one number, as in the reference: the damage it deals at the end of the turn, then 1 less.
// More burn adds to it. burnTurns stays in saves and mirrors the number.
export const BURN_CAP=15;
export function addBurn(b,amount){if(amount<=0)return;b.burn=Math.min(BURN_CAP,(b.burnTurns>0?b.burn:0)+amount);b.burnTurns=b.burn;}
export const burnLeft=b=>b.burnTurns>0?b.burn*(b.burn+1)/2:0;
export function gainShield(state,amount) {
  const b=state.battle,cap=Math.min(80,Math.ceil(state.player.maxHp*.4));b.shield=Math.max(b.shield,Math.min(cap,b.shield+Math.round(amount*(1+TALENT_RULES.reservoir*passiveLevel(state,'reservoir')))));
}
export function chargeLimit(state){return 3+passiveLevel(state,'capacitor');}
// One volley of the alchemist's devices (overclocked shots are stronger).
export function deviceVolley(state,charged=true){
  const p=state.player,b=state.battle,boosted=b.deviceBoost>0;
  return {boosted,amount:Math.round(b.devices*(TALENT_RULES.deviceBase+Math.floor(p.power*TALENT_RULES.devicePower)+2*passiveLevel(state,'gearTrain'))*(charged?1:TALENT_RULES.idleDevice)*(boosted?1.6:1)+(boosted?b.devices*2*(state.build.actives.overclock||1):0))};
}
// A raised corpse's blow.
export function corpseBlow(state,m){return Math.round((m.attack+Math.floor(state.player.power*TALENT_RULES.corpsePower)+2*passiveLevel(state,'wispChorus'))*(1+TALENT_RULES.throneAttack*passiveLevel(state,'corpseThrone')));}
export function resolveSkill(state,id,{random,hurtEnemy,heal,events,lines,enemyName='적'}) {
  const p=state.player,b=state.battle,data=SKILLS[id],level=skillLevel(state,id)||1,legend=legendOf(state,id);
  const healMul=legend==='spring'?1.6:1,shieldMul=legend==='bulwark'?1.6:1;
  const branch=branchOf(state,id);
  // Branches (branches.js) reshape the skill's numbers before it resolves.
  const shieldBranch={runeWard:2,heavyBash:0,thornWall:.7,solidWall:1.4,sapWall:.6,spikes:0,stable:2,redline:0}[branch]??1;
  const healSkill=amount=>{const before=p.hp;heal(Math.round(amount*healMul));if(legend==='ward')gainShield(state,Math.round((p.hp-before)/2));};
  if(Number.isFinite(remainingUses(state,id)))state.build.uses[id]=remainingUses(state,id)-1;
  if(data.cooldown)b.cooldowns[id]=branch==='solidWall'?data.cooldown+1:branch==='steady'?data.cooldown-1:data.cooldown;
  events.push({type:'cast',spell:id});
  const healthCost=branch==='noCost'?0:branch==='deepPact'?6:data.healthCost||0;
  if(healthCost){p.hp=Math.max(1,p.hp-healthCost);events.push({type:'hit',target:'player',amount:healthCost,hp:p.hp,cost:true});}
  if(id==='bloom'){healSkill(25+Math.floor(p.power/2)+(level-1)*5);b.poison=0;}
  if(data.heal){healSkill(data.heal+(level-1)*5+Math.floor(p.power/4));b.poison=0;}
  if(id==='frost')gainShield(state,Math.round((16+(level-1)*4)*shieldMul));
  // 방패의 울림 is unlimited, so its shield only tops up to its size instead of stacking:
  // otherwise a guardian banks shield on every announced beat and outlasts any tell.
  if(id==='shieldbash'){if(shieldBranch>0)b.shield=Math.max(b.shield,Math.round(data.shield*shieldMul));}
  else if(data.shield&&shieldBranch>0)gainShield(state,Math.round((data.shield+(level-1)*3)*shieldMul*shieldBranch));
  if(branch==='sapWall')healSkill(10);
  if(data.summon)b.summons=Math.min(3,b.summons+data.summon+(branch==='pack'?1:0));
  if(branch==='boneWall')gainShield(state,4*b.summons);
  if(branch==='armoredNest')gainShield(state,10);
  if((data.shield&&shieldBranch>0)||id==='frost'||['boneWall','armoredNest'].includes(branch))events.push({type:'guard',spellShield:true});
  if(data.device){b.devices=Math.min(3,b.devices+data.device+(branch==='twinNest'?1:0));if(hasSynergy(state,'modularNest'))gainShield(state,6);}
  const charge=branch==='arc'?0:branch==='overcharge'?3:branch==='stable'?1:branch==='primed'?2:data.charge||0;
  if(charge)b.charges=Math.min(chargeLimit(state),b.charges+charge);
  if(id==='overclock')b.deviceBoost=branch==='redline'?5:3;
  const evade=branch==='thickMist'?0:branch==='veil'?5:branch==='windStep'?1:data.evade||0;
  if(evade)b.evade=Math.max(b.evade,evade);
  if(data.corpseMend){const mend=branch==='fullMend'?.8:data.corpseMend;for(const m of state.minions||[])m.hp=Math.min(m.maxHp,m.hp+Math.ceil(m.maxHp*mend));}
  // 시체 돌격: the raised corpses fight only when the necromancer sends them in.
  if(id==='boneCharge'&&b.hp>0){
    for(const m of (state.minions||[]).filter(m=>m.hp>0)){
      if(b.hp<=0)break;
      const damage=hurtEnemy(Math.round(corpseBlow(state,m)*TALENT_RULES.chargeBlow*(branch==='frenzy'?1.3:1)*(b.weaken>0?1+TALENT_RULES.weakChain:1)),'corpse');
      lines.push(m.name+' 시체가 달려든다. '+damage+' 피해.');
      if(branch==='marrow')gainShield(state,3);
      if(branch==='feast')m.hp=Math.min(m.maxHp,m.hp+Math.ceil(damage*.2));
    }
  }
  if(branch==='wake')for(const m of (state.minions||[]).filter(m=>m.hp>0)){if(b.hp<=0)break;const damage=hurtEnemy(corpseBlow(state,m),'corpse');lines.push(m.name+' 시체가 깨어 덤벼든다. '+damage+' 피해.');}
  if(branch==='instant'&&b.devices>0&&b.hp>0){const shot=deviceVolley(state);const damage=hurtEnemy(shot.amount,'device');lines.push('장치가 곧장 불을 뿜는다. '+damage+' 피해.');}
  // Shell-melting branches strip the enemy's shield and thorns before the blow.
  if((branch==='corrode'||branch==='caustic')&&b.enemyShield>0){b.enemyShield=0;b.eThorns=0;lines.push('껍질이 녹아내렸다.');}
  const kind=branch==='flip'?'magic':data.kind;
  let hits=data.hits||1;
  let skip=false,counter=(data.counter||0)+(data.counter?3*passiveLevel(state,'mirrorEdge'):0)+(legend==='thorn'?5:0);
  if(branch==='deepStance')counter*=2;
  if(branch==='thornWall'||branch==='spikes')counter+=6;
  if(branch==='rally')b.rally=1;
  if(branch==='stagger'){b.bashCount=((b.bashCount||0)+1)%4;if(!b.bashCount){skip=true;lines.push('울림에 적이 휘청인다.');}}
  let totalDamage=0;
  if(data.base>0){
    let base=data.base*hits+p.power+(p.fireball-1)*3;
    // Branches change how the skill works (branches.js).
    if(branch==='split'||branch==='shower')hits=3;
    if(branch==='chain')hits+=2;
    if(branch==='gather')hits=1;
    if(branch==='triple'){base+=data.base;hits++;}
    if(branch==='gale'){base+=data.base*2;hits+=2;}
    if(branch==='twinWave')hits=2;
    if(branch==='cluster')hits=Math.max(1,b.charges);
    if(branch==='lunge'){base+=Math.round(counter*1.5);counter=0;}
    if(branch==='choke')base+=2*b.curse;
    // Chains: a skill that feeds on a status another skill left behind (statuses.js).
    if(data.curseFeed)base+=data.curseFeed*b.curse;
    if(data.toxinBurst&&b.toxin>0){base+=data.toxinBurst*b.toxin;lines.push('독이 폭발에 휘말린다 (독 '+b.toxin+').');b.toxin=Math.floor(b.toxin/2);}
    base*=1+(level-1)*.2;
    if(id==='returnStrike'){
      const cap=branch==='fullRelease'?60:branch==='keepWave'?20:35,rate=branch==='fullRelease'?.7:data.shieldDamage;
      base+=Math.min(cap,b.shield*rate);
      if(branch==='fullRelease')b.shield=0;else if(branch!=='keepWave')b.shield=Math.floor(b.shield*(hasSynergy(state,'stillWater')?.75:.5));
    }
    // Flare: the embers already burning go off at once before the new brand.
    if(branch==='flare'&&b.burn>0&&b.burnTurns>0){const flare=hurtEnemy(Math.ceil(burnLeft(b)/2),'burn');lines.push('남은 불씨가 한꺼번에 터진다. '+flare+' 피해.');b.burn=0;b.burnTurns=0;if(b.hp<=0)return {guard:false,skip:false,counter:0};}
    // 유리별 낙하: the burn already on the enemy goes off at once.
    if(data.ignite&&branch!=='flare'&&b.burn>0&&b.burnTurns>0){const left=burnLeft(b);const flare=hurtEnemy(Math.ceil(left*TALENT_RULES.igniteRate),'burn');lines.push('화상이 한꺼번에 터진다. '+flare+' 피해.');b.burn=0;b.burnTurns=0;if(b.hp<=0)return {guard:false,skip:false,counter:0};}
    // Alchemist — 약물: a red and a blue reagent on the enemy make the next detonation burst.
    const burst=Boolean(data.detonate&&b.reagentA&&b.reagentB);if(burst){b.reagentA=b.reagentB=false;lines.push('두 시약이 엉겨 붙어 터진다.');}
    if(data.detonate){if(hasSynergy(state,'combustion')){base+=Math.floor(burnLeft(b)*.5);b.burn=0;b.burnTurns=0;}base+=b.charges*(data.detonate+passiveLevel(state,'blastSalt')*3);if(branch==='shockwave'&&b.charges>=3){skip=true;lines.push('충격파가 적을 묶는다.');}b.charges=branch==='relay'?Math.floor(b.charges/2):0;}
    let boost=1;
    if(burst)boost+=TALENT_RULES.reagentBurst;
    if(legend==='surge')boost+=.6;
    const focused=b.focused;if(focused)boost+=.25*passiveLevel(state,'focusLens');
    const piercing=focused&&id==='comet'&&hasSynergy(state,'glassFocus');
    if(kind==='blade'){
      b.bladeStreak=Math.min(3,b.bladeStreak+1);
      boost+=.08*b.bladeStreak*passiveLevel(state,'edgeDrive');
      if(b.runeBonus){boost+=branchOf(state,'runeEdge')==='deepRune'?.6:.25;if(b.runeTwin>0)b.runeTwin--;else b.runeBonus=false;}
    }else b.bladeStreak=0;
    if(b.ashMark&&id!=='ashBrand'){boost+=.4;b.ashMark=0;}
    if(branch==='runeWard')boost-=.3;
    if(branch==='deepStance')boost-=.5;
    if(branch==='heavyBash')boost+=.4;
    if(branch==='noCost')boost-=.25;
    if(branch==='arc')boost+=.5;
    if(branch==='boneSpear')boost+=.6*(state.minions||[]).filter(m=>m.hp>0).length;
    // Talent rules, each visible in the hero's status and named in the log.
    // Spellblade — 연계: switching between blade and magic strikes harder and raises a small shield.
    if(b.lastKind&&b.lastKind!==kind&&state.talent==='spellblade'){boost+=TALENT_RULES.linkBoost+.15*passiveLevel(state,'pairedRunes');gainShield(state,TALENT_RULES.linkShield+(hasSynergy(state,'crossedRunes')?5:0));lines.push('검과 마법이 맞물린다.');}
    b.lastKind=kind;b.focused=false;b.casts++;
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
      const critical=random()<(p.crit??12)/100+.07*passiveLevel(state,'precision');
      const finish=branch==='finisher'&&i===hits-1?2:1;
      const amount=Math.max(1,Math.round((base/hits*boost*finish+scatter+Math.floor(random()*5)-2)*(critical?1.5:1)));
      totalDamage+=hurtEnemy(amount,id,critical,{hit:i,hits,pierce:piercing||['pierce','sever','quake'].includes(branch)});
    }
    if(branch==='shatter'&&b.enemyShield>0){b.enemyShield=0;b.eThorns=0;lines.push('보호막이 산산이 부서졌다.');}
    if(data.spread&&b.burn>0&&b.burnTurns>0&&b.hp>0){const landed=events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id&&e.amount>0).length;if(landed){addBurn(b,landed);lines.push('화상이 번졌다 (화상 '+b.burn+').');}}
    if((branch==='split'||branch==='kindle')&&b.hp>0)addBurn(b,2+level+(branch==='kindle'?hits-1:0));
    if(legend==='echo'&&b.hp>0)totalDamage+=hurtEnemy(Math.max(1,Math.round(base*boost*.5)),'echo',false);
    if(passiveLevel(state,'runeLeech'))heal(Math.floor(totalDamage*.04*passiveLevel(state,'runeLeech')));
    if(b.hp>0&&b.casts%3===0&&passiveLevel(state,'echoRune'))totalDamage+=hurtEnemy(Math.round(base*.22*passiveLevel(state,'echoRune')),'echo',false);
    if(b.hp>0&&kind==='blade'&&b.bladeStreak===3&&hasSynergy(state,'afterimage')){totalDamage+=hurtEnemy(Math.round(base*.2),'echo');b.bladeStreak=0;}
    if(b.casts%3===0&&hasSynergy(state,'braidEcho')){for(const key of Object.keys(b.cooldowns))b.cooldowns[key]=Math.max(0,b.cooldowns[key]-1);if(!b.echoRefundUsed&&Number.isFinite(remainingUses(state,id))){state.build.uses[id]=Math.min(maxUses(state,id),state.build.uses[id]+1);b.echoRefundUsed=true;}}
    if(id==='runeEdge'){b.runeBonus=true;b.runeTwin=branch==='twinRune'?1:0;}
    if(branch==='mark')b.ashMark=1;
    if(branch==='feast'&&b.hp<=0)healSkill(15);
    const vialBurn=branch==='napalm'?9:branch==='venom'?0:data.burn||0;
    let burn=p.burn+passiveLevel(state,'embers')*2+vialBurn+(id==='sunburst'?7:0)+(data.detonate?passiveLevel(state,'blastSalt')*2:0);
    if(resonance)burn=Math.max(burn,TALENT_RULES.resonanceBurn);
    if(burn)addBurn(b,burn+(branch==='deep'?3:0));
    if(branch==='dualDip')b.reagentA=b.reagentB=true;
    else if(data.reagent||branch==='reagentVial'){if(!b.reagentA)b.reagentA=true;else b.reagentB=true;}
    const toxin=branch==='thickMist'?(data.toxin||0)+4:branch==='veil'?3:branch==='napalm'?0:branch==='venom'?7:data.toxin||0;
    if(toxin)b.toxin=Math.min(20,b.toxin+toxin);
    const weaken=branch==='longRot'?4:branch==='plague'?0:['weakKnot','wailing'].includes(branch)?2:data.weaken||0;
    if(weaken)b.weaken=Math.max(b.weaken,weaken);
    const curse=(data.curse||0)+({deepKnot:1,cursedThread:2,deepPact:2,plague:2}[branch]||0);
    if(curse)b.curse=Math.min(hasSynergy(state,'deepInscription')?14:10,b.curse+curse+passiveLevel(state,'graveInk'));
    if(data.drain){const rate=data.drain+.05*(level-1)+(branch==='deepDrain'?.2:branch==='cursedThread'?-.1:0),amount=Math.round(totalDamage*rate);
      if(branch==='bloodShield')gainShield(state,amount);else{if(hasSynergy(state,'borrowedBreath'))gainShield(state,Math.min(8,Math.max(0,amount-(p.maxHp-p.hp))));heal(amount);}}
  }
  lines.push(totalDamage?data.name+josa(data.name,'이','가')+' '+enemyName+'에게 꽂혔다. '+totalDamage+' 피해.':data.name+josa(data.name,'을','를')+' 펼쳤다.');
  return {guard:Boolean(data.guard)||branch==='parry',skip:id==='gale'||skip,counter};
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
    delete pool[replace];delete state.build.uses[replace];if(state.build.legend)delete state.build.legend[replace];if(state.build.branch)delete state.build.branch[replace];
  }
  pool[id]=level+1;
  if(data.type==='active'&&id!==talentOf(state).start)state.build.uses[id]=level?Math.min(maxUses(state,id),(state.build.uses[id]??maxUses(state,id,level))+1):maxUses(state,id);
  if(['denseArmor','ironhide'].includes(id))state.player.armor=Math.min(20,state.player.armor+1);
  if(id==='renewal')state.player.regen=Math.max(state.player.regen,Math.min(8,state.player.regen+1));
  if(id==='vitality'){state.player.maxHp=Math.min(999,state.player.maxHp+12);state.player.hp=Math.min(state.player.maxHp,state.player.hp+12);}
}
