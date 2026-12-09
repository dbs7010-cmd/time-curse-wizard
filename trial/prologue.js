import { SKILLS, TALENTS } from '../src/skills.js';
// The opening, a few short pages. Story facts follow docs/story/STORY_CORE.md: the hero was cursed
// at the top of the Tower of Time at thirteen, and the tower is both where he starts and where he
// ends. No counted years outside, no name for the girl, and the demon's reason stays unsaid.
// Plain, first person, one fact per page; it ends where the first village scene begins.
export const PROLOGUE=talent=>{
  const skill=SKILLS[TALENTS[talent]?.start]?.name||'파이어볼';
  const gear={spellblade:'검',guardian:'방패',alchemist:'시약 가방'}[talent]||'지팡이';
  return [
    '열세 살 봄, 스승들을 따라 시간의 탑 꼭대기에 올랐다. 거기 있던 시간의 악마가 내게 저주를 걸었다.',
    '그 뒤로 내가 한 해를 사는 동안 바깥에서는 백 년이 흐른다. 스승들은 풀 방법을 찾다가 차례로 늙어 세상을 떠났다. 남은 것은 연구 노트 한 권이다.',
    '노트 마지막 장에 이렇게 적혀 있다. “사계절의 땅에 마법서가 한 권씩 있다. 네 권을 모아 탑으로 돌아가라.”',
    '스물세 살이 된 봄, 다시 시간의 탑 앞에 섰다. 문은 닫혀 있고, 꼭대기에는 아직 그것이 있다. 지금 올라가서는 이길 수 없다.',
    '노트와 '+gear+', 처음 익힌 '+skill+' 하나를 챙겨 탑을 등진다.',
    '언덕 아래에 물레방앗간 마을이 있다. 그 뒤 숲 어딘가에 봄의 마법서가 있다.',
  ];
};
// One painting per page, crossfaded: the fallen hourglass (the curse), the old archive (teachers
// gone), the open notebook, the tower he stands before again, packing to leave, then the hero.
export const PROLOGUE_ART=['death-backdrop','ending-archive','vignette-study','title-backdrop','vignette-workshop',null];
export const PROLOGUE_TONE=['curse','','','ominous','',''];
