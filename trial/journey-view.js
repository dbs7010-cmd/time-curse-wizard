import { SKILLS, TALENTS, skillSummary } from '../src/skills.js';
import { chapter, currentNode, primarySkill } from '../src/engine.js';
import { CHAPTERS, SEASONS } from '../src/content.js';
import { MAX_PLAYABLE_STAGE, springStory } from './journey.js';

export function createJourneyViews({h,icon,button,getState,isBusy,start,resume,dispatch,restart}) {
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
  function menu(panel){
    const state=getState(),view=h('section','journey-menu');
    view.append(h('span','eyebrow','사계절의 마법서를 찾아'),h('h2','','시간과 저주와 마법사'));
    if(state){
      const continued=button('이어 걷기','primary',resume);continued.id='resume-journey';continued.disabled=isBusy();
      view.append(continued,h('p','menu-save',TALENTS[state.talent].name+' · '+(state.scene==='chapter'?SEASONS[chapter(state).season].book:state.scene==='death'?'첫 번째 봄으로 회귀':currentNode(state).location)));
    }
    view.append(h('h3','menu-subtitle',isBusy()?'숲을 준비하는 중…':state?'새로운 여정':'재능을 고르세요'));
    const choices=h('div','talent-choices');
    for(const id of ['mage','spellblade','guardian','necromancer','alchemist']){
      const data=TALENTS[id],free=['mage','spellblade'].includes(id),choice=button('','talent-choice',()=>start(id));
      choice.dataset.talent=id;choice.disabled=isBusy()||!free;
      choice.setAttribute('aria-label',free?data.name+'로 시작':data.name+' · 해금 준비 중');
      const copy=h('span','talent-copy');copy.append(h('strong','',data.name));if(free)copy.append(h('small','',id==='mage'?'불씨와 원소의 조합':'검술과 마법의 연계'));
      choice.append(icon(data.icon),copy);if(!free){const lock=icon('lock');lock.classList.add('talent-lock');choice.append(lock);}choices.append(choice);
    }
    view.append(choices);panel.append(view);
  }
  function story(panel){
    const state=getState(),node=springStory(state),view=h('section','story-scene');
    view.append(h('span','eyebrow',node.location),h('h2','',node.title));
    if(state.scene==='outcome'){
      const choice=node.choices[state.outcome.index];
      view.append(h('p','story-prose',choice.result));
      const deltas=h('div','outcome-deltas'),labels={hp:['heart','체력'],maxHp:['heart','최대 체력'],power:['spark','마력'],fireball:['spark','기본기 숙련'],armor:['shield','방어'],potions:['potion','약초'],coins:['coin','은화'],maxMana:['shield','방어 한도']};
      for(const [key,value] of Object.entries(state.outcome.deltas)){
        if(!labels[key])continue;const [symbol,label]=labels[key],item=h('span','outcome-delta');item.append(icon(symbol),h('span','',label+' '+(value>0?'+':'')+value));deltas.append(item);
      }
      if(choice.effect?.refill)deltas.append(h('span','outcome-delta','기술·방어 횟수 보충'));
      view.append(deltas);
      const next=button('계속 걷기','primary',()=>dispatch({type:'continue'}));next.dataset.continue='true';next.disabled=isBusy();view.append(next);
    }else{
      for(const text of node.text)view.append(h('p','story-prose',text));
      const choices=h('div','story-choices');
      node.choices.forEach((data,index)=>{
        const choice=button('','story-choice',()=>dispatch({type:'choose',index}));choice.dataset.choice=index;
        choice.disabled=isBusy()||(data.requires?.coins||0)>state.player.coins;
        choice.append(h('span','choice-label',data.label));const delta=effects(data.effect);if(delta.childElementCount)choice.append(delta);
        if(state.stage===0&&state.node===3)choice.append(h('small','route-preview',data.nextEnemy?'다음 · 가시뿌리':'다음 · 이끼등불 버섯'));
        choices.append(choice);
      });view.append(choices);
    }
    panel.append(view);
  }
  function ending(panel){
    const state=getState(),view=h('section','conclusion');
    if(state.scene==='death')view.append(h('span','eyebrow','시간 회귀'),h('h2','','다시, 첫 번째 봄'),h('p','','이 여정의 성장과 선택은 모두 사라졌다.'));
    else{
      const season=SEASONS[chapter(state).season];view.append(h('span','eyebrow',season.name+'의 마법서 획득'),h('h2','',season.book),h('p','','책장이 손안에서 조용히 펼쳐진다.'));
      if(state.stage<MAX_PLAYABLE_STAGE){
        const next=SEASONS[CHAPTERS[state.stage+1].season],travel=button(next.name+'으로','primary',()=>dispatch({type:'travel'}));travel.dataset.travel='true';travel.disabled=isBusy();view.append(travel);panel.append(view);return;
      }
      view.append(h('p','preview-boundary','현재 플레이 범위는 봄과 여름까지입니다.'));
    }
    const again=button(state.scene==='death'?'처음부터 다시 걷기':'새로운 여정','primary',restart);again.id='retry';again.disabled=isBusy();view.append(again);panel.append(view);
  }
  function bag(content){
    const state=getState();if(!state)return;
    content.append(h('p','bag-stats','Lv.'+state.player.level+' · 마력 '+state.player.power+' · 방어 '+state.player.armor));
    const list=h('div','bag-list');
    for(const [id,level] of Object.entries(state.build.actives)){
      const detail=h('details'),summary=h('summary','',SKILLS[id].name+' · Lv.'+level);detail.append(summary,h('p','',skillSummary(state,id)));list.append(detail);
    }
    for(const [id,level] of Object.entries(state.build.passives)){
      const detail=h('details'),summary=h('summary','',SKILLS[id].name+' · Lv.'+level);detail.append(summary,h('p','',SKILLS[id].description));list.append(detail);
    }
    content.append(list);
    if(state.player.books.length)content.append(h('p','',state.player.books.map(id=>SEASONS[id].book).join(' · ')));
    const paths=h('details'),summary=h('summary','','성장 방향');paths.append(summary);
    for(const path of TALENTS[state.talent].paths)paths.append(h('p','',path));content.append(paths);
    const notes=h('details');notes.append(h('summary','','여정의 단서'));
    for(const text of CHAPTERS[0].nodes[0].text)notes.append(h('p','',text.replaceAll('파이어볼',SKILLS[primarySkill(state)].name)));
    content.append(notes);
  }
  return {menu,story,ending,bag};
}
