import * as Phaser from './vendor/phaser.esm.js';

// Talent-flavoured combat effects (2026-12-10, user: "전투 이펙트 비주얼 재능별로 특색있게").
// Each skill has a style drawn from its talent and path, so a fire mage, a frost mage and a rune
// knight never look alike:
//   마법사   fire (불덩이·화상) · arcane (보라 마력 구슬·충전) · frost (얼음 창·냉기·빙결)
//   마법기사 slash (초승달 검기) · rune (룬 원진 + 검광) · counter (받아치는 섬광)
//   수호자   bash (방패 충격파) · thorn (땅에서 솟는 가시) · charge (뒤로 물러섰다 돌진·충격파)
//   네크로   dark (휘어 나는 저주) · bone (땅에서 솟는 뼈·시체) · wisp (흔들리며 나는 망령)
//   연금술사 zap (번개 장치) · venom (약병·독 안개) · blast (약병 폭발)
// The renderer only shows engine events: numbers, health and outcomes never come from here.
export const SKILL_STYLE={
  fireball:'fire',comet:'meteor',splitSpark:'fire',ashBrand:'fire',embers:'fire',sunburst:'fire',
  arcaneBolt:'arcane',arcaneVolley:'arcane',arcaneCollapse:'arcaneBig',manaWard:'arcane',
  iceLance:'ice',blizzard:'blizzard',iceCage:'iceCage',iceShatter:'shatter',frost:'ice',
  arcslash:'slash',flurry:'slash',bladeStorm:'slash',finishCut:'slashBig',counterCut:'counter',
  runeEdge:'rune',runeSlash:'rune',runeBurst:'runeBig',spellEdge:'rune',
  riposte:'counter',edgeGuard:'counter',counterRush:'counter',
  shieldbash:'bash',shieldCrash:'bashBig',bulwark:'bash',returnStrike:'bashBig',
  thornBash:'thorn',thornGrow:'thorn',thornBurst:'thornBig',bastion:'thorn',
  chargeStrike:'charge',warCry:'charge',heavyBlow:'chargeBig',rampage:'chargeBig',
  darkBolt:'dark',wither:'dark',bloodPact:'dark',rot:'dark',drainThread:'dark',curse:'dark',
  boneCharge:'bone',boneArmor:'bone',corpseBlast:'boneBig',graveCall:'bone',corpse:'bone',
  wispCall:'wisp',boneWisp:'wisp',wispVolley:'wisp',wispBurst:'wispBig',summon:'wisp',
  sparkcoil:'zap',deviceCommand:'zap',deployTurret:'zap',overclock:'zap',fullSalvo:'zap',device:'zap',arcFlash:'zapBig',
  venomDart:'venom',toxicMist:'mist',emberVial:'vial',venomBurst:'mistBig',toxin:'mist',
  detonate:'blast',chargeVial:'blast',
  gale:'gale',
};
const COLOR={fire:0xffa050,meteor:0xffc070,arcane:0xb88cff,arcaneBig:0xc9a2ff,ice:0xa8e4ff,blizzard:0xd8f2ff,iceCage:0x9fd8ff,shatter:0xcff0ff,
  slash:0xeaf3ff,slashBig:0xfff2c8,rune:0x7fe8ff,runeBig:0x8ff0ff,counter:0xfff6d8,
  bash:0xffd27a,bashBig:0xffc24a,thorn:0x8fd16a,thornBig:0xa6e07a,charge:0xff8a4a,chargeBig:0xff7038,
  dark:0xa46bff,bone:0xdfe9cf,boneBig:0xc6f0b0,wisp:0xbfe8ff,wispBig:0xd6f4ff,
  zap:0x9fe6ff,zapBig:0xfff27a,venom:0x9be35a,mist:0x8fd35a,mistBig:0x7ccf4a,vial:0xff9a4a,blast:0xff7a3a,gale:0xb8e6c4};
// Which family a style belongs to: how the hero moves and which sheet lands on the enemy.
const MELEE=new Set(['slash','slashBig','counter','bash','bashBig','charge','chargeBig','thorn','thornBig']);
const SHEET={fire:'fire-impact',meteor:'fire-impact',arcane:'spark',arcaneBig:'spark',ice:'frost',blizzard:'frost',iceCage:'frost',shatter:'frost',
  slash:'blade-slash',slashBig:'blade-slash',rune:'blade-slash',runeBig:'spark',counter:'blade-slash',bash:'spark',bashBig:'spark',
  thorn:'vine',thornBig:'vine',charge:'heavy-claw',chargeBig:'heavy-claw',dark:'curse',bone:'raise',boneBig:'raise',wisp:'curse',wispBig:'curse',
  zap:'spark',zapBig:'spark',venom:'toxin',mist:'toxin',mistBig:'toxin',vial:'reagent',blast:'reagent',gale:'blade-slash'};
// The talent's guard, drawn on the hero: veil, parry, hold, bone wall, smoke.
const GUARD={mage:{color:0xb88cff,sheet:'ward'},spellblade:{color:0xeaf3ff,sheet:'blade-slash'},guardian:{color:0xffd27a,sheet:'ward'},necromancer:{color:0xc6f0b0,sheet:'raise'},alchemist:{color:0xb9c2c8,sheet:'toxin'}};
// Lingering marks on the enemy for the statuses the hero put there.
const AURA={burn:0xff9a4a,toxin:0x9be35a,curse:0xa46bff,chill:0xbfe8ff,frozen:0xa8e4ff,weaken:0x9a9aa6,reagent:0xff6a8a};
export const STATUS_POP={burn:'화상',toxin:'독',curse:'저주',chill:'냉기',frozen:'빙결',weaken:'약화',reagent:'시약',charge:'충전',stack:'기세',thorns:'가시',evade:'회피'};
const POP_COLOR={burn:'#ffb06a',toxin:'#b8e67a',curse:'#c79cff',chill:'#cdeeff',frozen:'#a8e4ff',weaken:'#c8c8d2',reagent:'#ff9ab0',charge:'#d6b8ff',stack:'#ffe2a0',thorns:'#b8e08a',evade:'#d8e4ea'};

