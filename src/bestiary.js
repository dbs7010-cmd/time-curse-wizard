// Ordinary enemies of every season, one per drawn monster in art/b (spec/monster-assets.json).
// Each one has its own name, look, three actions and the prose tells the player reads.
// These creatures only appear from summer on, so their bases sit above the scripted first-spring
// enemies (about three to four actions per fight for a careful player). The numbers are bases; enemyStats() scales them per stage, and a
// returning season shows the same creature grown much stronger over the years.
//
// Behaviour archetypes keep the reading rules consistent:
//   brute   light hit · wind-up (shield) · heavy blow
//   swarm   three small hits · wind-up · heavy blow
//   storm   four small hits · wind-up · very heavy blow
//   venom   poisoning hit · heavy blow · two hits
//   leech   draining hit · poisoning hit · wind-up
//   shell   big shield wind-up · light hit · heavy blow that pierces shields
//   skirm   two hits · light hit · heavy blow with no wind-up
const ARCHETYPES = {
  brute: { hp: 57, attack: 11, moves: [{ multiplier: 1, hits: 1 }, { multiplier: 0, shield: 6, preparing: true }, { multiplier: 2, hits: 1, heavy: true }] },
  swarm: { hp: 52, attack: 10, moves: [{ multiplier: .55, hits: 3 }, { multiplier: 0, shield: 4, preparing: true }, { multiplier: 1.8, hits: 1, heavy: true }] },
  storm: { hp: 60, attack: 10, moves: [{ multiplier: .42, hits: 4 }, { multiplier: 0, shield: 6, preparing: true }, { multiplier: 2.1, hits: 1, heavy: true }] },
  venom: { hp: 70, attack: 12, moves: [{ multiplier: .7, hits: 1, poison: 2 }, { multiplier: 1.4, hits: 1, heavy: true }, { multiplier: .55, hits: 2 }] },
  leech: { hp: 68, attack: 12, moves: [{ multiplier: .9, hits: 1, drain: .5 }, { multiplier: .65, hits: 1, poison: 2 }, { multiplier: 0, shield: 5, preparing: true }] },
  shell: { hp: 60, attack: 10, moves: [{ multiplier: 0, shield: 14, preparing: true }, { multiplier: 1.1, hits: 1 }, { multiplier: 1.8, hits: 1, heavy: true, pierce: .15 }] },
  skirm: { hp: 52, attack: 11, moves: [{ multiplier: .55, hits: 2 }, { multiplier: .9, hits: 1 }, { multiplier: 1.7, hits: 1, heavy: true }] },
};

