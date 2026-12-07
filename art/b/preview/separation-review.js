import {createBattlePresentation} from '../runtime/battle-presentation.mjs';
(async()=>{
 const {manifest}=window.TCW_EXPANSION,E=new Map(manifest.entries.map(e=>[e.id,e])),aliases=await(await fetch('../spec/monster-assets.json')).json();
 const renderer=createBattlePresentation(),cache=new Map(),views=[];let selected=false,hit=false,reduced=false;
 await document.fonts.load('700 18px SUIT');
 const load=async file=>{if(!cache.has(file))cache.set(file,new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='../'+file}));return cache.get(file)};
 const cases=[
 ['spring','mage','spring-briarHare','bg-spring','봄 · 마법사와 가시산토끼'],
 ['summer','spellblade','summer-stormBeetle','bg-summer','여름 · 마법기사와 뇌우장수벌레'],
 ['autumn','necromancer','autumn-hollowCrow-returned','bg-autumn-returned','가을 귀환 · 네크로맨서와 빈눈까마귀'],
 ['winter','guardian','winter-rimeWolf','bg-winter','겨울 · 수호자와 서리갈기늑대'],
 ['autumn','alchemist','autumn-harvestScarecrow','bg-autumn','가을 · 연금술사와 수확허수아비'],
 ['winter','mage','winter-blackIceSpider-returned','bg-winter-returned','겨울 귀환 · 흑빙거미'],
 ['spring','spellblade','monster-boss-spring','scene-spring-boss','봄 보스 · 꽃뿔의 수호자'],
 ['winter','guardian','monster-boss-winter-returned','scene-winter-boss-returned','겨울 귀환 보스'],
 ['final','mage','final-boss','final-arena','최종 전장 · 원화 배치']
 ];
 const make=(t,cl='',text='')=>{const e=document.createElement(t);e.className=cl;e.textContent=text;return e};
 for(const [season,talent,id,bg,label]of cases){
  const a=aliases[id],hero=E.get('hero-'+talent),bgIm=await load(E.get(bg).file),heroIm=await load(hero.file),enemyIm=await load(a.file),boss=a.kind!=='ordinary';
  const article=make('article','sample');article.dataset.monster=id;article.append(make('h2','',label));
  const list=[];for(const enabled of [false,true]){article.append(make('p','',enabled?'표시 보정 후':'원화 그대로 합성'));const c=document.createElement('canvas');c.width=780;c.height=520;c.dataset.mode=enabled?'enhanced':'original';article.append(c);list.push({canvas:c,enabled});}
  article.append(make('small','',bg+' / '+id));document.querySelector('.grid').append(article);
  const v={id,hero,bgIm,heroIm,enemyIm,frame:a.frame,list,boss,talent,heroBox:{x:16,y:110,w:355,h:385},enemyBox:{x:boss?385:445,y:boss?10:110,w:boss?385:300,h:boss?485:385}};views.push(v);
 }
 function redraw(){
  for(const v of views)for(const {canvas:c,enabled}of v.list){const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);renderer.drawBackground(ctx,v.bgIm,{x:0,y:0,w:780,h:520},enabled);v.heroRect=renderer.drawActor(ctx,v.heroIm,null,v.heroBox,{enabled,rimStrength:v.talent==='necromancer' ? .72 : 1});v.enemyRect=renderer.drawActor(ctx,v.enemyIm,v.frame,v.enemyBox,{enabled,state:enabled?(hit?'hit':selected?'selected':'normal'):'normal',reducedMotion:reduced});}
 }
 redraw();document.querySelector('#select-target').onclick=()=>{selected=!selected;document.querySelector('#select-target').setAttribute('aria-pressed',String(selected));redraw()};
 document.querySelector('#hit-target').onclick=()=>{hit=true;redraw();setTimeout(()=>{hit=false;redraw()},reduced?60:100)};
 document.querySelector('#reduced-motion').onclick=()=>{reduced=!reduced;document.querySelector('#reduced-motion').setAttribute('aria-pressed',String(reduced));redraw()};
 window.__SEPARATION={renderer,views,redraw,get selected(){return selected},get reduced(){return reduced}};document.body.dataset.ready='true';
})().catch(e=>{document.body.dataset.error=String(e);console.error(e)});
