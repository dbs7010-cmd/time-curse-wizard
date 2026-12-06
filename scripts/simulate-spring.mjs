import { writeFile } from 'node:fs/promises';
import { newRun, step } from '../src/engine.js';
import { TALENTS } from '../src/skills.js';
import { choosePolicy } from '../tests/policy.mjs';

// This is a deterministic policy audit, not a human-play or complete-game verdict.
const count=100,groups=[];
for(const talent of ['mage','spellblade'])for(let path=0;path<3;path++)for(const rerolls of [false,'free']){
  const runs=[];
  for(let seed=1;seed<=count;seed++){
    let s=newRun(seed,talent),actions=0,battleActions=0,bossReached=false,runeEdgeAtBoss=false;
    while(!['chapter','death'].includes(s.scene)&&actions<180){
      if(s.battle?.enemyId==='spring'){bossReached=true;runeEdgeAtBoss||=Boolean(s.build.actives.runeEdge);}
      const action=choosePolicy(s,path,{rerolls});
      if(action.type==='battle')battleActions++;
      s=step(s,action).state;actions++;
    }
    runs.push({seed,won:s.scene==='chapter',timeout:!['chapter','death'].includes(s.scene),battleActions,bossReached,runeEdgeAtBoss,hp:s.scene==='chapter'?s.player.hp:null});
  }
  const wins=runs.filter(r=>r.won),boss=runs.filter(r=>r.bossReached);
  groups.push({talent,path:TALENTS[talent].paths[path],rerolls:rerolls?'first-spring-free':'none',seeds:count,
    wins:wins.length,timeouts:runs.filter(r=>r.timeout).length,
    averageBattleActions:Number((runs.reduce((n,r)=>n+r.battleActions,0)/count).toFixed(2)),
    averageWinningHp:wins.length?Number((wins.reduce((n,r)=>n+r.hp,0)/wins.length).toFixed(2)):null,
    bossReached:boss.length,runeEdgeAtBoss:talent==='spellblade'?boss.filter(r=>r.runeEdgeAtBoss).length:null,runs});
}
const report={scope:'First spring only; two free talents; three target paths; existing choosePolicy; 100 identical seeds per group',totalRuns:groups.reduce((n,g)=>n+g.seeds,0),limitations:['Policy choice quality and reward luck are confounded.','These are not human win rates or full-game clear rates.','No actual advertising or purchases are simulated.'],groups};
await writeFile(new URL('../docs/validation/spring-balance.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({totalRuns:report.totalRuns,groups:groups.map(({runs,...summary})=>summary)},null,2));