// [id, season, name, archetype, look, [[move name, tell] × 3]] — move order follows the archetype.
const ENTRIES = [
  ['briarHare', 'spring', '가시산토끼', 'skirm', '긴 잎 모양 귀와 가시 목깃을 세운 산토끼.', [['가시 발차기', '뒷발을 구르며 가시 목깃을 두 번 세운다.'], ['목깃 들이밀기', '고개를 숙여 가시 목깃을 들이민다.'], ['도약 박치기', '뒷다리에 한껏 힘을 싣고 몸을 크게 젖힌다.']]],
  ['petalMoth', 'spring', '꽃가루나방', 'leech', '연초록 꽃잎 날개를 펄럭이는 나방.', [['꿀 빨기', '말린 주둥이를 펴 생기를 빨아들이려 한다.'], ['꽃가루 뿌리기', '날개에서 탁한 꽃가루가 흩날린다.'], ['꽃잎 날개 접기', '꽃잎 날개를 몸에 두르고 웅크린다.']]],
  ['brookToad', 'spring', '개울독두꺼비', 'venom', '꽃 모양 독샘이 솟은 납작한 두꺼비.', [['독샘 분사', '독샘에서 탁한 점액이 부풀어 오른다.'], ['몸통 내려찍기', '온몸을 부풀려 높이 뛰어오를 기세다.'], ['혀 채기', '긴 혀를 두 번 날름거린다.']]],
  ['mossBoar', 'spring', '새싹멧돼지', 'brute', '이끼 덮인 등과 양옆 엄니의 멧돼지.', [['엄니 긋기', '엄니로 땅을 가볍게 긁는다.'], ['이끼 등 세우기', '등의 이끼를 부풀리며 몸을 웅크린다.'], ['새싹 돌진', '앞발로 땅을 차며 온몸을 앞으로 기울인다.']]],
  ['seedBeetle', 'spring', '씨앗투구벌레', 'shell', '씨앗 껍질 갑각과 갈라진 나무 뿔의 벌레.', [['껍질 닫기', '씨앗 껍질 갑각을 겹겹이 포개며 웅크린다.'], ['나무뿔 찌르기', '갈라진 나무 뿔을 앞으로 내민다.'], ['나무뿔 꿰뚫기', '뿔 끝을 송곳처럼 모아 온몸으로 밀어붙일 기세다.']]],
  ['willowOwl', 'spring', '버들올빼미', 'swarm', '버들잎 귀깃과 회녹색 날개의 올빼미.', [['버들깃 비', '버들잎 깃털 여러 장이 잇달아 곤두선다.'], ['버들 날개 감싸기', '겹친 날개를 몸에 두르고 웅크린다.'], ['버들 급강하', '날개를 크게 펼치고 높이 떠오른다. 온몸이 팽팽하다.']]],
  ['vineMantis', 'spring', '덩굴사마귀', 'skirm', '덩굴 더듬이와 갈고리 앞발의 사마귀.', [['쌍갈고리', '갈고리 앞발 두 개를 엇갈려 든다.'], ['덩굴 채찍', '덩굴 더듬이를 한 번 휘두른다.'], ['갈고리 내려베기', '앞발을 한껏 치켜들고 몸을 크게 뒤로 젖힌다.']]],
  ['budTortoise', 'spring', '꽃봉오리거북', 'shell', '등에 꽃봉오리 갑각을 얹은 거북.', [['봉오리 닫기', '등의 꽃봉오리를 오므리며 몸을 웅크린다.'], ['부리 물기', '단단한 부리를 천천히 벌린다.'], ['봉오리 터뜨리기', '꽃봉오리가 송곳처럼 곤두선다. 온 힘을 모아 터뜨릴 기세다.']]],

  ['sunscaleLizard', 'summer', '해비늘도마뱀', 'skirm', '호박색 등돛과 녹색 비늘의 도마뱀.', [['꼬리 후리기', '꼬리를 두 번 좌우로 흔든다.'], ['비늘 할퀴기', '앞발 발톱을 세운다.'], ['등돛 열기', '등돛을 한껏 펼쳐 햇빛을 온몸으로 모은다.']]],
  ['stormBeetle', 'summer', '뇌우장수벌레', 'storm', '푸른 전기 마디와 갈라진 뿔의 장수벌레.', [['전기 마디', '푸른 전기가 마디마다 잇달아 튄다.'], ['번개 모으기', '뿔 사이에 번개를 모으며 웅크린다.'], ['뇌격 돌진', '온몸에 전기가 차오른다. 뿔을 낮추고 크게 물러선다.']]],
  ['emberWasp', 'summer', '불씨말벌', 'venom', '연기색 날개와 달아오른 배의 말벌.', [['독침 겨누기', '달아오른 배 끝에서 탁한 독이 맺힌다.'], ['불씨 돌격', '날개를 한껏 떨며 온몸이 붉게 달아오른다.'], ['두 번 쏘기', '독침을 두 번 까딱인다.']]],
  ['reedSerpent', 'summer', '갈대독사', 'venom', '갈대 볏과 초록 줄무늬 비늘의 독사.', [['갈대 독니', '갈대 볏을 세우며 탁한 독니를 드러낸다.'], ['휘감아 조이기', '몸을 크게 휘어 온 힘을 모은다.'], ['연속 물기', '고개를 두 번 빠르게 내민다.']]],
  ['sailfinBat', 'summer', '돛날개박쥐', 'leech', '짙은 청록 돛날개와 호박색 눈의 박쥐.', [['피 빨기', '돛날개를 펼치며 생기를 빨아들이려 한다.'], ['썩은 날숨', '썩은 냄새의 탁한 숨을 내뱉으려 한다.'], ['돛날개 감기', '돛날개를 몸에 두르고 거꾸로 웅크린다.']]],
  ['riverCrab', 'summer', '여울집게', 'shell', '둥근 돌 갑각과 큰 청록 집게의 게.', [['돌 갑각 닫기', '돌 갑각 안으로 다리를 포개 웅크린다.'], ['집게 찝기', '청록 집게 하나를 벌린다.'], ['집게 꿰뚫기', '큰 집게를 송곳처럼 모아 온몸으로 당긴다.']]],
  ['mireCrocodile', 'summer', '늪가시악어', 'brute', '이끼 낀 등능선과 쐐기 턱의 악어.', [['꼬리 물치기', '꼬리로 물을 가볍게 친다.'], ['늪에 잠기기', '늪물에 몸을 웅크리고 눈만 내민다.'], ['쐐기턱 물어뜯기', '쐐기 턱을 크게 벌린다. 온몸이 팽팽하다.']]],
  ['thunderMacaque', 'summer', '번개원숭이', 'skirm', '노란 갈래 수염과 짙은 털의 원숭이.', [['양손 할퀴기', '두 손을 번갈아 휘두를 듯 몸을 흔든다.'], ['돌 던지기', '작은 돌을 집어 든다.'], ['번개 내려치기', '갈래 수염이 번쩍인다. 두 팔을 한껏 치켜든다.']]],
  ['lotusHydra', 'summer', '연꽃히드라', 'storm', '두 머리와 연꽃 목지느러미의 수룡.', [['여러 갈래 물줄기', '두 머리가 여러 갈래 물을 잇달아 뿜을 듯 고개를 젓는다.'], ['연꽃 펼치기', '목지느러미를 몸에 두르며 웅크린다.'], ['쌍두 물기', '두 머리를 크게 뒤로 젖힌다. 온몸이 팽팽하다.']]],

  ['leafMantis', 'autumn', '낙엽칼사마귀', 'skirm', '마른 붉은 낙엽 칼날을 세운 사마귀.', [['낙엽 쌍칼', '낙엽 칼날 두 개를 엇갈려 세운다.'], ['칼날 긋기', '붉은 칼날 하나를 가볍게 든다.'], ['대각 베기', '칼날을 한껏 치켜들고 몸을 크게 젖힌다.']]],
  ['lanternFox', 'autumn', '등불여우', 'leech', '호박색 등불 목주머니와 검은 잎귀의 여우.', [['등불 빨아들이기', '목주머니 등불이 깜박이며 생기를 빨아들이려 한다.'], ['도깨비불', '등불에서 탁한 연기가 피어오른다.'], ['꼬리 감기', '꼬리를 몸에 두르고 웅크린다.']]],
  ['harvestScarecrow', 'autumn', '수확허수아비', 'brute', '씨앗자루 머리와 굽은 낫팔의 허수아비.', [['짚단 휘두르기', '짚 팔을 가볍게 흔든다.'], ['씨앗 모으기', '씨앗자루에 씨앗을 모으며 웅크린다.'], ['낫팔 내려치기', '굽은 낫팔을 크게 뒤로 젖힌다. 온몸이 팽팽하다.']]],
  ['rustBoar', 'autumn', '단풍엄니멧돼지', 'brute', '단풍 이마 판과 긴 엄니의 구릿빛 멧돼지.', [['엄니 걸기', '구릿빛 엄니를 가볍게 치켜든다.'], ['이마판 숙이기', '단풍 이마판을 숙이고 몸을 웅크린다.'], ['단풍 돌진', '앞발로 땅을 차며 온몸을 앞으로 기울인다.']]],
  ['hollowCrow', 'autumn', '빈눈까마귀', 'swarm', '상아색 눈 고리와 붉은 날개 끝의 까마귀.', [['연속 쪼기', '부리를 여러 번 잇달아 까딱인다.'], ['붉은 날개 접기', '붉은 날개 끝을 몸에 두르고 웅크린다.'], ['급강하 쪼기', '날개를 크게 펼치고 높이 솟구친다. 온몸이 팽팽하다.']]],
  ['seedCrab', 'autumn', '밤송이집게', 'shell', '밤송이 가시 갑각과 잎 집게의 게.', [['밤송이 말기', '밤송이 갑각 안으로 다리를 포개 웅크린다.'], ['잎 집게', '잎 모양 집게를 벌린다.'], ['가시 구르기', '밤송이 가시를 송곳처럼 곤두세우고 온몸으로 굴러올 기세다.']]],
  ['myceliumBear', 'autumn', '균사등곰', 'venom', '어깨에 선반버섯이 돋은 검은 곰.', [['포자 털기', '어깨 버섯에서 탁한 포자가 쏟아진다.'], ['앞발 내려찍기', '두 앞발을 한껏 치켜들고 온 무게를 싣는다.'], ['번갈아 할퀴기', '앞발 두 개를 번갈아 든다.']]],

  ['rimeWolf', 'winter', '서리갈기늑대', 'skirm', '푸른 얼음 갈기와 검은 주둥이의 늑대.', [['이빨 부딪치기', '얼음 갈기를 세우고 이빨을 두 번 부딪친다.'], ['발톱 긋기', '앞발을 가볍게 든다.'], ['도약 물기', '몸을 낮추고 뒷다리에 한껏 힘을 싣는다. 온몸이 팽팽하다.']]],
  ['snowLynx', 'winter', '설원스라소니', 'skirm', '긴 검은 귀깃과 수정 뺨털의 스라소니.', [['쌍발톱', '양 앞발 발톱 두 개를 세운다.'], ['꼬리 치기', '긴 꼬리를 한 번 흔든다.'], ['눈속 기습', '귀깃을 눕히고 온몸을 활처럼 크게 당긴다.']]],
  ['iceGolem', 'winter', '빙핵골렘', 'shell', '돌 어깨와 청록 가슴 핵의 얼음 골렘.', [['핵 봉인', '얼음 판을 겹겹이 포개며 핵을 감싸고 웅크린다.'], ['얼음 주먹', '돌 어깨를 천천히 돌린다.'], ['핵 광선', '가슴 핵이 송곳처럼 빛을 모은다. 온 힘을 모아 뚫을 기세다.']]],
  ['blackIceSpider', 'winter', '흑빙거미', 'storm', '여덟 수정 다리와 청록 눈 무리의 거미.', [['수정 다리 찌르기', '여덟 다리가 잇달아 여러 번 땅을 두드린다.'], ['흑빙 거미줄', '흑빙 거미줄을 몸에 두르며 웅크린다.'], ['독니 꽂기', '몸을 크게 뒤로 젖히고 독니를 한껏 드러낸다.']]],
  ['frostWight', 'winter', '눈보라망령', 'leech', '얼음 가면과 찢어진 망토의 망령.', [['체온 빨기', '얼음 가면 아래로 온기를 빨아들이려 한다.'], ['썩은 냉기', '찢어진 망토에서 탁한 냉기가 새어 나온다.'], ['눈보라 망토', '망토를 몸에 두르고 웅크린다.']]],
  ['glacierWorm', 'winter', '빙하굴벌레', 'brute', '고리 모양 수정 턱의 얼음 굴벌레.', [['턱 물기', '수정 턱을 조금 벌린다.'], ['굴 파기', '눈 속으로 몸을 말아 웅크린다.'], ['솟구치기', '온몸을 땅속에서 크게 들어 올릴 기세다.']]],
  ['paleElk', 'winter', '빙각설수', 'brute', '수정 가지뿔이 달린 곰 체형의 설수.', [['가지뿔 흔들기', '수정 가지뿔을 가볍게 흔든다.'], ['어깨 웅크리기', '두꺼운 어깨를 웅크리며 숨을 모은다.'], ['가지뿔 들이받기', '가지뿔을 낮추고 온몸의 무게를 싣는다.']]],
  ['crystalTortoise', 'winter', '수정등거북', 'shell', '평평한 수정 등껍질과 어두운 부리의 거북.', [['수정 껍질', '등껍질 안으로 머리를 포개 웅크린다.'], ['부리 쪼기', '어두운 부리를 내민다.'], ['수정 가시', '등껍질 수정이 송곳처럼 곤두선다. 온 힘을 모은다.']]],
  ['snowOwl', 'winter', '눈칼올빼미', 'swarm', '검은 눈가와 얼음 날개깃의 흰 올빼미.', [['얼어붙은 깃', '날개깃 여러 장이 잇달아 얼어붙는다.'], ['흰 날개 감싸기', '흰 날개를 몸에 두르고 웅크린다.'], ['눈칼 급강하', '날개를 크게 펼치고 높이 솟구친다. 온몸이 팽팽하다.']]],
  ['shardHare', 'winter', '얼음귀산토끼', 'skirm', '갈라진 수정 귀와 날카로운 얼굴의 산토끼.', [['뒷발 구르기', '뒷발을 두 번 구른다.'], ['수정귀 베기', '갈라진 수정 귀를 세운다.'], ['수정 돌진', '뒷다리에 한껏 힘을 싣고 몸을 크게 젖힌다.']]],
];

