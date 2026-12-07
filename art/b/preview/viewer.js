(async()=>{
const {manifest,catalog,atlases}=window.ART_B_DATA;
await document.fonts.load('700 16px SUIT');
const names={characters:'주인공 · 같은 23세 청년',monsters:'몬스터',backgrounds:'사계절 배경',skills:'스킬 이미지',status:'현재 상태 아이콘',system:'기본 UI 아이콘',ui:'버튼 · 체력바',fx:'이펙트',fonts:'폰트'};
const labels={'hero-mage':'마법사','hero-spellblade':'마법기사','hero-guardian':'수호자','hero-necromancer':'네크로맨서','hero-alchemist':'연금술사','monster-thorn':'가시뿌리','monster-needleRoot':'바늘가지 뿌리','monster-huskRoot':'수피 감긴 뿌리','monster-mushroom':'이끼등불 버섯','monster-leechSpore':'흡수 포자','monster-dartSpore':'탄환갓 버섯','monster-boss-spring':'봄 수호자','monster-boss-summer':'여름 수호자','monster-boss-autumn':'가을 수호자','monster-boss-winter':'겨울 수호자','bg-spring':'봄','bg-summer':'여름','bg-autumn':'가을','bg-winter':'겨울'};
for(const s of catalog)labels[s.id]=s.name;
const h=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;};
Object.assign(labels,{burn:'화상',poison:'중독',shield:'보호막',focus:'집중',curse:'저주',frost:'빙결',stun:'기절',regen:'재생',vulnerable:'취약',weakness:'쇠약',bleed:'출혈',evasion:'회피',critical:'치명타',priority:'우선 행동',counter:'반격',lifesteal:'생명력 흡수',summon:'소환',device:'장치',charge:'충전',guard:'방어',silence:'침묵','rune-link':'문장 연계','boss-rage':'보스 격노',cooldown:'대기',settings:'설정',bag:'가방',book:'마법서',map:'지도',history:'기록',help:'도움말',lock:'잠금',gem:'보석',coin:'은화','sound-on':'소리 켜기','sound-off':'음소거',back:'뒤로',confirm:'확인',close:'닫기',refresh:'새로고침',pause:'일시 정지','fx-firebolt':'불꽃 발사','fx-fire-impact':'화염 충돌','fx-blade-slash':'검격','fx-ward':'보호막','fx-heal':'회복','fx-frost':'냉기','fx-curse':'저주 효과','fx-spark':'전기 충격','fx-reward':'획득','fx-rewind':'시간 회귀'});
const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(src));image.src=src;});
function canvas(w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function draw(ctx,image,frame,{scale=null,centerX=ctx.canvas.width/2,centerY=ctx.canvas.height/2}={}){
 const f=frame.frame,p=frame.pivot||{x:.5,y:.5};scale??=Math.min(ctx.canvas.width*.88/f.w,ctx.canvas.height*.88/f.h);ctx.drawImage(image,f.x,f.y,f.w,f.h,centerX-f.w*p.x*scale,centerY-f.h*p.y*scale,f.w*scale,f.h*scale);
}
for(const [category,title] of Object.entries(names)){
 const section=h('section');section.id=category;section.append(h('h2','',title));const link=h('a','',title.split(' · ')[0]);link.href='#'+category;document.querySelector('#nav').append(link);
 if(category==='fonts'){
  section.append(h('p','type-sample','파이어볼  방어  재의 문장  시간이 되돌아간다.'),h('p','type-number','0123456789  −128  +36'),h('p','','글자·수치·남은 횟수는 이미지와 분리해 표시합니다.'));document.querySelector('main').append(section);continue;
 }
 const entries=manifest.entries.filter(e=>e.category===category);if(!entries.length)continue;
 const grid=h('div',['skills','status','system'].includes(category)?'icons':'grid');section.append(grid);document.querySelector('main').append(section);
 for(const entry of entries){
  if(!entry.atlas){const card=h('article','card'+(category==='backgrounds'?' background':'')),img=new Image();img.src='../'+entry.file;img.alt=labels[entry.id]||entry.id;card.append(img,h('h3','',labels[entry.id]||entry.id),h('small','',entry.id));grid.append(card);continue;}
  const [image,atlas]=await Promise.all([load('../'+entry.file),Promise.resolve(atlases[entry.id])]);
  if(category==='fx'){
   const card=h('article','card fx-card'),c=canvas(384,256),ctx=c.getContext('2d'),button=h('button','','재생');const frames=entry.animation.frames.map(id=>atlas.frames[id]);const commonScale=Math.min(c.width*.7/Math.max(...frames.map(f=>f.frame.w)),c.height*.8/Math.max(...frames.map(f=>f.frame.h)));let token=0;
   function play(){const thisToken=++token,start=performance.now();button.disabled=true;function tick(now){if(thisToken!==token)return;const index=Math.floor((now-start)/entry.animation.frameMs);ctx.clearRect(0,0,c.width,c.height);if(index>=frames.length){button.disabled=false;return;}draw(ctx,image,frames[index],{scale:commonScale});requestAnimationFrame(tick);}requestAnimationFrame(tick);}
   button.onclick=play;draw(ctx,image,frames[2],{scale:commonScale});card.append(c,h('h3','',labels[entry.id]||entry.id),h('small','',frames.length+'프레임 · '+entry.animation.frameMs+'ms/프레임'),button);grid.append(card);continue;
  }
  for(const [id,frame] of Object.entries(atlas.frames)){
   const card=h('article',category==='ui'?'card ui-card':'icon'),c=canvas(category==='ui'?512:192,category==='ui'?160:192),ctx=c.getContext('2d');draw(ctx,image,frame);
   if(category==='ui'){
    const f=frame.frame,scale=Math.min(c.width*.9/f.w,c.height*.8/f.h),x=(c.width-f.w*scale)/2,y=(c.height-f.h*scale)/2;
    if(id.startsWith('hp-')){ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle=id.includes('enemy')?'#be4946':'#8ba996';ctx.fillRect(x+f.w*.07*scale,y+f.h*.31*scale,f.w*.67*scale,f.h*.4*scale);draw(ctx,image,frame,{scale});ctx.fillStyle='#f1e6cd';ctx.font='700 20px SUIT';ctx.textAlign='center';ctx.fillText('160 / 200',c.width/2,c.height/2+7);}
    else if(id.startsWith('button-')||id.startsWith('choice')){ctx.fillStyle='#f1e6cd';ctx.font='800 24px SUIT';ctx.textAlign='center';ctx.fillText(id.startsWith('choice')?'길을 선택한다':id.includes('secondary')?'방어':'공격',c.width/2,c.height/2+8);}
   }
   card.append(c,h('h3','',labels[id]||id),h('small','',id));grid.append(card);
  }
 }
}
document.body.dataset.ready='true';

})().catch(error=>{document.body.dataset.error=error.message;document.querySelector('main').textContent='미리보기를 열지 못했습니다: '+error.message;});
