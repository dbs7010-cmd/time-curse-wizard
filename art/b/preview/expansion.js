(async()=>{
 const {manifest,roster,atlases,notes={}}=window.TCW_EXPANSION,entries=new Map(manifest.entries.map(e=>[e.id,e])),cache=new Map();await document.fonts.load('700 20px SUIT');
 const h=(t,c='',text='')=>{const e=document.createElement(t);e.className=c;e.textContent=text;return e};
 const describe=(card,key)=>{const n=notes[key];card.dataset.assetKey=key;if(!n)return;card.dataset.search=(n.nameKo+' '+n.descriptionKo+' '+key+' '+n.usageNote).toLowerCase();const title=card.querySelector('h3');if(title)title.textContent=n.nameKo;card.append(h('small','asset-id',key));const detail=h('details'),summary=h('summary','','그림 설명 · 사용처');detail.append(summary,h('p','',n.descriptionKo),h('p','','사용: '+n.screens.join(', ')),h('p','',n.usageNote));card.append(detail)};
 const load=async id=>{if(cache.has(id))return cache.get(id);const e=entries.get(id);if(!e)throw Error('Missing entry '+id);const image=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='../'+e.file});cache.set(id,image);return image};
 const region=(id,frame,image)=>frame?atlases[id].frames[frame].frame:{x:0,y:0,w:image.width,h:image.height};
 const fit=(ctx,image,f,x,y,w,h)=>{const scale=Math.min(w/f.w,h/f.h);ctx.drawImage(image,f.x,f.y,f.w,f.h,x+(w-f.w*scale)/2,y+h-f.h*scale,f.w*scale,f.h*scale)};
 const section=(id,title)=>{const e=h('section');e.id=id;e.append(h('h2','',title));document.querySelector('main').append(e);const a=h('a','',title);a.href='#'+id;document.querySelector('nav').append(a);return e};
 for(const [season,name]of [['spring','봄'],['summer','여름'],['autumn','가을'],['winter','겨울']]){
  const s=section(season,name+' · 처음 / 시간 경과 후 강화형'),grid=h('div','pairs');s.append(grid);
  for(const r of roster.monsters.filter(r=>r.season===season)){
   const card=h('article','pair'),canvas=document.createElement('canvas');canvas.width=640;canvas.height=390;const ctx=canvas.getContext('2d');
   for(const [i,key]of ['base','returned'].entries()){const a=r[key];if(!a||!entries.has(a.entry))continue;const im=await load(a.entry),f=region(a.entry,a.frame,im);fit(ctx,im,f,i*320,5,315,380)}
   const labels=h('div','stages');labels.append(h('span','','처음'),h('span','','강화형'));card.append(canvas,h('h3','',r.name+(r.kind==='boss'?' · 보스':'')),labels);grid.append(card);
  }
 }
 if(entries.has('final-boss')){
  const s=section('final-boss','최종 보스 · 전장'),grid=h('div','assets');s.append(grid);
  for(const id of ['final-boss','final-arena']){const card=h('article','asset'),img=new Image();img.src='../'+entries.get(id).file;img.alt=id;card.append(img,h('h3','',id));describe(card,'entry:'+id);grid.append(card)}
 }
 for(const [category,name]of [['backgrounds','배경 · 장소와 시간 변화'],['characters','재능별 주인공'],['skills','스킬'],['status','상태'],['system','기본 아이콘'],['items','아이템 · 사계절 마법서'],['props','이벤트 소품'],['particles','환경 파티클'],['portraits','스승 · 과거 연인 · 보조 인물'],['ui','버튼 · 체력 · 패널'],['illustrations','타이틀 · 사망 · 재회'],['fx','효과 재생']]){
  const s=section(category,name),grid=h('div','assets'+(['backgrounds','illustrations'].includes(category)?' backdrops':''));s.append(grid);
  for(const e of manifest.entries.filter(e=>e.category===category)){
   const im=await load(e.id);
   if(!e.atlas){const card=h('article','asset'),img=new Image();img.src='../'+e.file;img.alt=e.id;card.append(img,h('h3','',e.id));describe(card,'entry:'+e.id);grid.append(card);continue}
   if(category==='fx'){
    const card=h('article','asset fx-card'),c=document.createElement('canvas');c.width=384;c.height=280;const ctx=c.getContext('2d'),frames=e.animation.frames.map(id=>atlases[e.id].frames[id]),scale=Math.min(350/Math.max(...frames.map(f=>f.frame.w)),250/Math.max(...frames.map(f=>f.frame.h))),button=h('button','','재생');
    const draw=f=>{ctx.clearRect(0,0,c.width,c.height);const r=f.frame,p=f.pivot||{x:.5,y:.5};ctx.drawImage(im,r.x,r.y,r.w,r.h,192-r.w*p.x*scale,140-r.h*p.y*scale,r.w*scale,r.h*scale)};draw(frames[2]);button.onclick=()=>{button.disabled=true;const start=performance.now();function tick(now){const i=Math.max(0,Math.floor((now-start)/e.animation.frameMs));if(i>=frames.length){ctx.clearRect(0,0,c.width,c.height);button.disabled=false;return}draw(frames[i]);requestAnimationFrame(tick)}requestAnimationFrame(tick)};card.append(c,h('h3','',e.id),button);describe(card,'entry:'+e.id);grid.append(card);continue;
   }
   for(const [id,f]of Object.entries(atlases[e.id].frames)){
    const card=h('article','asset'),c=document.createElement('canvas');c.width=category==='ui'?500:220;c.height=category==='ui'?300:220;fit(c.getContext('2d'),im,f.frame,5,5,c.width-10,c.height-10);card.append(c,h('h3','',id));describe(card,'frame:'+e.id+'/'+id);grid.append(card);
   }
  }
 }
 const vectors=section('vectors','로고 · 챕터 · 앱 아이콘'),vg=h('div','assets');vectors.append(vg);
 for(const e of manifest.vectorAssets){const card=h('article','asset'),img=new Image();img.src='../'+e.file;img.alt=e.id;img.style.maxHeight='220px';img.style.objectFit='contain';card.append(img,h('h3','',e.id));describe(card,'vector:'+e.id);vg.append(card)}
 const fonts=section('fonts','서체 · 전투 숫자');fonts.append(h('p','','시간과 저주와 마법사 · 파이어볼 · 보호막 · 시간이 되돌아간다.'),h('p','type-number','0123456789  −128  +36'));
 await Promise.all([...document.images].map(i=>i.complete?Promise.resolve():new Promise((ok,no)=>{i.onload=ok;i.onerror=no})));
 const search=document.querySelector('#asset-search');if(search)search.oninput=()=>{const q=search.value.toLowerCase().trim();document.querySelectorAll('article').forEach(c=>{c.hidden=!!q&&!(c.dataset.search||c.textContent.toLowerCase()).includes(q)})};
 document.body.dataset.ready='true';
})().catch(e=>{document.body.dataset.error=String(e);console.error(e)});
