// 2026-12-30 (민건님 14:25 "길이 뻔히 선택 … 겨울의탑처럼", ONE HQ LOYOON RE-DESIGN v1·v1.2):
// the first spring's middle (nodes 2–5) is two real places instead of a fixed line of forks and fights.
// 그을린 둑길 (cobwebs, a mantis in its nest) and 무너진 수문 (a strong current, the trapped gatekeeper) lead to
// different obstacles, fights and a companion scene, and both reach the same 꽃뿔의 수호자.
// What the hero has learned decides how an obstacle can be met: fire burns the web, a barrier holds the current.
// Every build can pass either place by paying health or meeting a worse fight; spending a skill here costs the
// hourglass sand or the season's guards that the guardian fight would have used.
// The route only changes the guardian fight through what happened on the way (a scorched bloom, a gatekeeper who
// takes one late heavy blow); no choice is marked as the right one.
import { SKILLS, guardOf } from './skills.js';

export const ROUTE_NODES=[2,3,4,5];
export const ROUTE_COST={burnSand:4,cutHp:.1,shieldGuard:3,wadeHp:.12,ambush:1.2,flankHp:.85,flankBurn:4,helpedHp:.7,sideHeal:.1,scorchBurn:5,scorch:2};
// Fire: any held active skill drawn with the fire mark (파이어볼, 불씨 낙인, 시체 폭발, 불씨 약병 …) or the flame ward.
export function hasFire(state){
  if(state.build?.guardKind==='flameWard'||state.build?.guard==='flameWard')return true;
  return Object.keys(state.build?.actives||{}).some(id=>SKILLS[id]?.icon==='fire'&&!SKILLS[id]?.ultimate);
}
// A barrier: a defence that raises a ward or a shield (마력 장막, 버티기, 룬 방벽, 서리 갑옷, 불꽃 장막, 장치 방벽),
// or a held shield skill (보호막·방벽 기술).
export const BARRIER_GUARDS=['veil','hold','runeWard','frostArmor','flameWard','deviceWall'];
export function hasBarrier(state){
  const kind=state.build?.guardKind||guardOf(state)?.kind;
  if(BARRIER_GUARDS.includes(kind))return true;
  return Object.keys(state.build?.actives||{}).some(id=>id!=='guard'&&SKILLS[id]?.icon==='shield'&&!SKILLS[id]?.ultimate);
}
export const routeOn=state=>Boolean(state?.routes)&&state.stage===0&&(state.part||1)===1;
export const inRoute=state=>routeOn(state)&&ROUTE_NODES.includes(state.node);
function mix(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)%2;}
// Button order comes from the run, so the top button is never the same answer.
const ordered=(state,salt,list)=>mix(state.id+'|'+salt)?[...list].reverse():list;

const PLACES={
  dike:{label:'그을린 둑길로 간다',tip:'거미줄 · 숨은 적',result:'둑을 따라 걷는다. 지난 불에 검게 탄 갈대 사이로 하얀 거미줄이 길을 덮고 있다.'},
  sluice:{label:'무너진 수문으로 간다',tip:'거센 물살 · 갇힌 수문지기',result:'물소리를 따라 올라간다. 무너진 수문 틈으로 물이 쏟아지고, 부서진 들보에 누군가 매달려 있다.'},
};
const FORK_TEXT=['돌다리 위에서 리본을 맨 소녀가 물에 뜬 꽃잎을 건지고 있다. 나를 보더니 고개를 갸웃한다. “어디서 본 것 같은데.”','그녀가 강 위쪽을 가리킨다. “정원으로 가는 길은 둘이야. 그을린 둑길은 거미줄투성이고, 무너진 수문 쪽은 물살이 세. 수문지기 아저씨가 거기 갇혔대.”','리본 끝을 잘라 내 소매에 묶어 준다. “돌아오면 어느 길로 갔는지 말해 줘.”'];

