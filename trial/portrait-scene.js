import * as Phaser from './vendor/phaser.esm.js';
import {SKILLS} from '../src/skills.js';
import {ROUTE} from '../src/content.js';
import {forestArt} from './assets.js';
import {PORTRAIT_MANIFEST,PORTRAIT_ANCHORS,heroPortrait,enemyPortrait} from './portrait-assets.js';

const W=900,COMBAT_H=700,STORY_H=675;
const colors={fireball:0xf3bd72,ashBrand:0xd6926b,comet:0xbdb6d5,splitSpark:0xeec48c,runeEdge:0x9bbdcf,sunburst:0xe9ce84,gale:0xa9c7b1,frost:0xb6d6e5};

// Independent painted actors make local feedback possible without moving a whole backdrop.
// All simulation, remaining uses, status clocks and damage still come from engine events.
export function createPortraitRenderer(host,{motion=()=>true,speed=()=>1,initialKeys=[]}={}){
  let scene,backdrop,shade,dusk,hero,enemy,art='village',story=true,season='spring',reverse=false,encounter=null,flash='',particles=0;
  let retained=new Set(['village',...initialKeys]);
  const live=new Set(),variants=new Set();
  let resolveReady,rejectReady;
  const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});
  const duration=ms=>motion()?ms/speed():1;
  const keep=object=>{live.add(object);return object;};
  function discard(object){if(live.delete(object))object.destroy();}
  const tween=(target,config)=>new Promise(resolve=>scene.tweens.add({targets:target,...config,duration:duration(config.duration||120),onComplete:resolve}));
  const actor=target=>target==='enemy'?enemy:hero;
  function anchor(target,kind='hit'){
    const sprite=actor(target),data=PORTRAIT_ANCHORS[sprite?.getData('baseKey')],point=data?.[kind]||data?.hit||[.5,.5];
    return {x:sprite.x+sprite.displayWidth*point[0],y:sprite.y+sprite.displayHeight*point[1]};
  }
  function number(target,amount,{heal=false,critical=false,absorbed=0,hit=0,hits=1,label=''}={}){
    const p=anchor(target),columns=Math.min(hits||1,3),offset=columns>1?((hit%columns)-(columns-1)/2)*75:0,blocked=!heal&&amount===0&&absorbed>0;
    const value=typeof amount==='string'?amount:blocked?'막음 '+absorbed:(heal?'+':'−')+amount;
    const text=keep(scene.add.text(p.x+offset,p.y-35,value,{fontFamily:'Pretendard, Arial, sans-serif',fontSize:critical?'50px':blocked?'31px':'42px',fontStyle:'bold',color:heal?'#c8dfb0':critical?'#ead4a0':target==='enemy'?'#f0e9d8':'#e5b8a9',stroke:'#111b22',strokeThickness:4}).setOrigin(.5).setDepth(20));
    const minor=label&&typeof amount!=='string'?keep(scene.add.text(p.x+offset,p.y+6,label,{fontFamily:'Pretendard, sans-serif',fontSize:'20px',color:'#c0c9bc',stroke:'#111b22',strokeThickness:3}).setOrigin(.5).setDepth(20)):null;
    scene.tweens.add({targets:minor?[text,minor]:[text],...(motion()?{y:'-=38'}:{}),alpha:0,duration:motion()?330/speed():140,delay:motion()?240/speed():300,onComplete:()=>{discard(text);if(minor)discard(minor);}});
  }
  function variant(base,kind){
    const key='actor-fx:'+base+':'+kind;if(scene.textures.exists(key))return key;
    const source=scene.textures.get(base).getSourceImage(),texture=scene.textures.createCanvas(key,source.width,source.height),context=texture.getContext();
    context.drawImage(source,0,0);context.globalCompositeOperation='source-atop';context.fillStyle=kind==='heal'?'rgba(157,190,128,.42)':'rgba(155,31,25,.65)';context.fillRect(0,0,source.width,source.height);context.globalCompositeOperation='source-over';texture.refresh();variants.add(key);return key;
  }
  async function impact(target,{heal=false,blocked=false,dot=false}={}){
    if(!motion()||blocked)return;
    const sprite=actor(target),base=sprite.getData('baseKey'),x=sprite.x;
    sprite.setTexture(variant(base,heal?'heal':'hurt'));flash=target+':'+(heal?'heal':'hurt');
    await tween(sprite,{x:x+(heal||dot?0:target==='enemy'?5:-4),duration:75,yoyo:true});
    sprite.x=x;sprite.setTexture(base);flash='';
  }
  async function castGlow(spell){
    if(!motion())return;
    const p=anchor('player','hand'),glow=keep(scene.add.ellipse(p.x,p.y,55,55,colors[spell]||0xa5bdaf,.18).setDepth(9));
    await tween(glow,{scale:1.3,alpha:0,duration:70});discard(glow);
  }
  async function projectile(target,spell='enemy'){
    if(!motion())return;
    const from=target==='enemy'?anchor('player','hand'):anchor('enemy'),to=anchor(target),color=colors[spell]||0xb3bca9;
    const magic=SKILLS[spell]?.kind!=='blade',trail=keep(scene.add.graphics().setDepth(10)),progress={value:0};
    const core=magic?keep((spell==='frost'?scene.add.star(from.x,from.y,6,3,10,color):spell==='gale'?scene.add.ellipse(from.x,from.y,20,5,color):scene.add.circle(from.x,from.y,spell==='sunburst'?9:6,color,.95)).setDepth(11)):null;
    await tween(progress,{value:1,duration:magic?165:105,ease:'Sine.easeIn',onUpdate:()=>{
      const t=progress.value,x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*(magic?18:0);
      core?.setPosition(x,y);trail.clear().lineStyle(magic?4:5,color,.8);
      if(magic)trail.lineBetween(x-(to.x-from.x)*.12,y-(to.y-from.y)*.12,x,y);
      else trail.lineBetween(to.x-65,to.y+45,to.x-65+130*t,to.y+45-90*t);
    }});discard(trail);if(core)discard(core);
  }
  async function ward(target='player',focus=false){
    if(!motion())return;
    const p=anchor(target),ring=keep(scene.add.ellipse(p.x,p.y,focus?100:205,focus?100:245,0xa9c0b1,.025).setStrokeStyle(2,focus?0xcdb98b:0x9cbab4,.8).setDepth(9));
    await tween(ring,{alpha:0,scale:1.08,duration:160});discard(ring);
  }
  function clear(){for(const object of [...live]){scene?.tweens.killTweensOf(object);discard(object);}particles=0;flash='';scene?.cameras.main.resetFX();}
  function releaseVariants(){for(const key of variants)scene.textures.remove(key);variants.clear();}
  function prune(){for(const key of scene.textures.getTextureKeys())if(PORTRAIT_MANIFEST[key]&&!retained.has(key)&&key!==backdrop?.texture.key)scene.textures.remove(key);}
  function fitBackground(key,height){
    const source=scene.textures.get(key).getSourceImage(),scale=Math.max(W/source.width,height/source.height);
    backdrop.setTexture(key).setDisplaySize(source.width*scale,source.height*scale).setPosition((W-source.width*scale)/2,(height-source.height*scale)/2);
  }
  function fitActor(sprite,key,x,y,maxW,maxH){
    const source=scene.textures.get(key).getSourceImage(),scale=Math.min(maxW/source.width,maxH/source.height);
    sprite.setTexture(key).setData('baseKey',key).setDisplaySize(source.width*scale,source.height*scale).setPosition(x,y).setAlpha(1).setVisible(true);
  }
  const game=new Phaser.Game({type:Phaser.CANVAS,parent:host,width:W,height:STORY_H,transparent:true,banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},fps:{target:30,forceSetTimeOut:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{
    preload(){for(const key of retained)this.load.image(key,PORTRAIT_MANIFEST[key]);this.load.on('loaderror',()=>rejectReady(new Error('원화를 불러오지 못했어요.')));},
    create(){
      scene=this;backdrop=this.add.image(0,0,'village').setOrigin(0);shade=this.add.rectangle(0,0,W,STORY_H,0x0b151c,.63).setOrigin(0).setDepth(1).setVisible(false);dusk=this.add.rectangle(0,0,W,STORY_H,0x17243b,0).setOrigin(0).setDepth(7);
      hero=this.add.image(0,0).setOrigin(0).setDepth(5).setVisible(false);enemy=this.add.image(0,0).setOrigin(0).setDepth(4).setVisible(false);fitBackground('village',STORY_H);
      this.time.addEvent({delay:1800,loop:true,callback:()=>{
        if(!motion()||story||particles>=4)return;
        const summer=season==='summer',winter=season==='winter',autumn=season==='autumn';
        const mote=keep(scene.add.ellipse(W*(.54+Math.random()*.4),summer?COMBAT_H*.72:10,winter?3:summer?4:7,winter?3:4,winter?0xddebf0:summer?0xe5cf92:autumn?0xc69563:0xe0c9bc,.45).setDepth(8));particles++;
        tween(mote,{x:mote.x-(summer?25:85),y:summer?mote.y-110:COMBAT_H*.9,alpha:0,angle:summer||winter?0:120,duration:3200}).then(()=>{if(live.has(mote)){particles--;discard(mote);}});
      }});resolveReady();
    },
  }});
  return {
    ready,
    async prepare(keys){
      await ready;const next=new Set(['village',...keys]);for(const key of next)if(!PORTRAIT_MANIFEST[key])throw new Error('장면 원화를 확인하지 못했어요.');
      const missing=[...next].filter(key=>!scene.textures.exists(key));
      if(missing.length)await new Promise((resolve,reject)=>{let failed=false;const onError=()=>{failed=true;};scene.load.on('loaderror',onError);scene.load.once('complete',()=>{scene.load.off('loaderror',onError);failed?reject(new Error('원화를 불러오지 못했어요. 다시 시도해주세요.')):resolve();});for(const key of missing)scene.load.image(key,PORTRAIT_MANIFEST[key]);scene.load.start();});
      retained=next;
    },
    show(key,{story:nextStory=false,season:nextSeason='spring',reverse:nextReverse=false,encounter:nextEncounter=null}={}){
      if(!scene)return;season=nextSeason;reverse=nextReverse;dusk.setFillStyle(0x17243b,reverse ? .065 : 0);
      if(art===key&&story===nextStory&&JSON.stringify(encounter)===JSON.stringify(nextEncounter)){prune();return;}
      clear();hero.setVisible(false);enemy.setVisible(false);releaseVariants();art=key;story=nextStory;encounter=nextEncounter;
      const height=story?STORY_H:COMBAT_H;scene.scale.setGameSize(W,height);scene.cameras.main.setSize(W,height);shade.setSize(W,height).setVisible(!story);dusk.setSize(W,height);
      if(story){if(!scene.textures.exists(key))throw new Error('장면을 불러오지 못했어요.');fitBackground(key,height);}
      else{
        const background=forestArt(ROUTE.indexOf(season)),heroKey=heroPortrait(encounter?.talent),enemyKey=enemyPortrait(encounter?.enemy);
        if(!scene.textures.exists(background)||!scene.textures.exists(heroKey)||!scene.textures.exists(enemyKey))throw new Error('전투 원화를 불러오지 못했어요.');
        fitBackground(background,height);fitActor(hero,heroKey,18,150,480,590);fitActor(enemy,enemyKey,430,16,450,610);
      }prune();
    },
    async event(event,onImpact=()=>{}){
      await ready;
      if(event.type==='cast')await castGlow(event.spell);
      else if(event.type==='hit'){
        if(!event.label&&!event.poison&&!event.cost)await projectile(event.target,event.spell||'enemy');
        onImpact();number(event.target,event.amount,event);await impact(event.target,{blocked:event.amount===0,dot:Boolean(event.label||event.poison)});
      }else if(event.type==='heal'||event.type==='enemyHeal'){const target=event.type==='heal'?'player':'enemy';onImpact();number(target,event.amount,{heal:true});await impact(target,{heal:true});}
      else if(event.type==='guard'||event.type==='focus')await ward('player',event.type==='focus');
      else if(event.type==='enemyPrepare')await ward('enemy',true);
      else if(event.type==='dodge'){number('player','회피');if(motion())await tween(hero,{alpha:.7,duration:70,yoyo:true});}
      else if(event.type==='death'&&motion())await tween(hero,{alpha:.3,duration:150});
      else if(event.type==='victory'&&motion())await tween(enemy,{alpha:.55,duration:120});
    },
    clear,
    inspect(){return {style:'layered-portraits',art,story,season,reverse,encounter,flash,ambient:{spring:'petals',summer:'light',autumn:'leaves',winter:'snow'}[season],petals:particles,residentArt:scene?scene.textures.getTextureKeys().filter(key=>PORTRAIT_MANIFEST[key]):[],effectTextures:variants.size,actors:!story?{hero:{key:hero.getData('baseKey'),face:anchor('player','face'),hand:anchor('player','hand')},enemy:{key:enemy.getData('baseKey'),face:anchor('enemy','face')}}:null,frame:game.loop.frame,canvasWidth:game.scale.gameSize.width,canvasHeight:game.scale.gameSize.height};},
    destroy(){game.destroy(true);},
  };
}
