(async()=>{
 const {manifest,roster,atlases}=window.TCW_EXPANSION,entries=new Map(manifest.entries.map(e=>[e.id,e])),c=document.querySelector('canvas'),ctx=c.getContext('2d');await document.fonts.load('800 34px SUIT');
 const load=id=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='../'+entries.get(id).file});
 ctx.fillStyle='#171c25';ctx.fillRect(0,0,c.width,c.height);
 const text=(s,x,y,size=32,color='#efe4cb')=>{ctx.font='800 '+size+'px SUIT';ctx.fillStyle=color;ctx.textAlign='left';ctx.fillText(s,x,y)};
 text('시간과 저주와 마법사 · B안',60,65,40);text('같은 몬스터, 오랜 세월 후 훨씬 강해진 모습',60,110,28,'#b8b6ae');
 text('처음',330,170,28);text('돌아오는 계절 · 강화형',840,170,28);
 for(const [k,id]of ['spring-briarHare','summer-stormBeetle','autumn-harvestScarecrow','winter-rimeWolf'].entries()){
  const r=roster.monsters.find(r=>r.id===id),y=205+k*405;ctx.fillStyle='#222b36';ctx.fillRect(45,y,1310,385);text(['봄','여름','가을','겨울'][k],70,y+50,30);text(r.name,70,y+83,20,'#bcb6a6');
  for(const [i,stage]of ['base','returned'].entries()){
   const a=r[stage],im=await load(a.entry),f=a.frame?atlases[a.entry].frames[a.frame].frame:{x:0,y:0,w:im.width,h:im.height};
   const scale=Math.min(490/f.w,350/f.h);ctx.drawImage(im,f.x,f.y,f.w,f.h,230+i*540+(490-f.w*scale)/2,y+365-f.h*scale,f.w*scale,f.h*scale)
  }
 }
 text('일반 40종 + 강화형 40종 · 계절 보스 8종 · 최종 보스 1종',60,1880,25,'#bcb6a6');document.body.dataset.ready='true';
})().catch(e=>{document.body.dataset.error=String(e)});
