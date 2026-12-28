import { SKILLS, TALENTS } from '../src/skills.js';
// The opening, a few short pages. Story facts follow docs/story/STORY_CORE.md: the hero was cursed
// at the top of the Tower of Time at thirteen, and the tower is both where he starts and where he
// ends. No counted years outside, no name for the girl, and the demon's reason stays unsaid.
// Plain, first person, one fact per page; it ends where the first village scene begins.
export const PROLOGUE=talent=>{
  const skill=SKILLS[TALENTS[talent]?.start]?.name||'파이어볼';
  const gear={spellblade:'검',guardian:'방패',alchemist:'시약 가방'}[talent]||'지팡이';
  return [
    '열세 살 봄, 스승들을 따라 시간의 탑 꼭대기에 올랐다. 그곳에 있던 시간의 악마가 내게 저주를 걸었다.',
    '그 뒤로 내가 한 해를 사는 동안 바깥에서는 백 년이 흐른다. 스승들은 저주를 풀 방법을 찾다가 늙어 세상을 떠났다.',
    '남은 것은 연구 노트 한 권. 마지막 장에 적혀 있다. “사계절의 땅에서 마법서 네 권을 모아 탑으로 돌아가라.”',
    '스물세 살 봄, 다시 탑 앞에 섰다. 문은 닫혀 있다. 스승에게 처음 배운 '+skill+'만은 아직 손에 남아 있다. 노트와 '+gear+((gear.charCodeAt(gear.length-1)-0xac00)%28?'을':'를')+' 챙겨 언덕 아래 마을로 내려간다.',
  ];
};
// One painting per page, crossfaded: the fallen hourglass (the curse), the old archive (teachers
// gone), the open notebook, then the tower he stands before again (with the hero).
export const PROLOGUE_ART=['prologue-1','prologue-2','prologue-3','prologue-4'];
// Where the subject sits in a wide painting, so the full-screen crop keeps it.
export const PROLOGUE_FOCUS={};
export const PROLOGUE_TONE=['','','',''];
