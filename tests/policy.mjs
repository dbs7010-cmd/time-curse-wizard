import { actionAvailability,currentNode,intent,knownSpells,primarySkill } from '../src/engine.js';
import { SKILLS,TALENTS,rewardInfo,skillLevel } from '../src/skills.js';

export function rewardScore(s,id,path,ban=''){
  const data=rewardInfo(s,id);if(!data)return -100;
  if(data.skill===ban)return -100;
  let score=data.type==='stat'?4:data.type==='passive'?4:2;
  if(data.talent===s.talent)score+=1;
  if(data.path===path)score+=8;
  if(data.skill&&skillLevel(s,data.skill))score+=1;
  if(data.skill==='mend'&&s.player.hp<s.player.maxHp*.65&&!knownSpells(s).some(id=>['mend','bloom','drainThread'].includes(id)))score+=12;
  if(['vitality','renewal','ironhide'].includes(data.skill))score+=2;
  if(['heart','dew','bark'].includes(id))score+=2;
  if(id==='heart'&&s.player.hp<s.player.maxHp*.5)score+=5;
  return score;
}
export function choosePolicy(s,pathIndex=0,{rerolls=false,ban=''}={}){
  const path=TALENTS[s.talent||'mage'].paths[pathIndex],primary=primarySkill(s);
  if(s.scene==='story')return {type:'choose',index:s.stage===0&&s.node===1?1:0};
  if(s.scene==='outcome')return {type:'continue'};
  if(s.scene==='chapter')return {type:'travel'};
  if(s.scene==='reward'){
    const scores=s.reward.offers.map(id=>rewardScore(s,id,path,ban));
    if(rerolls&&(s.reward.rerolls??1)>0&&Math.max(...scores)<11)return {type:'reroll',adRewarded:s.stage>0};
    const index=scores.indexOf(Math.max(...scores)),data=rewardInfo(s,s.reward.offers[index]);
    let replace;
    if(data.type==='active'&&!skillLevel(s,data.skill)&&knownSpells(s).length>=5){
      replace=knownSpells(s).filter(id=>id!==primary).sort((a,b)=>rewardScore(s,'skill:'+a,path,ban)-rewardScore(s,'skill:'+b,path,ban))[0];
    }
    return {type:'take',index,replace};
  }
  if(s.scene!=='battle')throw new Error('No policy for '+s.scene);
  const p=s.player,b=s.battle,move=intent(s),ready=id=>id!==ban&&!actionAvailability(s,id),act=id=>({type:'battle',id});
  const safeFinish=SKILLS[primary].base*(SKILLS[primary].hits||1)+p.power+(p.fireball-1)*3-5;
  if(b.hp<safeFinish&&ready(primary))return act(primary);
  if(b.turn>25&&!move.heavy&&ready(primary))return act(primary);
  if(p.hp<p.maxHp*.58){
    for(const id of ['bloom','mend','drainThread'])if(ready(id))return act(id);
    if(ready('potion')&&p.hp<p.maxHp-28)return act('potion');
    if(knownSpells(s).some(id=>['mend','bloom','drainThread'].includes(id))&&p.mana<3&&!move.preparing)return act('guard');
  }
  if(move.heavy){for(const id of ['bastion','gale'])if(ready(id))return act(id);return act('guard');}
  if(move.hits>=3&&ready('gale'))return act('gale');
  if(p.mana<2)return act('focus');
  const sequences={
    mage:pathIndex===0?(b.focused?['comet']:s.build.passives.focusLens&&move.preparing?['focus','comet']:['comet']):pathIndex===1?['splitSpark']:b.burnTurns<2?['ashBrand']:[],
    spellblade:pathIndex===0?['flurry']:pathIndex===1?['riposte']:b.lastKind==='blade'?['runeEdge']:['flurry',primary],
    guardian:b.turn%3===0?[]:pathIndex===0?(b.shield<10&&p.hp<p.maxHp*.7?['bulwark']:[]):pathIndex===1?(b.shield>12?['returnStrike']:b.shield<10?['bulwark']:[]):['bastion'],
    necromancer:pathIndex===0?(b.curse<10&&p.hp>20?['bloodPact']:[]):pathIndex===1?(p.hp<p.maxHp-12?['drainThread']:[]):b.summons<(b.maxHp>200?3:b.maxHp>90?2:1)?['boneWisp']:[],
    alchemist:pathIndex===0?(b.devices<3?['deployTurret']:[]):pathIndex===1?(b.charges>=2?['detonate']:[]):b.devices<2?['deployTurret']:b.deviceBoost<1?['overclock']:[],
  };
  for(const id of sequences[s.talent||'mage'])if(ready(id))return act(id);
  if(ready('ashBrand')&&b.burnTurns<2)return act('ashBrand');
  if(ready('drainThread')&&p.hp<p.maxHp-15)return act('drainThread');
  if(ready('sunburst')&&b.hp>60)return act('sunburst');
  const alternatives=knownSpells(s).filter(id=>ready(id)&&SKILLS[id].base>0&&id!==primary&&!SKILLS[id].summon&&!SKILLS[id].device&&!SKILLS[id].detonate);
  alternatives.sort((a,b)=>(SKILLS[b].base*(SKILLS[b].hits||1))/(SKILLS[b].cost||1)-(SKILLS[a].base*(SKILLS[a].hits||1))/(SKILLS[a].cost||1));
  if(alternatives.length&&p.mana>=3&&SKILLS[alternatives[0]].base*(SKILLS[alternatives[0]].hits||1)>SKILLS[primary].base*(SKILLS[primary].hits||1))return act(alternatives[0]);
  if(ready(primary))return act(primary);
  for(const id of knownSpells(s))if(ready(id)&&SKILLS[id].base>0)return act(id);
  return act('focus');
}
