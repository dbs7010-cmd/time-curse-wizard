import * as Phaser from './vendor/phaser.esm.js';
import {SKILLS} from '../src/skills.js';
import {B_MANIFEST,battleBackgroundKey,heroKey,enemyKey,enemyIsBoss,castAnchor,hitAnchor,skillFx,fxFrames} from './b-art.js';
import {createTalentFx} from './talent-fx.js';

// Combat stage: the approved B art (background, the talent's fixed portrait, the enemy) with
// short, readable feedback. Every number, HP change and outcome still comes from engine events;
// this file only shows them. Hero on the left faces right, enemy on the right faces left, both
// placed with contain-bottom so faces, hands, blades and horns are never cropped.
const W=900,COMBAT_H=960,STORY_H=675;
// The battle stage takes whatever height the page leaves it, so its game height follows the box.
let stageH=COMBAT_H;
// The enemy name, HP and tell sit over the top ~230 canvas units of the combat stage, so actors
// are boxed below that band.
const MAGIC_TINT={fireball:0xffb066,ashBrand:0xff9a6a,comet:0xc8b8ff,splitSpark:0xffd08a,sunburst:0xffe08a,gale:0xb8e6c4,frost:0xbfe6ff,bloom:0xc8f0a8};
const FAMILY_TINT={'fire-impact':0xffb066,curse:0xb48cff,spark:0xffe27a,frost:0xbfe6ff,heal:0xc8f0a8,ward:0xcfe4ff,'blade-slash':0xe8f0ff};

