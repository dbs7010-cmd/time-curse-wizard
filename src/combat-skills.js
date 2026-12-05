import { SKILLS, passiveLevel, skillLevel, talentOf } from './skills.js';

export function normalizeCombat(b,talent) {
  for(const [key,value] of Object.entries({curse:0,summons:0,devices:talent==='alchemist'?1:0,charges:0,deviceBoost:0,casts:0,bladeStreak:0,lastKind:'',focused:false,runeBonus:false}))if(b[key]===undefined)b[key]=value;
}
export function gainShield(state,amount) {
  const b=state.battle;b.shield=Math.min(120,b.shield+Math.round(amount*(1+.25*passiveLevel(state,'reservoir'))));
}
export function chargeLimit(state){return 3+passiveLevel(state,'capacitor');}
export function resolveSkill(state,id,{random,hurtEnemy,heal,events,lines}) {
  const p=state.player,b=state.battle,data=SKILLS[id],level=skillLevel(state,id)||1;
  p.mana-=data.cost;if(data.cooldown)b.cooldowns[id]=data.cooldown;
  events.push({type:'cast',spell:id});
  if(data.healthCost){p.hp-=data.healthCost;events.push({type:'hit',target:'player',amount:data.healthCost,hp:p.hp,cost:true});}
  if(id==='bloom'){heal(25+Math.floor(p.power/2)+(level-1)*5);b.poison=0;}
  if(data.heal){heal(data.heal+(level-1)*5+Math.floor(p.power/4));b.poison=0;}
  if(id==='frost')gainShield(state,16+(level-1)*4);
  if(data.shield)gainShield(state,data.shield+(level-1)*3);
  if(data.shield||id==='frost')events.push({type:'guard',spellShield:true});
  if(data.summon)b.summons=Math.min(3,b.summons+data.summon);
  if(data.device)b.devices=Math.min(3,b.devices+data.device);
  if(data.charge)b.charges=Math.min(chargeLimit(state),b.charges+data.charge);
  if(id==='overclock')b.deviceBoost=3;
  const hits=data.hits||1;
  let totalDamage=0;
  if(data.base>0){
    let base=data.base*hits+p.power+(p.fireball-1)*3;
    base*=1+(level-1)*.2;
    if(id==='returnStrike'){base+=Math.min(35,b.shield*data.shieldDamage);b.shield=Math.floor(b.shield/2);}
    if(data.detonate){base+=b.charges*(data.detonate+passiveLevel(state,'blastSalt')*3);b.charges=0;}
    let boost=1;
    if(b.focused)boost+=.25*passiveLevel(state,'focusLens');
    if(data.kind==='blade'){
      b.bladeStreak=Math.min(3,b.bladeStreak+1);
      boost+=.08*b.bladeStreak*passiveLevel(state,'edgeDrive');
      if(b.runeBonus){boost+=.25;b.runeBonus=false;}
    }else b.bladeStreak=0;
    if(b.lastKind&&b.lastKind!==data.kind&&state.talent==='spellblade')boost+=.2+.15*passiveLevel(state,'pairedRunes');
    b.lastKind=data.kind;b.focused=false;b.casts++;
    if(state.talent==='mage'&&b.casts%3===0)base+=5;
    for(let i=0;i<hits;i++){
      const critical=random()<.12+.07*passiveLevel(state,'precision');
      const amount=Math.max(1,Math.round((base/hits*boost+Math.floor(random()*5)-2)*(critical?1.5:1)));
      totalDamage+=hurtEnemy(amount,id,critical,{hit:i,hits});
    }
    if(b.casts%3===0&&passiveLevel(state,'echoRune'))totalDamage+=hurtEnemy(Math.round(base*.18*passiveLevel(state,'echoRune')),'echo',false);
    if(id==='runeEdge')b.runeBonus=true;
    let burn=p.burn+passiveLevel(state,'embers')*2+(data.burn||0)+(id==='sunburst'?7:0)+(data.detonate?passiveLevel(state,'blastSalt')*2:0);
    if(burn){b.burn=Math.max(b.burn,burn);b.burnTurns=3;}
    if(data.curse)b.curse=Math.min(10,b.curse+data.curse+passiveLevel(state,'graveInk'));
    if(data.drain)heal(Math.round(totalDamage*(data.drain+.05*(level-1))));
  }
  lines.push(data.name+(totalDamage?' · '+totalDamage+' 피해':''));
  return {guard:Boolean(data.guard),skip:id==='gale',counter:(data.counter||0)+(data.counter?3*passiveLevel(state,'mirrorEdge'):0)};
}

export function learnSkill(state,id,replace) {
  const data=SKILLS[id];if(!data)throw new Error('알 수 없는 기술이에요.');
  if(data.talent!=='common'&&data.talent!==(state.talent||'mage'))throw new Error('이 재능의 기술이 아니에요.');
  if(data.book&&!state.player.books.includes(data.book))throw new Error('아직 그 계절의 책을 찾지 못했어요.');
  const pool=data.type==='passive'?state.build.passives:state.build.actives;
  const level=pool[id]||0;
  if(level>=data.maxLevel)throw new Error('이미 최대로 다듬은 기술이에요.');
  if(data.type==='active'&&!level&&Object.keys(pool).length>=5){
    if(!replace||replace===talentOf(state).start||!pool[replace])throw new Error('교체할 기존 기술을 먼저 골라주세요.');
    delete pool[replace];
  }
  pool[id]=level+1;
  if(['denseArmor','ironhide'].includes(id))state.player.armor=Math.min(20,state.player.armor+1);
  if(id==='renewal')state.player.regen=Math.min(20,state.player.regen+1);
  if(id==='vitality'){state.player.maxHp=Math.min(999,state.player.maxHp+12);state.player.hp=Math.min(state.player.maxHp,state.player.hp+12);}
}
