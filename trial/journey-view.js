import { attackOf, defenseOf } from '../src/combat-skills.js';
import { SKILLS, TALENTS, skillSummary, gradeName, tomeInfo, gradeWord, ROLE_NAMES, legendName, ACTIVE_LIMIT, guardOf, stanceOf, talentOf, passiveBrief } from '../src/skills.js';
import { chapter, currentNode, primarySkill, TALENT_FADE, partOf, lastStage } from '../src/engine.js';
import { CHAPTERS, SEASONS, DIFFICULTIES, DEFAULT_DIFFICULTY, PART_ONE_TOP, PART_TWO_LEVELS, ENDING, ENDING_ONE, ENDING_STAY, ENDING_CHOICES, REWARDS, SEASON_ENDS, SEASON_RULES, OMENS } from '../src/content.js';
import { sandMax } from '../src/resources.js';
import { springStory, roadOrder } from './journey.js';
import { buildOverview, EQUIPMENT, BATTLE_SHARDS } from '../src/builds.js';
import { combosOf, hasCombo, COMBO_LEVEL } from '../src/combos.js';
import { typewriter } from './typewriter.js';
import { portraitUrl } from './b-art.js';
import { PROLOGUE } from './prologue.js';
import { BRANCHES } from '../src/branches.js';
import { earned, achievement, ACHIEVEMENTS } from '../src/achievements.js';
import { recordScore } from './scores.js';
import { emptyProgress, reached, CLEARS_KEY as CLEAR_KEY, BADGES_KEY as ACH_KEY, CLEARS2_KEY as PART_TWO_KEY, SCORES_KEY } from '../src/progress.js';

// Endings reached on this device, per talent and difficulty (no effect on the next run).
// Endings the signed-in account holds on the server (src/progress.js); empty when signed out.
let accountProgress=emptyProgress();
export function useAccountProgress(progress){accountProgress=progress||emptyProgress();}
// 2026-12-31 (민건님 15:39): an ending reached while signed in is written under that account's name and opens levels for
// that account alone. The older nameless records stay as they are: whose they are cannot be told, so they are never moved,
// renamed or erased, and (17:06) an account is not shown them or given their levels. Without an account (the web) they are used.
let recordOwner=()=>null;
const ownRecord=base=>recordOwner()?base+':'+recordOwner():base;
export const ACCOUNT_RECORDS=[CLEAR_KEY,ACH_KEY,PART_TWO_KEY,SCORES_KEY];
const readJson=(key,empty)=>{try{return JSON.parse(localStorage.getItem(key)||empty);}catch{return JSON.parse(empty);}};
const anyAt=(key,level)=>Object.entries(readJson(key,'{}')||{}).some(([k,v])=>Number(k.split(':')[1])===level&&(v?.count||0)>0);
// Part 2 (the road back to the tower) opens once any talent has cleared 종말 (the last level).
export function partTwoOpen(){return clearedAt(PART_ONE_TOP,1);}
// Any talent's ending at this difficulty, in this story.
function clearedAt(level,story=1){if(reached(accountProgress,level,story))return true;if(anyAt(ownRecord(story===2?PART_TWO_KEY:CLEAR_KEY),level))return true;
  // Levels open in order: an account's higher ending stands for the ones below, a second-story one for its 종말 (as in reached()).
  if(recordOwner()&&[4,5,6].some(n=>n>level&&anyAt(ownRecord(story===2?PART_TWO_KEY:CLEAR_KEY),n)))return true;
  return story===1&&Boolean(recordOwner())&&PART_TWO_LEVELS.some(n=>anyAt(ownRecord(PART_TWO_KEY),n));}
