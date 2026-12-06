import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as current from '../src/engine.js';
import { TALENTS } from '../src/skills.js';
import { choosePolicy } from '../tests/policy.mjs';

// Held-out seeds were not used to select the first-reward design.
const baselineRevision='537e8ec',firstSeed=101,count=100;
const baselineSource=execFileSync('git',['show',baselineRevision+':src/engine.js'],{cwd:new URL('..',import.meta.url),encoding:'utf8'});
const importRoot=new URL('../src/',import.meta.url).href;
const baseline=await import('data:text/javascript;base64,'+Buffer.from(baselineSource.replaceAll("from './","from '"+importRoot)).toString('base64'));
const groups=[];
for(const [version,engine] of Object.entries({baseline,current}))for(const talent of ['mage','spellblade'])for(let path=0;path<3;path++)for(const rerolls of [false,'free']){
  const runs=[];
  for(let seed=firstSeed;seed<firstSeed+count;seed++){
    let s=engine.newRun(seed,talent),actions=0,spring=false,summer=false,battleActions=0;
    const encounters=[];
    while(s.scene!=='death'&&actions<360){
      if(s.scene==='chapter'){
        if(s.stage===0)spring=true;
        if(s.stage===1){summer=true;break;}
      }
      if(s.battle&&s.battle.turn===1&&!encounters.some(e=>e.stage===s.stage&&e.node===s.node))encounters.push({stage:s.stage,node:s.node,enemy:s.battle.enemyId});
      const action=choosePolicy(s,path,{rerolls});if(action.type==='battle')battleActions++;
      s=engine.step(s,action).state;actions++;
    }
    runs.push({seed,spring,summer,battleActions,timeout:s.scene!=='death'&&!summer,hp:summer?s.player.hp:null,actives:summer?s.build.actives:null,encounters});
  }
  groups.push({version,talent,path:TALENTS[talent].paths[path],redraw:rerolls?'spring-free-only':'none',seeds:count,springWins:runs.filter(r=>r.spring).length,twoSeasonWins:runs.filter(r=>r.summer).length,timeouts:runs.filter(r=>r.timeout).length,meanBattleActions:Number((runs.reduce((n,r)=>n+r.battleActions,0)/count).toFixed(2)),runs});
}
const report={baselineRevision,firstSeed,lastSeed:firstSeed+count-1,totalRuns:groups.length*count,scope:'Same existing policy, paired held-out seeds, first spring and summer only. No paid advertising redraws.',engineSha256:createHash('sha256').update(await readFile(new URL('../src/engine.js',import.meta.url))).digest('hex'),limitations:['Policy results are not human win rates or fun ratings.','The baseline engine imports the current unchanged combat/skill dependencies; only its first knight reward differs.','One hundred seeds per group do not establish final game balance.'],groups};
const runData='two-season-balance-runs.jsonl';
await writeFile(new URL('../docs/validation/'+runData,import.meta.url),groups.flatMap(({runs,version,talent,path,redraw})=>runs.map(run=>JSON.stringify({version,talent,path,redraw,...run}))).join('\n')+'\n');
await writeFile(new URL('../docs/validation/two-season-balance.json',import.meta.url),JSON.stringify({...report,runData,groups:groups.map(({runs,...g})=>g)},null,2)+'\n');
console.log(JSON.stringify({totalRuns:report.totalRuns,groups:groups.map(({runs,...g})=>g)},null,2));
