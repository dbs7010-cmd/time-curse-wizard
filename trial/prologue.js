import { SKILLS, TALENTS } from '../src/skills.js';
// The opening, a few short pages. Story facts follow docs/story/STORY_CORE.md: no counted years,
// no name for the girl, and the demon's reason stays unsaid.
// Plain, first person, one fact per page; it ends where the first village scene begins.
export const PROLOGUE=talent=>{
  const skill=SKILLS[TALENTS[talent]?.start]?.name||'파이어볼';
  const gear={spellblade:'검',guardian:'방패',alchemist:'시약 가방'}[talent]||'지팡이';
  return [
    '열세 살 봄, 스승들을 따라 시간의 탑에 올랐다가 저주를 받았다. 그 뒤로 내가 한 해를 사는 동안 바깥에서는 백 년이 지나간다.',
    '마법사의 탑 스승들은 저주를 풀 방법을 찾다가 차례로 늙어 세상을 떠났다. 남은 것은 연구 노트 한 권이다.',
    '노트 마지막 장에는 이렇게 적혀 있었다. “사계절의 땅에 마법서가 한 권씩 있다. 네 권을 모아 시간의 탑으로 가라.”',
    '시간의 탑에는 지금도 시간의 악마가 있다. 저주를 건 것이 그것이라면, 푸는 방법도 그 곁에 있을 것이다.',
    '이제 스물세 살이다. 노트와 '+gear+', 처음 배운 '+skill+' 하나를 챙겨 탑 아래 마을을 나선다.',
    '첫 번째 땅은 봄이다. 마을 뒤 숲 어딘가에 첫 번째 마법서가 있다.',
  ];
};
// One painting per page, crossfaded: the fallen hourglass (the curse), the old archive (teachers
// gone), the open notebook, the tower where the demon waits, packing to leave, then the hero.
export const PROLOGUE_ART=['death-backdrop','ending-archive','vignette-study','title-backdrop','vignette-workshop',null];
export const PROLOGUE_TONE=['curse','','','ominous','',''];
