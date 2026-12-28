// What answers an enemy move, as the battle's tell tag says it (2026-12-15 user: 텍스트에 힌트가 너무 약해).
// Shared by the battle screen and the fall recap, so the death screen names the same answer the fight showed.
export function tellTag(move,enemyShield=0){
  if(!move)return null;
  if(move.tag&&!move.charged)return move.tag;
  if(move.preparing)return ['끊기','2번 이상 때리면 끊김','break'];
  if(enemyShield>0&&!move.heavy)return ['뚫기','마무리 기술로 껍질 뚫기','pierce'];
  if(move.heavy)return ['막기','방어하면 크게 줄어듦','guard'];
  if(move.hits>=3)return ['연타','막아도 절반만 줄어듦','flurry'];
  return ['기회','지금 공격','open'];
}
