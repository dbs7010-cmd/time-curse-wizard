// One status dictionary for both sides. Every status is an icon and one number, and the hero
// and the enemy use the same names: a burning enemy and a burning hero both show 화상.
// Each talent leans on a few of them (TALENT_STATUSES); the rest still turn up from gear,
// common skills and enemy schools.
import { TALENT_RULES,stackName } from './combat-skills.js';

export const STATUSES={
  burn:   {name:'화상',  icon:'fire',  text:n=>'턴이 끝날 때 '+n+' 피해, 그 뒤 1 줄어든다'},
  toxin:  {name:'독',    icon:'leaf',  text:n=>'턴이 끝날 때 '+n+' 피해(연금술사는 힘의 40% 더), 그 뒤 1 줄어든다'},
  curse:  {name:'저주',  icon:'skull', text:n=>'턴이 끝날 때 '+n+' 피해, 2턴마다 1 줄어든다'},
  shield: {name:'보호막',icon:'shield',text:n=>'피해 '+n+'을 먼저 막는다'},
  armor:  {name:'방어',icon:'shield',text:n=>'타격마다 '+n+' 덜 받는다'},
  thorns: {name:'가시',  icon:'leaf',  text:n=>'맞을 때마다 '+n+' 되돌려 준다'},
  charge: {name:'충전',  icon:'spark', text:n=>'다 차면 다음 공격이 강해진다 ('+n+')'},
  link:   {name:'연계',  icon:'sword', text:()=>'검술과 마법을 번갈아 쓰면 다음 피해 +'+Math.round(TALENT_RULES.linkBoost*100)+'%'},
  weaken: {name:'약화',  icon:'wind',  text:n=>'주는 피해 −'+Math.round(TALENT_RULES.weaken*100)+'% · 공격 '+n+'번'},
  evade:  {name:'회피',  icon:'wind',  text:n=>'적의 공격 '+n+'번 동안 타격을 '+Math.round(TALENT_RULES.evadeChance*100)+'% 확률로 피한다'},
  reagent:{name:'시약',  icon:'drop',  text:n=>'폭발에 닿으면 함께 터진다 ('+n+')'},
  priority:{name:'선제', icon:'clock', text:()=>'다음 행동을 상대보다 먼저 한다'},
  chill:  {name:'냉기',  icon:'snow',  text:n=>n+'/5 · 5가 되면 얼어붙는다'},
  frozen: {name:'빙결',  icon:'snow',  text:n=>'얼어붙어 다음 행동을 못 한다 · 깨뜨리면 크게 들어간다 ('+n+')'},
  stack:  {name:'기세',  icon:'sword', text:n=>n+'/10 · 마무리 기술이 한꺼번에 쓴다'},
};
// The statuses each talent makes most often. Skills of one talent feed and spend the same ones.
export const TALENT_STATUSES={
  mage:['burn','charge'],
  spellblade:['link','thorns'],
  guardian:['shield','armor','thorns'],
  necromancer:['curse','weaken'],
  alchemist:['toxin','reagent','evade'],
};
const entry=(id,n,extra='')=>({id,n,name:STATUSES[id].name,icon:STATUSES[id].icon,label:STATUSES[id].name+' '+n+' · '+STATUSES[id].text(n)+extra});
const keep=list=>list.filter(Boolean);

// The enemy's statuses: what the hero put on it, and what its own school builds.
export function enemyStatuses(state){
  const b=state.battle;if(!b)return [];
  return keep([
    b.eThorns>0&&b.enemyShield>0&&entry('thorns',b.eThorns,' (보호막이 있는 동안)'),
    b.burnTurns>0&&b.burn>0&&entry('burn',b.burn),
    b.toxin>0&&entry('toxin',b.toxin),
    b.curse>0&&entry('curse',b.curse),
    b.weaken>0&&entry('weaken',b.weaken),
    (b.reagentA||b.reagentB)&&entry('reagent',(b.reagentA?1:0)+(b.reagentB?1:0),b.reagentA&&b.reagentB?' · 둘이면 다음 폭발 +'+Math.round(TALENT_RULES.reagentBurst*100)+'%':''),
    b.eCharge>0&&entry('charge',b.eCharge+'/3'),
    b.chill>0&&entry('chill',b.chill),
    b.frozen>0&&entry('frozen',b.frozen),
  ]);
}
// The hero's statuses, in the same words.
export function heroStatuses(state){
  const b=state.battle,p=state.player;if(!b)return [];
  const ember=b.poisonKind==='ember';
  return keep([
    b.shield>0&&entry('shield',b.shield),
    b.priority>0&&entry('priority',1),
    state.talent==='mage'&&{...entry('charge',(b.casts%3)+'/3'),name:'공명',label:'공명 '+(b.casts%3)+'/3 · 세 번째 공격 마법마다 피해가 크게 늘어난다'},
    b.arcane>0&&{...entry('charge',b.arcane),label:'충전 '+b.arcane+'/10 · 마력 방패와 비전 붕괴가 쓴다'},
    b.stack>0&&stackName(state)&&{...entry('stack',b.stack),name:stackName(state),label:stackName(state)+' '+b.stack+'/10 · 마무리 기술이 한꺼번에 쓴다'},
    state.talent==='spellblade'&&b.lastKind&&{...entry('link','↑'),label:'연계 · 다음 '+(b.lastKind==='blade'?'마법':'검술')+' 피해 +'+Math.round(TALENT_RULES.linkBoost*100)+'%'},
    state.talent==='alchemist'&&b.charges>0&&{...entry('charge',b.charges),label:'충전 '+b.charges+' · 장치가 한 번 쏠 때마다 1 쓴다'},
    b.evade>0&&entry('evade',b.evade),
    b.heroThorns>0&&entry('thorns',b.heroThorns),
    b.braced>0&&{id:'charge',n:'↑',name:'자세',icon:'shield',label:'맞받을 자세 · 다음 공격 +'+Math.round(b.braced*100)+'%'},
    b.stepBonus>0&&{id:'link',n:'↑',name:'흘려 베기',icon:'sword',label:'흘려 베기 · 다음 검술 +'+Math.round(b.stepBonus*100)+'%'},
    b.poison>0&&{...entry(ember?'burn':'toxin',b.poison),label:(ember?'화상 ':'독 ')+b.poison+' · 턴이 끝날 때 '+b.poison+' 피해, 그 뒤 1 줄어든다'},
    b.hex>0&&{...entry('curse',b.hex),label:'저주 '+b.hex+' · 턴이 끝날 때 '+b.hex+' 피해, 그 뒤 1 줄어든다'},
    b.eReagent>0&&entry('reagent',b.eReagent,' · 적의 폭발에 함께 터진다'),
  ]);
}
