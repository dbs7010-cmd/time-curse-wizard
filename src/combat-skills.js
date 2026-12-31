import { OMEN_RULES } from './content.js';
import { applyTagStart,tagHeal,tagPower,tagCrit,tagDevice,tagReagent } from './tags.js';
import { hasCombo } from './combos.js';
import { fusionPower,fusionHeal,fusionWard,applyFusion } from './fusion.js';
import { branchOf } from './branches.js';
import { hasLine, linesOf, SKILLS, TALENTS, PATHS, pathAbility, passiveLevel, coreLevel, skillLevel, talentOf, focusBoost, ACTIVE_LIMIT, isTalentStart, legendOf, josa, sandCost, PATH_HP, PATH_STARTS, levelCap, basicOffset, SKILL_STEP_V2, attackLine } from './skills.js';
import { hasSynergy,PASSIVE_LIMIT } from './builds.js';
import { maxUses,remainingUses,sandHp,sandShort,sandCostFor,sandFlow } from './resources.js';
import { ENEMIES } from './content.js';

// Tunable numbers for the five talents' combat rules (balance lives here, not in the code paths).
// 2026-12-10 (user): one damage formula. 공격 scales every attack, its states and its summons;
// 방어 scales every shield. A talent's own 공격·방어 (TALENTS atk/def) plus what the run adds.
export const ATK_REF=12,DEF_REF=10,LEVEL_STEP=.25,BASIC_STEP=.12;
export const attackOf=state=>(TALENTS[state?.talent]?.atk??ATK_REF)+(state?.player?.power||0);
export const defenseOf=state=>(TALENTS[state?.talent]?.def??DEF_REF)+(state?.player?.armor||0);
export const atkScale=state=>attackOf(state)/ATK_REF;
export const defScale=state=>defenseOf(state)/DEF_REF;
// 2026-12-10: the basic attack no longer has grades. It grows only with the path's own ability,
// so pumping the basic attack alone stays weak and the build axis carries it.
export const BASIC_LINK=.25,BASIC_ALONE=.8;
export const basicLink=(state,id)=>id===talentOf(state).start?BASIC_ALONE+BASIC_LINK*passiveLevel(state,pathAbility(state)||''):1;
export const TALENT_RULES={
  resonanceBoost:1.4,resonanceLevel:.2,freezeAt:5,resonanceBurn:6,          // 마법사 공명: every 3rd attack spell ×2 and embers 6
  linkBoost:.4,linkShield:2,                // 마법기사 연계: blade↔magic switch +80% and shield 5
  guardShield:4,guardCounter:1,              // 수호자 버티기: shield 4 + power/4 (stacks) and counter 1
  parry:4,smokeTurns:2,                      // 마법기사 받아치기 counter 4 + 20% power; 연금술사 연막 evade 2 turns
  shieldCounter:6,shieldCounterPower:.05,     // 수호자 반격: each blow caught on the shield answers 1 + 5% power
  curseHeal:.25,                              // 네크로맨서 저주: curse ticks heal 25% of their damage
  deviceBase:3,devicePower:.3,idleDevice:0,  // 연금술사 장치: per device 3 + 30% power each charged turn
  armorCap:.55,reservoir:.15,
  corpseLimit:2,corpseHp:.3,corpseAttack:.5,corpseBase:4,corpsePower:.3,  // 네크로맨서 시체: from a fallen normal enemy
  corpseShare:.1,corpseGrowth:.04,corpseLevelMax:8,corpseMend:.05,  // takes 10% of each blow; +4% per win up to Lv.8
  weaken:.2,                                 // 쇠약: enemy damage −20%
  reagentBurst:1.2,                          // 연금술사 약물: both reagents on the enemy → detonation +120%
  evadeChance:.5,sidestepChance:.7,                            // 독 안개 회피: 50% per hit
  toxinPower:.4,venomCap:30,thornCap:50,bladeBoost:.25,bladeCore:.15,mirrorCounter:4,runeCore:1,chargeWeight:.08,bladeHits:1,blastCoil:-.15,stepBonus:.4,venomSap:.012,venomSapCap:.3,wispLevel:.3,wispPower:.15,wispChorus:2,
  fireBurn:3,flameWard:4,frostArmor:20,  // 마법사 길: 화염술 파이어볼 화상 3, 불꽃 장막 화상 4, 서리 갑옷 보호막 12 + 힘/3
  commandBoost:.1,darkShare:.45,armorShare:.5,armorCut:.3,armorTurns:2,wallShield:.15,armorShield:.3,  // 네크 두 길: 명령 +50%, 흑마법 길 시체가 35% 대신 받음, 뼈 갑주
  chargeBlow:1,weakChain:.3,igniteRate:.6,   // chains: corpses +30% on a weakened enemy; 유리별 낙하 bursts 60% of the burn left
                                // 시체 돌격: each corpse hits for its full blow
  throneGuard:.06,throneAttack:.08,throneSpill:.5};  // 시체 군주: corpses take every blow, −6% taken and +20% attack per level; half the surplus healing mends them                            // 독: each tick adds 40% of power
