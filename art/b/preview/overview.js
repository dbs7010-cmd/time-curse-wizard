(async()=>{
 const {manifest,atlases}=window.ART_B_DATA,c=document.querySelector('canvas'),ctx=c.getContext('2d');await document.fonts.load('800 30px SUIT');
 const images={};await Promise.all(manifest.entries.map(e=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{images[e.id]=i;resolve()};i.onerror=reject;i.src='../'+e.file})));
 const frame=(atlas,id,x,y,w,h)=>{const f=atlases[atlas].frames[id].frame;ctx.drawImage(images[atlas],f.x,f.y,f.w,f.h,x,y,w,h)};
 const text=(s,x,y,size=30,weight=800)=>{ctx.fillStyle='#f1e6cd';ctx.font=weight+' '+size+'px SUIT';ctx.textAlign='center';ctx.fillText(s,x,y)};
 ctx.fillStyle='#171c25';ctx.fillRect(0,0,1200,1300);ctx.drawImage(images['bg-spring'],0,0,1200,800);
 const hero=images['hero-mage'],enemy=images['monster-thorn'];const hh=570,hw=hero.width/hero.height*hh,eh=670,ew=enemy.width/enemy.height*eh;
 ctx.drawImage(enemy,1200-ew+4,800-eh,ew,eh);ctx.drawImage(hero,0,800-hh,hw,hh);
 ctx.fillStyle='#171c25';ctx.fillRect(0,800,1200,500);
 const bar=atlases['ui-01'].frames['hp-enemy-frame'].frame,bw=1080,bh=bw/bar.w*bar.h,bx=60,by=835;
 ctx.fillStyle='#bd4946';ctx.fillRect(bx+bw*.055,by+bh*.25,bw*.89*.8,bh*.5);frame('ui-01','hp-enemy-frame',bx,by,bw,bh);text('160 / 200',600,by+bh/2+10,28,800);
 const button=(id,label,x)=>{const f=atlases['ui-01'].frames[id].frame;const w=510,h=w/f.w*f.h;frame('ui-01',id,x,930,w,h);text(label,x+w/2,930+h/2+12,34)};
 button('button-primary','공격',60);button('button-secondary','방어',630);
 for(const[id,x]of [['fireball',60],['wardWeave',260],['frost',460]]){const source=manifest.entries.find(e=>e.frameIds?.includes(id));frame(source.id,id,x,1100,160,160)}
 for(const[id,x]of [['burn',740],['poison',850],['shield',960],['cooldown',1070]])frame('status-01',id,x,1135,80,80);
 text('B안 제작 에셋 · 합성 확인용',915,1260,20,500);document.body.dataset.ready='true';
})().catch(error=>{document.body.dataset.error=String(error)});
