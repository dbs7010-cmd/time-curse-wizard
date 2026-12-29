// What the death screen says about the run that just ended: how far it got, what felled it, one tell to
// watch for next time, and how it compares with the best run kept on this device. Pure: it reads the
// state from just before the fall and the device's score list from before this run was recorded.
import { chapter, currentNode, enemyStats, intent, phaseAt } from './engine.js';
import { tellTag } from './tells.js';
import { SEASONS } from './content.js';
import { scoreParts } from './score.js';

// The move most worth guarding against: a heavy blow first, then the biggest one.
export function dangerMove(enemy){
  const moves=[...(enemy?.pattern||[]),...(enemy?.phaseTwo||[])].filter(m=>m&&m.tell&&((m.multiplier||0)*(m.hits||1))>0);
  if(!moves.length)return null;
  return moves.reduce((a,b)=>{const w=m=>(m.heavy?100:0)+(m.multiplier||0)*(m.hits||1);return w(b)>w(a)?b:a;});
}
// cause (2026-12-29 HQ 16:14): the step's own 'felled' event, so the recap and the next-run memory name the
// same thing. {known:true,felled:null} means the step reported no cause: the recap says so instead of guessing.
// 2026-12-29 (HQ 16:29): a fall to a lingering burn, poison or curse is said as a fact, not as a missed guard
// (the hero may have guarded that very turn). The counter shown is the one the engine actually honours:
// herbs clear poison and curse (engine potion: b.poison=0, b.hex=0), and a guarded hit does not apply them.
const STATUS_WORD={ember:'화상',poison:'독',hex:'저주'};
export function statusHint(kind,act2=false){const w=STATUS_WORD[kind];return {status:kind,move:w,tell:'',fact:w+' 피해로 쓰러짐',answer:'약초로 해독 · '+w+' 거는 공격은 막으면 안 걸림',act2};}
export function runRecap(previous,scoresBefore=[],cause=null){
  if(!previous)return null;
  const ch=chapter(previous),season=ch?SEASONS[ch.season]:null;
  const node=(()=>{try{return currentNode(previous);}catch{return null;}})();
  const where=season?(ch.reverse?'돌아오는 ':'')+season.name+(node?.location?' · '+node.location:''):'';
  let killer=null,hint=null;
  const finish=()=>{const total=scoreParts(previous).total;const others=(Array.isArray(scoresBefore)?scoresBefore:[]).filter(e=>e&&e.id!==previous.id&&Number.isFinite(e.score));const best=others.reduce((m,e)=>Math.max(m,e.score),0);return {where,killer,enemyId:previous.battle?.enemyId||null,hint,total,best,newBest:total>0&&total>best&&others.length>0,first:others.length===0};};
  if(previous.scene==='battle'&&previous.battle){
    const enemy=(()=>{try{return enemyStats(previous);}catch{return null;}})();
    if(enemy?.name){killer=enemy.name;
      // 2026-12-29 (HQ 08:23: 다음 시도에서 바꿀 수 있는 원인): the move that actually landed, and its answer as the tag said it.
      const b=previous.battle,landed=(()=>{try{return b.telegraphed?intent(previous):null;}catch{return null;}})();
      // A burn or poison that finishes the hero is the lesson, not the blow: it only sticks when the hit is not guarded.
      // A fallen hero's battle already shows the next move: what felled them is kept in battle.felled.
      const act2=Boolean(enemy.boss&&b.hp<=b.maxHp*phaseAt(b.enemyId)),felled=cause?.known?cause.felled:b.felled;
      // 2026-12-29 (HQ 16:29): guarded and still felled → the fact only, no advice to guard again.
      if(felled?.kind==='blow'&&felled.guarded)hint={status:'guarded',move:felled.move,tell:'',fact:felled.move+' · 막고도 쓰러짐',answer:'',act2};
      else if(felled?.kind==='blow'){const m=[...(enemy.pattern||[]),...(enemy.phaseTwo||[])].find(x=>x.name===felled.move);const tag=m?tellTag(m,0):null;hint={move:felled.move,tell:m?.tell||'',pierce:Boolean(m?.pierce),answer:tag?tag[0]+' · '+tag[1]:'',act2};}
      else if(['ember','poison','hex'].includes(felled?.kind)){hint=statusHint(felled.kind,act2);}
      else if(felled){hint={move:'',tell:'',answer:'',unknown:true,act2};}
      if(felled)return finish();
      if(cause?.known){hint={move:'',tell:'',answer:'',unknown:true,act2};return finish();}
      // The blow comes first in the turn, so it is the cause whenever it alone is enough.
      const blowKills=Boolean(landed&&landed.multiplier>0&&(landed.damage||0)*(landed.hits||1)>=previous.player.hp);
      if(!blowKills&&b.poison>0&&b.poison>=previous.player.hp)hint=statusHint(b.poisonKind==='ember'?'ember':'poison',Boolean(enemy.boss&&b.hp<=b.maxHp*phaseAt(b.enemyId)));
      else if(landed&&landed.multiplier>0){const tag=tellTag(landed,b.enemyShield);hint={move:landed.name,tell:landed.tell,pierce:Boolean(landed.pierce),answer:tag?tag[0]+' · '+tag[1]:'',act2:Boolean(enemy.boss&&b.hp<=b.maxHp*phaseAt(b.enemyId))};}
      else{const move=dangerMove(enemy);if(move)hint={move:move.name,tell:move.tell,pierce:Boolean(move.pierce)};}}
  }
  const total=scoreParts(previous).total;
  const others=(Array.isArray(scoresBefore)?scoresBefore:[]).filter(e=>e&&e.id!==previous.id&&Number.isFinite(e.score));
  const best=others.reduce((m,e)=>Math.max(m,e.score),0);
  return {where,killer,enemyId:previous.battle?.enemyId||null,hint,total,best,newBest:total>0&&total>best&&others.length>0,first:others.length===0};
}
