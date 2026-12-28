// What the death screen says about the run that just ended: how far it got, what felled it, one tell to
// watch for next time, and how it compares with the best run kept on this device. Pure: it reads the
// state from just before the fall and the device's score list from before this run was recorded.
import { chapter, currentNode, enemyStats } from './engine.js';
import { SEASONS } from './content.js';
import { scoreParts } from './score.js';

// The move most worth guarding against: a heavy blow first, then the biggest one.
export function dangerMove(enemy){
  const moves=[...(enemy?.pattern||[]),...(enemy?.phaseTwo||[])].filter(m=>m&&m.tell&&((m.multiplier||0)*(m.hits||1))>0);
  if(!moves.length)return null;
  return moves.reduce((a,b)=>{const w=m=>(m.heavy?100:0)+(m.multiplier||0)*(m.hits||1);return w(b)>w(a)?b:a;});
}
export function runRecap(previous,scoresBefore=[]){
  if(!previous)return null;
  const ch=chapter(previous),season=ch?SEASONS[ch.season]:null;
  const node=(()=>{try{return currentNode(previous);}catch{return null;}})();
  const where=season?(ch.reverse?'돌아오는 ':'')+season.name+(node?.location?' · '+node.location:''):'';
  let killer=null,hint=null;
  if(previous.scene==='battle'&&previous.battle){
    const enemy=(()=>{try{return enemyStats(previous);}catch{return null;}})();
    if(enemy?.name){killer=enemy.name;const move=dangerMove(enemy);if(move)hint={move:move.name,tell:move.tell,pierce:Boolean(move.pierce)};}
  }
  const total=scoreParts(previous).total;
  const others=(Array.isArray(scoresBefore)?scoresBefore:[]).filter(e=>e&&e.id!==previous.id&&Number.isFinite(e.score));
  const best=others.reduce((m,e)=>Math.max(m,e.score),0);
  return {where,killer,hint,total,best,newBest:total>0&&total>best&&others.length>0,first:others.length===0};
}