export function normalizeCombat(b,talent) {
  for(const [key,value] of Object.entries({priority:0,curse:0,summons:0,devices:talent==='alchemist'?1:0,charges:0,deviceBoost:0,casts:0,bladeStreak:0,lastKind:'',focused:false,runeBonus:false,telegraphed:false,calmed:false,fbStack:0,seeds:0,lastSpell:'',eThorns:0,eCharge:0,eLast:'',hex:0,eMinions:0,eDevices:0,eReagent:0,poisonKind:'',toxin:0,weaken:0,evade:0,reagentA:false,reagentB:false}))if(b[key]===undefined)b[key]=value;
  if(b.burnTurns>0&&b.burn>0)b.burnTurns=b.burn;else{b.burn=0;b.burnTurns=0;}
}
// 화상 is one number, as in the reference: the damage it deals at the end of the turn, then 1 less.
// More burn adds to it. burnTurns stays in saves and mirrors the number.
export const BURN_CAP=10;
export function addBurn(b,amount){if(amount<=0)return;amount+=b.burnPlus||0;b.burn=Math.min(b.burnCap||BURN_CAP,(b.burnTurns>0?b.burn:0)+amount);b.burnTurns=b.burn;}
export const burnLeft=b=>b.burnTurns>0?b.burn*(b.burn+1)/2:0;
export function gainShield(state,amount) {
  const b=state.battle,cap=Math.min(80,Math.ceil(state.player.maxHp*.4));b.shield=Math.max(b.shield,Math.min(cap,b.shield+Math.round(amount*defScale(state)*(1+TALENT_RULES.reservoir*passiveLevel(state,'reservoir')))));
}
export function chargeLimit(state){return 3+(hasLine(state,'blast')?5:0)+passiveLevel(state,'capacitor')+tagReagent(state);}
// One volley of the alchemist's devices (overclocked shots are stronger).
export function deviceVolley(state,charged=true){
  const p=state.player,b=state.battle,boosted=b.deviceBoost>0;
  if(b.devices>0&&hasCombo(state,'gearShield'))gainShield(state,2);
  return {boosted,amount:Math.round(b.devices*(TALENT_RULES.deviceBase+3*passiveLevel(state,'gearTrain'))*atkScale(state)*tagDevice(state)*(charged?1:TALENT_RULES.idleDevice)*(boosted?1.6:1)+(boosted?b.devices*2*(state.build.actives.overclock||1):0))};
}
// A raised corpse fights with the moves of the enemy it was: its attacks in the same order, and
// one trait from that enemy's school.
export const CORPSE_TRAITS={
  mage:{name:'불씨',text:'맞히면 화상 +2'},
  spellblade:{name:'날붙이',text:'피해 +25%'},
  guardian:{name:'가시 껍질',text:'맞으면 3 되돌려 준다'},
  necromancer:{name:'저주',text:'맞히면 저주 +1'},
  alchemist:{name:'독',text:'맞히면 독 +2'},
};
export function corpseMoves(m){const moves=(ENEMIES[m.id]?.pattern||[]).filter(x=>!x.preparing&&x.multiplier>0);return moves.length?moves:[{name:'할퀴기',multiplier:1,hits:1}];}
export const corpseNext=m=>{const moves=corpseMoves(m);return moves[(m.next||0)%moves.length];};
export const corpseTrait=m=>CORPSE_TRAITS[ENEMIES[m.id]?.school]||null;
export function corpseStrike(state,m,{hurtEnemy,lines,boost=1}){
  const b=state.battle,move=corpseNext(m),school=ENEMIES[m.id]?.school;m.next=(m.next||0)+1;
  const amount=Math.max(1,Math.round(corpseBlow(state,m)*move.multiplier*(school==='spellblade'?1.25:1)*boost));
  let total=0;for(let i=0;i<(move.hits||1)&&b.hp>0;i++)total+=hurtEnemy(amount,'corpse',false,{hit:i,hits:move.hits||1,corpse:m.name});
  if(total>0&&hasCombo(state,'boneFeast'))state.player.hp=Math.min(state.player.maxHp,state.player.hp+2);
  if(b.hp>0&&total>0){
    if(school==='mage')addBurn(b,2);
    if(school==='necromancer')b.curse=Math.min(10,b.curse+1);
    if(school==='alchemist')b.toxin=Math.min(20,b.toxin+2);
    if(move.poison)b.toxin=Math.min(20,b.toxin+move.poison);
  }
  lines.push(m.name+' 시체의 '+move.name+'! '+total+' 피해.');
  return total;
}
// A raised corpse's blow.
export function corpseBlow(state,m){return Math.round((m.attack+3*passiveLevel(state,'wispChorus'))*atkScale(state)*(1+(hasCombo(state,'lordCommand')?.2:0)+TALENT_RULES.throneAttack*passiveLevel(state,'corpseThrone')+.1*passiveLevel(state,'deathPulse')+(state.talent==='necromancer'?.1*(coreLevel(state)-1):0)));}
// 서리술 냉기: five chill freezes the enemy. It loses its next action and stays frozen (takes more) until the hero's next turn ends.
// 검기·룬·기세: one counter per path (battle.stack), spent by the path's finisher.
export const STACK_CAP=10;
// 2026-12-31: a growth run keeps the talent's own basic attack, so that attack always named the first line (검기) and the 룬 trait
// never counted. There the line the hero has put most levels into names the counter, and a line's skill uses its own trait.
const stackLine=state=>{const paths=PATHS[state.talent]||{};
  if(state.growth===1){const put=k=>(state.build.passives[paths[k].ability]||0)+Object.entries(state.build.actives).reduce((n,[id,lv])=>n+(SKILLS[id]?.route===k?lv:0),0),ranked=Object.keys(paths).filter(k=>paths[k].stackName).map(k=>({k,n:put(k)})).sort((x,y)=>y.n-x.n);if(ranked[0]?.n>0)return paths[ranked[0].k];}
  const main=paths[attackLine(state)];if(main?.stackName)return main;return Object.keys(paths).filter(k=>hasLine(state,k)).map(k=>paths[k]).find(p=>p.stackName)||null;};
