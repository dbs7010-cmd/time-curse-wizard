import {createBattlePresentation} from '../art/b/runtime/battle-presentation.mjs';
const M=await(await fetch('../art/IMAGE_ADDITIONS.json')).json(),cache=new Map(),fxViews=[];let reduced=false;
const load=file=>{if(!cache.has(file))cache.set(file,new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Missing '+file));im.src='../'+file}));return cache.get(file)};
await document.fonts.load('700 20px SUIT');
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const ko={monster:'최종 보스',skill:'스킬 아이콘','reward-item':'물품 보상',equipment:'장비',sigil:'문장',fx:'효과 시트',illustration:'엔딩 삽화','store-icon':'스토어 앱 아이콘','derived-pwa-icon':'PWA 파생 아이콘','adaptive-foreground':'적응형 전경','store-feature':'스토어 대표 이미지'};
for(const role of Object.keys(ko)){
 const section=node('section');section.id='role-'+role;section.append(node('h2','',ko[role]));const grid=node('div','grid');if(role==='store-feature')grid.style.gridTemplateColumns='1fr';
 for(const e of M.assets.filter(e=>e.role===role)){
  const card=node('article','asset');card.dataset.role=role;card.dataset.id=e.id;const link=node('a');link.href='../'+e.file;const matte=node('div','matte'),im=node('img');im.src='../'+e.file;im.alt=e.nameKo;matte.append(im);link.append(matte);card.append(link,node('p','',e.nameKo),node('small','',e.id+' · '+e.w+'×'+e.h),node('small','',e.file));grid.append(card);
 }section.append(grid);document.querySelector('#catalog').append(section);
}
const painter=createBattlePresentation({pixelRatio:2}),bg=await load('art/b/backgrounds/final-arena.webp'),hero=await load('art/b/characters/hero-mage.webp');
for(const id of ['final-boss','final-boss-unmasked']){
 const e=M.assets.find(e=>e.id===id&&e.role==='monster'),enemy=await load(e.file),box=node('article'),c=node('canvas');c.width=780;c.height=520;const x=c.getContext('2d');painter.drawBackground(x,bg,{x:0,y:0,w:780,h:520});painter.drawActor(x,hero,null,{x:12,y:115,w:340,h:385});painter.drawActor(x,enemy,null,{x:367,y:10,w:400,h:490});box.append(c,node('p','',e.nameKo));document.querySelector('.duels').append(box);
}
for(const e of M.assets.filter(e=>e.role==='fx')){
 const im=await load(e.file),box=node('article'),c=node('canvas');c.width=256;c.height=256;box.append(c,node('p','',e.nameKo));document.querySelector('.fxgrid').append(box);fxViews.push({e,im,c,seen:new Set()});
}
function tick(now){for(const v of fxViews){const n=reduced?2:Math.floor(now/70)%9,idx=Math.min(n,5),f=v.e.frames[idx],x=v.c.getContext('2d');x.clearRect(0,0,256,256);if(n<6||reduced){x.drawImage(v.im,...f,6,6,244,244);v.seen.add(idx);}}requestAnimationFrame(tick);}requestAnimationFrame(tick);
document.querySelector('#matte').onclick=()=>{const on=document.body.classList.toggle('light');document.querySelector('#matte').setAttribute('aria-pressed',String(on))};
document.querySelector('#motion').onclick=()=>{reduced=!reduced;document.querySelector('#motion').setAttribute('aria-pressed',String(reduced))};
await Promise.all([...document.images].map(im=>im.decode()));window.__IMAGE_REVIEW={manifest:M,fx:fxViews,get reduced(){return reduced},renderer:painter};document.body.dataset.ready='true';
