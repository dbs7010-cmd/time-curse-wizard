// Growth-loop balance sim (2026-12-30 엉성이님 "벨런스 잡고"): per talent, fights to the end of part 1 on 보통 with the
// repository's reading policy. Reports turns per normal / elite / boss fight, wins, highest trait level, fusions taken.
import {newRun,step} from '../../src/engine.js';
const BOSSES=new Set(['spring','summer','autumn','winter']);
import {TALENTS} from '../../src/skills.js';
import {choosePolicy} from '../../tests/policy.mjs';
const N=Number(process.argv[2]||24),only=process.argv[3];
const rows=[];
for(const talent of Object.keys(TALENTS)){if(only&&talent!==only)continue;
  const fights={normal:[],boss:[],elite:[]};let clears=0,deaths=0,fused=0,top=0,pairReadySeen=0,deathStage=[];
  for(let i=0;i<N;i++){let s=newRun((i+1)*997+23,talent),n=0,turns=0,cur=null,where='';
    while(!['death','threshold','finale'].includes(s.scene)&&n++<3000){
      if(s.scene==='battle'&&!cur){cur=BOSSES.has(s.battle.enemyId)?'boss':s.battle.elite?'elite':'normal';turns=0;}
      if(s.scene==='battle')where=s.stage+':'+s.node+':'+s.battle.enemyId;
      const a=choosePolicy(s,0,{rerolls:'free'});
      if(a.type==='battle')turns++;
      s=step(s,a).state;
      if(cur&&s.scene!=='battle'){if(s.scene!=='death')fights[cur].push(turns);cur=null;}
      if(s.reward?.offers?.some(id=>id.startsWith('merge:pair:')))pairReadySeen++;
      if(s.part===2)break;
    }
    clears+=s.scene!=='death';deaths+=s.scene==='death';if(s.scene==='death')deathStage.push(where);
    fused+=Object.keys(s.build?.fused||{}).filter(k=>k.startsWith('pair:')).length;top+=Math.max(0,...Object.values(s.build?.passives||{}));
  }
  const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'-';
  const r={talent,clear:clears+'/'+N,normal:avg(fights.normal),elite:avg(fights.elite),boss:avg(fights.boss),topTrait:(top/N).toFixed(1),fusions:(fused/N).toFixed(2),pairCards:pairReadySeen,deaths:deathStage.slice(0,6).join(' ')};
  rows.push(r);console.log(JSON.stringify(r));
}
