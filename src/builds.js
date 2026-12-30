// Run-local conjunctions. No talent, account entitlement or permanent statistic
// is granted by completing a build. The conditions are derived from learned skills.
export const PASSIVE_LIMIT=6;  // abilities held at once (the talent's own included): a build picks which to grow
export const PASSIVE_MAX_LEVEL=7;
const branch=(id,talent,path,name,active,passive,icon,effect)=>({id,talent,path,name,requires:[[active,2],[passive,2]],icon,effect});
export const SYNERGIES=[
 branch('glassFocus','mage','집중 폭발','집광','comet','focusLens','spark','방어 뒤 유리별이 적 보호막을 관통'),
 branch('braidEcho','mage','연속 시전','삼중 공명','splitSpark','echoRune','wind','세 번째 시전: 대기 −1, 전투당 한 번 횟수 회수'),
 branch('bankedEmbers','mage','잔불 축적','불씨 순환','ashBrand','embers','fire','화상 중인 적의 타격 피해 −10%'),
 branch('afterimage','spellblade','연속 검격','잔영 검로','flurry','edgeDrive','sword','검술 3연계 뒤 추가 타격, 연계 초기화'),
 branch('mirrorReply','spellblade','방어 반격','거울의 응수','riposte','mirrorEdge','shield','반격한 적 행동마다 체력 3 회복'),
 branch('crossedRunes','spellblade','검술·마법 연계','교차 문장','runeEdge','pairedRunes','book','검술·마법 교대 시 보호막 5'),
 branch('barkBreath','guardian','피해 감소','수피의 숨','bulwark','denseArmor','leaf','보호막이 깨진 적 행동에 한 번 체력 3 회복'),
 branch('stillWater','guardian','보호막 전환','잔물결','returnStrike','reservoir','drop','축적된 파동의 보호막 소모 50% → 25%'),
 branch('woundedThorns','guardian','가시 반격','상처의 가시','bastion','thorns','leaf','체력 65% 이하에서 반격 +3'),
 branch('deepInscription','necromancer','저주 축적','깊은 각인','bloodPact','graveInk','skull','저주 한도 10 → 14'),
 branch('borrowedBreath','necromancer','생명력 흡수','돌려받는 숨','drainThread','siphonSeal','drop','흡수의 초과 회복을 보호막으로 전환, 최대 8'),
 branch('nightChoir','necromancer','망령 소환','밤의 합창','boneWisp','wispChorus','skull','적 강공 뒤 살아남은 망령이 50% 추가 공격'),
 branch('modularNest','alchemist','자동 장치','조립식 둥지','deployTurret','gearTrain','gear','장치 설치 시 보호막 6'),
 branch('combustion','alchemist','폭발 연계','연소 반응','detonate','blastSalt','fire','남은 화상 피해의 절반을 폭발로 전환'),
 branch('closedCircuit','alchemist','장치 강화','폐쇄 회로','overclock','capacitor','clock','강화 장치 공격 시 장치당 보호막 3, 최대 6'),
];
export function synergyProgress(state,synergy){return synergy.requires.map(([id,need])=>({id,need,level:state.build?.actives?.[id]||state.build?.passives?.[id]||0}));}
export function hasSynergy(state,id){return false; // 2026-12-10: skill+ability synergies retired with the other layers.
const s=SYNERGIES.find(s=>s.id===id);return Boolean(s&&s.talent===state.talent&&synergyProgress(state,s).every(p=>p.level>=p.need));}
export function activeSynergies(state){return SYNERGIES.filter(s=>hasSynergy(state,s.id));}
const equipment=(passive,talent,path,title,icon,effect)=>({id:'gear:'+passive,passive,talent,path,title,icon,effect});
export const EQUIPMENT=Object.fromEntries([
 // 2026-12-10: one item per ability. An item gives one stat and raises its ability by one level,
 // and the same item can be found again until that ability reaches Lv7.
 equipment('resonance','mage','연속 시전','떨리는 수정','spark',{power:1}),
 equipment('embers','mage','잔불 축적','재를 담은 핀','fire',{power:1}),
 equipment('echoRune','mage','연속 시전','울림 고리','wind',{crit:3}),
 equipment('focusLens','mage','집중 폭발','유리빛 초점','spark',{crit:3}),
 equipment('frostHeart','mage','서리','서리 낀 브로치','drop',{maxHp:8,heal:8}),
 equipment('linkArt','spellblade','검술·마법 연계','검과 책의 끈','book',{power:1}),
 equipment('edgeDrive','spellblade','연속 검격','바람잎 검유','sword',{power:1}),
 equipment('mirrorEdge','spellblade','방어 반격','거울 조각 검집','shield',{maxHp:8,heal:8}),
 equipment('pairedRunes','spellblade','검술·마법 연계','쌍문장 숫돌','book',{crit:3}),
 equipment('swordSense','spellblade','연속 검격','닳은 검 손잡이','sword',{crit:3}),
 equipment('counterCore','guardian','피해 감소','못 박힌 방패테','shield',{maxHp:8,heal:8}),
 equipment('denseArmor','guardian','피해 감소','겹수피 어깨덮개','shield',{maxHp:8,heal:8}),
 equipment('reservoir','guardian','보호막 전환','이슬 담는 병','drop',{maxHp:8,heal:8}),
 equipment('thorns','guardian','가시 반격','가시 매듭','leaf',{power:1}),
 equipment('chargeWeight','guardian','돌진하는 투사','무쇠 정강이받이','sword',{power:1}),
 equipment('corpseLord','necromancer','망령 소환','뼈 지팡이','skull',{power:1}),
 equipment('graveInk','necromancer','저주 축적','뼈촉 깃펜','skull',{power:1}),
 equipment('siphonSeal','necromancer','생명력 흡수','붉은 실 인장','drop',{maxHp:8,heal:8}),
 equipment('wispChorus','necromancer','망령 소환','망령의 작은 종','wind',{crit:3}),
 equipment('corpseThrone','necromancer','망령 소환','검은 뼈 왕관','skull',{maxHp:8,heal:8}),
 equipment('reagentArt','alchemist','폭발 연계','시약 거름망','drop',{power:1}),
 equipment('blastSalt','alchemist','폭발 연계','붉은 촉매 주머니','fire',{power:1}),
 equipment('venomGland','alchemist','독안개 술사','독샘 주머니','leaf',{evade:2}),
 equipment('gearTrain','alchemist','자동 장치','맞춤 황동 나사','gear',{power:1}),
 equipment('capacitor','alchemist','장치 강화','유리 축전통','clock',{maxHp:8,heal:8}),
 // Shared abilities: each is one stat, named as it is.
 equipment('might','common','공격','숫돌','sword',{power:1}),
 equipment('vitality','common','체력','두꺼운 망토','heart',{maxHp:10,heal:10}),
 equipment('ironhide','common','방어','덧댄 가죽 조끼','shield',{maxHp:4,heal:4}),
 equipment('precision','common','치명','맑은 외알 안경','spark',{crit:3}),
 equipment('evasion','common','회피','가벼운 장화','wind',{evade:2}),
 equipment('renewal','common','재생','이슬 맺힌 부적','leaf',{maxHp:4,heal:4}),
 // Retired with their abilities (old saves may hold them).
 {...equipment('runeLeech','common','흡수','붉은 돌 반지','drop',{power:1}),retired:true},
 {...equipment('recovery','common','생존','낡은 물병','leaf',{maxHp:6,heal:6}),retired:true},
].map(item=>[item.id,item]));
export function equipmentPool(state){return Object.values(EQUIPMENT).filter(item=>!item.retired&&(item.passive!=='corpseThrone'||state.build.passives.corpseThrone||state.flags?.raised||state.minions?.length)&&!RETIRED_ABILITIES.includes(item.passive)&&(item.talent===state.talent||item.talent==='common')&&(state.build.passives[item.passive]||0)<(state.basicPick===1&&state.growth!==1?5:PASSIVE_MAX_LEVEL)&&(state.build.passives[item.passive]||Object.keys(state.build.passives).length<PASSIVE_LIMIT)).map(item=>item.id);}

