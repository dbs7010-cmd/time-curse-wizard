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

// 2026-12-31 (민건님 01:51: 적 힌트는 정답 버튼 설명 대신 모든 난이도에서 같은 간결한 아이콘과 실제 전투 모션으로): what the
// enemy is about to DO, never which button answers it, and the same cues on every difficulty. The first cue is the move's
// shape (it also drives the enemy's stance on the painting); at most one more says what the move brings along.
// `note` is the plain meaning shown when the chip is tapped. No damage number anywhere.
export function moveKind(move){return !move?'':move.preparing?'gather':move.heavy?'heavy':(move.hits||1)>1?'multi':'strike';}
const SHAPE={gather:{icon:'clock',name:'힘을 모으는 중',note:'이번에는 때리지 않고, 다음 공격이 세진다.'},heavy:{icon:'burst',name:'큰 공격',note:'온 힘을 실은 한 방이다.'},multi:{icon:'claws',name:'연속 공격',note:'여러 번 이어서 때린다.'},strike:{icon:'claw',name:'보통 공격',note:'가볍게 한 번 때린다.'}};
export function foeCues(move,enemyShield=0){
  if(!move)return [];
  const kind=moveKind(move),cues=[{key:kind,...SHAPE[kind],n:(move.hits||1)>1&&!move.preparing?'×'+move.hits:''}],add=(key,icon,name,note)=>cues.push({key,icon,name,note,n:''});
  if(move.bloom)add('mend','heart','회복 준비','놔두면 체력을 되찾는다.');
  else if(move.drain)add('drain','drop','체력 흡수','입힌 피해만큼 제 체력을 채운다.');
  else if(move.blind)add('blind','sun','눈부심','그대로 맞으면 다음 내 공격이 약해진다.');
  else if(move.frostGuard)add('mirror','snow','얼음 거울','얼음 갑옷을 두르려 한다.');
  else if(move.poison||move.hex||move.ember)add('ail','potion',move.hex?'저주':move.poison?'독':'화상','그대로 맞으면 몸에 남아 계속 아프다.');
  else if(move.pierce)add('pierce','arrow','꿰뚫기','막아도 일부가 파고든다.');
  else if(move.thorns)add('thorns','spark','가시','때리면 되찔린다.');
  else if(move.raise)add('raise','skull','망령','함께 때릴 망령을 부른다.');
  else if(move.device)add('device','gear','장치','턴마다 쏘는 장치를 놓는다.');
  else if(enemyShield>0)add('shell','shield','껍질','껍질이 남아 피해를 먼저 받아 낸다.');
  return cues;
}