// 2026-12-15 (user): 쉬움~어려움 are open from the start; 악몽 and 종말 open one by one, each after
// the level below it is cleared. The second story has only 종말 and 극악; 극악 after its 종말.
export function levelsFor(story){
  if(story===2)return PART_TWO_LEVELS.map((n,i)=>({n,open:i===0||clearedAt(PART_TWO_LEVELS[i-1],2)}));
  return Array.from({length:PART_ONE_TOP},(_,i)=>i+1).map(n=>({n,open:n<=3||clearedAt(n-1,1)}));
}
function recordPartTwo(state){
  const file=ownRecord(PART_TWO_KEY);
  try{const all=JSON.parse(localStorage.getItem(file)||'{}'),key=state.talent+':'+state.difficulty,entry=all[key]||{count:0,last:''};
    if(entry.last!==state.id){entry.count=nextCount(entry,accountProgress.clears2[key]);entry.last=state.id;all[key]=entry;localStorage.setItem(file,JSON.stringify(all));}
    return {count:Math.max(entry.count,accountProgress.clears2[key]||0),fresh:[]};}catch{return {count:1,fresh:[]};}
}
// The account may hold endings from another device: count on from there. A nameless record counts only itself, as before.
const nextCount=(entry,known=0)=>(recordOwner()?Math.max(entry.count,known):entry.count)+1;
function recordClear(state){
  if(partOf(state)===2)return recordPartTwo(state);
  const file=ownRecord(CLEAR_KEY),badges=ownRecord(ACH_KEY);
  try{const all=JSON.parse(localStorage.getItem(file)||'{}'),key=state.talent+':'+state.difficulty;
    const entry=all[key]||{count:0,last:''};let fresh=[];
    if(entry.last!==state.id){entry.count=nextCount(entry,accountProgress.clears[key]);entry.last=state.id;all[key]=entry;localStorage.setItem(file,JSON.stringify(all));
      const held=JSON.parse(localStorage.getItem(badges)||'[]'),counts=recordOwner()?{...accountProgress.clears}:{};for(const [k,v] of Object.entries(all))counts[k]=Math.max(counts[k]||0,v.count||0);
      fresh=earned(counts).filter(id=>!held.includes(id));localStorage.setItem(badges,JSON.stringify([...held,...fresh]));
      // What the account already holds is not shown as new.
      fresh=fresh.filter(id=>!accountProgress.achievements.includes(id));
      try{sessionStorage.setItem('tcw.fresh-ach',JSON.stringify({id:state.id,fresh}));}catch{}}
    else{try{const kept=JSON.parse(sessionStorage.getItem('tcw.fresh-ach')||'null');if(kept?.id===state.id)fresh=kept.fresh;}catch{}}
    return {count:Math.max(entry.count,accountProgress.clears[key]||0),fresh};}catch{return {count:1,fresh:[]};}
}
export function heldAchievements(){return [...new Set([...readJson(ownRecord(ACH_KEY),'[]'),...accountProgress.achievements])];}
// 2026-12-29 (user: 봄은 장소가 아닌데): the road goes to a place. 로 after a vowel or ㄹ, else 으로.
const toPlace=place=>{const c=place.charCodeAt(place.length-1)-0xAC00,jong=c>=0&&c<11172?c%28:0;return place+(jong===0||jong===8?'로':'으로');};
// 2026-12-31 (민건님 18:41: 선택 결과가 눈에 읽히게): the two roads bring different things, and nothing on the screen said so. A few
// words say what kind; what exactly comes is still seen only after the pick.
const FORK_TIPS={skill:()=>'기술이 잘 나오는 길',ability:()=>'물품이 잘 나오는 길',shard:()=>'시간의 조각',shop:s=>'행상 · 은화 '+s.player.coins};
export function createJourneyViews({owner=()=>null,lastScore=()=>null,lastRecap=()=>null,h,icon,button,getState,isBusy,start,resume,other=()=>null,resumeOther=()=>{},dispatch,restart,toTitle=()=>{},unlocked=()=>['mage','spellblade'],openShop=()=>{},signIn=null,claimClear=null,skillArt=()=>null,rerender=()=>{},heroArt=()=>'',showHero=()=>{},showPrologue=()=>{},tick=()=>{},reduced=()=>false,repaint=()=>{}}) {
  recordOwner=owner;
  // The epilogue is read one line at a time, like the prologue; app.js paints each line's scene.
  let endPage=0;
  // Spellbooks at a season's end: pick one (raise or learn at its grade, or fuse an epic), or leave.
  let tomeKey='',pick=null,replace='',legend='',level=null;
  function tomes(view,state){
    if(!state.tomes||state.tomes.taken||!state.tomes.offers.length)return;
    const key=state.tomes.offers.join('|');if(key!==tomeKey){tomeKey=key;pick=null;replace='';legend='';}
    const grid=h('div','tome-options');grid.setAttribute('aria-label','마법서');
    state.tomes.offers.forEach((id,index)=>{
      const info=tomeInfo(state,id);if(!info)return;
      const needsMore=info.type==='fusion'||(info.type==='tome'&&!info.level&&info.skill!=='guard'&&Object.keys(state.build.actives).length>=ACTIVE_LIMIT);
      const card=button('','tome-option',()=>{if(!needsMore){dispatch({type:'tome',index});return;}if(pick!==index){replace='';legend='';}pick=index;rerender();});
      card.dataset.grade=String(info.type==='fusion'?5:info.next);card.setAttribute('aria-pressed',String(pick===index));card.disabled=isBusy();
      const art=skillArt(info.skill)||icon(info.icon||'star');
      card.append(h('small','tome-grade',info.type==='fusion'?'레전더리 마법서':gradeWord(state,info.next)+' 마법서'),art,h('strong','',info.skill==='guard'?guardOf(state).name:info.title.replace(/ 합성$/,'')),h('small','tome-note',info.type==='fusion'?'합성':info.level?gradeWord(state,info.level)+' → '+gradeWord(state,info.next):ROLE_NAMES[info.role]+(info.foreign?' · '+info.foreign:'')));
      grid.append(card);
    });
    view.append(grid);
    const chosen=pick===null?null:tomeInfo(state,state.tomes.offers[pick]);
    if(chosen?.type==='fusion'){
      const forms=h('div','legend-forms');
      chosen.options.forEach((option,i)=>{const b=button('','legend-form',()=>{legend=String(i);rerender();});b.setAttribute('aria-pressed',String(legend===String(i)));b.disabled=isBusy();b.append(h('strong','',legendName(chosen.skill,option.key)),h('small','',option.text));forms.append(b);});
      view.append(forms);
    }
    const full=chosen?.type==='tome'&&!chosen.level&&chosen.skill!=='guard'&&Object.keys(state.build.actives).length>=ACTIVE_LIMIT;
    if(full){
      const list=h('div','replace-list');list.setAttribute('role','radiogroup');list.setAttribute('aria-label','바꿀 기술');list.append(h('p','replace-note','내려놓을 기술 선택'));
      for(const id of Object.keys(state.build.actives).filter(id=>id!==primarySkill(state))){const b=button('','replace-option',()=>{replace=id;rerender();});b.setAttribute('aria-pressed',String(replace===id));b.disabled=isBusy();b.append(skillArt(id)||icon(SKILLS[id].icon||'spark'),h('span','',SKILLS[id].name));list.append(b);}
      view.append(list);
    }
    const take=button(chosen?.type==='fusion'?'합성':'가져가기','primary',()=>dispatch({type:'tome',index:pick,...(chosen?.type==='fusion'?{legend:Number(legend)}:{}),...(replace?{replace}:{})}));
    take.dataset.tome='take';take.disabled=isBusy()||pick===null||(chosen?.type==='fusion'&&legend==='')||(full&&!replace);if(pick!==null)view.append(take);
  }
  function effects(values={}){
    const list=h('span','choice-effects');
    const names={heal:['heart','회복'],damage:['heart','체력'],potions:['potion','약초'],armor:['shield','방어'],coins:['coin','은화'],maxHp:['heart','최대'],power:['spark','마력'],maxMana:['shield','방어 한도'],fireball:['spark','기본 피해']};
    for(const [key,value] of Object.entries(values)){
      if(!names[key])continue;const [symbol,label]=names[key],item=h('span','choice-effect');
      const amount=key==='damage'?-value:key==='fireball'?3:value;
      item.append(icon(symbol),h('span','',label+' '+(amount>0?'+':'')+amount));list.append(item);
    }
    if(values.refill){const item=h('span','choice-effect');item.append(icon('clock'),h('span','','기술·방어 보충'));list.append(item);}
    return list;
  }
  // 2026-12-15 (user: 프롤로그 화면 터치로 다음): a tap anywhere on the screen (the painting too)
  // turns the page of the prologue and the epilogue; buttons and open windows keep their own taps.
  let pageTap=null;
  document.addEventListener('click',event=>{const tap=pageTap;if(!tap||!tap.body.isConnected){pageTap=null;return;}
    if(event.target.closest('button,a,input,dialog,[role="dialog"],#tabbar,.modal'))return;
    // 2026-12-16 (user): the left third of the screen turns back, the rest turns forward.
    if(tap.back&&event.clientX<innerWidth*.33){tap.back();return;}tap.advance();});
  // Start flow, one page each: title → character (portrait) → difficulty → the first spring.
  let step='title',talent='mage',page=0,part=1;
  const TALENT_ORDER=['mage','spellblade','guardian','necromancer','alchemist'],isFree=id=>unlocked().includes(id);
  function menu(panel){
    // Prologue arrows and skip live on <body> (the panel's transform would trap position:fixed).
    for(const e of document.querySelectorAll('.prologue-ctl'))e.remove();
    const state=getState(),view=h('section','journey-menu');view.dataset.step=step;
    const lastPage=PROLOGUE(talent).length-1;showHero(step==='talent'?talent:null,step==='talent'&&!isFree(talent));showPrologue(step,page);
    if(step==='title'){
      // App builds: Google (and on iPhone, Apple) sign-in comes first, so the journey can be restored.
      if(signIn?.needed()){
        const providers=signIn.platform==='ios'?[['apple','Apple로 계속'],['google','Google로 계속']]:[['google','Google로 계속']];
        for(const [id,label] of providers){const b=button(label,id===providers[0][0]?'primary':'secondary-button',()=>signIn.go(id));b.dataset.signin=id;b.disabled=isBusy();view.append(b);}
        if(signIn.message())view.append(h('p','menu-save',signIn.message()));
        panel.append(view);return;
      }
      if(signIn?.pending?.()){view.append(h('p','menu-save','저장을 확인하는 중…'));panel.append(view);return;}
      const where=s=>TALENTS[s.talent].name+' · '+(DIFFICULTIES[s.difficulty]?.name||'보통')+' · '+(s.scene==='chapter'?SEASONS[chapter(s).season].book:s.scene==='death'?'첫 번째 봄으로 회귀':currentNode(s).location);
      if(state){
        const continued=button('이어 걷기','primary',resume);continued.id='resume-journey';continued.disabled=isBusy();
        view.append(continued,h('p','menu-save',where(state)));
      }
      {const late=other();if(late){const b=button('계정에 있던 여정','secondary-button',resumeOther);b.id='resume-other';b.disabled=isBusy();view.append(b,h('p','menu-save',where(late.back.state)));}}
      const fresh=button(isBusy()?'숲을 준비하는 중…':'새로운 여정',state?'secondary-button':'primary',()=>{step='talent';rerender();});fresh.id='new-journey';fresh.disabled=isBusy();view.append(fresh);
      if(signIn?.unconfirmed?.())view.append(h('p','menu-save','이전 저장은 그대로 보관 중 · 연결되면 확인'));
      else if(signIn?.unanswered?.())view.append(h('p','menu-save','계정 저장을 아직 확인하지 못했어요 · 다시 확인하는 중'));
    }else if(step==='talent'){
      const data=TALENTS[talent],free=isFree(talent);
      view.append(h('span','eyebrow',data.tag),h('h2','talent-name',data.name),h('p','talent-summary',data.summary),(()=>{const row=h('p','talent-stats');for(const [k,l,v] of [['sword','공격',data.atk],['shield','방어',data.def],['spark','치명',data.crit+'%'],['wind','회피',data.evade+'%']]){const c=h('span','tstat');c.dataset.stat=k;c.append(h('i','tdot'),h('b','',String(v)),h('small','',l));row.append(c);}return row;})());
      const row=h('div','talent-cards');row.setAttribute('role','radiogroup');row.setAttribute('aria-label','재능');
      for(const id of TALENT_ORDER){
        const pick=button('','talent-card',()=>{talent=id;rerender();});pick.dataset.talent=id;pick.setAttribute('role','radio');pick.setAttribute('aria-checked',String(id===talent));
        pick.setAttribute('aria-label',TALENTS[id].name+(isFree(id)?'':' · 잠김'));pick.disabled=isBusy();
        const face=h('img');face.src=heroArt(id);face.alt='';face.decoding='async';if(!(face.complete&&face.naturalWidth)){face.dataset.loading='true';face.onload=face.onerror=()=>delete face.dataset.loading;}
        pick.append(face,h('span','talent-card-name',TALENTS[id].name));
        if(!isFree(id)){const lock=icon('lock');lock.classList.add('talent-lock');pick.append(lock);}
        row.append(pick);
      }
      const next=button(free?'다음':'열기','primary',()=>{if(free){step='difficulty';rerender();}else openShop(talent);});next.id='talent-next';next.disabled=isBusy();
      const back=button('뒤로','text-button',()=>{step='title';rerender();});
      view.append(row,next,back);
    }else if(step==='prologue'){
      // The story so far, a few lines at a time, typed out. Tap the text to finish a line.
      const pages=PROLOGUE(talent),last=page>=pages.length-1;
      view.append(h('span','eyebrow','제1장 · 프롤로그 · '+(page+1)+' / '+pages.length));
      const text=h('p','prologue-text'),full=h('span','sr-only',pages[page]);text.setAttribute('aria-hidden','true');
      const writer=typewriter(text,pages[page],{instant:reduced(),tick});
      // A tap that lands right after the page appears (a double tap on the button before it) is ignored.
      const armed=Date.now()+450,ready=()=>Date.now()>=armed;
      const goBack=()=>{if(!ready())return;if(page){page-=1;}else step='difficulty';rerender();};
      const body=button('','prologue-body',event=>{if(event?.clientX<innerWidth*.33)goBack();else pageTap.advance();});body.append(text,full);body.setAttribute('aria-label',pages[page]);
      // 2026-12-16 (user: 프롤로그 양옆에 < >, 왼쪽 누르면 뒤로; 건너뛰기는 시작 버튼과 떨어진 자리에):
      // arrows sit on both edges, skip is a small corner button at the top, and only the last page
      // has the bottom button that sets out, so quick taps can never skip the story by accident.
      pageTap={body,back:goBack,advance:()=>{if(!ready())return;if(!writer.done){writer.skip();return;}if(!last){page+=1;rerender();}}};
      const prev=button('','prologue-arrow prev',goBack);prev.textContent='‹';prev.setAttribute('aria-label',page?'이전 장면':'난이도로 돌아가기');
      const nextArrow=button('','prologue-arrow next',pageTap.advance);nextArrow.textContent='›';nextArrow.setAttribute('aria-label','다음 장면');nextArrow.hidden=last;
      const skip=button('건너뛰기','prologue-skip',()=>{if(!ready())return;start(talent,level);});skip.hidden=last;skip.disabled=isBusy();
      for(const e of [skip,prev,nextArrow])e.classList.add('prologue-ctl');document.body.append(skip,prev,nextArrow);view.append(body);
      if(last){const go=button('길을 나선다','primary',()=>{if(!ready())return;start(talent,level);});go.id='begin-journey';go.disabled=isBusy();view.append(go);}
    }else{
      if(!partTwoOpen())part=1;
      const levels=levelsFor(part),openLevels=levels.filter(l=>l.open).map(l=>l.n);
      level??=state?.difficulty||DEFAULT_DIFFICULTY;if(!openLevels.includes(level))level=part===2?openLevels[openLevels.length-1]:Math.min(Math.max(...openLevels),Math.max(openLevels[0],level));
      view.append(h('span','eyebrow',TALENTS[talent].name+' · '+(part===2?'제2장':'제1장')),h('h2','','난이도'));
      // A slider, not a list: drag or tap a label. The page is not rebuilt while dragging.
      const box=h('div','difficulty-slider');box.dataset.level=String(level);
      const name=h('strong','difficulty-name',DIFFICULTIES[level].name);
      const range=h('input');range.type='range';range.min=String(levels[0].n);range.max=String(levels[levels.length-1].n);range.step='1';range.value=String(level);range.id='difficulty';range.setAttribute('aria-label','난이도');range.setAttribute('aria-valuetext',DIFFICULTIES[level].name);range.disabled=isBusy();
      const marks=h('div','difficulty-marks');
      const set=n=>{if(!openLevels.includes(n)){n=Math.max(...openLevels.filter(v=>v<=n),openLevels[0]);}level=n;range.value=String(n);box.dataset.level=String(n);name.textContent=DIFFICULTIES[n].name;range.setAttribute('aria-valuetext',DIFFICULTIES[n].name);for(const m of marks.children)m.setAttribute('aria-current',String(Number(m.dataset.level)===n));};
      range.oninput=()=>set(Number(range.value));
      for(const {n,open} of levels){const mark=button(DIFFICULTIES[n].name,'difficulty-mark',()=>set(n));mark.dataset.level=String(n);if(!open){mark.dataset.locked='true';mark.title='앞 난이도 클리어 시 열림';mark.append(icon('lock'));}mark.tabIndex=-1;mark.setAttribute('aria-hidden','true');mark.setAttribute('aria-current',String(n===level));marks.append(mark);}
      box.append(name,range,marks);view.append(box);
      // After clearing 종말, a second story opens: the road back through the four lands to the tower.
      if(partTwoOpen()){const parts=h('div','part-pick');parts.setAttribute('role','radiogroup');parts.setAttribute('aria-label','이야기');
        for(const [n,label] of [[1,'제1장 · 네 계절'],[2,'제2장 · 탑으로']]){const b=button(label,'part-chip',()=>{part=n;level=null;rerender();});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(part===n));b.dataset.part=String(n);parts.append(b);}
        view.append(parts);}
      const go=button('여정 시작','primary',()=>{if(part===2){start(talent,level,2);return;}step='prologue';page=0;rerender();});go.id='start-journey';go.disabled=isBusy();
      const back=button('뒤로','text-button',()=>{step='talent';rerender();});
      view.append(go,back);
    }
    panel.append(view);
  }
  const resetMenu=()=>{step='title';page=0;endPage=0;};
  function story(panel){
    endPage=0;const state=getState(),node=springStory(state),view=h('section','story-scene');
    view.append(h('span','eyebrow',node.location),h('h2','',node.title));
    if(state.scene==='outcome'){
      const choice=node.choices[state.outcome.index];
      view.append(h('p','story-prose',choice.result));
      const deltas=h('div','outcome-deltas'),labels={hp:['heart','체력'],maxHp:['heart','최대 체력'],power:['spark','마력'],fireball:['spark','기본기 숙련'],armor:['shield','방어'],potions:['potion','약초'],coins:['coin','은화'],maxMana:['shield','방어 한도']};
      for(const [key,value] of Object.entries(state.outcome.deltas)){
        if(!labels[key])continue;const [symbol,label]=labels[key],item=h('span','outcome-delta');item.append(icon(symbol),h('span','',label+' '+(value>0?'+':'')+value));deltas.append(item);
      }
      if(choice.effect?.refill)deltas.append(h('span','outcome-delta','기술·방어 횟수 보충'));
      const up=state.outcome.upgrade;if(up&&SKILLS[up.id]){const item=h('span','outcome-delta');item.append(icon('spark'),h('span','',(up.id==='guard'?guardOf(state).name:SKILLS[up.id].name)+' '+gradeWord(state,up.from)+' → '+gradeWord(state,up.to)));deltas.append(item);}
      view.append(deltas);
      const next=button('계속 걷기','primary',()=>dispatch({type:'continue'}));next.dataset.continue='true';next.disabled=isBusy();view.append(next);
    }else{
      const prose=h('div','story-prose-box');for(const text of node.text)prose.append(h('p','story-prose',text));view.append(prose);
      const choices=h('div','story-choices');
      for(const index of roadOrder(state,node.choices)){const data=node.choices[index];if(data.legacy)continue;
        const choice=button('','story-choice',()=>dispatch({type:'choose',index}));choice.dataset.choice=index;
        choice.disabled=isBusy()||(data.requires?.coins||0)>state.player.coins||Boolean(data.locked);
        // 2026-12-30 (봄 두 경로): a route choice shows what it costs (or the danger of a place) before the pick, and a
        // way the build cannot take stays on the screen, closed, with what it needs.
        choice.append(h('span','choice-label',data.label));const tip=(node.camp||node.route)&&data.tip||FORK_TIPS[data.fork]?.(state);if(tip)choice.append(h('span','choice-tip',tip));
        if(data.locked){choice.dataset.locked='true';choice.setAttribute('aria-label',data.label+' · '+data.locked);choice.querySelector('.choice-tip')?.prepend(icon('lock'));}
        if(data.routeWay)choice.dataset.way=data.routeWay;if(data.routePlace)choice.dataset.place=data.routePlace;
        choices.append(choice);
      }view.append(choices);
    }
    panel.append(view);
  }
  function ending(panel){
    const state=getState(),view=h('section','conclusion');
    if(state.scene==='death'){view.classList.add('death-view');view.append(h('p','death-line','쓰러졌다.'),h('p','death-line','모래시계가 다시 뒤집힌다.'),h('h2','death-title',partOf(state)===2?'다시, 되짚는 겨울':'다시, 첫 번째 봄'));{const sc=lastScore();if(sc?.total)view.append(h('p','run-score','점수 '+sc.total.toLocaleString('ko-KR')));}
      // 2026-12-26 (개발·홍보 시작): how far the run got, what felled it and one tell to watch, so the
      // next try starts with a plan; the device's best run stands beside this one.
      {const r=lastRecap();if(r){const box=h('div','run-recap');
        if(r.where)box.append(h('p','recap-line',r.where));
        if(r.killer)box.append(h('p','recap-line','적 · '+r.killer));
        if(r.hint?.unknown)box.append(h('p','recap-hint unknown','원인 기록 없음'));else if(r.hint?.status)box.append(h('p','recap-hint',(r.hint.act2?'2막 · ':'')+r.hint.fact),...(r.hint.answer?[h('p','recap-tip',r.hint.answer)]:[]));else if(r.hint)box.append(h('p','recap-hint',r.hint.answer?(r.hint.act2?'2막 · ':'')+r.hint.move+' → '+r.hint.answer:'막기 · “'+r.hint.tell+'”'+(r.hint.pierce?' (일부 관통)':'')));
        if(r.newBest)box.append(h('p','recap-best new','최고 기록'));else if(r.best>0)box.append(h('p','recap-best','최고 기록 '+r.best.toLocaleString('ko-KR')+(r.total>0&&r.best>r.total?' · '+(r.best-r.total).toLocaleString('ko-KR')+'점 남음':'')));
        if(box.childElementCount)view.append(box);}}}
    else if(state.scene==='threshold'){
      view.append(h('span','eyebrow','되짚는 길의 끝'),h('h2','','시간의 탑 앞에서'));{const tp=h('div','threshold-prose');tp.append(h('p','','네 권의 책을 품고, 처음 저주를 받았던 시간의 탑 아래로 돌아왔다.'),h('p','','돌다리의 아이가 쥐여 준 리본이 손목에서 떨린다. “할머니가 탑 문은 이걸로 연다고 했어요.”'),h('p','','리본을 문고리에 대자 책 네 권이 낮게 문장을 읊고, 탑의 문이 천천히 열린다.'));view.append(tp);}
      const climb=button('탑에 오른다','primary',()=>dispatch({type:'ascend'}));climb.dataset.ascend='true';climb.disabled=isBusy();view.append(climb);panel.append(view);return;
    }
    else if(state.scene==='finale'){
      const two=partOf(state)===2,lines=two?(state.ending==='stay'?ENDING_STAY.lines:ENDING.lines):ENDING_ONE.lines,last=endPage>=lines.length-1,choosing=two&&!state.ending&&endPage===0;
      view.classList.add('ending-view');view.append(h('span','eyebrow','에필로그 · '+(endPage+1)+' / '+lines.length));
      const text=h('p','prologue-text ending-line'),full=h('span','sr-only',lines[endPage]);text.setAttribute('aria-hidden','true');
      const writer=typewriter(text,lines[endPage],{instant:reduced(),tick});
      const armed=Date.now()+450,ready=()=>Date.now()>=armed;
      const advance=()=>{if(!ready())return;if(!writer.done){writer.skip();return;}if(last||choosing)return;endPage+=1;repaint();};
      const body=button('','prologue-body',advance);body.append(text,full);body.setAttribute('aria-label',lines[endPage]);view.append(body);pageTap={body,advance};
      if(choosing){const row=h('div','ending-choices');for(const c of ENDING_CHOICES){const b=button(c.label,c.id==='return'?'primary':'',()=>{if(!writer.done){writer.skip();return;}endPage=1;dispatch({type:'ending',id:c.id});});b.dataset.ending=c.id;b.disabled=isBusy();row.append(b);}view.append(row);panel.append(view);return;}
      if(!last){const go=button('다음','primary',advance);go.id='ending-next';go.disabled=isBusy();view.append(go);panel.append(view);return;}
      view.append(h('p','ending-mark','— 끝 —'));
      const {count,fresh}=recordClear(state);const sc=recordScore(state,{achievements:fresh.length,owner:owner()});
      view.append(h('p','ending-record',(partOf(state)===2?'제2장 · ':'제1장 끝 · ')+TALENTS[state.talent].name+' · '+(DIFFICULTIES[state.difficulty]?.name||'보통')+(partOf(state)===2&&state.ending?' · '+(state.ending==='stay'?'탑에 남음':'다리를 건넘'):'')+' · '+(count>1?count+'번째 엔딩':'첫 엔딩')));
      {const row=h('div','run-score-box');row.append(h('strong','run-score','점수 '+sc.total.toLocaleString('ko-KR')),h('small','run-score-parts','적 '+sc.kills+' · 수호자 '+sc.guardians+' · 엔딩 '+sc.ending+(sc.achievements?' · 업적 '+sc.achievements:'')+' · 난이도 ×'+sc.mult));view.append(row);}
      // New achievements and their gems (granted by the server in the app; next runs are unchanged).
      // Every ending is asked, new achievement or not: the day's first clear pays by itself (docs/PRICING.md).
      {const box=h('div','ending-achievements'),line=id=>{const a=achievement(id);return a?h('p','ending-achievement','업적 · '+a.name+' · 보석 '+a.gems):null;};box.append(...fresh.map(line).filter(Boolean));
        const note=h('p','ending-gems',claimClear&&fresh.length?'보석을 받는 중…':'');box.append(note);box.hidden=!fresh.length;view.append(box);
        if(claimClear)claimClear(state.id).then(r=>{
          if(r?.status==='granted'){for(const id of r.fresh||[])if(!fresh.includes(id)){const l=line(id);if(l)note.before(l);}
            note.textContent=r.gems?'보석 +'+r.gems+(r.daily?r.gems>r.daily?' · 오늘 첫 클리어 '+r.daily+' 포함':' · 오늘 첫 클리어':''):fresh.length?'이미 받은 보상':'';}
          else if(partOf(state)!==2)note.textContent=r?.status==='unavailable'?(fresh.length?'보석 · 앱 로그인 시 지급':''):'연결되면 보석을 받아요';
          box.hidden=!note.textContent&&!fresh.length;});}
      const home=button('처음 화면으로','primary',toTitle);home.id='to-title';{const d=state.difficulty,two=partOf(state)===2,line=!two&&d===PART_ONE_TOP?'제2장 열림 · 난이도 화면에서 선택':!two&&d>=3&&d<PART_ONE_TOP?DIFFICULTIES[d+1].name+' 난이도 열림':two&&d===PART_TWO_LEVELS[0]?DIFFICULTIES[PART_TWO_LEVELS[1]].name+' 난이도 열림':'';if(line)view.append(h('p','ending-unlock',line));}home.disabled=isBusy();view.append(home);panel.append(view);return;
    }
    else{
      const season=SEASONS[chapter(state).season],returning=chapter(state).reverse;view.append(h('span','eyebrow',returning?'돌아오는 '+season.name+' 통과':season.name+'의 마법서 획득'),h('h2','',returning?'다시 열린 길':season.book),h('p','season-end',SEASON_ENDS[state.stage]||''));
      // 2026-12-29 (user: 돌다리 소녀는 나타나지도 않고): the line where she waves shows her too.
      if(state.stage===0&&portraitUrl('former-lover')){const face=h('img','season-end-face');face.src=portraitUrl('former-lover');face.alt='돌다리의 소녀';face.decoding='async';view.querySelector('.season-end')?.before(face);}if(state.talent==='guardian'&&state.stage>=1&&state.stage<=4)view.append(h('p','season-end','몸이 무거워졌다. 최대 체력 −'+TALENT_FADE.guardian));
      {const rule=SEASON_RULES[state.stage+1];if(rule&&state.stage<lastStage(state))view.append(h('p','season-rule','다음 땅 · '+rule.name+': '+rule.text));}
      tomes(view,state);
      const pending=state.tomes&&!state.tomes.taken&&state.tomes.offers.length;
      const next=state.stage<lastStage(state)&&CHAPTERS[state.stage+1],travel=button(next?toPlace(next.location):partOf(state)===2?'탑의 문으로':'눈길을 내려간다','primary',()=>dispatch({type:'travel'}));travel.dataset.travel='true';travel.disabled=isBusy();if(pending)travel.className='text-button';view.append(travel);
      panel.append(view);return;
    }
    if(state.scene!=='finale')endPage=0;
    const again=button(state.scene==='death'?'다시 걷는다':'새로운 여정',state.scene==='death'?'primary death-retry':'primary',restart);again.id='retry';again.disabled=isBusy();view.append(again);panel.append(view);
  }
  function bag(content){
    const state=getState();if(!state)return;
    // Character info, as in the reference's info window: the four stats and health, then abilities, gear and skills.
    const p=state.player,attack=attackOf(state);
    const precision=5*(state.build.passives.precision||0),dodge=4*(state.build.passives.evasion||0);
    // 2026-12-11 user: "어려워 보기도 불편하고" -> name and health, one row of numbers, then short chips.
    // Details live on long-press (data-tip), like the battle skills.
    // 2026-12-15 (user: 상태창도 주인공 그림이 있고 게임처럼): a hero card, then icon stats.
    const card=h('div','info-hero');const face=h('img','info-face');face.src=heroArt(state.talent);face.alt='';face.decoding='async';
    const side=h('div','info-side');
    side.append(h('span','info-class',TALENTS[state.talent].name),h('strong','info-level','Lv.'+p.level));
    const bar=h('div','info-bar');const fill=h('span','info-fill');fill.style.width=Math.round(100*p.hp/Math.max(1,p.maxHp))+'%';bar.append(fill,h('span','info-bar-text','체력 '+p.hp+' / '+p.maxHp));
    const sand=state.supplies?.sand??sandMax(state);const sbar=h('div','info-bar sand');const sfill=h('span','info-fill');sfill.style.width=Math.round(100*sand/sandMax(state))+'%';sbar.append(sfill,h('span','info-bar-text','모래 '+sand+' / '+sandMax(state)));
    side.append(bar,sbar);card.append(face,side);
    const grid=h('div','info-stats');
    for(const [label,value,sym] of [['공격',attack,'sword'],['방어',defenseOf(state),'shield'],['치명',(p.crit+precision)+'%','spark'],['회피',(p.evade+dodge)+'%','wind'],['은화',p.coins,'coin']]){
      const cell=h('div','info-stat');cell.dataset.stat=sym;cell.append(icon(sym),h('strong','info-value',String(value)),h('span','info-label',label));grid.append(cell);
    }
    content.prepend(card);content.append(grid);
    const chips=(title,items)=>{if(!items.length)return;const row=h('div','info-chips');for(const [text,cls,tip,tipText] of items){const c=h('span','info-chip'+(cls?' '+cls:''),text);if(tip)c.dataset.tip=tip;if(tipText){c.dataset.tip=c.dataset.tip||'note';c.dataset.tipText=tipText;}row.append(c);}content.append(h('p','info-section',title),row);};
    // 2026-12-29 시안 (user: 조합에다가 능력에다가 이것저것 늘어놓으니까 조잡하고 복잡하고): one row of
    // what the hero has (방어, 자세, 능력, 켜진 조합); the omen is a line under the class.
    if(document.body.dataset.plain==='true'){
      const o=OMENS[state.omen];if(o){const omen=h('span','info-omen',o.name);omen.dataset.tip='note';omen.dataset.tipText=o.name+'\n'+o.good+' · '+o.bad;side.querySelector('.info-class')?.after(omen);}
      const g=guardOf(state),st=stanceOf(state);
      chips('능력',[[g.name,'core','',g.name+'\n'+g.text],...(st?[[st.name,'on','',st.name+'\n'+st.text]]:[]),
        ...Object.entries(state.build.passives).sort((a,b)=>(SKILLS[b[0]].core?1:0)-(SKILLS[a[0]].core?1:0)||b[1]-a[1]).map(([id,level])=>[SKILLS[id].name+' '+level,SKILLS[id].core?'core':'',id]),
        ...combosOf(state.talent).filter(c=>hasCombo(state,c.id)).map(c=>[c.name,'on combo','',c.name+'\n'+c.text])]);
      const omens=(state.shards||[]).filter(key=>BATTLE_SHARDS[key]);
      chips('시간의 조각',omens.map(key=>[BATTLE_SHARDS[key].title,'','',BATTLE_SHARDS[key].title+'\n'+BATTLE_SHARDS[key].text]));
      return;
    }
    {const o=OMENS[state.omen];if(o)chips('징조',[[o.name,'on','',o.name+'\n좋은 점: '+o.good+'\n나쁜 점: '+o.bad]]);}
    {const g=guardOf(state),st=stanceOf(state);chips('방어',[[g.name,'core','',g.name+'\n'+g.text],...(st?[[st.name,'on','',st.name+'\n'+st.text]]:[])]);}
    chips('능력',Object.entries(state.build.passives).sort((a,b)=>(SKILLS[b[0]].core?1:0)-(SKILLS[a[0]].core?1:0)||b[1]-a[1]).map(([id,level])=>[SKILLS[id].name+' '+level,SKILLS[id].core?'core':'',id]));
    // 2026-12-28 ("A 양피지" 정리): only combos that are on; the rest was a wall of 0/4 chips.
    chips('조합',combosOf(state.talent).filter(c=>hasCombo(state,c.id)).map(c=>{const on=hasCombo(state,c.id),n=Math.min(state.build.passives[c.a]||0,COMBO_LEVEL)+Math.min(state.build.passives[c.b]||0,COMBO_LEVEL);return [on?c.name:c.name+' '+n+'/'+(2*COMBO_LEVEL),on?'on':'off','',c.name+'\n'+SKILLS[c.a].name+' + '+SKILLS[c.b].name+' Lv'+COMBO_LEVEL+' · '+c.text];}));
    const omens=(state.shards||[]).filter(key=>BATTLE_SHARDS[key]);
    chips('시간의 조각',omens.map(key=>[BATTLE_SHARDS[key].title,'','',BATTLE_SHARDS[key].title+'\n'+BATTLE_SHARDS[key].text]));
  }
  return {menu,story,ending,bag,resetMenu,atTitle:()=>step==='title',endingPage:()=>endPage,recordEnding:recordClear};
}