export function stackName(state){return stackLine(state)?.stackName||'';}
export function addStack(state,n,lines){const b=state.battle;if(!b||n<=0||!stackName(state))return;const before=b.stack||0;b.stack=Math.min(STACK_CAP,before+n);if(b.stack>before&&hasLine(state,'link')&&hasCombo(state,'runeGuard'))gainShield(state,3);if(b.stack>before&&lines)lines.push(stackName(state)+' '+b.stack+'.');}
// The path's own ability adds 1 per level to every per-stack value (검기·룬·기세 하나당).
const stackBonus=(state,id)=>{const own=state.growth===1&&PATHS[state.talent]?.[SKILLS[id]?.route],line=own?.stackName?own:stackLine(state),ability=line?.ability;return ability&&line.stackName&&ability!=='mirrorEdge'?passiveLevel(state,ability)*(ability==='pairedRunes'?TALENT_RULES.runeCore:1):0;};
export function addChill(state,n,lines){
  const b=state.battle;if(!b||n<=0||b.hp<=0)return false;
  b.chill=Math.min(TALENT_RULES.freezeAt,(b.chill||0)+n+(b.chillPlus||0));
  if(b.chill<TALENT_RULES.freezeAt||b.frozen>0)return false;
  b.chill=0;b.frozen=2;b.skipNext=true;lines?.push('적이 얼어붙었다.');return true;
}
export function resolveSkill(state,id,{random,hurtEnemy,heal,events,lines,enemyName='적'}) {
  const p=state.player,b=state.battle,data=SKILLS[id],level=skillLevel(state,id)||1,legend=legendOf(state,id);
  const healMul=(legend==='spring'?2.2:1)*fusionHeal(state,id),shieldMul=(legend==='bulwark'?2.2:1)*fusionWard(state,id);
  const branch=branchOf(state,id);
  // Branches (branches.js) reshape the skill's numbers before it resolves.
  const shieldBranch={runeWard:2,heavyBash:0,thornWall:.7,solidWall:1.4,sapWall:.6,spikes:0,stable:2,redline:0}[branch]??1;
  const healSkill=amount=>{const before=p.hp;heal(Math.round(amount*healMul));if(legend==='ward')gainShield(state,p.hp-before);};
  const sand=sandCostFor(state,id);if(sandFlow(state,id))lines.push('검결 잇기 · 모래 −1');if(sand){if(sandShort(state,id)){const cost=sandHp(state,id);p.hp=Math.max(1,p.hp-cost);lines.push('모래가 없다. 저주가 체력을 '+cost+' 가져간다.');events.push({type:'sandBlood',amount:cost,hp:p.hp});}else state.supplies.sand-=sand;}
  if(id===talentOf(state).start)delete b.cooldowns[id];
  // 2026-12-30: another path's basic attack taken as a skill waits a turn between uses.
  else if(PATH_STARTS.has(id)&&!data.cooldown)b.cooldowns[id]=1;
  if(data.cooldown&&id!==talentOf(state).start)b.cooldowns[id]=branch==='solidWall'?data.cooldown+1:branch==='steady'?data.cooldown-1:data.cooldown;
  events.push({type:'cast',spell:id});
  const healthCost=branch==='noCost'?0:branch==='deepPact'?6:data.healthCost||0;
  if(healthCost){p.hp=Math.max(1,p.hp-healthCost);events.push({type:'hit',target:'player',amount:healthCost,hp:p.hp,cost:true});}
  if(id==='bloom'){healSkill(25+(level-1)*5);b.poison=0;}
  if(data.heal){healSkill(data.heal+(level-1)*5);b.poison=0;}
  if(id==='frost')gainShield(state,Math.round((16+(level-1)*4)*shieldMul));
  // 방패의 울림 is unlimited, so its shield only tops up to its size instead of stacking:
  // otherwise a guardian banks shield on every announced beat and outlasts any tell.
  if(id==='shieldbash'){if(shieldBranch>0)b.shield=Math.max(b.shield,Math.round(data.shield*shieldMul));}
  else if(data.shield&&shieldBranch>0)gainShield(state,Math.round((data.shield+(level-1)*3)*shieldMul*shieldBranch));
  if(data.arcaneShield){gainShield(state,4+(data.arcaneShield+passiveLevel(state,'echoRune'))*(b.arcane||0));events.push({type:'guard',spellShield:true});}
  if(data.arcane&&!data.base)b.arcane=Math.min(10,(b.arcane||0)+data.arcane);
  if(data.stackShield){gainShield(state,4+(data.stackShield+stackBonus(state,id))*(b.stack||0));events.push({type:'guard',spellShield:true});}
  if(data.stack&&!data.base)addStack(state,data.stack,lines);
  if(branch==='sapWall')healSkill(10);
  if(data.summon)b.summons=Math.min((branch==='wispPack'?4:3)+(hasLine(state,'wisp')?1:0),b.summons+data.summon+(branch==='pack'?1:0));
  if(branch==='wispVeil')gainShield(state,4);
  if(data.shield&&hasCombo(state,'spikedWall'))b.heroThorns=Math.min(TALENT_RULES.thornCap,(b.heroThorns||0)+2);
  if(data.thornGain){b.heroThorns=Math.min(TALENT_RULES.thornCap,(b.heroThorns||0)+data.thornGain+level-1+(branch==='thornGrow'?1:0));}
  if(branch==='thornHide')gainShield(state,4);
  if(branch==='guardCharge')gainShield(state,6);
  if(id==='deviceCommand'&&branch==='autoBuild'&&!b.devices)b.devices=1;
  if(branch==='boneWall')gainShield(state,4*b.summons);
  if(branch==='armoredNest')gainShield(state,10);
  if((data.shield&&shieldBranch>0)||id==='frost'||['boneWall','armoredNest'].includes(branch))events.push({type:'guard',spellShield:true});
  if(data.device){b.devices=Math.min(3,b.devices+data.device+(branch==='twinNest'?1:0));if(hasSynergy(state,'modularNest'))gainShield(state,6);}
  const charge=branch==='arc'?0:branch==='overcharge'?3:branch==='stable'?1:branch==='primed'?2:(data.charge||0)+(id==='sparkcoil'&&hasCombo(state,'reagentEngine')?1:0);
  if(charge)b.charges=Math.min(chargeLimit(state),b.charges+charge);
  if(id==='overclock')b.deviceBoost=branch==='redline'?5:3;
  const evade=branch==='thickMist'?0:branch==='veil'?5:branch==='windStep'?1:data.evade||0;
  if(evade)b.evade=Math.max(b.evade,evade);
  if(data.corpseMend){const mend=branch==='fullMend'?.8:data.corpseMend;for(const m of state.minions||[])m.hp=Math.min(m.maxHp,m.hp+Math.ceil(m.maxHp*mend));}
  // 시체 돌격: the raised corpses fight only when the necromancer sends them in.
  if(id==='boneCharge'&&b.hp>0){
    const boost=basicLink(state,id)*TALENT_RULES.chargeBlow*(hasLine(state,'corpse')?1+TALENT_RULES.commandBoost:1)*(branch==='frenzy'?1.3:1)*(b.weaken>0?1+TALENT_RULES.weakChain:1)*(1-.3*(b.tired||0));
    for(const m of (state.minions||[]).filter(m=>m.hp>0)){
      if(b.hp<=0)break;
      const damage=corpseStrike(state,m,{hurtEnemy,lines,boost});
      if(branch==='marrow')gainShield(state,3);
      if(branch==='feast')m.hp=Math.min(m.maxHp,m.hp+Math.ceil(damage*.2));
    }
  }
  // 뼈 갑주: the corpses take the blows and hold.
  if(id==='boneArmor'){
    for(const m of (state.minions||[]).filter(m=>m.hp>0)){m.shield=Math.max(m.shield||0,Math.round(m.maxHp*(branch==='thickBone'?.45:TALENT_RULES.armorShield)));if(branch==='mendArmor')m.hp=Math.min(m.maxHp,m.hp+Math.ceil(m.maxHp*.15));}
    b.boneArmor=TALENT_RULES.armorTurns;b.boneArmorAll=branch==='shareAll';
    lines.push('시체들이 뼈 갑주를 두른다.');events.push({type:'guard',spellShield:true});
  }
  // 시체 폭발: the front corpse bursts for its remaining health and twice its attack.
  if(id==='corpseBlast'&&b.hp>0){
    const blast=(m,rate)=>{const damage=hurtEnemy(Math.max(1,Math.round((m.hp+(m.shield||0)+2*corpseBlow(state,m))*(1+(level-1)*.2)*rate)),'corpse');state.minions=state.minions.filter(x=>x!==m);events.push({type:'minionLost',name:m.name});lines.push(m.name+' 시체가 터진다. '+damage+' 피해.');return damage;};
    const front=(state.minions||[]).find(m=>m.hp>0);
    if(front){let dealt=blast(front,1);
      if(branch==='chainBlast'&&b.hp>0){const next=state.minions.find(m=>m.hp>0);if(next)dealt+=blast(next,.5);}
      if(branch==='plagueBlast'&&b.hp>0){b.curse=Math.min(10,b.curse+3);b.weaken=Math.max(b.weaken,2);}
      if(branch==='harvest')healSkill(Math.round(dealt*.2));}
  }
  if(branch==='wake')for(const m of (state.minions||[]).filter(m=>m.hp>0)){if(b.hp<=0)break;const damage=hurtEnemy(corpseBlow(state,m),'corpse');lines.push(m.name+' 시체가 깨어 덤벼든다. '+damage+' 피해.');}
  if(branch==='instant'&&b.devices>0&&b.hp>0){const shot=deviceVolley(state);const damage=hurtEnemy(shot.amount,'device');lines.push('장치가 곧장 불을 뿜는다. '+damage+' 피해.');}
  // Shell-melting branches strip the enemy's shield and thorns before the blow.
  if((branch==='corrode'||branch==='caustic')&&b.enemyShield>0){b.enemyShield=0;b.eThorns=0;lines.push('껍질이 녹아내렸다.');}
  // 마력 검 swaps between blade and magic every time, so it always sets off 연계.
  const kind=branch==='flip'?'magic':data.alternate?(b.lastKind==='magic'?'blade':'magic'):data.kind;
  let hits=(data.hits||1)+(id==='arcslash'&&hasLine(state,'blade')?TALENT_RULES.bladeHits:0);
  let skip=false,counter=(id==='counterCut'?(branch==='deepParry'?10:branch==='swiftCut'?4:data.counter):(data.counter||0))+(data.counter&&id!=='counterCut'?TALENT_RULES.mirrorCounter*passiveLevel(state,'mirrorEdge'):0)+(legend==='thorn'?attackOf(state):0)+(hasLine(state,'counter')&&data.counter?Math.floor(attackOf(state)*(id==='counterCut'?.25:.5)):0);
  if(branch==='deepStance')counter*=2;
  if(branch==='thornWall'||branch==='spikes')counter+=6;
  if(branch==='rally'||branch==='bleedCut')b.rally=1;
  if(id==='chargeStrike'&&branch==='stunCharge'){b.chargeCount=((b.chargeCount||0)+1)%3;if(!b.chargeCount){skip=true;lines.push('들이받힌 적이 휘청인다.');}}
  if(branch==='stagger'){b.bashCount=((b.bashCount||0)+1)%4;if(!b.bashCount){skip=true;lines.push('울림에 적이 휘청인다.');}}
  let totalDamage=0,fuseBase=0,fuseBoost=1;
  if(data.base>0){
    let base=data.base*hits;
    // Branches change how the skill works (branches.js).
    if(branch==='split'||branch==='shower')hits=3;
    if(branch==='chain')hits+=2;
    if(branch==='gather')hits=1;
    if(branch==='triple'){base+=data.base;hits++;}
    if(branch==='gale'){base+=data.base*2;hits+=2;}
    if(['twinWave','twinBolt','edgeTwin','doubleDart'].includes(branch))hits=2;
    if(branch==='thornBurst'&&b.heroThorns>0){base+=b.heroThorns;b.heroThorns=Math.floor(b.heroThorns/2);}
    else if(id==='thornBash'&&b.heroThorns>0)base+=Math.floor(b.heroThorns/2);
    if(branch==='cluster')hits=Math.max(1,b.charges);
    if(branch==='lunge'){base+=Math.round(counter*1.5);counter=0;}
    if(branch==='choke'||branch==='soulRend')base+=2*b.curse;
    // Chains: a skill that feeds on a status another skill left behind (statuses.js).
    if(data.curseFeed)base+=data.curseFeed*b.curse;
    if(data.toxinBurst&&b.toxin>0){base+=data.toxinBurst*b.toxin;lines.push('독이 폭발에 휘말린다 (독 '+b.toxin+').');b.toxin=Math.floor(b.toxin/2);}
    // 비전술 충전: 붕괴 spends every charge.
    if(data.arcaneSpend){base+=(data.arcaneSpend+passiveLevel(state,'echoRune'))*(b.arcane||0);if(b.arcane)lines.push('충전 '+b.arcane+'을 모두 쏟는다.');b.arcane=0;}
    if(data.chillFeed)base+=data.chillFeed*(b.chill||0);
    // Path finishers and feeders (2026-12-10).
    if(data.stackDamage)base+=(data.stackDamage+stackBonus(state,id))*(b.stack||0)*hits;
    if(data.stackSpend&&b.stack){lines.push(stackName(state)+' '+b.stack+'을 모두 쏟는다.');b.stack=hasLine(state,'blade')&&hasCombo(state,'bladeRush')?Math.floor(b.stack/2):0;}
    if(data.thornDamage&&b.heroThorns>0){base+=data.thornDamage*b.heroThorns;lines.push('가시 '+b.heroThorns+'을 모두 날린다.');b.heroThorns=0;}
    if(data.summonDamage)base+=(data.summonDamage+2*passiveLevel(state,'wispChorus'))*(b.summons||0);
    if(data.summonSpend&&b.summons){lines.push('망령 '+b.summons+'이 터진다.');b.summons=0;}
    if(data.chargeDamage)base+=data.chargeDamage*(b.charges||0);
    if(data.shieldSpend&&b.shield>0){base+=Math.round(b.shield*data.shieldSpend);lines.push('보호막 '+b.shield+'을 부딪친다.');b.shield=0;}
    if(data.shatter&&(b.chill||0)>0){base+=data.shatter*b.chill;b.chill=0;}
    base*=atkScale(state)*tagPower(state,id)*(1+(level+basicOffset(state,id)-1)*(id===talentOf(state).start?BASIC_STEP:state.basicPick===1?SKILL_STEP_V2:LEVEL_STEP))*fusionPower(state,id)*sharedPower(state,id);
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
    if(data.detonate){if(hasCombo(state,'toxicBlast'))b.toxin=Math.min(hasLine(state,'venom')?TALENT_RULES.venomCap:20,b.toxin+4);if(hasSynergy(state,'combustion')){base+=Math.floor(burnLeft(b)*.5);b.burn=0;b.burnTurns=0;}base+=b.charges*(data.detonate+passiveLevel(state,'blastSalt')*4);if(branch==='shockwave'&&b.charges>=3){skip=true;lines.push('충격파가 적을 묶는다.');}b.charges=branch==='relay'?Math.floor(b.charges/2):0;}
    let boost=basicLink(state,id);
    if(burst)boost+=TALENT_RULES.reagentBurst+.1*(coreLevel(state)-1);
    if(legend==='surge')boost+=1.2;
    const focused=b.focused;let alternated=false;
    if(b.frozen>0)boost+=.1*passiveLevel(state,'frostHeart')+(data.frozenBoost||0);
    const piercing=focused&&id==='comet'&&hasSynergy(state,'glassFocus');
    // 몰아치기 (2026-12-11): a skill that spends a state goes through an enemy's shell.
    const finisher=Boolean(data.stackSpend||data.arcaneSpend||data.shatter||data.ignite||data.detonate||data.toxinBurst||data.thornDamage||data.summonSpend||data.shieldSpend||data.chargeDamage);
    if(kind==='blade'){
      b.bladeStreak=Math.min(3,b.bladeStreak+1);
      if(b.runeBonus){boost+=branchOf(state,'runeEdge')==='deepRune'?.6:.25;if(b.runeTwin>0)b.runeTwin--;else b.runeBonus=false;}
    }else b.bladeStreak=0;
    if(b.ashMark&&id!=='ashBrand'){boost+=.4;b.ashMark=0;}
    if(branch==='runeWard')boost-=.3;
    if(branch==='deepStance')boost-=.5;
    if(branch==='heavyBash')boost+=.4;
    if(branch==='heavyCharge')boost+=.3;
    if(id==='arcslash'&&hasLine(state,'blade'))boost+=TALENT_RULES.bladeBoost+TALENT_RULES.bladeCore*coreLevel(state);
    if(id==='arcslash'&&state.talent==='spellblade')boost-=.25*(b.edgeTired||0);
    if(id==='sparkcoil'&&hasLine(state,'blast'))boost+=TALENT_RULES.blastCoil;
    if(kind==='blade')boost+=.1*passiveLevel(state,'swordSense');
    if(state.omen==='drySand'&&id!==talentOf(state).start)boost+=OMEN_RULES.drySandBoost;
    boost+=.08*passiveLevel(state,'refinedMix');
    if(branch==='swiftCut')boost+=.4;
    // 맞받을 자세 and 흘려 베기 store power for the next blow.
    if(b.braced){boost+=b.braced;b.braced=0;}
    if(b.stepBonus&&kind==='blade'){boost+=b.stepBonus;b.stepBonus=0;}
    if(b.poised){boost+=b.poised;b.poised=0;}
    if(branch==='noCost')boost-=.25;
    if(branch==='arc')boost+=.5;
    if(branch==='boneSpear')boost+=.6*(state.minions||[]).filter(m=>m.hp>0).length;
    // Talent rules, each visible in the hero's status and named in the log.
    // Spellblade — 연계: switching between blade and magic strikes harder and raises a small shield.
    if(b.lastKind&&b.lastKind!==kind&&state.talent==='spellblade'){boost+=TALENT_RULES.linkBoost+.1*(coreLevel(state)-1)+(branch==='edgeSurge'?.3:0);gainShield(state,TALENT_RULES.linkShield+coreLevel(state)-1+(hasSynergy(state,'crossedRunes')?5:0)+(branch==='edgeShield'?3:0));lines.push('검과 마법이 맞물린다.');alternated=true;}
    b.lastKind=kind;b.focused=false;b.casts++;
    // Mage — 공명: every third attack spell bursts, hits harder and leaves embers.
    let resonance=state.talent==='mage'&&b.casts%3===0;
    // 역류 combo: a guard that filled the charge makes the next attack resonate.
    if(state.talent==='mage'&&b.surge){resonance=true;b.surge=false;}
    // 얼음 창: a weakened enemy takes more.
    if(data.frostBite&&b.weaken>0)boost+=data.frostBite;
    // Sigils: rules that make a moment worth acting in.
    if(branch==='gather')boost+=.35;
    if(branch==='stoke'){b.fbStack=b.lastSpell==='fireball'?Math.min(3,b.fbStack+1):0;boost+=.3*b.fbStack;}
    if(branch==='seed'){b.seeds++;if(b.seeds>=4){boost+=2;b.seeds=0;lines.push('심어 둔 불씨가 한꺼번에 터진다.');}}
    if(branch==='shatter'&&b.enemyShield>0){boost+=.8;}
    if(resonance){boost+=TALENT_RULES.resonanceBoost+TALENT_RULES.resonanceLevel*(coreLevel(state)-1)+(branch==='overflow'?.5:0);if(branch==='resonantWard')gainShield(state,8);lines.push('공명이 터진다.');}
    fuseBase=base/hits;fuseBoost=boost;
    for(let i=0;i<hits;i++){
      if(b.hp<=0)break;
      const critical=random()<(p.crit??12)/100+.05*passiveLevel(state,'precision')+tagCrit(state);
      const finish=branch==='finisher'&&i===hits-1?2:1;
      const amount=Math.max(1,Math.round((base/hits*boost*finish+Math.floor(random()*5)-2)*(critical?1.5:1)));
      totalDamage+=hurtEnemy(amount,id,critical,{hit:i,hits,pierce:piercing||finisher});
      if(critical&&b.hp>0&&hasCombo(state,'emberCrit')){addBurn(b,3);lines.push('불티가 튄다 (화상 '+b.burn+').');}
      if(critical&&b.hp>0){if(hasCombo(state,'keenEdge')&&hasLine(state,'blade'))addStack(state,1,null);if(hasCombo(state,'inkRot'))b.curse=Math.min(14,b.curse+2);if(hasCombo(state,'saltSpark'))b.charges=Math.min(chargeLimit(state),b.charges+1);}
    }
    {const path=null,landed=events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id&&e.amount>0).length;
     if(state.talent==='spellblade'&&hasLine(state,'blade')&&kind==='blade'&&landed)addStack(state,landed,null);
     if(state.talent==='spellblade'&&hasLine(state,'link')&&alternated)addStack(state,1+(hasCombo(state,'spellSteel')?1:0),null);
     if(data.stack)addStack(state,data.stack,null);
     if(id==='counterCut'&&hasLine(state,'counter'))addStack(state,1,null);
     if(id==='chargeStrike'&&hasLine(state,'charge'))addStack(state,1+(hasCombo(state,'chargeMight')?1:0),null);}
    if(branch==='shatter'&&b.enemyShield>0){b.enemyShield=0;b.eThorns=0;lines.push('보호막이 산산이 부서졌다.');}
    if(data.spread&&b.burn>0&&b.burnTurns>0&&b.hp>0){const landed=events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id&&e.amount>0).length;if(landed){addBurn(b,landed);lines.push('화상이 번졌다 (화상 '+b.burn+').');}}
    if((branch==='split'||branch==='kindle')&&b.hp>0)addBurn(b,2+level+(branch==='kindle'?hits-1:0));
    if(legend==='echo'&&b.hp>0)totalDamage+=hurtEnemy(Math.max(1,Math.round(base*boost)),'echo',false);
    if(passiveLevel(state,'runeLeech'))heal(Math.floor(totalDamage*.04*passiveLevel(state,'runeLeech')));
    if(resonance&&b.hp>0&&hasCombo(state,'echoStrike')){totalDamage+=hurtEnemy(Math.round(base*boost*.5),'echo',false);lines.push('메아리가 한 번 더 친다.');}
    const landedHits=events.filter(e=>e.type==='hit'&&e.target==='enemy'&&e.spell===id&&e.amount>0).length;
    if(data.arcane)b.arcane=Math.min(10,(b.arcane||0)+data.arcane*(data.perHit?landedHits:1));
    if(data.chillGain&&b.hp>0&&landedHits){const froze=addChill(state,data.chillGain*(data.perHit?landedHits:1),lines);if(froze){skip=true;if(hasCombo(state,'steam')&&b.burn>0){totalDamage+=hurtEnemy(b.burn*2,'burn');lines.push('얼음과 불이 맞부딪쳐 터진다.');}}}
    if(data.shatter&&b.frozen>0){b.frozen=0;lines.push('얼음이 산산이 깨진다.');}
    if(b.hp>0&&kind==='blade'&&b.bladeStreak===3&&hasSynergy(state,'afterimage')){totalDamage+=hurtEnemy(Math.round(base*.2),'echo');b.bladeStreak=0;}
    if(b.casts%3===0&&hasSynergy(state,'braidEcho')){for(const key of Object.keys(b.cooldowns))b.cooldowns[key]=Math.max(0,b.cooldowns[key]-1);if(!b.echoRefundUsed&&Number.isFinite(remainingUses(state,id))){state.build.uses[id]=Math.min(maxUses(state,id),state.build.uses[id]+1);b.echoRefundUsed=true;}}
    if(id==='runeEdge'){b.runeBonus=true;b.runeTwin=branch==='twinRune'?1:0;}
    if(branch==='mark')b.ashMark=1;
    if(branch==='feast'&&b.hp<=0)healSkill(15);
    if(branch==='leech')heal(Math.round(totalDamage*.15));
    const vialBurn=branch==='napalm'?9:branch==='venom'?0:data.burn||0;
    let burn=p.burn+vialBurn+(id==='fireball'&&hasLine(state,'fire')?TALENT_RULES.fireBurn:0)+(id==='sunburst'?7:0)+(data.detonate?passiveLevel(state,'blastSalt')*3:0);
    if(resonance)burn=Math.max(burn,TALENT_RULES.resonanceBurn);
    // 화상 ability: every burn the hero lays is bigger.
    if(burn)addBurn(b,burn+(branch==='deep'?3:0)+passiveLevel(state,'embers'));
    if(branch==='dualDip')b.reagentA=b.reagentB=true;
    else if(data.reagent||branch==='reagentVial'){if(!b.reagentA)b.reagentA=true;else b.reagentB=true;}
    if(data.commandDevices&&b.devices>0&&b.hp>0){const shot=deviceVolley(state,true);totalDamage+=hurtEnemy(Math.round(shot.amount*(branch==='fullBurst'?2.3:data.commandDevices)),'device');lines.push('장치들이 일제히 쏜다.');if(branch==='selfRepair')gainShield(state,2*b.devices);}
    if(branch==='numbDart')b.weaken=Math.max(b.weaken,1);
    const toxin=(branch==='doubleDart'?1:branch==='deepVenom'?2:0)+(branch==='thickMist'?(data.toxin||0)+4:branch==='veil'?3:branch==='napalm'?0:branch==='venom'?7:data.toxin||0);
    if(toxin)b.toxin=Math.min(hasLine(state,'venom')?TALENT_RULES.venomCap:20,b.toxin+toxin+(hasLine(state,'venom')&&id==='venomDart'?level-1:0));
    const weaken=branch==='longRot'?4:branch==='plague'?0:['weakKnot','wailing'].includes(branch)?2:data.weaken||0;
    if(weaken)b.weaken=Math.max(b.weaken,weaken);
    if(data.chill&&b.hp>0&&totalDamage>0){if(branch==='shatterIce'&&b.weaken>0)b.weaken=0;else b.weaken=Math.max(b.weaken,data.chill+(branch==='deepChill'?1:0));if(branch==='iceShield')gainShield(state,4);}
    const curse=(data.curse||0)+({deepKnot:1,deepHex:1,cursedThread:2,deepPact:2,plague:2}[branch]||0);
    if(curse)b.curse=Math.min(hasSynergy(state,'deepInscription')?14:10,b.curse+curse+passiveLevel(state,'graveInk'));
    if(data.drain){const rate=data.drain+.05*(level-1)+(branch==='deepDrain'?.2:branch==='cursedThread'?-.1:0),amount=Math.round(totalDamage*rate);
      if(branch==='bloodShield')gainShield(state,amount);else{if(hasSynergy(state,'borrowedBreath'))gainShield(state,Math.min(8,Math.max(0,amount-(p.maxHp-p.hp))));heal(amount);}}
  }
  // 2026-12-30 (핵심 루프 v2 4단계): a fused skill's effect lands after its blow.
  {const f=applyFusion(state,id,{base:fuseBase,boost:fuseBoost,hurtEnemy,lines,gainShield,addBurn,addChill,addStack,corpseStrike,deviceVolley,chargeLimit});totalDamage+=f.total;if(f.skip)skip=true;}
  lines.push(totalDamage?data.name+josa(data.name,'이','가')+' '+enemyName+'에게 꽂혔다. '+totalDamage+' 피해.':data.name+josa(data.name,'을','를')+' 펼쳤다.');
  return {guard:Boolean(data.guard)||branch==='parry',skip:id==='gale'||skip,counter};
}