function forkNode(state){
  return {type:'story',route:'fork',location:'낮은 돌다리',title:'두 갈래 길',background:'forest',scene:'scene-spring-bridge',portrait:'former-lover',routeScene:'fork',text:FORK_TEXT,
    choices:ordered(state,'fork',['dike','sluice']).map(place=>({...PLACES[place],routePlace:place}))};
}
function obstacleNode(state){
  const r=state.route,sand=state.supplies?.sand??0,guards=state.supplies?.guard??0,hp=state.player.maxHp;
  if(r.place==='dike'){
    const fire=hasFire(state),burn={routeWay:'burn',label:'불로 거미줄을 태운다',tip:fire?'모래 '+ROUTE_COST.burnSand+' · 지금 '+sand:'불 기술 없음',locked:!fire?'불 기술 없음':sand<ROUTE_COST.burnSand?'모래 부족':'',
      result:'불꽃이 거미줄을 타고 번진다. 그을린 둥지에서 덩굴사마귀가 굴러떨어진다. 옆으로 돌아 들어간다.'};
    if(fire&&sand<ROUTE_COST.burnSand)burn.tip='모래 '+ROUTE_COST.burnSand+' · 지금 '+sand;
    return {type:'story',route:'obstacle',location:'그을린 둑길',title:'거미줄이 덮은 둑',background:'forest',scene:'scene-spring-trail',routeScene:'web',
      text:['둑 위로 거미줄이 몇 겹이나 걸려 있다. 줄 사이로 초록 갈고리가 언뜻 보인다. 덩굴사마귀가 거미줄을 둥지 삼아 숨어 있다.'],
      choices:ordered(state,'dike',[burn,
        {routeWay:'cut',label:'거미줄을 베며 나아간다',tip:'체력 '+Math.round(hp*ROUTE_COST.cutHp),result:'끈적한 줄을 한 겹씩 끊어 낸다. 손등이 쓸리고 숨이 찬다. 마지막 줄 너머에서 사마귀가 몸을 일으킨다.'},
        {routeWay:'creep',label:'거미줄 밑으로 기어간다',tip:'소모 없음',result:'몸을 낮춰 줄 아래로 기어간다. 절반쯤 왔을 때 줄 하나가 팽팽하게 울린다.'}])};
  }
  const barrier=hasBarrier(state),shield={routeWay:'shield',label:'방어로 물살을 막으며 다가간다',tip:barrier?'방어 '+ROUTE_COST.shieldGuard+'회 · 지금 '+guards:'막는 방어 없음',locked:!barrier?'막는 방어 없음':guards<ROUTE_COST.shieldGuard?'방어 부족':'',
    result:'장막을 앞으로 펼쳐 물살을 가른다. 수문지기의 손을 붙잡아 둑 위로 끌어올렸다.'};
  return {type:'story',route:'obstacle',location:'무너진 수문',title:'물살 속의 수문지기',background:'forest',scene:'scene-spring-bridge',portrait:'road-warden',routeScene:'sluice',
    text:['수문이 반쯤 무너져 물이 쏟아진다. 부서진 들보에 수문지기가 매달려 있다. “거기 젊은이! 물살이 세서 못 나가겠네!”'],
    choices:ordered(state,'sluice',[shield,
      {routeWay:'wade',label:'맨몸으로 뛰어든다',tip:'체력 '+Math.round(hp*ROUTE_COST.wadeHp),result:'차가운 물에 뛰어든다. 몇 번 떠밀린 끝에 수문지기의 팔을 붙잡았다.'},
      {routeWay:'cross',label:'부서진 들보를 건너간다',tip:'소모 없음',result:'들보를 밟고 수문을 건넌다. 뒤에서 외치는 소리가 물소리에 묻힌다.'}])};
}
function middleNode(state){
  const r=state.route;
  if(r.place==='dike'){
    const at={burn:['그을린 둥지','그을린 사마귀가 비틀거리며 돌아선다. 내가 먼저 움직인다.'],cut:['거미줄 너머','거미줄 끝에서 덩굴사마귀가 갈고리를 든다.'],creep:['들킨 자리','거미줄이 흔들리자 덩굴사마귀가 먼저 덮쳐 온다.']}[r.way]||['거미줄 너머','덩굴사마귀가 갈고리를 든다.'];
    return {type:'battle',route:'fight',enemy:'vineMantis',background:'forest',location:'그을린 둑길',title:at[0],intro:at[1]};
  }
  if(r.way==='cross')return {type:'battle',route:'fight',enemy:'riverCrab',background:'forest',location:'수문 건너편',title:'수문 틈의 집게',intro:'물살에 젖은 발이 미끄럽다. 수문 틈에서 여울집게가 집게를 쳐든다.'};
  const ally=r.way==='shield';
  return {type:'story',route:'companion',location:'수문 위',title:'수문지기',background:'forest',scene:'scene-spring-bridge',portrait:'road-warden',routeScene:ally?'ally':'keeper',
    text:ally?['수문지기가 젖은 수염을 짜며 웃는다. “그 장막, 대단하던데. 정원 녀석이 반쯤 다치면 머리를 숙이고 크게 들이받지. 그때는 내가 수문판으로 받아 주겠네.”','“그 전에 이 수문부터 닫아야 해. 아래에 두꺼비가 들어앉았거든. 샛문으로 빠지는 길도 있고.”']
      :['수문지기가 기침을 하며 물을 토해 낸다. “고맙네. 몸이 말을 안 들어서 따라가지는 못하겠어.”','“아래에 두꺼비가 들어앉아 수문이 안 닫혀. 샛문으로 빠지는 길도 있고.”'],
    choices:ordered(state,'keeper',[
      {routeSide:true,label:'샛문으로 빠져나간다',tip:'다음 전투 없음',skip:1,reward:'item',result:'수문지기가 녹슨 샛문을 열어 준다. 물가를 따라 조용히 빠져나왔다.'},
      {routeHelp:true,label:'수문을 함께 닫는다',tip:'두꺼비와 싸운다',reward:'item',result:'수문지기가 수문판을 내려치자 놀란 두꺼비가 물 밖으로 튀어나온다.'}])};
}
function lastNode(state){
  const r=state.route;
  // The dike ends in the burnt reed bed: a fork (rest, a pick or the pedlar) instead of a second fight.
  if(r.place==='dike')return {type:'story',fork:true,route:'rest',location:'둑길 끝',title:'타 버린 갈대밭',background:'forest',scene:'scene-spring-event',text:[r.way==='burn'?'불이 지나간 갈대밭에 재가 내려앉아 있다. 아직 따뜻하다.':'둑 끝에 타 버린 갈대밭이 펼쳐진다. 거미줄 조각이 소매에 붙어 있다.']};
  return {type:'battle',route:'fight',enemy:'brookToad',background:'forest',location:'수문 아래',title:'수문을 막은 두꺼비',intro:r.helped?'수문지기가 수문판을 내려친다. 놀란 두꺼비가 물 밖으로 튀어나온다.':'수문 아래에서 개울독두꺼비가 볼을 부풀린다.'};
}
// The node a route run stands on (null when the run has no route here, so the chapter's own node shows).
export function routeNode(state){
  if(!inRoute(state))return null;
  if(state.node===2)return forkNode(state);
  if(!state.route?.place)return null;
  // The place keeps what the original forks gave (a pick after the obstacle, the gatekeeper's thanks), so a route
  // run grows as much as before: 그을린 둑길 leaves a burnt notebook in the nest, 무너진 수문 the sluice-house notes.
  if(state.node===3){const n=obstacleNode(state),reward='skill';return {...n,choices:n.choices.map(c=>({...c,reward}))};}
  if(!state.route.way)return null;
  if(state.node===4)return middleNode(state);
  return lastNode(state);
}
// A route choice: the place, then how the obstacle is met (its cost is paid here), then the gatekeeper's scene.
export function chooseRoute(state,choice,events){
  if(choice.locked)throw new Error(choice.locked);
  if(choice.routePlace){state.route={place:choice.routePlace};events.push({type:'route',place:choice.routePlace});return;}
  if(choice.routeWay){
    const way=choice.routeWay,p=state.player;state.route.way=way;
    if(way==='burn')state.supplies.sand=Math.max(0,state.supplies.sand-ROUTE_COST.burnSand);
    if(way==='shield')state.supplies.guard=Math.max(0,state.supplies.guard-ROUTE_COST.shieldGuard);
    const hurt=way==='cut'?Math.round(p.maxHp*ROUTE_COST.cutHp):way==='wade'?Math.round(p.maxHp*ROUTE_COST.wadeHp):0;
    if(hurt){p.hp=Math.max(1,p.hp-hurt);events.push({type:'hit',target:'player',amount:hurt,hp:p.hp});}
    if(way==='shield')state.route.ally=true;
    events.push({type:'routeWay',way});return;
  }
  if(choice.routeSide){state.route.side=true;const before=state.player.hp;state.player.hp=Math.min(state.player.maxHp,state.player.hp+Math.ceil(state.player.maxHp*ROUTE_COST.sideHeal));if(state.player.hp>before)events.push({type:'heal',amount:state.player.hp-before,hp:state.player.hp});return;}
  if(choice.routeHelp){state.route.helped=true;}
}
// A route fight starts as the way there left it: a scorched mantis caught from the side, an ambush under the web,
// a toad already struck by the gatekeeper's board.
export function routeBattleStart(state,b,attack,addBurn){
  if(!inRoute(state)||!state.route)return;
  const r=state.route;
  if(state.node===4&&r.place==='dike'&&r.way==='burn'){b.priority=1;b.hp=Math.round(b.maxHp*ROUTE_COST.flankHp);addBurn(b,ROUTE_COST.flankBurn);b.log.push('불길이 둥지를 훑고 지나갔다. 옆에서 먼저 친다.');}
  if(state.node===4&&r.place==='dike'&&r.way==='creep'){const hit=Math.max(1,Math.round(attack*ROUTE_COST.ambush));state.player.hp=Math.max(1,state.player.hp-hit);b.log.push('줄이 울리자 갈고리가 먼저 내리꽂혔다. 체력 -'+hit+'.');b.ambushed=hit;}
  if(state.node===5&&r.place==='sluice'&&r.helped){b.hp=Math.round(b.maxHp*ROUTE_COST.helpedHp);b.log.push('수문판에 맞은 두꺼비가 비틀거린다.');}
}
// What the road leaves for 꽃뿔의 수호자: a bloom scorched on the dike, a gatekeeper standing by.
export function routeBossStart(state,b,addBurn){
  if(!state.routes||state.stage!==0||!state.route)return;
  if(state.route.way==='burn'){b.scorch=ROUTE_COST.scorch;addBurn(b,ROUTE_COST.scorchBurn);b.log.push('둑길의 불씨가 정원까지 번졌다. 꽃잎 끝이 그을려 있다.');}
  if(state.route.ally){b.ally=1;b.log.push('수문지기가 수문판을 메고 정원 어귀에 선다.');}
}
export function validRoute(s){
  if(s.routes===undefined)return s.route===undefined;
  if(s.routes!==1)return false;
  if(s.route===undefined)return true;
  const r=s.route;if(!r||typeof r!=='object')return false;
  if(!['dike','sluice'].includes(r.place))return false;
  if(r.way!==undefined&&!(r.place==='dike'?['burn','cut','creep']:['shield','wade','cross']).includes(r.way))return false;
  for(const k of ['ally','side','helped'])if(r[k]!==undefined&&r[k]!==true)return false;
  return true;
}