export function createPortraitRenderer(host,{motion=()=>true,speed=()=>1,initialKeys=[]}={}){
  let corpses=new Map(),wisps=[],lastCast=null,pendingHeavy=false,pendingHits=1,scene,backdrop,shadeTop,shadeBottom,hero,enemy,enemyShadow,art='',story=true,season='spring',reverse=false,encounter=null,flash='',particles=0,idle=[];
  let retained=new Set(initialKeys.filter(key=>B_MANIFEST[key]));
  const live=new Set(),variants=new Set();
  let resolveReady,rejectReady;
  const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});
  const duration=ms=>motion()?ms/speed():1;
  const keep=object=>{live.add(object);return object;};
  const wait=ms=>new Promise(resolve=>scene.time.delayedCall(duration(ms),resolve));
  function discard(object){if(live.delete(object))object.destroy();}
  const tween=(target,config)=>new Promise(resolve=>scene.tweens.add({targets:target,...config,duration:duration(config.duration||120),onComplete:resolve}));
  const actor=target=>target==='enemy'?enemy:hero;

  // Anchors are measured inside each portrait (spec/battle-layout.json), not guessed from the box.
  function anchor(target,kind='hit'){
    const sprite=actor(target);
    // In battle the hero is not on the stage (a bust below the log): hits on the hero land on the
    // stage's lower edge, and spells rise from below it.
    if(!sprite?.visible)return target==='enemy'?{x:W/2,y:stageH/2}:kind==='hand'?{x:W*.5,y:stageH+30}:{x:W*.5,y:stageH-70};
    const left=sprite.x-sprite.displayWidth/2,top=sprite.y-sprite.displayHeight;
    const point=target==='enemy'?(kind==='face'?[.4,.35]:[.45,.5]):kind==='hand'?castAnchor(encounter?.talent):kind==='face'?[.5,.25]:hitAnchor(encounter?.talent);
    return {x:left+sprite.displayWidth*point[0],y:top+sprite.displayHeight*point[1]};
  }

  // 2026-12-26 (UI 맞춤): numbers that land on one side close together stack upward instead of on top of each other.
  const lanes={player:[],enemy:[]},columns0=h=>Math.min(h||1,3);
  function number(target,amount,{heal=false,critical=false,absorbed=0,hit=0,hits=1,label='',poison=false}={}){
    const now=performance.now(),lane=(lanes[target]=(lanes[target]||[]).filter(t=>now-t<700)).length;lanes[target].push(now);
    const p0=anchor(target),p={x:p0.x,y:p0.y-lane*(columns0(hits)>1?0:74)},columns=Math.min(hits||1,3),offset=columns>1?((hit%columns)-(columns-1)/2)*80:0,blocked=!heal&&amount===0&&absorbed>0;
    const value=typeof amount==='string'?amount:blocked?'막음':(heal?'+':'−')+amount;
    const color=heal?'#c8f0a8':poison?'#b8d98a':critical?'#ffd27a':target==='enemy'?'#fff4dc':'#ff9f8a';
    const text=keep(scene.add.text(p.x+offset,p.y-60,value,{fontFamily:'SUIT Variable, Pretendard, Arial, sans-serif',fontSize:critical?'132px':blocked?'58px':'82px',fontStyle:'900',color,stroke:'#120f14',strokeThickness:8}).setOrigin(.5).setDepth(30));
    const minor=label&&typeof amount!=='string'?keep(scene.add.text(p.x+offset,p.y+4,label,{fontFamily:'Pretendard, sans-serif',fontSize:'32px',fontStyle:'700',color:'#efe6cc',stroke:'#120f14',strokeThickness:5}).setOrigin(.5).setDepth(30)):null;
    if(motion()){text.setScale(.4);scene.tweens.add({targets:text,scale:1,duration:duration(critical?150:110),ease:'Back.easeOut'});}
    if(critical&&!heal&&target==='enemy')fx.stars(p.x+offset,p.y-60);
    scene.tweens.add({targets:minor?[text,minor]:[text],...(motion()?{y:'-=46'}:{}),alpha:0,duration:motion()?380/speed():160,delay:motion()?300/speed():380,onComplete:()=>{discard(text);if(minor)discard(minor);}});
  }

  // Tinted copy of an actor, used for one hit or heal frame (masked to the actor's own alpha).
  function variant(base,kind){
    const key='actor-fx:'+base+':'+kind;if(scene.textures.exists(key))return key;
    const source=scene.textures.get(base).getSourceImage(),texture=scene.textures.createCanvas(key,source.width,source.height),context=texture.getContext();
    context.drawImage(source,0,0);context.globalCompositeOperation='source-atop';context.fillStyle=kind==='heal'?'rgba(170,230,140,.45)':kind==='flash'?'rgba(255,250,240,.85)':'rgba(190,40,30,.55)';context.fillRect(0,0,source.width,source.height);context.globalCompositeOperation='source-over';texture.refresh();variants.add(key);return key;
  }

  function ensureFxFrames(family){
    const key='b:fx:'+family;if(!scene.textures.exists(key))return null;
    const texture=scene.textures.get(key);
    fxFrames(family).forEach((f,i)=>{if(!texture.has(String(i)))texture.add(String(i),0,f[0],f[1],f[2],f[3]);});
    return key;
  }
  // Six-frame effect sheet played at one point with a common scale and centre.
  async function burst(family,x,y,{size=330,flip=false,tint=null,frameMs=42,depth=22}={}){
    const key=ensureFxFrames(family);if(!key)return;
    const frames=fxFrames(family);const sprite=keep(scene.add.image(x,y,key,'0').setDepth(depth).setBlendMode(Phaser.BlendModes.SCREEN));
    const scale=size/Math.max(frames[0][2],frames[0][3]);sprite.setScale(scale).setFlipX(flip);if(tint)sprite.setTint(tint);
    if(!motion()){sprite.setFrame(String(Math.min(3,frames.length-1)));await new Promise(r=>setTimeout(r,140));discard(sprite);return;}
    for(let i=0;i<frames.length;i++){sprite.setFrame(String(i));await wait(frameMs);}
    discard(sprite);
  }

  function shake(strength=.006,ms=110){if(motion())scene.cameras.main.shake(duration(ms),strength);}

  async function recoil(target,{heal=false,heavy=false}={}){
    const sprite=actor(target);if(!sprite?.visible)return;
    const base=sprite.getData('baseKey'),x=sprite.x;
    if(!motion()){return;}
    sprite.setTexture(variant(base,heal?'heal':'flash'));flash=target+':'+(heal?'heal':'hurt');
    await wait(40);
    if(!heal)sprite.setTexture(variant(base,'hurt'));
    const push=heal?0:(target==='enemy'?1:-1)*(heavy?26:14);
    await tween(sprite,{x:x+push,duration:heavy?90:70,yoyo:true,ease:'Quad.easeOut'});
    sprite.x=x;sprite.setTexture(base);flash='';
  }

  async function lunge(target,distance=40){
    if(!motion())return;
    const sprite=actor(target);if(!sprite.visible)return;
    // Each side steps along the diagonal toward the other: the enemy down-left and a little
    // larger, the hero up-right. Then back.
    const s=sprite.getData('scale'),x=sprite.x,y=sprite.y,enemySide=target==='enemy',grow=enemySide?1+distance/700:1;
    await tween(sprite,{x:x+(enemySide?-1:1)*distance,y:y+(enemySide?.4:-.25)*distance,scaleX:s*grow,scaleY:s*grow,duration:90,ease:'Quad.easeIn'});
    scene.tweens.add({targets:sprite,x,y,scaleX:s,scaleY:s,duration:duration(160),ease:'Quad.easeOut'});
  }

  async function projectile(spell){
    if(!motion())return;
    const from=anchor('player','hand'),to=anchor('enemy');
    const fire=['fireball','ashBrand','sunburst','splitSpark','comet','embers','detonate'].includes(spell)||skillFx(spell)==='fire-impact';
    const tint=MAGIC_TINT[spell]||FAMILY_TINT[skillFx(spell)]||0xdfe8c8;
    const key=fire?ensureFxFrames('firebolt'):null;
    const core=key?keep(scene.add.image(from.x,from.y,key,'2').setDepth(21).setBlendMode(Phaser.BlendModes.SCREEN)):keep(scene.add.circle(from.x,from.y,16,tint,1).setDepth(21).setBlendMode(Phaser.BlendModes.SCREEN));
    if(key){const f=fxFrames('firebolt')[0];core.setScale(150/Math.max(f[2],f[3]));core.setRotation(Math.atan2(to.y-from.y,to.x-from.x));}
    const glow=keep(scene.add.circle(from.x,from.y,34,tint,.28).setDepth(20).setBlendMode(Phaser.BlendModes.ADD));
    const progress={t:0},frames=fxFrames('firebolt').length||1;
    // 2026-12-28: a bigger bolt, a flash at the hand and a trail of embers behind it.
    {const flash=keep(scene.add.circle(from.x,from.y,30,0xffffff,.8).setDepth(22).setBlendMode(Phaser.BlendModes.ADD));scene.tweens.add({targets:flash,scale:2.4,alpha:0,duration:duration(140),onComplete:()=>discard(flash)});}
    if(key)core.setScale(core.scaleX*2);glow.setRadius(70).setAlpha(.38);
    const slow=(scene.game.loop.actualFps||60)<40;let n=0;
    await tween(progress,{t:1,duration:260,ease:'Sine.easeIn',onUpdate:()=>{
      const t=progress.t,x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*36;
      core.setPosition(x,y);glow.setPosition(x,y);if(key)core.setFrame(String(Math.floor(t*frames*1.5)%frames));
      if(slow&&++n%3)return;const e=keep(scene.add.circle(x+(Math.random()-.5)*18,y+(Math.random()-.5)*18,4+Math.random()*5,Math.random()<.4?0xfff0c0:tint,.9).setDepth(20).setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.add({targets:e,y:e.y-20-Math.random()*20,scale:.2,alpha:0,duration:duration(240),onComplete:()=>discard(e)});
    }});
    discard(core);discard(glow);
  }

  async function heroAttack(spell,event={}){
    // Talent styles first (talent-fx.js); skills without one keep the shared sheets below.
    if(await fx.attack(spell,event))return;
    const family=skillFx(spell);const to=anchor('enemy');
    if(SKILLS[spell]?.kind==='blade'||family==='blade-slash'){await lunge('player',70);void burst('blade-slash',to.x,to.y,{size:460});await fx.impact(to,0xe8f0ff,false);return;}
    if(family==='ward'||family==='heal'){return;}
    fx.gather(MAGIC_TINT[spell]||FAMILY_TINT[family]||0xffb066);await projectile(spell);
    const big=['comet','detonate','sunburst'].includes(spell);
    void burst(family==='fire-impact'||!family?'fire-impact':family,to.x,to.y,{size:big?560:420,tint:family&&family!=='fire-impact'?FAMILY_TINT[family]:null});
    await fx.impact(to,MAGIC_TINT[spell]||FAMILY_TINT[family]||0xffb066,big);
  }

  async function enemyAttack(event){
    const to=anchor('player');
    await lunge('enemy',event.heavy?60:34);
    const family=event.poison?'spore':(event.hits||1)>1?'pierce':'heavy-claw';
    void burst(family,to.x,to.y,{size:event.heavy?460:340,flip:true});
  }

  function clear(){for(const object of [...live]){scene?.tweens.killTweensOf(object);discard(object);}particles=0;flash='';scene?.cameras.main.resetFX();}
  function releaseVariants(){for(const key of variants)scene.textures.remove(key);variants.clear();}
  function prune(){for(const key of scene.textures.getTextureKeys())if(B_MANIFEST[key]&&!retained.has(key)&&key!==backdrop?.texture.key&&key!==hero?.getData('baseKey')&&key!==enemy?.getData('baseKey'))scene.textures.remove(key);}
  function fitBackground(key,height){
    const source=scene.textures.get(key).getSourceImage(),scale=Math.max(W/source.width,height/source.height);
    // Keep the left-top light of the painting: anchor slightly left of centre rather than flipping.
    // Tall title/death paintings keep their lower subject (path, hourglass) in the window.
    backdrop.setTexture(key).setOrigin(0).setDisplaySize(source.width*scale,source.height*scale).setPosition((W-source.width*scale)*.45,(height-source.height*scale)*(source.height>source.width?.7:.5));
  }
  // contain-bottom inside a box, origin at the bottom centre so breathing scales from the feet.
  function fitActor(sprite,key,box){
    const source=scene.textures.get(key).getSourceImage(),scale=Math.min(box.w/source.width,box.h/source.height);
    sprite.setTexture(key).setData('baseKey',key).setOrigin(.5,1).setScale(scale).setData('scale',scale).setPosition(box.x+box.w/2,box.y+box.h).setAlpha(1).setVisible(true);
  }
  // 네크로맨서: raised corpses stand on the field between the hero and the enemy, pale and turned
  // toward the foe; wisps hover over the hero's shoulder. They step in when they strike.
  function placeAllies(height,ground,stage){
    corpses=new Map();wisps=[];
    // 2026-12-15 (user: 시체도 이상하고): enemy pictures standing in for corpses read as more enemies.
    // Corpses now live only on their cards under the painting (name, health, attack); none on the field.
    const list=[];
    list.forEach((m,i)=>{
      const key=enemyKey(m.id,stage,false);if(!key||!scene.textures.exists(key))return;
      const sprite=keep(scene.add.image(0,0,key).setDepth(i?5.4:5.6).setFlipX(true).setTint(0x8fe8cf).setAlpha(.9));
      // 2026-12-15 (user: 시체도 이상하고): raised corpses read as the hero's own: ghost-green, smaller,
      // on the hero's side of the field (not at the enemy's feet), each over a green grave glow.
      const box={w:180,h:Math.min(height*.2,190)},x=W*(.4+.12*i),base=Math.min(height-20,ground-6-i*26);
      const source=scene.textures.get(key).getSourceImage(),scale=Math.min(box.w/source.width,box.h/source.height);
      sprite.setOrigin(.5,1).setScale(scale).setData('scale',scale).setPosition(x,base);
      const shadow=keep(scene.add.ellipse(x,base-3,sprite.displayWidth*.8,18,0x3fd8a8,.35).setDepth(sprite.depth-.1));
      corpses.set(m.name,{sprite,shadow});
      if(motion())idle.push(scene.tweens.add({targets:sprite,y:base-5,duration:1300+i*200,yoyo:true,repeat:-1,ease:'Sine.easeInOut'}));
    });
    const count=Math.min(3,encounter?.wisps||0);
    for(let i=0;i<count;i++){
      const x=120+i*95,y=height*.5-30*(i%2);
      const glow=keep(scene.add.circle(x,y,26,0xbfe8ff,.25).setDepth(7).setBlendMode(Phaser.BlendModes.ADD)),core=keep(scene.add.circle(x,y,10,0xeaf8ff,.95).setDepth(7.1).setBlendMode(Phaser.BlendModes.ADD));
      wisps.push({glow,core});
      if(motion())idle.push(scene.tweens.add({targets:[glow,core],y:y-22,x:x+12,duration:1100+i*170,yoyo:true,repeat:-1,ease:'Sine.easeInOut'}));
    }
  }
  async function corpseStrike(name){
    const ally=corpses.get(name)||[...corpses.values()][0];if(!ally||!motion())return;
    const {sprite}=ally,x=sprite.x,y=sprite.y,to=anchor('enemy');
    await tween(sprite,{x:x+(to.x-x)*.55,y:y-28,duration:120,ease:'Quad.easeIn'});
    scene.tweens.add({targets:sprite,x,y,duration:duration(200),ease:'Quad.easeOut'});
  }
  async function corpseHurt(name,lost=false){
    const ally=corpses.get(name);if(!ally)return;const {sprite,shadow}=ally;
    if(lost){corpses.delete(name);await tween([sprite,shadow],{alpha:0,y:'+=30',duration:300});discard(sprite);discard(shadow);return;}
    if(!motion())return;const x=sprite.x;sprite.setTint(0xff7a6a);
    await tween(sprite,{x:x-16,duration:70,yoyo:true});sprite.x=x;sprite.setTint(0xb8a4e6);
  }
  async function wispVolley(){
    if(!motion()||!wisps.length)return;const to=anchor('enemy');
    await Promise.all(wisps.map(({core},i)=>{const ghost=keep(scene.add.circle(core.x,core.y,12,0xeaf8ff,1).setDepth(21).setBlendMode(Phaser.BlendModes.ADD));
      return wait(i*50).then(()=>tween(ghost,{x:to.x+(i-1)*30,y:to.y,duration:200,ease:'Sine.easeIn'})).then(()=>discard(ghost));}));
  }

  function startIdle(){
    for(const t of idle)t.remove();idle=[];
    if(!motion()||story)return;
    for(const [sprite,delay] of [[hero,0],[enemy,600]]){if(!sprite.visible)continue;const s=sprite.getData('scale');idle.push(scene.tweens.add({targets:sprite,scaleY:s*1.012,scaleX:s*.996,duration:1700,delay,yoyo:true,repeat:-1,ease:'Sine.easeInOut'}));}
  }

  const fx=createTalentFx({scene:()=>scene,keep,discard,wait,tween,duration,motion,burst,shake,anchor,actor,width:W,height:()=>stageH});
  const game=new Phaser.Game({type:Phaser.CANVAS,parent:host,width:W,height:STORY_H,transparent:true,banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},fps:{target:30,forceSetTimeOut:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{
    preload(){for(const key of retained)this.load.image(key,B_MANIFEST[key]);this.load.on('loaderror',()=>rejectReady(new Error('원화를 불러오지 못했어요.')));},
    create(){
      scene=this;backdrop=this.add.image(0,0,'__DEFAULT').setOrigin(0);
      shadeTop=this.add.graphics().setDepth(1);shadeBottom=this.add.graphics().setDepth(1);
      hero=this.add.image(0,0,'__DEFAULT').setDepth(6).setVisible(false);enemy=this.add.image(0,0,'__DEFAULT').setDepth(5).setVisible(false);
      // A soft contact shadow so the enemy stands on the ground instead of hovering over it.
      enemyShadow=this.add.ellipse(0,0,10,10,0x05090b,.42).setDepth(4).setVisible(false);
      this.time.addEvent({delay:1500,loop:true,callback:()=>{
        if(!motion()||story||particles>=5)return;
        const summer=season==='summer',winter=season==='winter',autumn=season==='autumn';
        const mote=keep(scene.add.ellipse(W*(.1+Math.random()*.85),summer?stageH*.75:-10,winter?5:summer?6:10,winter?5:6,winter?0xeef6ff:summer?0xffe7a0:autumn?0xd9944f:0xf6d4e0,.7).setDepth(8));particles++;
        tween(mote,{x:mote.x-(summer?30:110),y:summer?mote.y-160:stageH*.95,alpha:0,angle:summer||winter?0:160,duration:3600}).then(()=>{if(live.has(mote)){particles--;discard(mote);}});
      }});resolveReady();
    },
  }});

  function paintShades(height){
    shadeTop.clear();shadeBottom.clear();
    if(story)return;
    // A light top fade and a darker floor; the enemy panel is above the stage now, not over it.
    for(let i=0;i<6;i++){shadeTop.fillStyle(0x0b151c,.05*(6-i)/6);shadeTop.fillRect(0,i*20,W,20);}
    for(let i=0;i<10;i++){shadeBottom.fillStyle(0x0b151c,.07*i/10*2.4);shadeBottom.fillRect(0,height-160+i*16,W,16);}
  }

  return {
    ready,
    async prepare(keys){
      await ready;const next=new Set(keys.filter(Boolean));for(const key of next)if(!B_MANIFEST[key])throw new Error('장면 원화를 확인하지 못했어요.');
      const missing=[...next].filter(key=>!scene.textures.exists(key));
      if(missing.length)await new Promise((resolve,reject)=>{let failed=false;const onError=()=>{failed=true;};scene.load.on('loaderror',onError);scene.load.once('complete',()=>{scene.load.off('loaderror',onError);failed?reject(new Error('원화를 불러오지 못했어요. 다시 시도해주세요.')):resolve();});for(const key of missing)scene.load.image(key,B_MANIFEST[key]);scene.load.start();});
      retained=next;
    },
    show(key,{story:nextStory=false,fill=false,season:nextSeason='spring',reverse:nextReverse=false,encounter:nextEncounter=null}={}){
      if(!scene)return;season=nextSeason;reverse=nextReverse;
      const box=host.getBoundingClientRect(),fitted=nextStory&&!fill?STORY_H:Math.round(Math.min(1500,Math.max(420,W*(box.height||COMBAT_H)/Math.max(1,box.width||W))));
      if(art===key&&story===nextStory&&fitted===stageH&&JSON.stringify(encounter)===JSON.stringify(nextEncounter)){prune();return;}
      // A new painting fades in from the dark instead of cutting; a resize or the same scene does not.
      const changed=art!==''&&(art!==key||story!==nextStory||JSON.stringify(encounter?.enemy)!==JSON.stringify(nextEncounter?.enemy));
      clear();fx.reset();enemy.clearTint();hero.setVisible(false);enemy.setVisible(false);enemyShadow.setVisible(false);releaseVariants();art=key;story=nextStory;encounter=nextEncounter;
      const height=stageH=fitted;scene.scale.setGameSize(W,height);scene.cameras.main.setSize(W,height);
      if(story){if(!scene.textures.exists(key))throw new Error('장면을 불러오지 못했어요.');fitBackground(key,height);}
      else{
        const stage=encounter?.stage||0,boss=enemyIsBoss(encounter?.enemy);
        const background=battleBackgroundKey(encounter?.enemy,stage),heroArt=heroKey(encounter?.talent),enemyArt=enemyKey(encounter?.enemy,stage,boss,Boolean(encounter?.unmasked));
        if(![background,heroArt,enemyArt].every(k=>k&&scene.textures.exists(k)))throw new Error('전투 원화를 불러오지 못했어요.');
        fitBackground(background,height);
        // Depth, not a line-up: the hero is near the viewer in the lower left (a half-length
        // portrait whose cut edge sits on the bottom), the enemy stands farther back on the right on a
        // higher ground line. The diagonal keeps a clear gap between them on a narrow phone.
        const heroH=Math.min(height*.5,500),heroW=Math.min(W*.5,heroH*1.1);
        fitActor(hero,heroArt,{x:-10,y:height-heroH,w:heroW,h:heroH});
        const ground=Math.round(height*(boss?.74:.68)),enemyH=Math.min(height*(boss?.74:.54),boss?680:460),enemyW=boss?620:470;
        fitActor(enemy,enemyArt,{x:W-enemyW-6,y:ground-enemyH,w:enemyW,h:enemyH});
        enemyShadow.setPosition(enemy.x,ground-4).setDisplaySize(enemy.displayWidth*.7,Math.max(16,enemy.displayWidth*.08)).setVisible(true);
        // After a win the field stays with the hero alone; the beaten enemy is gone.
        if(encounter?.defeated){enemy.setVisible(false);enemyShadow.setVisible(false);}
        placeAllies(height,ground,stage);
      }
      paintShades(height);startIdle();prune();
      if(changed&&motion())scene.cameras.main.fadeIn(duration(420),14,26,22);
    },
    async event(event,onImpact=()=>{}){
      await ready;
      if(event.type==='cast'){lastCast=event.spell;return;}
      if(event.type==='hit'){
        const dot=Boolean(event.label||event.poison||event.cost),heavy=event.target==='player'&&!dot&&pendingHeavy;
        // Corpses strike on their own: the hero stays put, a pale claw lands on the enemy.
        const minion=event.spell==='corpse';
        if(minion&&event.target==='enemy'){await corpseStrike(event.corpse);void fx.attack('corpse',{hit:1});}
        else if(event.spell==='summon'&&event.target==='enemy')await wispVolley();
        else if(!dot&&event.target==='enemy')await heroAttack(event.spell,event);
        else if(!dot&&event.target==='player'&&!event.hit)await enemyAttack({heavy:pendingHeavy,hits:pendingHits});
        else if(!dot&&event.target==='player')void burst((event.hits||1)>1?'pierce':'heavy-claw',anchor('player').x,anchor('player').y,{size:300,flip:true});
        onImpact();number(event.target,event.amount,event);
        if(event.amount>0){shake(event.target==='player'?(heavy?.014:.007):.005,heavy?160:100);if(motion()&&event.target==='player'&&heavy){scene.cameras.main.flash(duration(90),120,20,10);fx.zoom(1.06,220);}}
        await recoil(event.target,{heavy});
        if(dot&&event.label)void burst(event.spell==='curse'?'curse':event.spell==='device'?'spark':event.spell==='toxin'?'toxin':event.spell==='summon'?'curse':'fire-impact',anchor(event.target).x,anchor(event.target).y,{size:220});
      }else if(event.type==='heal'||event.type==='enemyHeal'){const target=event.type==='heal'?'player':'enemy';void burst('heal',anchor(target).x,anchor(target).y,{size:360});fx.heal(target);onImpact();number(target,event.amount,{heal:true});await recoil(target,{heal:true});}
      else if(event.type==='guard'){await fx.guard(encounter?.talent,event.spellShield?lastCast:null);}
      // The enemy shows its next move: a short beat so the player reads it before answering.
      else if(event.type==='enemyTell'){await wait(320);if(motion()){const sx=enemy.scaleX,sy=enemy.scaleY;await tween(enemy,{scaleX:sx*1.035,scaleY:sy*1.035,duration:170,yoyo:true});}await wait(180);}
      else if(event.type==='enemyPrepare'){await burst('ward',anchor('enemy').x,anchor('enemy').y,{size:440,tint:0xffd9a0});}
      else if(event.type==='enemyAttack'){pendingHeavy=Boolean(event.heavy);pendingHits=event.hits||1;}
      // A blow taken by a corpse: the enemy lunges, the corpse card shakes (app.js).
      else if(event.type==='minionHit'){if(!event.hit&&motion()){const x=enemy.x;await tween(enemy,{x:x-34,duration:110,yoyo:true});}await corpseHurt(event.name);}
      else if(event.type==='minionLost'){await corpseHurt(event.name,true);}
      else if(event.type==='dodge'){number('player','회피');if(motion())await tween(hero,{alpha:.5,x:hero.x-30,duration:80,yoyo:true});}
      else if(event.type==='stun'){number('enemy','저지');}
      else if(event.type==='death'&&motion())await tween(hero,{alpha:.25,duration:260});
      else if(event.type==='victory'&&motion()){for(const t of idle)t.remove();idle=[];await tween(enemy,{alpha:0,y:enemy.y+40,duration:380});}
    },
    clear,
    // Status words over the target when one lands, and lingering marks while it stays.
    statusPop(list){if(scene&&!story&&list.length)fx.pop(list);},
    statusAura(ids){if(scene&&!story)fx.aura(ids);else fx.reset();},
    inspect(){return {corpses:[...corpses.keys()],wisps:wisps.length,style:'b-art-stage',art,story,season,reverse,encounter,flash,ambient:{spring:'petals',summer:'light',autumn:'leaves',winter:'snow'}[season],petals:particles,residentArt:scene?scene.textures.getTextureKeys().filter(key=>B_MANIFEST[key]):[],effectTextures:variants.size,actors:!story?{hero:{key:hero.getData('baseKey'),face:anchor('player','face'),hand:anchor('player','hand'),bounds:hero.getBounds()},enemy:{key:enemy.getData('baseKey'),face:anchor('enemy','face'),bounds:enemy.getBounds()}}:null,frame:game.loop.frame,canvasWidth:game.scale.gameSize.width,canvasHeight:game.scale.gameSize.height};},
    destroy(){game.destroy(true);},
  };
}
