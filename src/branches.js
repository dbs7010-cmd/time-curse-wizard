// Skill branches: the first upgrade of a skill asks which way it grows. A branch changes how the
// skill works, not only its numbers, so the same skill plays differently from run to run.
// Every talent's active skills have three branches (common skills don't). Text stays short; the
// player learns by casting. Grades (일반~레전더리) stay alongside.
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
  ashBrand:{
    deep:{name:'깊은 낙인',text:'화상 +3'},
    flare:{name:'재 폭발',text:'남은 화상을 먼저 터뜨림'},
    mark:{name:'표식',text:'다음 공격 +40%'},
  },
  // 마법기사
  arcslash:{
    triple:{name:'세 번 베기',text:'타격 +1'},
    flip:{name:'마력 베기',text:'마법으로 친다 · 연계가 바뀐다'},
    sever:{name:'가르기',text:'보호막 무시'},
  },
  runeEdge:{
    deepRune:{name:'깊은 새김',text:'다음 검술 +60%'},
    runeWard:{name:'수호 문양',text:'보호막 두 배 · 피해 −30%'},
    twinRune:{name:'쌍문',text:'다음 검술 두 번 +25%'},
  },
  riposte:{
    deepStance:{name:'굳은 자세',text:'반격 두 배 · 피해 절반'},
    parry:{name:'받아넘기기',text:'방어까지 함께'},
    lunge:{name:'찌르기',text:'반격 대신 곧장 큰 피해'},
  },
  flurry:{
    gale:{name:'돌풍',text:'타격 +2 · 타격당 −30%'},
    finisher:{name:'끝베기',text:'마지막 타격 두 배'},
    windStep:{name:'바람 걸음',text:'이번 공격을 50% 회피'},
  },
  // 수호자 — 방패의 울림은 무제한이라 보호막을 늘리는 갈래가 없다.
  shieldbash:{
    quake:{name:'울림 파동',text:'보호막 무시'},
    stagger:{name:'흔들기',text:'네 번째마다 적을 묶음'},
    heavyBash:{name:'무거운 일격',text:'보호막 없이 +40%'},
  },
  bulwark:{
    thornWall:{name:'가시 성벽',text:'보호막 −30% · 반격 +6'},
    solidWall:{name:'굳은 성벽',text:'보호막 +40% · 대기 +1'},
    sapWall:{name:'수액',text:'보호막 −40% · 체력 10'},
  },
  returnStrike:{
    fullRelease:{name:'전부 방출',text:'보호막을 모두 써 최대 60'},
    keepWave:{name:'되먹임',text:'보호막을 쓰지 않음 · 최대 20'},
    twinWave:{name:'두 겹 파동',text:'두 번 나눠 친다'},
  },
  bastion:{
    spikes:{name:'가시 울타리',text:'보호막 대신 반격 +6'},
    steady:{name:'흔들림 없음',text:'대기 3 → 2'},
    rally:{name:'되찾는 숨',text:'반격마다 체력 2'},
  },
  // 네크로맨서
  boneCharge:{
    marrow:{name:'뼈 갑옷',text:'돌격한 시체마다 보호막 3'},
    frenzy:{name:'광분',text:'시체 피해 +30%'},
    feast:{name:'포식',text:'시체가 준 피해의 20%만큼 시체 회복'},
  },
  arcaneBolt:{
    twinBolt:{name:'쌍화살',text:'두 번 나눠 맞힌다'},
    overflow:{name:'넘치는 마력',text:'공명이 터질 때 +50%'},
    resonantWard:{name:'공명 방벽',text:'공명이 터지면 보호막 8'},
  },
  iceLance:{
    shatterIce:{name:'얼음 깨기',text:'약화된 적에게 +80%, 약화 해제'},
    deepChill:{name:'깊은 냉기',text:'약화 +1'},
    iceShield:{name:'얼음 방패',text:'맞히면 보호막 4'},
  },
  wispCall:{
    wispPack:{name:'떼거리',text:'망령 최대 4'},
    wispBite:{name:'물어뜯기',text:'망령 피해 +2'},
    wispVeil:{name:'망령 장막',text:'부를 때 보호막 4'},
  },
  spellEdge:{
    edgeSurge:{name:'룬 폭주',text:'연계 피해 +30%'},
    edgeShield:{name:'룬 갑주',text:'연계마다 보호막 +3'},
    edgeTwin:{name:'쌍검',text:'두 번 나눠 친다'},
  },
  counterCut:{
    deepParry:{name:'깊은 막기',text:'반격 6 → 10'},
    bleedCut:{name:'피 베기',text:'반격마다 체력 2'},
    swiftCut:{name:'빠른 베기',text:'피해 +40%, 반격 4'},
  },
  thornBash:{
    thornGrow:{name:'자라는 가시',text:'가시 +4'},
    thornBurst:{name:'가시 터뜨리기',text:'가시만큼 추가 피해, 가시 절반'},
    thornHide:{name:'가시 껍질',text:'보호막 4'},
  },
  chargeStrike:{
    heavyCharge:{name:'무거운 돌진',text:'피해 +30%'},
    stunCharge:{name:'들이받기',text:'세 번째마다 적 행동 1번 막음'},
    guardCharge:{name:'방패 돌진',text:'보호막 6'},
  },
  venomDart:{
    doubleDart:{name:'쌍침',text:'두 번 쏘고 독 +1'},
    numbDart:{name:'마비침',text:'적 약화 1'},
    deepVenom:{name:'맹독',text:'독 +2'},
  },
  deviceCommand:{
    fullBurst:{name:'일제 사격',text:'위력 180% → 230%'},
    selfRepair:{name:'자가 수리',text:'장치당 보호막 2'},
    autoBuild:{name:'자동 조립',text:'장치가 없으면 하나 설치'},
  },
  darkBolt:{
    deepHex:{name:'깊은 흑마',text:'저주 +1'},
    soulRend:{name:'영혼 찢기',text:'저주 중첩마다 피해 +2'},
    leech:{name:'흡혈 화살',text:'피해의 15% 회복'},
  },
  boneArmor:{
    thickBone:{name:'두꺼운 뼈',text:'보호막 30% → 45%'},
    shareAll:{name:'한 몸',text:'시체가 피해를 모두 나눠 받음'},
    mendArmor:{name:'되붙는 뼈',text:'시체 체력도 15% 회복'},
  },
  corpseBlast:{
    chainBlast:{name:'연쇄 폭발',text:'다음 시체도 절반 위력으로'},
    plagueBlast:{name:'역병 폭발',text:'저주 3 · 약화 2'},
    harvest:{name:'뼈 거두기',text:'터뜨린 피해의 20% 회복'},
  },
  wither:{
    deepKnot:{name:'깊은 매듭',text:'저주 +1'},
    choke:{name:'조이기',text:'저주 중첩마다 +2'},
    weakKnot:{name:'쇠약 매듭',text:'적을 2턴 쇠약'},
  },
  drainThread:{
    deepDrain:{name:'깊은 흡수',text:'흡수 +20%p'},
    bloodShield:{name:'피의 막',text:'회복 대신 보호막'},
    cursedThread:{name:'저주 실',text:'저주 2 · 흡수 −10%p'},
  },
  boneWisp:{
    pack:{name:'무리',text:'망령 두 기'},
    wailing:{name:'울부짖음',text:'적을 2턴 쇠약'},
    boneWall:{name:'뼈 방패',text:'망령마다 보호막 4'},
  },
  bloodPact:{
    noCost:{name:'대가 없는 서약',text:'체력 대가 없음 · 피해 −25%'},
    deepPact:{name:'피의 각인',text:'체력 6 · 저주 +2'},
    feast:{name:'피의 잔치',text:'쓰러뜨리면 체력 15'},
  },
  rot:{
    longRot:{name:'오래 가는 숨',text:'쇠약 4턴'},
    plague:{name:'역병',text:'쇠약 대신 저주 +2'},
    corrode:{name:'부식',text:'적 보호막·가시를 녹임'},
  },
  graveCall:{
    fullMend:{name:'완전한 부름',text:'시체 회복 80%'},
    boneSpear:{name:'뼈창',text:'시체마다 +60%'},
    wake:{name:'잠 깨우기',text:'시체가 곧장 한 번씩 공격'},
  },
  // 연금술사
  sparkcoil:{
    overcharge:{name:'과충전',text:'충전 3'},
    dualDip:{name:'이중 담금',text:'두 시약을 한 번에'},
    arc:{name:'전호',text:'충전 없이 +50%'},
  },
  deployTurret:{
    twinNest:{name:'쌍둥지',text:'장치 두 개'},
    armoredNest:{name:'장갑 둥지',text:'보호막 10'},
    primed:{name:'예열',text:'충전 2'},
  },
  toxicMist:{
    thickMist:{name:'짙은 안개',text:'독 +4 · 회피 없음'},
    veil:{name:'장막',text:'회피 5번 · 독 3'},
    caustic:{name:'부식 안개',text:'적 보호막·가시를 녹임'},
  },
  emberVial:{
    napalm:{name:'기름불',text:'잔불 9 · 독 없음'},
    venom:{name:'독병',text:'독 7 · 잔불 없음'},
    reagentVial:{name:'시약병',text:'시약도 묻힘'},
  },
  detonate:{
    relay:{name:'연쇄',text:'충전 절반을 남김'},
    cluster:{name:'산탄',text:'충전마다 한 번씩 타격'},
    shockwave:{name:'충격파',text:'충전 3 이상이면 적을 묶음'},
  },
  overclock:{
    redline:{name:'한계 돌파',text:'강화 5회 · 보호막 없음'},
    stable:{name:'안정 회로',text:'보호막 두 배 · 충전 1'},
    instant:{name:'즉시 가동',text:'장치가 곧장 한 번 쏜다'},
  },
};
// 2026-12-10 (user): branches and sigils are gone. Old saves keep the data, but it no longer changes anything.
export function branchOf(state,id){return null;}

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
export const hasSigil=(state,id)=>false;
export function sigilPool(state){return [];return Object.keys(SIGILS).filter(id=>!hasSigil(state,id)&&(!SIGILS[id].talent||SIGILS[id].talent===state.talent));}