// ---- Build readout: what the player is assembling, shown on reward cards and in the bag. ----
// A build is a pair (an active skill and a passive, each at level 2). These helpers only read.
export const buildLevel=(state,id)=>state.build?.actives?.[id]||state.build?.passives?.[id]||0;
export function buildOverview(state){
  return SYNERGIES.filter(s=>s.talent===state.talent).map(synergy=>{
    const parts=synergyProgress(state,synergy),have=parts.reduce((n,p)=>n+Math.min(p.level,p.need),0),total=parts.reduce((n,p)=>n+p.need,0);
    return {synergy,parts,have,total,done:have>=total,started:have>0};
  });
}
// If this skill or passive is taken (one step up), which build does it feed, and does it finish it?
export function buildHint(state,id){
  const synergy=SYNERGIES.find(s=>s.talent===state.talent&&s.requires.some(([need])=>need===id));
  if(!synergy)return null;
  const parts=synergyProgress(state,synergy),mine=parts.find(p=>p.id===id);
  const after=parts.map(p=>p.id===id?{...p,level:p.level+1}:p),done=after.every(p=>p.level>=p.need),was=parts.every(p=>p.level>=p.need);
  const have=after.reduce((n,p)=>n+Math.min(p.level,p.need),0),total=after.reduce((n,p)=>n+p.need,0);
  return {synergy,done:done&&!was,already:was,advances:mine.level<mine.need,have,total};
}

// ---- 시간의 조각: picked at the start of a journey and at the carved stones. ----
// A level shard ('shard:<ability>') raises one of the hero's abilities by three levels and gives that
// ability's item stat. A battle shard ('shard:<key>') does something at the start of every battle.
// Abilities left out of the 2026-12-10 build (old saves keep them; they are never offered).
export const RETIRED_ABILITIES=['focusLens','runeLeech','recovery','deathPulse','refinedMix','swordSense','denseArmor','siphonSeal','capacitor'];
export const SHARD_LEVELS=3;
export const BATTLE_SHARDS={
 firstWard:{title:'시작 보호막',icon:'shield',text:'보호막 12',start:{shield:12}},
 frozenHand:{title:'시작 약화',icon:'drop',text:'적 약화 2',start:{weaken:2}},
 emberHandful:{title:'시작 화상',icon:'fire',text:'적 화상 5',start:{burn:5}},
 venomSand:{title:'시작 독',icon:'leaf',text:'적 독 4',start:{toxin:4}},
 dawnMist:{title:'시작 회피',icon:'wind',text:'회피 2번',start:{evade:2}},
 headStart:{title:'먼저 움직이기',icon:'clock',text:'먼저 행동 · 공격 +1',start:{priority:1},effect:{power:1}},
};
export const shardAbility=id=>id.startsWith('shard:')&&!BATTLE_SHARDS[id.slice(6)]?id.slice(6):null;
export function shardPool(state){
 const levels=equipmentPool(state).map(id=>'shard:'+EQUIPMENT[id].passive).filter((id,i,all)=>all.indexOf(id)===i).filter(id=>(state.build.passives[shardAbility(id)]||0)<=PASSIVE_MAX_LEVEL-1);
 const battles=Object.keys(BATTLE_SHARDS).filter(key=>!(state.shards||[]).includes(key)).map(key=>'shard:'+key);
 return {levels,battles};
}
