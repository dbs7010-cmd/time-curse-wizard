import { mkdir,writeFile } from 'node:fs/promises';
import { newRun,step,validRun } from '../src/engine.js';
import { TALENTS,SKILLS } from '../src/skills.js';
import { activeSynergies } from '../src/builds.js';
import { choosePolicy } from '../tests/policy.mjs';

const seeds=Number(process.argv[2]||30),groups=[],cache=new Map();
if(!Number.isInteger(seeds)||seeds<1||seeds>500)throw new Error('Use 1–500 seeds per group.');
function simulation(talent,path,seed,rerolls,ban=''){
  const key=[talent,path,seed,rerolls,ban].join(':');if(cache.has(key))return cache.get(key);
  let state=newRun(seed,talent),turns=0,damage=0,encounters=0,wins=0,bosses=0,bossWins=0,actions=0,redraws=0,reachedStage=0,complete=false,wonBattleTurns=0;
  const seenSkills=new Set(),target=TALENTS[talent].paths[path];
  const remember=()=>{reachedStage=Math.max(reachedStage,state.stage);const current=[...Object.keys(state.build.actives),...Object.keys(state.build.passives)];current.forEach(id=>seenSkills.add(id));complete ||= activeSynergies(state).some(s=>s.path===target);};
  remember();
  for(;actions<2400&&!['death','threshold'].includes(state.scene);actions++){
    const before=state,action=choosePolicy(state,path,{rerolls,ban});
    if(action.type==='reroll')redraws++;
    const result=step(state,action);state=result.state;
    if(before.scene!=='battle'&&state.scene==='battle'){encounters++;if(['spring','summer','autumn','winter'].includes(state.battle.enemyId))bosses++;}
    if(action.type==='battle'){
      turns++;let hp=before.battle.hp;
      for(const event of result.events.filter(e=>e.type==='hit'&&e.target==='enemy')){damage+=Math.min(hp,event.amount);hp=Math.max(0,hp-event.amount);}
      if(state.scene==='reward'){wins++;wonBattleTurns+=before.battle.turn;if(state.reward.boss)bossWins++;}
    }
    if(ban&&state.build.actives[ban]){delete state.build.actives[ban];delete state.build.uses[ban];}
    remember();
    if(!validRun(state)&&state.scene!=='death')throw new Error('Invalid simulated state '+talent+' '+state.scene);
  }
  const result={seed,finished:state.scene==='threshold',death:state.scene==='death',timeout:!['threshold','death'].includes(state.scene),stage:reachedStage,turns,damage,encounters,wins,bosses,bossWins,wonBattleTurns,actions,redraws,complete,skills:[...seenSkills]};
  cache.set(key,result);return result;
}
const seedAt=i=>(i+1)*997+23;
for(const [talent,data] of Object.entries(TALENTS))for(let path=0;path<3;path++)for(const rerolls of [false,'free',true]){
  const runs=Array.from({length:seeds},(_,i)=>simulation(talent,path,seedAt(i),rerolls));
  const sum=key=>runs.reduce((n,r)=>n+r[key],0),mean=key=>sum(key)/runs.length;
  const damagePerAction=runs.map(r=>r.damage/Math.max(1,r.turns)),deaths=runs.filter(r=>r.death),clears=runs.filter(r=>r.finished);
  const group={talent,name:data.name,path:data.paths[path],refreshPolicy:rerolls===true?'verified-ad':rerolls==='free'?'free-spring':'none',assumedVerifiedAdRefresh:rerolls===true,seeds,eightSegmentCompletionRate:sum('finished')/seeds,deathRate:sum('death')/seeds,timeoutRate:sum('timeout')/seeds,normalBattleWinRate:(sum('wins')-sum('bossWins'))/Math.max(1,sum('encounters')-sum('bosses')),seasonGuardianWinRate:sum('bossWins')/Math.max(1,sum('bosses')),meanCombatTurnsUntilDeathOrThreshold:mean('turns'),meanTurnsOnDeath:deaths.length?deaths.reduce((n,r)=>n+r.turns,0)/deaths.length:null,meanTurnsOnClear:clears.length?clears.reduce((n,r)=>n+r.turns,0)/clears.length:null,meanTurnsPerWonBattle:sum('wonBattleTurns')/Math.max(1,sum('wins')),meanDamagePerAction:damagePerAction.reduce((a,b)=>a+b,0)/seeds,minDamagePerAction:Math.min(...damagePerAction),maxDamagePerAction:Math.max(...damagePerAction),buildCompletionRate:sum('complete')/seeds,meanRedraws:mean('redraws'),lowestReachedStage:Math.min(...runs.map(r=>r.stage)),highestReachedStage:Math.max(...runs.map(r=>r.stage)),skillCounts:Object.fromEntries(Object.keys(SKILLS).map(id=>[id,runs.filter(r=>r.skills.includes(id)).length]).filter(([,n])=>n)),runOutcomes:runs.map(({seed,finished,death,timeout,stage,turns,damage,complete})=>({seed,finished,death,timeout,stage,turns,damage,complete}))};
  groups.push(group);console.log(data.name+' / '+group.path+' / '+(rerolls===true?'검증 광고 가정':rerolls==='free'?'첫 봄 무료만':'새로고침 없음')+' / 8구간 '+Math.round(group.eightSegmentCompletionRate*100)+'% / 평균 '+group.meanCombatTurnsUntilDeathOrThreshold.toFixed(1)+'턴');
}
const ablation=[],core={mage:['focusLens','echoRune','embers'],spellblade:['edgeDrive','mirrorEdge','pairedRunes'],guardian:['denseArmor','reservoir','thorns'],necromancer:['graveInk','siphonSeal','wispChorus'],alchemist:['gearTrain','blastSalt','capacitor']};
for(const [talent,data] of Object.entries(TALENTS))for(const [path,excludedSkill] of [[0,'bloom'],...core[talent].map((id,index)=>[index,id])]){
  const count=Math.min(seeds,15),baseline=Array.from({length:count},(_,i)=>simulation(talent,path,seedAt(i),false)),runs=Array.from({length:count},(_,i)=>simulation(talent,path,seedAt(i),false,excludedSkill));
  ablation.push({talent,path:data.paths[path],excludedSkill,seeds:count,baselineEightSegmentCompletionRate:baseline.filter(r=>r.finished).length/count,withoutSkillEightSegmentCompletionRate:runs.filter(r=>r.finished).length/count});
}
await mkdir('artifacts',{recursive:true});
const result={seedsPerGroup:seeds,seedFormula:'(index + 1) * 997 + 23',groupCount:groups.length,runCount:cache.size,policy:'Deterministic strategy heuristic; not human enjoyment or physical-device testing',metrics:'Damage is capped by remaining enemy HP. Builds count only when a target active/passive pair both reach Lv.2 and its conjunction becomes active. Survival is censored at threshold; death/clear turns are reported separately. General win rates include only encountered enemies.',endpoint:'Eight seasonal segments; canonical final boss and ending are pending, so full nine-stage clearance is not measured',ads:'Simulated verified completion is an experiment assumption; no real SDK or ad view',groups,ablation};
await writeFile('artifacts/balance.json',JSON.stringify(result,null,2));
console.log('Saved artifacts/balance.json · '+result.runCount+' simulated runs.');
