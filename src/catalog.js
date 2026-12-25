// Prices (KRW) confirmed by the user on 2026-12-25 ("수정안대로 확정"): store prices follow 겨울의 탑's Korean shop,
// gem amounts are this game's own — see docs/PRICING.md. Product ids are unchanged (no store product exists yet).
// They are a plan, not a store listing: checkout shows the live store price only, and nothing
// here charges anyone. Prices sit on common Korean store price points.
export const PRODUCTS=[
  {id:'tcw.travel30',name:'계절 여행권',kind:'pass',days:30,gems:500,dailyGems:30,recommendedKRW:12900,description:'30일 동안 광고 없음 · 광고 없이 부활 · 새로고침 무료 · 바로 보석 500개 · 매일 보석 30개'},
  {id:'tcw.gems210',name:'작은 보석 주머니',kind:'gems',gems:200,bonus:0,recommendedKRW:1900},
  {id:'tcw.gems550',name:'푸른 보석 주머니',kind:'gems',gems:500,bonus:30,recommendedKRW:4900},
  {id:'tcw.gems2200',name:'숲빛 보석 상자',kind:'gems',gems:1900,bonus:250,recommendedKRW:19000},
  {id:'tcw.gems4600',name:'황동 보석 궤짝',kind:'gems',gems:3900,bonus:600,recommendedKRW:39000},
  {id:'tcw.gems12000',name:'별빛 보석 금고',kind:'gems',gems:9900,bonus:2100,recommendedKRW:99000},
];
// Gem prices inside the game (recommended). A refresh costs gems from the second season on;
// the first season is free and an active 계절 여행권 makes every refresh free.
// 2026-12-15 (user: 광고 보고 부활 두 번, 보석으로도): rising twice a run costs an ad or gems,
// the second time more. The pass covers both rises with no ad and no gems.
export const GEM_COSTS={refresh:20,talent:600,revive:[50,100]};
export const TALENT_KRW={guardian:5900,necromancer:5900,alchemist:5900};
export const DAILY_GEMS={amount:10,limit:15}; // 광고 한 번에 10개, 하루 15번까지 (2026-12-26 엉성이님 '15번으로해'; 12-15엔 5번)
// One paid talent each (TALENT_KRW). Store product ids; the server maps them to the talent.
export const TALENT_PRODUCTS=Object.entries(TALENT_KRW).map(([talent,krw])=>({id:'tcw.talent.'+talent,name:talent,kind:'talent',talent,recommendedKRW:krw}));