export const styleOf=spell=>SKILL_STYLE[spell]||null;

export function createTalentFx(k){
  // k: {scene,keep,discard,wait,tween,duration,motion,burst,shake,anchor,actor,width,height}
  const {keep,discard,wait,tween,duration,motion,burst,shake,anchor}=k;
  const S=()=>k.scene();
  const glow=(x,y,r,color,alpha=.5,depth=21)=>keep(S().add.circle(x,y,r,color,alpha).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD));
  const fade=(obj,ms,extra={})=>tween(obj,{alpha:0,duration:ms,...extra}).then(()=>discard(obj));

  // An expanding ring: shockwaves, rune circles, shield impacts.
  function ring(x,y,color,{from=20,to=160,width=10,ms=260,squash=1}={}){
    const g=keep(S().add.graphics().setDepth(23));const p={r:from,a:1};
    return tween(p,{r:to,a:0,duration:ms,ease:'Quad.easeOut',onUpdate:()=>{g.clear();g.lineStyle(width*(.5+p.a*.8),color,p.a*.9);g.strokeEllipse(x,y,p.r*2,p.r*2*squash);g.lineStyle(width*.35,0xffffff,p.a*.8);g.strokeEllipse(x,y,p.r*2,p.r*2*squash);}}).then(()=>discard(g));
  }
  // A crescent sword-light across the target: an arc of about 110 degrees whose middle passes
  // through the target, drawn from one end to the other, then it fades outward.
  function crescent(x,y,color,{angle=-.5,size=190,thick=22,ms=200,flip=false}={}){
    const span=Math.PI*.62,start=(flip?Math.PI*.15:-Math.PI*.85)+angle*.4,mid=start+span/2;
    const cx=x-Math.cos(mid)*size,cy=y-Math.sin(mid)*size;
    const g=keep(S().add.graphics().setDepth(24));
    const draw=t=>{g.clear();for(const [w,a,c] of [[thick*1.6,.25,color],[thick,.8,color],[thick*.4,1,0xffffff]]){g.lineStyle(w,c,a);g.beginPath();g.arc(cx,cy,size,start,start+span*t,false);g.strokePath();}};
    const p={t:0};
    return tween(p,{t:1,duration:ms*.5,ease:'Quad.easeOut',onUpdate:()=>draw(p.t)}).then(()=>fade(g,ms*.7));
  }
  // A ring of short strokes that turns: a rune circle.
  function runeCircle(x,y,color,{size=120,ms=420}={}){
    const g=keep(S().add.graphics().setDepth(22).setBlendMode(Phaser.BlendModes.ADD));g.setPosition(x,y);
    g.lineStyle(6,color,.9);g.strokeCircle(0,0,size);g.lineStyle(3,color,.7);g.strokeCircle(0,0,size*.72);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.lineStyle(5,color,.95);g.lineBetween(Math.cos(a)*size*.74,Math.sin(a)*size*.74,Math.cos(a+.25)*size*.96,Math.sin(a+.25)*size*.96);}
    const pts=[0,1,2].map(i=>{const a=-Math.PI/2+i*Math.PI*2/3;return [Math.cos(a)*size*.7,Math.sin(a)*size*.7];});g.lineStyle(4,color,.8);g.strokeTriangle(...pts.flat());
    g.setScale(.5).setAlpha(0);
    return tween(g,{scale:1,alpha:1,angle:60,duration:ms*.5,ease:'Back.easeOut'}).then(()=>fade(g,ms*.5,{angle:120,scale:1.1}));
  }
  // 2026-12-28 (user: "효과 넣어", 뿅뿅): projectiles read at a glance on a phone. Bigger body with a white
  // core, a flash at the hand, a continuous trail in the element's colour and, per kind, its own shape:
  // orbs carry two orbiting sparks, shards are long lances shedding frost dust, vials spin.
  // Each flight lasts 0.26–0.32 s, so a cast stays inside about half a second.
  // On a slow phone (the stage falls well under its own frame rate) the extra particles drop to a third.
  const lite=()=>{const loop=S()?.game?.loop,f=loop?.actualFps,t=loop?.targetFps||60;return typeof f==='number'&&f>0&&f<t*.72;};
  async function fly(kind,color,{from=anchor('player','hand'),to=anchor('enemy'),ms=210,arc=36,wave=0,size=16}={}){
    const s=S(),slow=lite(),flight=Math.max(260,Math.min(320,ms+70)),big=size*2.6;let body,core=null,mates=[];
    const angle=Math.atan2(to.y-from.y,to.x-from.x);
    if(kind==='shard'){body=keep(s.add.triangle(from.x,from.y,0,0,190,22,0,44,color,1).setDepth(22).setBlendMode(Phaser.BlendModes.ADD));core=keep(s.add.triangle(from.x,from.y,0,0,140,11,0,22,0xffffff,1).setDepth(23));body.setRotation(angle);core.setRotation(angle);}
    else if(kind==='vial'){body=keep(s.add.rectangle(from.x,from.y,36,54,color,1).setDepth(22).setStrokeStyle(5,0xfff4dc,.95));}
    else{body=keep(s.add.circle(from.x,from.y,big,color,1).setDepth(22).setBlendMode(Phaser.BlendModes.ADD));core=keep(s.add.circle(from.x,from.y,big*.45,0xffffff,1).setDepth(23));
      if(motion()&&!slow)mates=[0,1].map(()=>keep(s.add.circle(from.x,from.y,big*.32,0xffffff,.95).setDepth(23).setBlendMode(Phaser.BlendModes.ADD)));}
    const halo=glow(from.x,from.y,(kind==='shard'?60:big)*2.6,color,.42,21),bloom=glow(from.x,from.y,(kind==='shard'?60:big)*4.2,color,.16,20);
    if(motion()){const flash=glow(from.x,from.y,Math.max(big,40)*1.4,0xffffff,.9,24);fade(flash,160,{scale:3});}
    const p={t:0};let n=0;
    await tween(p,{t:1,duration:flight,ease:kind==='shard'?'Quad.easeIn':'Sine.easeIn',onUpdate:()=>{
      const t=p.t,x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*arc+Math.sin(t*Math.PI*3)*wave;
      body.setPosition(x,y);halo.setPosition(x,y);bloom.setPosition(x,y);if(core)core.setPosition(x,y);if(kind==='vial')body.setAngle(t*540);
      mates.forEach((m,i)=>{const a=t*Math.PI*6+i*Math.PI;m.setPosition(x+Math.cos(a)*big*1.3,y+Math.sin(a)*big*1.3);});
      if(!motion())return;n++;
      if(!slow||n%3===0){const d=glow(x,y,(kind==='shard'?34:big)*.8,color,.55,20);fade(d,240,{scale:.25});}
      if(kind==='shard'&&!slow){for(let q=0;q<2;q++){const dust=keep(s.add.circle(x+(Math.random()-.5)*40,y+(Math.random()-.5)*40,3+Math.random()*3,0xffffff,.95).setDepth(22).setBlendMode(Phaser.BlendModes.ADD));tween(dust,{y:dust.y+40,alpha:0,scale:.3,duration:340}).then(()=>discard(dust));}}
    }});
    discard(body);discard(halo);discard(bloom);if(core)discard(core);for(const m of mates)discard(m);
  }
  // Spikes, bones or ice rising from the ground under the enemy.
  async function rise(color,{count=5,tall=150,spread=220,shape='spike'}={}){
    const e=k.actor('enemy'),base=e?.visible?e.y-6:k.height()*.7,cx=anchor('enemy').x,s=S(),parts=[];
    for(let i=0;i<count;i++){const x=cx+((i/(count-1||1))-.5)*spread+(Math.random()-.5)*24,h=tall*(.6+Math.random()*.5);
      const part=shape==='bone'?keep(s.add.rectangle(x,base,14,h,color,1).setOrigin(.5,1).setDepth(23).setAngle((Math.random()-.5)*30)):keep(s.add.triangle(x,base,0,h,28,h,14,0,color,1).setOrigin(.5,1).setDepth(23));
      part.setScale(1,.05);parts.push(part);}
    await Promise.all(parts.map((p,i)=>tween(p,{scaleY:1,duration:90,delay:i*25,ease:'Back.easeOut'})));
    for(const p of parts)fade(p,260,{scaleY:.2});
  }
  // A cloud that swells and drifts: poison mist, smoke.
  function cloud(x,y,color,{n=6,r=60,spread=150,ms=520}={}){
    for(let i=0;i<n;i++){const c=keep(S().add.circle(x+(Math.random()-.5)*spread,y+(Math.random()-.5)*spread*.5,r*(.6+Math.random()*.5),color,.38).setDepth(22));c.setScale(.3);
      tween(c,{scale:1.3,alpha:0,y:c.y-30,duration:ms+i*40,ease:'Sine.easeOut'}).then(()=>discard(c));}
  }
  // A forked lightning line, redrawn a few times.
  async function bolt(color,{from=anchor('player','hand'),to=anchor('enemy'),flicks=3}={}){
    const g=keep(S().add.graphics().setDepth(24).setBlendMode(Phaser.BlendModes.ADD));
    for(let f=0;f<flicks;f++){g.clear();for(const [w,c,a] of [[12,color,.5],[4,0xffffff,1]]){g.lineStyle(w,c,a);g.beginPath();g.moveTo(from.x,from.y);
      for(let i=1;i<8;i++){const t=i/8;g.lineTo(from.x+(to.x-from.x)*t+(Math.random()-.5)*50,from.y+(to.y-from.y)*t+(Math.random()-.5)*50);}g.lineTo(to.x,to.y);g.strokePath();}
      await wait(45);}
    discard(g);
  }
  // A soft wash of the style's colour over the stage (a camera flash is too harsh for every cast).
  function zoom(amount=1.06,ms=220){if(!motion())return;const cam=S().cameras.main,z=cam.zoom;cam.setZoom(z*amount);S().tweens.add({targets:cam,zoom:z,duration:duration(ms),ease:'Quad.easeOut'});}
  // A green claw of three strokes: a raised corpse's blow.
  async function claw(x,y,color){
    if(!motion())return;const s=S();
    for(let i=0;i<3;i++){const g=keep(s.add.graphics().setDepth(25).setBlendMode(Phaser.BlendModes.ADD));const ox=(i-1)*34,len=170;
      g.lineStyle(14,color,.5);g.lineBetween(x+ox-len*.35,y-len*.5,x+ox+len*.35,y+len*.5);g.lineStyle(5,0xffffff,1);g.lineBetween(x+ox-len*.35,y-len*.5,x+ox+len*.35,y+len*.5);
      g.setScale(.2).setAlpha(1);tween(g,{scale:1,duration:90,delay:i*30,ease:'Quad.easeOut'}).then(()=>fade(g,160));}
    await wait(120);await impact({x,y},color,false,'bone');
  }
  function burstMotes(x,y,color,{n=10,spread=160,rise=160}={}){
    if(!motion())return;const s=S();if(lite())n=Math.ceil(n/3);
    for(let i=0;i<n;i++){const m=keep(s.add.circle(x+(Math.random()-.5)*spread,y,3+Math.random()*4,Math.random()<.5?color:0x9be8c4,1).setDepth(25).setBlendMode(Phaser.BlendModes.ADD));
      tween(m,{y:y-rise*(.6+Math.random()*.6),x:m.x+(Math.random()-.5)*40,alpha:0,duration:520+Math.random()*260,ease:'Sine.easeOut'}).then(()=>discard(m));}
  }
  // Life pulled back from the enemy to the hero: green motes along a curve (0.4 s).
  function drain(color){
    if(!motion())return;const from=anchor('enemy'),to=anchor('player','hand'),s=S(),n=lite()?4:10;
    for(let i=0;i<n;i++){const m=keep(s.add.circle(from.x,from.y,4+Math.random()*3,color,1).setDepth(24).setBlendMode(Phaser.BlendModes.ADD));const p={t:0},bend=(Math.random()-.5)*160;
      tween(p,{t:1,duration:380,delay:i*22,ease:'Sine.easeIn',onUpdate:()=>{const t=p.t;m.setPosition(from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*(60+bend));}}).then(()=>discard(m));}
  }
  // A burst of star shapes: critical hits.
  function stars(x,y,color=0xffd27a){if(!motion())return;const s=S(),n=lite()?3:7;{const big=keep(s.add.star(x,y,8,40,110,0xfff2c0,1).setDepth(26).setBlendMode(Phaser.BlendModes.ADD));big.setScale(.3);tween(big,{scale:1.6,angle:40,alpha:0,duration:320,ease:'Quad.easeOut'}).then(()=>discard(big));}
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.4,st=keep(s.add.star(x,y,5,9,22,Math.random()<.5?0xffffff:color,1).setDepth(26).setBlendMode(Phaser.BlendModes.ADD));tween(st,{x:x+Math.cos(a)*220,y:y+Math.sin(a)*220,angle:180,scale:.4,alpha:0,duration:420,ease:'Quad.easeOut'}).then(()=>discard(st));}}
  function tint(color,ms=120,alpha=.22){if(!motion())return;const r=keep(S().add.rectangle(0,0,k.width,k.height(),color,alpha).setOrigin(0).setDepth(29).setBlendMode(Phaser.BlendModes.ADD));fade(r,ms*2);}
  // 2026-12-15 (user: 이펙트 대규모 업그레이드): every blow lands with sparks, a shockwave, a white
  // flash on the enemy, a short hit-stop, and for big blows a camera punch and a coloured wash.
  function sparks(x,y,color,{n=14,dist=170,size=7,ms=360}={}){
    if(!motion())return;const s=S();if(lite())n=Math.ceil(n/3);
    for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,d=dist*(.45+Math.random()*.7),len=size*(1.5+Math.random()*2.2);
      const line=keep(s.add.rectangle(x,y,len,size*.55,Math.random()<.35?0xffffff:color,1).setDepth(25).setRotation(a).setBlendMode(Phaser.BlendModes.ADD));
      tween(line,{x:x+Math.cos(a)*d,y:y+Math.sin(a)*d+30,scaleX:.2,alpha:0,duration:ms*(.7+Math.random()*.5),ease:'Quad.easeOut'}).then(()=>discard(line));}
  }
  function embers(x,y,color,{n=10,spread=160,ms=900}={}){
    if(!motion())return;const s=S();if(lite())n=Math.ceil(n/3);
    for(let i=0;i<n;i++){const c=keep(s.add.circle(x+(Math.random()-.5)*spread,y+(Math.random()-.3)*spread*.5,2+Math.random()*3,color,1).setDepth(25).setBlendMode(Phaser.BlendModes.ADD));
      tween(c,{y:c.y-60-Math.random()*90,x:c.x+(Math.random()-.5)*60,alpha:0,duration:ms*(.6+Math.random()*.6),ease:'Sine.easeOut'}).then(()=>discard(c));}
  }
  // Falling pieces with weight (bone chips, ice shards, drips, leaves): they arc up and drop.
  function debris(x,y,color,{n=10,shape='chip',size=8,ms=620,up=120}={}){
    if(!motion())return;const s=S();if(lite())n=Math.ceil(n/3);
    for(let i=0;i<n;i++){const dx=(Math.random()-.5)*260,top=y-up*(.4+Math.random()*.8),w=size*(.7+Math.random()*.8);
      const p=keep(shape==='shard'?s.add.triangle(x,y,0,0,w*2.4,w*.4,0,w*.8,color,1):shape==='drop'?s.add.ellipse(x,y,w*.7,w*1.2,color,1):shape==='leaf'?s.add.ellipse(x,y,w*1.6,w*.6,color,1):s.add.rectangle(x,y,w,w*.7,color,1));
      p.setDepth(25).setRotation(Math.random()*6);if(shape!=='chip')p.setBlendMode(Phaser.BlendModes.ADD);
      tween(p,{x:x+dx*.5,y:top,rotation:p.rotation+(Math.random()-.5)*4,duration:ms*.35,ease:'Quad.easeOut'}).then(()=>tween(p,{x:x+dx,y:y+140+Math.random()*80,alpha:0,duration:ms*.65,ease:'Quad.easeIn'})).then(()=>discard(p));}
  }
  // Dark and spirit blows pull inward instead of bursting out.
  function implode(x,y,color,{n=12,r=190,ms=320}={}){
    if(!motion())return;const s=S();
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.3,c=keep(s.add.circle(x+Math.cos(a)*r,y+Math.sin(a)*r,4+Math.random()*4,color,.9).setDepth(25).setBlendMode(Phaser.BlendModes.ADD));
      tween(c,{x,y,scale:.2,alpha:.2,duration:ms*(.8+Math.random()*.4),ease:'Cubic.easeIn'}).then(()=>discard(c));}
  }
  // Each family lands differently (2026-12-15, user: 너무 원패턴으로 보이는 이펙트는 수정).
  const FAMILY_LAND={ice:'ice',blizzard:'ice',iceCage:'ice',shatter:'ice',dark:'dark',wisp:'dark',wispBig:'dark',bone:'bone',boneBig:'bone',
    venom:'venom',mist:'venom',mistBig:'venom',thorn:'thorn',thornBig:'thorn',arcane:'arcane',arcaneBig:'arcane',rune:'arcane',runeBig:'arcane',vial:'venom'};
  // 2026-12-31 (민건님 19:37, 타격감): the freeze is longest on a critical, and only a big or critical blow shakes the field.
  async function impact(to,color,big,style,critical=false){
    const e=k.actor('enemy');
    if(!motion())return;
    const land=FAMILY_LAND[style]||'spark';
    {const pop=glow(to.x,to.y,big?90:64,color,.9,24);fade(pop,lite()?120:180,{scale:big?3.6:3});}
    // 2026-12-28 (user: "더 화려하게"): a wide shockwave in white and the element's colour, and a quick white flash.
    void ring(to.x,to.y,0xffffff,{from:20,to:big?340:240,width:big?16:11,ms:big?300:240});
    if(!lite())void ring(to.x,to.y,color,{from:40,to:big?400:290,width:big?10:7,ms:big?360:300});
    tint(0xffffff,big?90:60,big?.34:.2);
    void ring(to.x,to.y,land==='dark'?color:0xffffff,{from:land==='dark'?(big?220:150):8,to:land==='dark'?10:big?200:130,width:big?10:6,ms:big?260:200});
    if(land==='spark'){sparks(to.x,to.y,color,{n:big?26:14,dist:big?260:170,size:big?9:7});embers(to.x,to.y,color,{n:big?16:8});}
    else if(land==='ice')debris(to.x,to.y,color,{n:big?16:9,shape:'shard',size:9,up:90});
    else if(land==='dark'){implode(to.x,to.y,color,{n:big?18:11});embers(to.x,to.y,color,{n:big?10:5,ms:1200});}
    else if(land==='bone')debris(to.x,to.y,color,{n:big?14:8,shape:'chip',size:10,up:150});
    else if(land==='venom'){debris(to.x,to.y+20,color,{n:big?12:7,shape:'drop',size:9,up:60,ms:800});embers(to.x,to.y,color,{n:big?10:6,ms:1300});}
    else if(land==='thorn')debris(to.x,to.y,color,{n:big?14:8,shape:'leaf',size:9,up:130});
    else if(land==='arcane'){sparks(to.x,to.y,color,{n:big?18:10,dist:big?220:140,size:5});void ring(to.x,to.y,color,{from:4,to:big?160:100,width:3,ms:420});}
    if(e?.visible){e.setTintFill(0xffffff);const s=e.getData('scale')||e.scaleX;e.setScale(s*1.04,s*.96);
      await wait(big||critical?90:55);e.clearTint();e.setScale(s);}
    if(big){tint(color,160,.3);shake(.022,220);zoom(1.08,240);}
    else if(critical){shake(.012,130);cross(to.x,to.y);}
  }
  // A critical blow: two long white-gold cuts crossing at the point of contact.
  function cross(x,y){for(const a of [-.7,.75]){const l=keep(S().add.rectangle(x,y,430,13,0xffe9a8,1).setRotation(a).setDepth(26).setBlendMode(Phaser.BlendModes.ADD));l.setScale(.2,1);tween(l,{scaleX:1,scaleY:.15,alpha:0,duration:230,ease:'Quad.easeOut'}).then(()=>discard(l));}}
  // A blow caught on the guard: a plate in the talent's colour at the point of contact, and chips flying back at the enemy.
  function block(talent,hard=false){
    if(!motion())return;const p=anchor('player'),c=(GUARD[talent]||GUARD.mage).color,x=p.x+70,y=p.y-30,g=keep(S().add.graphics().setDepth(26));g.setPosition(x,y);
    for(const [w,a,col] of [[34,.25,c],[16,.9,c],[6,1,0xffffff]]){g.lineStyle(w,col,a);g.beginPath();g.arc(-120,40,170,-1.15,.35,false);g.strokePath();}
    tween(g,{x:x-(hard?26:12),alpha:0,duration:hard?300:220,ease:'Quad.easeOut'}).then(()=>discard(g));
    sparks(x+20,y-10,c,{n:lite()?4:hard?14:8,dist:hard?190:120,size:6});
  }
  // A blow answered: a thin gold line runs from the hero to the enemy before the cut lands.
  async function answer(){
    const a=anchor('player'),b=anchor('enemy');if(!motion())return;
    const g=keep(S().add.graphics().setDepth(25).setBlendMode(Phaser.BlendModes.ADD)),p={t:0};
    await tween(p,{t:1,duration:90,ease:'Quad.easeIn',onUpdate:()=>{g.clear();g.lineStyle(12,0xffd98a,.9);const s=Math.max(0,p.t-.45);g.lineBetween(a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s,a.x+(b.x-a.x)*p.t,a.y+(b.y-a.y)*p.t);}});
    fade(g,120);void crescent(b.x,b.y,0xffe2a0,{angle:.5,size:180,thick:20,ms:200,flip:true});
  }
  // Light gathering into the hero's hand before a spell.
  function gather(color){
    if(!motion())return;const p=anchor('player','hand'),s=S();
    for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2,d=90+Math.random()*70,c=keep(s.add.circle(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,3+Math.random()*3,color,1).setDepth(22).setBlendMode(Phaser.BlendModes.ADD));
      tween(c,{x:p.x,y:p.y,alpha:.2,duration:200+Math.random()*80,ease:'Quad.easeIn'}).then(()=>discard(c));}
  }
  async function heroStep(distance=60,back=false){
    const h=k.actor('player');if(!motion()||!h?.visible)return;const x=h.x,y=h.y;
    // A long step (a dash) leaves a fading afterimage where the hero stood.
    if(distance>=150){const ghost=keep(S().add.image(x,y,h.texture.key).setOrigin(.5,1).setScale(h.scaleX,h.scaleY).setAlpha(.35).setDepth(5).setTint(0xcfe0ff));fade(ghost,260);}
    if(back)await tween(h,{x:x-26,duration:80,ease:'Quad.easeOut'});
    await tween(h,{x:x+distance,y:y-distance*.25,duration:back?80:90,ease:'Quad.easeIn'});
    S().tweens.add({targets:h,x,y,duration:duration(170),ease:'Quad.easeOut'});
  }
  async function heroCast(color){
    const h=k.actor('player'),p=anchor('player','hand');gather(color);const g=glow(p.x,p.y,30,color,.7,21);fade(g,300,{scale:2.8});
    if(motion()&&h?.visible){const s=h.getData('scale');await tween(h,{scaleX:s*1.025,scaleY:s*1.025,duration:80,yoyo:true});}else await wait(80);
  }

  // The hero's blow: returns once it lands, so the number and recoil follow at impact.
  async function attack(spell,event={}){
    // Fire keeps the painted firebolt and impact sheets in portrait-scene.js.
    const style=styleOf(spell);if(!style||style==='fire')return false;
    const color=COLOR[style],to=anchor('enemy'),later=(event.hit||0)>0,big=/Big$/.test(style)||style==='meteor'||style==='shatter';
    const sheet=SHEET[style];
    if(!motion()){void burst(sheet,to.x,to.y,{size:360,tint:color});return true;}
    if(MELEE.has(style)){
      // 마법기사 runs in to cut, 수호자 charges shoulder first: both cross the field, not a nudge.
      if(style.startsWith('charge'))await heroStep(big?260:210,!later);
      else if(!later)await heroStep(style.startsWith('slash')||style==='counter'?230:style.startsWith('bash')?90:70);
      else await wait(20);
    }else if(!later)await heroCast(color);
    switch(style){
            case 'meteor':await fly('orb',color,{from:{x:to.x+180,y:-60},size:30,ms:260,arc:0});shake(.012,160);void ring(to.x,to.y+60,color,{to:220,squash:.35});break;
      case 'arcane':await fly('orb',color,{size:14,ms:190,wave:22});void ring(to.x,to.y,color,{from:10,to:90,width:6,ms:200});break;
      case 'arcaneBig':void ring(to.x,to.y,color,{from:220,to:20,width:12,ms:240});await wait(200);void ring(to.x,to.y,0xffffff,{from:10,to:240,width:14,ms:300});tint(color,120);shake(.01,140);break;
      case 'ice':await fly('shard',color,{ms:170,arc:6});break;
      case 'blizzard':for(let i=0;i<5;i++){void fly('shard',color,{from:{x:to.x-160+i*60,y:-40},to:{x:to.x-60+i*30,y:to.y+40},ms:170,arc:0});await wait(28);}await wait(120);break;
      case 'iceCage':await fly('shard',color,{ms:160,arc:4});await rise(color,{count:6,tall:200,spread:260});break;
      case 'shatter':await fly('shard',color,{ms:150,arc:0});for(let i=0;i<10;i++){const a=i/10*Math.PI*2,sh=keep(S().add.triangle(to.x,to.y,0,0,28,4,0,8,COLOR.shatter,1).setDepth(24).setRotation(a));tween(sh,{x:to.x+Math.cos(a)*180,y:to.y+Math.sin(a)*180,alpha:0,duration:320}).then(()=>discard(sh));}tint(0xcff0ff,110);shake(.012,150);break;
      // The blow lands as the arc sweeps through, not after it has faded.
      case 'slash':void crescent(to.x,to.y,color,{angle:later?.9:-.5,flip:Boolean(later&&event.hit%2),ms:180});await wait(90);break;
      case 'slashBig':void crescent(to.x,to.y,color,{angle:-.5,size:230,thick:30,ms:220});await crescent(to.x,to.y,color,{angle:.7,size:230,thick:30,ms:220,flip:true});tint(color,90);shake(.012,150);break;
      case 'counter':tint(0xffffff,70);await crescent(to.x,to.y,color,{angle:.2,size:200,thick:16,ms:150});break;
      case 'rune':void runeCircle(to.x,to.y,color,{size:110,ms:380});await wait(120);await crescent(to.x,to.y,color,{angle:-.4,ms:180});break;
      case 'runeBig':await runeCircle(to.x,to.y,color,{size:170,ms:360});void ring(to.x,to.y,color,{from:30,to:260,width:14});tint(color,120);shake(.012,150);break;
      case 'bash':void ring(to.x,to.y,color,{from:30,to:200,width:16,ms:240});shake(.01,120);break;
      case 'bashBig':void ring(to.x,to.y,color,{from:30,to:260,width:20,ms:280});void ring(to.x,to.y+80,color,{from:40,to:280,width:10,ms:320,squash:.3});shake(.016,180);break;
      case 'thorn':await rise(color,{count:5,tall:150,spread:200});break;
      case 'thornBig':await rise(color,{count:8,tall:230,spread:300});shake(.012,150);break;
      case 'charge':void ring(to.x,to.y+70,color,{from:30,to:220,width:12,ms:260,squash:.35});shake(.012,150);break;
      case 'chargeBig':void ring(to.x,to.y+70,color,{from:30,to:300,width:16,ms:300,squash:.35});void ring(to.x,to.y,0xffd0a0,{from:20,to:200,width:10});tint(color,110);shake(.018,200);break;
      case 'dark':await fly('orb',color,{size:15,ms:240,arc:80,wave:18});if(['drainThread','bloodPact','wither'].includes(spell))void drain(0x9be8c4);break;
      case 'bone':await rise(color,{count:4,tall:140,spread:180,shape:'bone'});break;
      case 'boneBig':await rise(color,{count:8,tall:210,spread:280,shape:'bone'});void ring(to.x,to.y,color,{to:240});shake(.014,170);break;
      case 'wisp':await fly('orb',color,{size:12,ms:260,arc:110,wave:30});break;
      case 'wispBig':for(let i=0;i<3;i++){void fly('orb',color,{size:12,ms:240,arc:60+i*40,wave:24});await wait(50);}await wait(150);void ring(to.x,to.y,color,{to:200});break;
      case 'zap':await bolt(color,{flicks:3});break;
      case 'zapBig':tint(0xffffff,140);await bolt(color,{flicks:4});void ring(to.x,to.y,color,{to:220});break;
      case 'venom':await fly('shard',color,{ms:150,arc:10});break;
      case 'mist':await fly('vial',color,{ms:240,arc:90});cloud(to.x,to.y,color,{});break;
      case 'mistBig':await fly('vial',color,{ms:240,arc:90});cloud(to.x,to.y,color,{n:10,r:80,spread:240});break;
      case 'vial':await fly('vial',color,{ms:240,arc:90});void ring(to.x,to.y,color,{to:150});break;
      case 'blast':await fly('vial',color,{ms:240,arc:90});void ring(to.x,to.y,0xfff0c0,{from:10,to:260,width:18,ms:260});cloud(to.x,to.y,0x55433a,{n:6,r:70,spread:160,ms:620});tint(color,120);shake(.016,180);break;
      case 'gale':await crescent(to.x,to.y,color,{angle:0,size:170,thick:12,ms:200});break;
      default:await fly('orb',color);
    }
    void burst(sheet,to.x,to.y,{size:big?520:later?300:400,tint:sheet==='fire-impact'?null:color});
    await impact(to,color,big,style,event.critical);
    return true;
  }
  // A shield-type cast (spellShield) or the talent's guard, drawn on the hero.
  async function guard(talent,spell){
    const style=styleOf(spell),g=GUARD[talent]||GUARD.mage,color=style?COLOR[style]:g.color,p=anchor('player');
    if(!motion()){void burst(g.sheet,p.x,p.y,{size:420,tint:color});return;}
    // 2026-12-28: a quick shield bubble closes around the hero before the talent's own guard look.
    {const b=keep(S().add.ellipse(p.x,p.y-20,300,360).setStrokeStyle(8,color,.9).setDepth(24).setBlendMode(Phaser.BlendModes.ADD));const f=glow(p.x,p.y-20,150,color,.18,20);
      b.setScale(1.35).setAlpha(0);tween(b,{scale:1,alpha:1,duration:140,ease:'Quad.easeOut'}).then(()=>fade(b,220,{scale:1.06}));fade(f,320);}
    if(talent==='spellblade'){void crescent(p.x+30,p.y,color,{angle:-1.2,size:150,thick:14,ms:180});void crescent(p.x+30,p.y,color,{angle:.4,size:150,thick:14,ms:180,flip:true});}
    else if(talent==='guardian'){void ring(p.x,p.y,color,{from:180,to:120,width:14,ms:240});}
    else if(talent==='necromancer'){void ring(p.x,p.y+40,color,{to:200,squash:.35});}
    else if(talent==='alchemist'){cloud(p.x,p.y,0xb9c2c8,{n:7,r:60,spread:160,ms:600});}
    else void runeCircle(p.x,p.y,color,{size:130,ms:420});
    await burst(g.sheet,p.x,p.y,{size:420,tint:color});
  }
  // 2026-12-28: green motes and small crosses rise around whoever heals (0.5 s).
  function heal(target='player'){
    if(!motion())return;const p=anchor(target),s=S(),n=lite()?4:10,color=0xa8f08a;
    {const r=glow(p.x,p.y,80,color,.35,21);fade(r,300,{scale:2});}
    for(let i=0;i<n;i++){const x=p.x+(Math.random()-.5)*200,y=p.y+40+Math.random()*80,plus=i%3===0;
      const m=keep(plus?s.add.text(x,y,'+',{fontFamily:'Pretendard, sans-serif',padding:{x:16,y:14},testString:'|MÉqgy한글빛',fontSize:'40px',fontStyle:'900',color:'#d8ffc4'}).setOrigin(.5):s.add.circle(x,y,3+Math.random()*3,color,1).setBlendMode(Phaser.BlendModes.ADD));
      m.setDepth(25);tween(m,{y:y-140-Math.random()*80,alpha:0,duration:420+Math.random()*120,delay:i*18,ease:'Sine.easeOut'}).then(()=>discard(m));}
  }
  // Floating words when a status lands or grows: "화상 +3", "빙결".
  function pop(list){
    const s=S();if(!s)return;const base=anchor('enemy');
    list.slice(0,3).forEach((item,i)=>{
      const onHero=item.side==='hero',at=onHero?anchor('player','face'):base,x=at.x+(onHero?90:-40),y=at.y-30-i*48;
      const text=keep(s.add.text(x,y,(item.name||STATUS_POP[item.id]||item.id)+(item.delta>0&&!['frozen'].includes(item.id)?' +'+item.delta:''),{fontFamily:'SUIT Variable, Pretendard, Arial, sans-serif',padding:{x:16,y:14},testString:'|MÉqgy한글빛',fontSize:'40px',fontStyle:'800',color:POP_COLOR[item.id]||'#f4ecd6',stroke:'#120f14',strokeThickness:6}).setOrigin(.5).setDepth(31).setAlpha(0).setScrollFactor(0));
      tween(text,{alpha:1,y:y-14,duration:140,delay:i*90}).then(()=>tween(text,{alpha:0,y:y-50,duration:420,delay:420})).then(()=>discard(text));
      if(item.id==='frozen'&&motion())void ring(at.x,at.y,AURA.frozen,{from:40,to:200,width:12});
    });
  }
  // Lingering marks: embers, bubbles, smoke, frost on the enemy while a status stays on it.
  let auras=[],timer=null,frozenTint=false;
  // 2026-12-15 (user: 상태이상 걸리면 몬스터가 걸린 티가 나게): the enemy's body pulses in the
  // colour of its strongest status, a glow sits under its feet, and motes rise more often.
  const AURA_ORDER=['frozen','burn','toxin','curse','chill','weaken','reagent'];
  let pulse=null,ground=null,pulseColor=null;
  function stopPulse(){pulse?.remove?.();pulse=null;if(ground){discard(ground);ground=null;}pulseColor=null;}
  function silhouette(key,color){
    const id='sil:'+key+':'+color.toString(16),tx=S().textures;if(tx.exists(id))return id;
    const src=tx.get(key).getSourceImage(),c=tx.createCanvas(id,src.width,src.height),ctx=c.getContext();
    ctx.drawImage(src,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,src.width,src.height);c.refresh();return id;
  }
  function aura(list){
    auras=list.filter(id=>AURA[id]);const e=k.actor('enemy');
    frozenTint=list.includes('frozen');
    const main=AURA_ORDER.find(id=>auras.includes(id)),color=main?AURA[main]:null;
    if(!color||!e?.visible||!S())stopPulse();
    else if(color!==pulseColor){stopPulse();pulseColor=color;
      // The renderer is Canvas (no tint), so a colour silhouette of the enemy is drawn once per
      // sprite and colour, then laid on top with additive blending and a slow pulse.
      ground=keep(S().add.image(e.x,e.y,silhouette(e.texture.key,color)).setOrigin(e.originX,e.originY).setDisplaySize(e.displayWidth,e.displayHeight).setFlipX(e.flipX).setBlendMode(Phaser.BlendModes.ADD).setDepth((e.depth||6)+.05).setAlpha(.2));
      pulse=S().tweens.addCounter({from:0,to:1,duration:main==='burn'?520:900,yoyo:true,repeat:-1,onUpdate:tw=>{const v=tw.getValue(),en=k.actor('enemy');if(!en?.visible||!ground){if(ground)ground.setAlpha(0);return;}const want=silhouette(en.texture.key,color);if(ground.texture.key!==want)ground.setTexture(want);ground.setPosition(en.x,en.y).setDisplaySize(en.displayWidth,en.displayHeight).setFlipX(en.flipX).setAlpha((main==='frozen'?.28:.16)+.22*v);}});
    }
    if(!timer&&S())timer=S().time.addEvent({delay:170,loop:true,callback:()=>{
      const en=k.actor('enemy');if(!auras.length||!motion()||!en?.visible)return;
      const id=auras[Math.floor(Math.random()*auras.length)],color=AURA[id],left=en.x-en.displayWidth*.3,w=en.displayWidth*.6,top=en.y-en.displayHeight*.75;
      const x=left+Math.random()*w,y=top+Math.random()*en.displayHeight*.6;
      const mote=id==='chill'||id==='frozen'?keep(S().add.star(x,y,6,5,12,color,.95).setDepth(9)):keep(S().add.circle(x,y,id==='curse'||id==='weaken'?13:8,color,id==='curse'||id==='weaken'?.5:.9).setDepth(9).setBlendMode(Phaser.BlendModes.ADD));
      tween(mote,{y:y-(id==='chill'||id==='frozen'?-30:70),x:x+(Math.random()-.5)*30,alpha:0,scale:id==='curse'?2.2:1,duration:1100}).then(()=>discard(mote));
    }});
  }
  // 2026-12-29 (HQ 16:49: 상태별 이펙트를 실제 턴과 연결): a burn, poison or curse on the hero shows on the
  // hero too, as rising motes in its colour while the status lasts. It follows the same battle state
  // as the chips (heroStatuses), so it starts on the turn it lands and stops on the turn it wears off.
  let heroAuras=[],heroTimer=null;
  function heroAura(list){
    heroAuras=list.filter(id=>AURA[id]);
    if(!heroTimer&&S())heroTimer=S().time.addEvent({delay:210,loop:true,callback:()=>{
      const h=k.actor('player');if(!heroAuras.length||!motion()||!h?.visible)return;
      const id=heroAuras[Math.floor(Math.random()*heroAuras.length)],color=AURA[id],w=h.displayWidth*.5,left=h.x-w/2,top=h.y-h.displayHeight*.8;
      const x=left+Math.random()*w,y=top+Math.random()*h.displayHeight*.55,curse=id==='curse';
      const mote=keep(S().add.circle(x,y,curse?12:7,color,curse?.5:.9).setDepth(9).setBlendMode(Phaser.BlendModes.ADD));
      tween(mote,{y:y-(id==='burn'?80:55),x:x+(Math.random()-.5)*26,alpha:0,scale:curse?2:1,duration:id==='burn'?800:1200}).then(()=>discard(mote));
    }});
  }
  function reset(){auras=[];heroAuras=[];frozenTint=false;stopPulse();}
  return {attack,guard,block,answer,pop,aura,heroAura,reset,styleOf,impact,gather,heal,stars,zoom,claw,burstMotes,lite,ringAt:ring,flyFrom:(from,color,o={})=>fly('orb',color,{from,...o})};
}