// 2026-12-31: a growth card's damage, heal and shield at a level, measured by using the skill once on a copy, as the first
// move against a fresh enemy (no crit, no spread), so the card says what the fight does.
export function skillPreview(state,id,level){
  const s=structuredClone(state),data=SKILLS[id],hits=[];let healed=0;
  if(data.type==='active'){try{while((s.build.actives[id]||0)<level)learnSkill(s,id);}catch{s.build.actives[id]=level;}} // a new skill can open its line
  s.player.crit=-1e3;s.player.hp=s.player.maxHp;s.supplies.sand=99;
  s.battle={enemyId:Object.keys(ENEMIES)[0],hp:1e6,maxHp:1e6,index:0,turn:1,shield:0,enemyShield:0,poison:0,burn:0,burnTurns:0,cooldowns:{},log:[]};normalizeCombat(s.battle,s.talent);applyTagStart(s);const ward=s.battle.shield; // as a fight opens: what the build's marks give at the start
  resolveSkill(s,id,{random:()=>.5,hurtEnemy:n=>{hits.push(n);return n;},heal:n=>{healed+=Math.round(n*tagHeal(s));},events:[],lines:[]});
  return {hits,heal:data.heal||id==='bloom'?healed:0,shield:data.shield||id==='frost'?s.battle.shield-ward:0};
}