export const BESTIARY = Object.fromEntries(ENTRIES.map(([id, season, name, archetype, description, moves]) => {
  const base = ARCHETYPES[archetype];
  return [id, { name, season, archetype, description, sprite: 1, hp: base.hp, attack: base.attack,
    pattern: base.moves.map((move, i) => ({ ...move, name: moves[i][0], tell: moves[i][1] })) }];
}));

// Every season fights its own ten creatures; the six original kinds now live in their own season.
export const SEASON_ROSTERS = {
  spring: ['thorn', 'needleRoot', 'briarHare', 'petalMoth', 'brookToad', 'mossBoar', 'seedBeetle', 'willowOwl', 'vineMantis', 'budTortoise'],
  summer: ['leechSpore', 'sunscaleLizard', 'stormBeetle', 'emberWasp', 'reedSerpent', 'sailfinBat', 'riverCrab', 'mireCrocodile', 'thunderMacaque', 'lotusHydra'],
  autumn: ['huskRoot', 'mushroom', 'dartSpore', 'leafMantis', 'lanternFox', 'harvestScarecrow', 'rustBoar', 'hollowCrow', 'seedCrab', 'myceliumBear'],
  winter: ['rimeWolf', 'snowLynx', 'iceGolem', 'blackIceSpider', 'frostWight', 'glacierWorm', 'paleElk', 'crystalTortoise', 'snowOwl', 'shardHare'],
};
