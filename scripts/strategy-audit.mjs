import {writeFile,mkdir} from 'node:fs/promises';
import {newRun,step,actionAvailability,knownSpells,primarySkill,validRun} from '../src/engine.js';
import {TALENTS,SKILLS,rewardInfo} from '../src/skills.js';
import {choosePolicy} from '../tests/policy.mjs';
import {activeSynergies} from '../src/builds.js';
const count=Number(process.argv[2]||40);if(!Number.isInteger(count)||count<5||count>200)throw new Error('5–200 seeds');
const groups=[];
for(const talent of Object.keys(TALENTS))for(const mode of ['planned','damage-first','unplanned-rewards']){
 let clears=0,deaths=0,turns=0,damage=0,conjunctions=0;
 for(let i=0;i<count;i++){
  let s=newRun((i+1)*997+23,talent),policyRng=(i+1)*733+13,completed=new Set();
  const policyRandom=()=>{policyRng^=policyRng<<13;policyRng^=policyRng>>>17;policyRng^=policyRng<<5;return (policyRng>>>0)/4294967296;};
  let actionCount=0;
  while(!['death','threshold'].includes(s.scene)&&actionCount++<2400){
   let a=choosePolicy(s,0,{rerolls:'free'});
   if(mode==='damage-first'&&s.scene==='battle'){
    const ready=id=>!actionAvailability(s,id);
    if(s.player.hp<s.player.maxHp*.4&&ready('potion'))a={type:'battle',id:'potion'};
    else{
     const attacks=knownSpells(s).filter(id=>ready(id)&&SKILLS[id].base>0).sort((a,b)=>SKILLS[b].base*(SKILLS[b].hits||1)-SKILLS[a].base*(SKILLS[a].hits||1));
     a={type:'battle',id:attacks[0]||primarySkill(s)};
    }
   }
   if(mode==='unplanned-rewards'&&s.scene==='reward'){
    const index=Math.floor(policyRandom()*3),data=rewardInfo(s,s.reward.offers[index]);
    a={type:'take',index};if(data.type==='active'&&!s.build.actives[data.skill]&&knownSpells(s).length>=5)a.replace=knownSpells(s).filter(id=>id!==primarySkill(s))[0];
   }
   const before=s,r=step(s,a);s=r.state;
   if(a.type==='battle'){turns++;for(const e of r.events.filter(e=>e.type==='hit'&&e.target==='enemy'))damage+=e.amount;}
   for(const c of activeSynergies(s))completed.add(c.id);
   if(!validRun(s)&&s.scene!=='death')throw new Error('Invalid '+talent+' '+mode+' '+before.scene);
  }
  if(actionCount>=2400)throw new Error('Audit timeout '+talent+' '+mode);
  clears+=s.scene==='threshold';deaths+=s.scene==='death';conjunctions+=completed.size;
 }
 const g={talent,mode,seeds:count,eightSegmentCompletionRate:clears/count,deaths,meanCombatActions:turns/count,meanDamagePerAction:damage/Math.max(1,turns),meanConjunctions:conjunctions/count};groups.push(g);console.log(talent,mode,Math.round(g.eightSegmentCompletionRate*100)+'%',g.meanCombatActions.toFixed(1)+' actions');
}
await mkdir('artifacts',{recursive:true});await writeFile('artifacts/strategy-audit.json',JSON.stringify({runs:count*15,seedsPerGroup:count,seedFormula:'(index + 1) * 997 + 23',endpoint:'8 seasonal segments, no canonical final boss',scope:'First growth path per talent. Planned uses free spring refresh only; damage-first has the same planned rewards but ignores incoming attack intent. Unplanned-rewards keeps the planned combat policy and chooses rewards independently. These are heuristic controls, not human enjoyment or causal proof.',groups},null,2));
