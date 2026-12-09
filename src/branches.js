// Skill branches: the first upgrade of a skill asks which way it grows. A branch changes how the
// skill works, not only its numbers, so the same skill plays differently from run to run.
// Prototype: the mage's first-spring skills. Text stays short; the player learns by casting.
export const BRANCHES={
  fireball:{
    split:{name:'갈래불',text:'세 갈래 · 맞은 자리에 불씨'},
    stoke:{name:'응축',text:'연달아 쓸수록 +30%, 최대 3번'},
    seed:{name:'불씨 심기',text:'네 번째마다 한꺼번에 폭발'},
  },
  comet:{
    pierce:{name:'관통',text:'보호막 무시'},
    shatter:{name:'파쇄',text:'보호막이 있으면 +80% · 보호막 파괴'},
    shower:{name:'유성우',text:'세 번 나눠 떨어짐'},
  },
  splitSpark:{
    chain:{name:'연쇄',text:'타격 +2'},
    gather:{name:'수렴',text:'한 번에 모아 +35%'},
    kindle:{name:'점화',text:'타격마다 불씨'},
  },
};
export function branchOf(state,id){return state.build.branch?.[id]||null;}
// The branch choice comes with the first upgrade (level 1 → 2) of a skill that has branches.
export function needsBranch(state,id){return Boolean(BRANCHES[id]&&state.build.actives[id]===1&&!branchOf(state,id));}

// Sigils (문장): rule-changing marks that replace plain stat items. A sigil adds no number to the
// hero; it changes when something is worth doing.
export const SIGILS={
  sigilForesight:{title:'예지의 문장',icon:'eye',text:'적이 예고한 동안 공격 +25%'},
  sigilCalm:{title:'고요의 문장',icon:'shield',text:'강공을 막으면 다음 공격 +60%'},
  sigilBreaker:{title:'균열의 문장',icon:'spark',text:'보호막에 두 배 피해'},
  sigilScatter:{title:'흩뿌림의 문장',icon:'wind',text:'연타 한 번마다 +2 · 망령·장치를 모두 흩음'},
  sigilEmber:{title:'잿불의 문장',icon:'fire',text:'불씨가 남은 적에게 +20%'},
  sigilEcho:{title:'공명의 문장',icon:'spark',text:'공명이 두 번째마다',talent:'mage'},
  sigilWard:{title:'반사의 문장',icon:'shield',text:'막아 낸 피해의 절반을 되돌림'},
  sigilHunger:{title:'굶주림의 문장',icon:'heart',text:'적을 쓰러뜨리면 체력 8'},
  sigilPure:{title:'정화의 문장',icon:'leaf',text:'독·저주가 1을 넘지 않음'},
  sigilFirst:{title:'선수의 문장',icon:'clock',text:'전투마다 먼저 움직임'},
};
export const hasSigil=(state,id)=>Array.isArray(state.perks)&&state.perks.includes(id);
export function sigilPool(state){return Object.keys(SIGILS).filter(id=>!hasSigil(state,id)&&(!SIGILS[id].talent||SIGILS[id].talent===state.talent));}
