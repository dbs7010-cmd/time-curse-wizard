// Free-player survival per difficulty level and talent: eight seasonal segments in one life,
// no gems or monthly pass, one ad-rewarded refresh per reward allowed (RR=free: first spring only).
// Usage: node scripts/difficulty-survival.mjs [seedsPerPath=30] [levels=1,2,3,4,5]   (TALENT=mage to run one talent)
import { newRun,step } from '../src/engine.js';
import { TALENTS } from '../src/skills.js';
import { choosePolicy } from '../tests/policy.mjs';
const seeds=Number(process.argv[2]||30),levels=(process.argv[3]||'1,2,3,4,5').split(',').map(Number);
const rerolls=process.env.RR==='free'?'free':true;
function run(talent,path,seed,level){let s=newRun(seed,talent,level),stage=0;for(let a=0;a<3000&&!['death','threshold'].includes(s.scene);a++){s=step(s,choosePolicy(s,path,{rerolls})).state;stage=Math.max(stage,s.stage||0);}return {win:s.scene==='threshold',stage};}
for(const level of levels){const row={};
  for(const talent of Object.keys(TALENTS)){if(process.env.TALENT&&talent!==process.env.TALENT)continue;
    const paths=(process.env.PATHS?process.env.PATHS.split(',').map(Number):[0,1,2]).map(path=>{let wins=0;for(let i=0;i<seeds;i++)wins+=run(talent,path,(i+1)*997+23,level).win;return Math.round(wins/seeds*100);});
    row[TALENTS[talent].name]=Math.round(paths.reduce((a,b)=>a+b,0)/paths.length)+'% '+JSON.stringify(paths);}
  console.log(level,JSON.stringify(row));}
