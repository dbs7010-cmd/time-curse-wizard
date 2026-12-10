import { attackOf, defenseOf } from '../src/combat-skills.js';
import { SKILLS, TALENTS, skillSummary, gradeName, tomeInfo, GRADES, ROLE_NAMES, legendName, ACTIVE_LIMIT, guardOf, talentOf, passiveBrief } from '../src/skills.js';
import { chapter, currentNode, primarySkill } from '../src/engine.js';
import { CHAPTERS, SEASONS, DIFFICULTIES, DEFAULT_DIFFICULTY, ENDING, REWARDS, SEASON_ENDS } from '../src/content.js';
import { springStory } from './journey.js';
import { buildOverview, EQUIPMENT, BATTLE_SHARDS } from '../src/builds.js';
import { combosOf, hasCombo } from '../src/combos.js';
import { typewriter } from './typewriter.js';
import { PROLOGUE } from './prologue.js';
import { BRANCHES } from '../src/branches.js';

export function createJourneyViews({h,icon,button,getState,isBusy,start,resume,dispatch,restart,skillArt=()=>null,rerender=()=>{},heroArt=()=>'',showHero=()=>{},showPrologue=()=>{},tick=()=>{},reduced=()=>false,repaint=()=>{}}) {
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
      card.append(h('small','tome-grade',info.type==='fusion'?'레전더리 마법서':GRADES[info.next-1]+' 마법서'),art,h('strong','',info.title.replace(/ 합성$/,'')),h('small','tome-note',info.type==='fusion'?'합성':info.level?GRADES[info.level-1]+' → '+GRADES[info.next-1]:ROLE_NAMES[info.role]+(info.foreign?' · '+info.foreign:'')));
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
      const list=h('div','replace-list');list.setAttribute('role','radiogroup');list.setAttribute('aria-label','바꿀 기술');list.append(h('p','replace-note','어느 기술을 내려놓을까요?'));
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
  // Start flow, one page each: title → character (portrait) → difficulty → the first spring.
  let step='title',talent='mage',page=0;
  const TALENT_ORDER=['mage','spellblade','guardian','necromancer','alchemist'],isFree=id=>['mage','spellblade'].includes(id);
  function menu(panel){
    const state=getState(),view=h('section','journey-menu');view.dataset.step=step;
    const lastPage=PROLOGUE(talent).length-1;showHero(step==='talent'?talent:null,step==='talent'&&!isFree(talent));showPrologue(step,page);
    if(step==='title'){
      if(state){
        const continued=button('이어 걷기','primary',resume);continued.id='resume-journey';continued.disabled=isBusy();
        view.append(continued,h('p','menu-save',TALENTS[state.talent].name+' · '+(DIFFICULTIES[state.difficulty]?.name||'보통')+' · '+(state.scene==='chapter'?SEASONS[chapter(state).season].book:state.scene==='death'?'첫 번째 봄으로 회귀':currentNode(state).location)));
      }
      const fresh=button(isBusy()?'숲을 준비하는 중…':'새로운 여정',state?'secondary-button':'primary',()=>{step='talent';rerender();});fresh.id='new-journey';fresh.disabled=isBusy();view.append(fresh);
    }else if(step==='talent'){
      const data=TALENTS[talent],free=isFree(talent);
      view.append(h('span','eyebrow',data.tag),h('h2','talent-name',data.name),h('p','talent-summary',data.summary));
      const row=h('div','talent-cards');row.setAttribute('role','radiogroup');row.setAttribute('aria-label','재능');
      for(const id of TALENT_ORDER){
        const pick=button('','talent-card',()=>{talent=id;rerender();});pick.dataset.talent=id;pick.setAttribute('role','radio');pick.setAttribute('aria-checked',String(id===talent));
        pick.setAttribute('aria-label',TALENTS[id].name+(isFree(id)?'':' · 잠김'));pick.disabled=isBusy();
        const face=h('img');face.src=heroArt(id);face.alt='';face.decoding='async';
        pick.append(face,h('span','talent-card-name',TALENTS[id].name));
        if(!isFree(id)){const lock=icon('lock');lock.classList.add('talent-lock');pick.append(lock);}
        row.append(pick);
      }
      const next=button(free?'다음':'해금 준비 중','primary',()=>{step='difficulty';rerender();});next.id='talent-next';next.disabled=isBusy()||!free;
      const back=button('뒤로','text-button',()=>{step='title';rerender();});
      view.append(row,next,back);
    }else if(step==='prologue'){
      // The story so far, a few lines at a time, typed out. Tap the text to finish a line.
      const pages=PROLOGUE(talent),last=page>=pages.length-1;
      view.append(h('span','eyebrow','프롤로그 · '+(page+1)+' / '+pages.length));
      const text=h('p','prologue-text'),full=h('span','sr-only',pages[page]);text.setAttribute('aria-hidden','true');
      const writer=typewriter(text,pages[page],{instant:reduced(),tick});
      // A tap that lands right after the page appears (a double tap on the button before it) is ignored.
      const armed=Date.now()+450,ready=()=>Date.now()>=armed;
      const advance=()=>{if(!ready())return;if(!writer.done){writer.skip();return;}if(last)return;page+=1;rerender();};
      const body=button('','prologue-body',advance);body.append(text,full);body.setAttribute('aria-label',pages[page]);
      // No skip-all: the story is read to its last page before the journey starts. A tap while a
      // line is typing only finishes that line.
      const go=button(last?'길을 나선다':'다음','primary',()=>{if(!ready())return;if(!writer.done){writer.skip();return;}if(last)start(talent,level);else{page+=1;rerender();}});
      go.id='begin-journey';go.disabled=isBusy();
      const back=button(page?'이전':'뒤로','text-button',()=>{if(page){page-=1;}else step='difficulty';rerender();});
      view.append(body,go,back);
    }else{
      level??=state?.difficulty||DEFAULT_DIFFICULTY;
      view.append(h('span','eyebrow',TALENTS[talent].name),h('h2','','난이도'));
      // A slider, not a list: drag or tap a label. The page is not rebuilt while dragging.
      const box=h('div','difficulty-slider');box.dataset.level=String(level);
      const name=h('strong','difficulty-name',DIFFICULTIES[level].name);
      const range=h('input');range.type='range';range.min='1';range.max=String(DIFFICULTIES.length-1);range.step='1';range.value=String(level);range.id='difficulty';range.setAttribute('aria-label','난이도');range.setAttribute('aria-valuetext',DIFFICULTIES[level].name);range.disabled=isBusy();
      const marks=h('div','difficulty-marks');
      const set=n=>{level=n;range.value=String(n);box.dataset.level=String(n);name.textContent=DIFFICULTIES[n].name;range.setAttribute('aria-valuetext',DIFFICULTIES[n].name);for(const m of marks.children)m.setAttribute('aria-current',String(Number(m.dataset.level)===n));};
      range.oninput=()=>set(Number(range.value));
      for(let n=1;n<DIFFICULTIES.length;n++){const mark=button(DIFFICULTIES[n].name,'difficulty-mark',()=>set(n));mark.dataset.level=String(n);mark.tabIndex=-1;mark.setAttribute('aria-hidden','true');mark.setAttribute('aria-current',String(n===level));marks.append(mark);}
      box.append(name,range,marks);view.append(box);
      const go=button('여정 시작','primary',()=>{step='prologue';page=0;rerender();});go.id='start-journey';go.disabled=isBusy();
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
      const up=state.outcome.upgrade;if(up&&SKILLS[up.id]){const item=h('span','outcome-delta');item.append(icon('spark'),h('span','',(up.id==='guard'?guardOf(state).name:SKILLS[up.id].name)+' '+GRADES[up.from-1]+' → '+GRADES[up.to-1]));deltas.append(item);}
      view.append(deltas);
      const next=button('계속 걷기','primary',()=>dispatch({type:'continue'}));next.dataset.continue='true';next.disabled=isBusy();view.append(next);
    }else{
      for(const text of node.text)view.append(h('p','story-prose',text));
      const choices=h('div','story-choices');
      node.choices.forEach((data,index)=>{if(data.legacy)return;
        const choice=button('','story-choice',()=>dispatch({type:'choose',index}));choice.dataset.choice=index;
        choice.disabled=isBusy()||(data.requires?.coins||0)>state.player.coins;
        choice.append(h('span','choice-label',data.label));
        choices.append(choice);
      });view.append(choices);
    }
    panel.append(view);
  }
  function ending(panel){
    const state=getState(),view=h('section','conclusion');
    if(state.scene==='death'){view.classList.add('death-view');view.append(h('p','death-line','쓰러졌다.'),h('p','death-line','모래시계가 다시 뒤집힌다.'),h('h2','death-title','다시, 첫 번째 봄'));}
    else if(state.scene==='threshold'){
      view.append(h('span','eyebrow','여덟 계절의 끝'),h('h2','','시간의 탑 앞에서'),h('p','','네 권의 책을 품고, 처음 저주를 받았던 시간의 탑 아래로 돌아왔다.'),h('p','','지나온 계절을 모두 되짚었다. 책이 낮게 문장을 읊자, 탑의 문이 천천히 열린다.'));
      const climb=button('탑에 오른다','primary',()=>dispatch({type:'ascend'}));climb.dataset.ascend='true';climb.disabled=isBusy();view.append(climb);panel.append(view);return;
    }
    else if(state.scene==='finale'){
      const lines=ENDING.lines,last=endPage>=lines.length-1;
      view.classList.add('ending-view');view.append(h('span','eyebrow','에필로그 · '+(endPage+1)+' / '+lines.length));
      const text=h('p','prologue-text ending-line'),full=h('span','sr-only',lines[endPage]);text.setAttribute('aria-hidden','true');
      const writer=typewriter(text,lines[endPage],{instant:reduced(),tick});
      const armed=Date.now()+450,ready=()=>Date.now()>=armed;
      const advance=()=>{if(!ready())return;if(!writer.done){writer.skip();return;}if(last)return;endPage+=1;repaint();};
      const body=button('','prologue-body',advance);body.append(text,full);body.setAttribute('aria-label',lines[endPage]);view.append(body);
      if(!last){const go=button('다음','primary',advance);go.id='ending-next';go.disabled=isBusy();view.append(go);panel.append(view);return;}
      view.append(h('p','ending-mark','— 끝 —'));
    }
    else{
      const season=SEASONS[chapter(state).season],returning=chapter(state).reverse;view.append(h('span','eyebrow',returning?'돌아오는 '+season.name+' 통과':season.name+'의 마법서 획득'),h('h2','',returning?'다시 열린 숲길':season.book),h('p','season-end',SEASON_ENDS[state.stage]||''));
      tomes(view,state);
      const pending=state.tomes&&!state.tomes.taken&&state.tomes.offers.length;
      const next=CHAPTERS[state.stage+1],travel=button(next?(next.reverse?'돌아오는 ':'')+SEASONS[next.season].name+(['autumn','winter'].includes(next.season)?'로':'으로'):'탑의 문으로','primary',()=>dispatch({type:'travel'}));travel.dataset.travel='true';travel.disabled=isBusy();if(pending)travel.className='text-button';view.append(travel);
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
    const grid=h('div','info-stats');
    for(const [label,value,note] of [['공격',attack,'기본 공격 '+start.name+'의 피해 · 힘 '+p.power],['방어',defenseOf(state),'보호막을 키운다'],['치명',(p.crit+precision)+'%','치명타 확률 · 피해 1.5배'],['회피',(p.evade+dodge)+'%','적 타격을 피할 확률'],['체력',p.hp+' / '+p.maxHp,'Lv.'+p.level],['은화',p.coins,'행상']]){
      const cell=h('div','info-stat');cell.append(h('span','info-label',label),h('strong','info-value',String(value)));grid.append(cell);
    }
    content.append(h('p','info-name',TALENTS[state.talent].name+' · Lv.'+p.level),grid);
    // Abilities: name, Lv X/7 and what that level does now, one line each.
    const abilities=h('div','bag-list info-abilities');
    for(const [id,level] of Object.entries(state.build.passives).sort((a,b)=>(SKILLS[b[0]].core?1:0)-(SKILLS[a[0]].core?1:0)||b[1]-a[1]))
      abilities.append(h('p','info-ability',(SKILLS[id].core?'★ ':'')+SKILLS[id].name+' Lv'+level+' · '+passiveBrief(id,level)));
    content.append(h('p','info-section','능력'),abilities);
    // Combos: two abilities at Lv3 switch on a new effect.
    const combos=h('div','bag-list info-combos');
    for(const c of combosOf(state.talent)){const on=hasCombo(state,c.id),la=state.build.passives[c.a]||0,lb=state.build.passives[c.b]||0;
      combos.append(h('p','info-combo'+(on?' on':''),(on?'✓ '+c.name+' · '+c.text:'◆ '+c.name+' · '+SKILLS[c.a].name+' '+Math.min(la,3)+'/3 · '+SKILLS[c.b].name+' '+Math.min(lb,3)+'/3')));}
    if(combosOf(state.talent).length)content.append(h('p','info-section','조합'),combos);
    const omens=(state.shards||[]).filter(key=>BATTLE_SHARDS[key]);
    if(omens.length){const g=h('p','info-gear');g.append(h('strong','','시간의 조각 '),document.createTextNode(omens.map(key=>BATTLE_SHARDS[key].title+'('+BATTLE_SHARDS[key].text+')').join(' · ')));content.append(g);}
    const list=h('div','bag-list');
    for(const [id,level] of Object.entries(state.build.actives)){
      const detail=h('details'),summary=h('summary','',SKILLS[id].name+(state.build.branch?.[id]?' · '+BRANCHES[id][state.build.branch[id]].name:'')+' · '+gradeName(state,id));detail.append(summary,h('p','',skillSummary(state,id)));list.append(detail);
    }
    for(const id of state.perks.filter(id=>REWARDS[id]?.sigil)){const detail=h('details'),summary=h('summary','',REWARDS[id].title);detail.append(summary,h('p','',REWARDS[id].text));list.append(detail);}
    content.append(list);
    const builds=h('div','bag-builds');builds.append(h('p','bag-builds-title','빌드 진행'));
    for(const b of buildOverview(state)){const row=h('p','bag-build'+(b.done?' done':''));row.append(h('strong','',b.synergy.name+' '+b.have+'/'+b.total),h('span','',b.done?'완성 · '+b.synergy.effect:b.synergy.path+' · '+b.parts.map(p=>SKILLS[p.id]?.name+' '+Math.min(p.level,p.need)+'/'+p.need).join(' + ')));builds.append(row);}
    content.append(builds);
    if(state.player.books.length)content.append(h('p','',state.player.books.map(id=>SEASONS[id].book).join(' · ')));
  }
  return {menu,story,ending,bag,resetMenu,endingPage:()=>endPage};
}