// Taking a line's opening skill or its ability enters that line: its deeper skills start to appear.
// 2026-12-30 (개편 1단계): entering a line no longer sets the path, its defence or its health. Only the basic attack
// picked at the start does (choosePath in engine.js), so nothing changes them silently mid-run.
function enterLine(state,id){
  const paths=PATHS[state.talent];if(!paths)return;
  for(const [k,p] of Object.entries(paths)){if((p.start!==id||TALENTS[state.talent]?.start===id)&&p.ability!==id)continue;
    state.flags??={};state.flags.lines??={};if(state.flags.lines[k])return;state.flags.lines[k]=true;
    return;}
}
// 2026-12-30 (엉성이님 06:53): another talent's shared basic attack lacks that talent's own engine (resonance, corpses,
// devices…), so in a free run it hits harder by talent (SHARED_POWER), tuned on 보통 so each one can clear spring.
export const SHARED_POWER={mage:1,spellblade:1.3,guardian:1.15,necromancer:1.8,alchemist:1.8};
export function sharedPower(state,id){if(state?.basicPick!==1||state.build?.path||id!==talentOf(state).start)return 1;const own=SKILLS[id]?.talent;return own&&own!=='common'&&own!==state.talent?SHARED_POWER[state.talent]||1:1;}
export function learnSkill(state,id,replace) {
  const data=SKILLS[id];if(!data)throw new Error('알 수 없는 기술');
  if(data.talent!=='common'&&data.talent!==(state.talent||'mage')&&id!==talentOf(state).start&&(data.type!=='active'||isTalentStart(id)||data.bound))throw new Error('이 재능의 기술 아님');
  if(data.book&&!state.player.books.includes(data.book))throw new Error('그 계절의 책 없음');
  if(data.type==='basic'){
    state.build.basics??={};
    const level=state.build.basics[id]||1;if(level>=data.maxLevel)throw new Error('이미 최대 단계');
    state.build.basics[id]=level+1;state.supplies.guard+=3;
    return;
  }
  const pool=data.type==='passive'?state.build.passives:state.build.actives;
  const level=pool[id]||0;
  if(level>=levelCap(state,id))throw new Error('이미 최대 단계');
  if(data.type==='passive'&&!level&&Object.keys(pool).length>=PASSIVE_LIMIT)throw new Error('능력 최대 6종 · 가진 능력은 계속 강화');
  if(data.type==='active'&&!level&&Object.keys(pool).length>=ACTIVE_LIMIT){
    if(!replace||replace===talentOf(state).start||!pool[replace])throw new Error('교체할 기술 먼저 선택');
    delete pool[replace];delete state.build.uses[replace];if(state.build.legend)delete state.build.legend[replace];if(state.build.branch)delete state.build.branch[replace];
  }
  pool[id]=level+1;
  if(!level)enterLine(state,id);
  // Armor abilities: −1 at Lv1, 3, 5 and 7 (at most −4 each), so stacking both stays bounded (2026-12-10).
  if(id==='ironhide')state.player.armor=Math.min(20,state.player.armor+2);
  if(id==='renewal')state.player.regen=Math.max(state.player.regen,Math.min(8,state.player.regen+1));
  if(id==='might')state.player.power=Math.min(300,state.player.power+2);
  if(id==='vitality'){state.player.maxHp=Math.min(999,state.player.maxHp+15);state.player.hp=Math.min(state.player.maxHp,state.player.hp+15);}
}
