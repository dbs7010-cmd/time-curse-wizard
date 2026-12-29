// 2026-12-29 (HQ 09:13 · 10:26): what ended the last run, kept on the device for the next run.
// Only a cause the battle itself recorded (battle.felled) is kept: a blow by name, or the kind of tick
// (화상 · 독 · 저주) that finished the hero. With no recorded cause nothing is kept and nothing is shown.
export const FALL_KEY='tcw.last-fall.v1';
const STATUS={ember:'화상',poison:'독',hex:'저주'};
export function fallMemory(fallen){
  const b=fallen?.battle,f=b?.felled;if(!b?.enemyId||!f)return null;
  if(f.kind==='blow'&&f.move)return {enemyId:b.enemyId,move:f.move};
  if(STATUS[f.kind])return {enemyId:b.enemyId,status:f.kind};
  return null;
}
// Does this move, from this enemy, carry what ended the last run?
export function marksMove(memory,enemyId,move){
  if(!memory||!move||memory.enemyId!==enemyId)return false;
  if(memory.move)return memory.move===move.name;
  if(memory.status==='ember')return Boolean(move.poison&&move.ember);
  if(memory.status==='poison')return Boolean(move.poison&&!move.ember);
  if(memory.status==='hex')return Boolean(move.hex);
  return false;
}
// Beating that enemy clears it.
export function clearsMemory(memory,previous,next){return Boolean(memory&&previous?.battle?.enemyId===memory.enemyId&&next&&next.scene!=='battle'&&next.scene!=='death');}
export const statusName=kind=>STATUS[kind]||'';
