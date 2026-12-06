import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url),sourceRoot=new URL('src/',root).href;
const [skillsText,combatText,engineText,policyText]=await Promise.all(['src/skills.js','src/combat-skills.js','src/engine.js','tests/policy.mjs'].map(path=>readFile(new URL(path,root),'utf8')));
const uri=text=>'data:text/javascript;base64,'+Buffer.from(text).toString('base64');
const absolute=text=>text.replaceAll("from './","from '"+sourceRoot);
const variants=[...[[21,15],[18,15],[16,15],[21,10],[18,10]].map(([base,pair])=>({experiment:'damage',base,pair,cooldown:1,shieldStep:3,linkShield:5})),...[[1,3,5],[2,3,5],[2,1,5],[1,1,3],[2,1,3]].map(([cooldown,shieldStep,linkShield])=>({experiment:'cadence',base:21,pair:15,cooldown,shieldStep,linkShield}))];
const groups=[];
for(const variant of variants){
  const {base,pair,cooldown,shieldStep,linkShield}=variant;
  if(!skillsText.includes("'spark',21,3,{kind:'magic',shield:4,cooldown:1"))throw new Error('The original parameter baseline changed. Reassess the experiment.');
  const skills=uri(absolute(skillsText.replace("'spark',21,3,{kind:'magic',shield:4,cooldown:1","'spark',"+base+",3,{kind:'magic',shield:4,cooldown:"+cooldown)));
  const combat=uri(absolute(combatText.replace("'./skills.js'","'"+skills+"'").replace('.2+.15*passiveLevel','.2+.'+pair+'*passiveLevel').replace('data.shield+(level-1)*3',"data.shield+(level-1)*(id==='runeEdge'?"+shieldStep+":3)").replace("hasSynergy(state,'crossedRunes'))gainShield(state,5)","hasSynergy(state,'crossedRunes'))gainShield(state,"+linkShield+")")));
  const engineUrl=uri(absolute(engineText.replace("'./skills.js'","'"+skills+"'").replace("'./combat-skills.js'","'"+combat+"'")));
  const engine=await import(engineUrl),policy=await import(uri(policyText.replace("'../src/engine.js'","'"+engineUrl+"'").replace("'../src/skills.js'","'"+skills+"'")));
  for(let path=0;path<3;path++)for(const rerolls of [false,'free']){
    let wins=0,spring=0,battles=0;
    for(let i=0;i<50;i++){
      let state=engine.newRun((i+1)*997+23,'spellblade');
      for(let n=0;n<1000&&!['death','threshold'].includes(state.scene);n++){
        if(state.scene==='chapter'&&state.stage===0)spring++;
        const action=policy.choosePolicy(state,path,{rerolls});if(action.type==='battle')battles++;
        state=engine.step(state,action).state;
      }if(state.scene==='threshold')wins++;
    }groups.push({...variant,path,freeRedraw:!!rerolls,seeds:50,spring,wins,battles});
  }
}
await mkdir(new URL('artifacts/',root),{recursive:true});
await writeFile(new URL('artifacts/knight-variants.json',root),JSON.stringify({runs:3000,groups},null,2)+'\n');
console.log(JSON.stringify({runs:3000,groups},null,2));
