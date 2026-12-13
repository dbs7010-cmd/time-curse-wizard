// Recommended prices (KRW), chosen by Claude at the user's request on 2026-12-08 — see docs/PRICING.md.
// They are a plan, not a store listing: checkout shows the live store price only, and nothing
// here charges anyone. Prices sit on common Korean store price points.
export const PRODUCTS=[
  {id:'tcw.travel30',name:'계절 여행권',kind:'pass',days:30,gems:300,dailyGems:30,recommendedKRW:5900,description:'30일 동안 보상 새로고침 무료 · 바로 보석 300개 · 매일 보석 30개'},
  {id:'tcw.gems210',name:'작은 보석 주머니',kind:'gems',gems:200,bonus:0,recommendedKRW:1900},
  {id:'tcw.gems550',name:'푸른 보석 주머니',kind:'gems',gems:500,bonus:50,recommendedKRW:4900},
  {id:'tcw.gems2200',name:'숲빛 보석 상자',kind:'gems',gems:1000,bonus:200,recommendedKRW:9900},
  {id:'tcw.gems4600',name:'황동 보석 궤짝',kind:'gems',gems:2500,bonus:600,recommendedKRW:24000},
  {id:'tcw.gems12000',name:'별빛 보석 금고',kind:'gems',gems:5000,bonus:1500,recommendedKRW:49000},
  {id:'tcw.talents3',name:'세 재능 묶음',kind:'talents',talents:['guardian','necromancer','alchemist'],recommendedKRW:9900,description:'수호자·네크로맨서·연금술사를 한 번에'},
];
// Gem prices inside the game (recommended). A refresh costs gems from the second season on;
// the first season is free and an active 계절 여행권 makes every refresh free.
export const GEM_COSTS={refresh:20,talent:600};
export const TALENT_KRW={guardian:3900,necromancer:3900,alchemist:3900};
export const DAILY_GEMS={amount:10,limit:null}; // Footage shows 12 remaining, not a proven global daily cap.
// One paid talent each (TALENT_KRW). Store product ids; the server maps them to the talent.
export const TALENT_PRODUCTS=Object.entries(TALENT_KRW).map(([talent,krw])=>({id:'tcw.talent.'+talent,name:talent,kind:'talent',talent,recommendedKRW:krw}));
