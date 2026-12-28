import * as Phaser from './vendor/phaser.esm.js';
import { ART } from './assets.js';
import { SKILLS } from '../src/skills.js';

const W=900,H=1125;
const POINTS={hand:{x:W*.44,y:H*.64},enemy:{x:W*.76,y:H*.40},player:{x:W*.27,y:H*.61}};

// Render-only adapter. Damage, turns, cooldowns and death are owned by engine.js.
export function createRenderer(host,{motion=()=>true,speed=()=>1,journey=false,initialKeys=[]}={}) {
  let scene,painting,veil,lastSpell=null,artKey=journey?'village':'springDuel',storyLayout=journey,season='spring',reverse=false,petals=0;
  let retained=new Set(journey?['village',...initialKeys]:['springDuel']);
  const live=new Set();
  let resolveReady,rejectReady;
  const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});
  const duration=ms=>motion()?ms/speed():1;
  const spellColor=spell=>({fireball:0xf6c276,ashBrand:0xdc9f67,comet:0xc8bddd,splitSpark:0xefc780,runeEdge:0xa2cbd7,sunburst:0xf2d58b,gale:0xb5cbb1,frost:0xc0dfe9}[spell]||0xf6c276);
  const keep=object=>{live.add(object);return object;};
  const discard=object=>{live.delete(object);object.destroy();};
  function tween(target,config) {
    return new Promise(resolve=>scene.tweens.add({targets:target,...config,duration:duration(config.duration||180),onComplete:resolve}));
  }
  function number(target,amount,{heal=false,critical=false,absorbed=0,hit=0,hits=1,label=''}={}) {
    const p=POINTS[target];
    const columns=Math.min(hits||1,3),offset=columns>1?((hit%columns)-(columns-1)/2)*90:heal?90:0;
    const blocked=!heal&&amount===0&&absorbed>0;
    const text=keep(scene.add.text(p.x+offset,p.y-65+(label?70:heal?35:0),blocked?'막음 '+absorbed:(heal?'+':'−')+amount,{
      fontFamily:'Arial, sans-serif',padding:{x:16,y:14},testString:'|MÉqgy한글빛',fontSize:blocked?'32px':label?'39px':critical?'62px':'52px',fontStyle:'bold',
      color:heal?'#d6eab1':target==='enemy'?'#fff5df':'#ffd0ba',stroke:'#28352c',strokeThickness:6,
    }).setOrigin(.5).setDepth(20));
    tween(text,{y:motion()?text.y-75:text.y,alpha:0,duration:460,delay:duration(160)}).then(()=>discard(text));
    if(absorbed&&!blocked){
      const label=keep(scene.add.text(p.x,p.y-3,'막음 '+absorbed,{fontFamily:'Arial',padding:{x:16,y:14},testString:'|MÉqgy한글빛',fontSize:'23px',color:'#d8e9dc',stroke:'#243b35',strokeThickness:3}).setOrigin(.5).setDepth(20));
      tween(label,{alpha:0,duration:380,delay:duration(180)}).then(()=>discard(label));
    }
  }
  async function pulse(target,color=0xf6d29a) {
    const p=POINTS[target];
    const glow=keep(scene.add.ellipse(p.x,p.y,190,210,color,.28).setDepth(8));
    await tween(glow,{alpha:0,scale:1.35,duration:150});discard(glow);
  }
  async function projectile(enemy=false,spell='fireball') {
    if(!motion())return;
    const from=enemy?POINTS.enemy:artKey.startsWith('knight')?{x:W*.50,y:H*.79}:POINTS.hand,to=enemy?POINTS.player:POINTS.enemy;
    const color=enemy?0xc7b78d:spellColor(spell);
    const glow=keep(scene.add.circle(from.x,from.y,enemy?11:16,color,.28).setDepth(10));
    const core=keep((!enemy&&spell==='frost'?scene.add.star(from.x,from.y,6,4,12,color):!enemy&&spell==='gale'?scene.add.ellipse(from.x,from.y,22,7,color,.9):scene.add.circle(from.x,from.y,enemy?5:spell==='sunburst'?10:7,enemy?0x4b6150:color)).setDepth(11));
    const trail=keep(scene.add.graphics().setDepth(9));
    const progress={value:0};
    await tween(progress,{value:1,duration:200,ease:'Sine.easeIn',onUpdate:()=>{
      const t=progress.value,x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*25;
      core.setPosition(x,y);glow.setPosition(x,y);trail.clear().lineStyle(enemy?4:6,color,.5).lineBetween(x-(to.x-from.x)*.12,y-(to.y-from.y)*.12,x,y);
    }});
    for(const object of [glow,core,trail])discard(object);
  }
  async function ward(focus=false) {
    const p=POINTS.player;
    const ring=keep(scene.add.ellipse(p.x,p.y+25,focus?125:255,focus?125:290,0xd9dfa9,.03).setStrokeStyle(3,focus?0xf7d99c:0xb3d3ba,.8).setDepth(10));
    await tween(ring,{alpha:0,scale:1.13,duration:240});discard(ring);
  }
  async function slash(){
    if(!motion())return;
    const p=POINTS.enemy,stroke=keep(scene.add.graphics().setDepth(12)),sweep={value:0};
    await tween(sweep,{value:1,duration:145,onUpdate:()=>{
      const end=sweep.value;stroke.clear().lineStyle(7,0xe9e5d2,1-end*.3).lineBetween(p.x-90,p.y+75,p.x-90+180*end,p.y+75-150*end);
      stroke.lineStyle(2,0x93b8c4,.7).lineBetween(p.x-96,p.y+79,p.x-96+180*end,p.y+79-150*end);
    }});discard(stroke);
  }
  function clear(){for(const object of [...live]){scene?.tweens.killTweensOf(object);discard(object);}petals=0;lastSpell=null;scene?.cameras.main.resetFX();}
  function fit(key,story){
    const height=story?675:H;scene.scale.setGameSize(W,height);scene.cameras.main.setSize(W,height);
    const source=scene.textures.get(key).getSourceImage(),scale=Math.max(W/source.width,height/source.height);
    painting.setTexture(key).setDisplaySize(source.width*scale,source.height*scale).setPosition((W-source.width*scale)/2,(height-source.height*scale)/2);
    veil?.setSize(W,height);
  }
  function prune(){
    for(const key of scene.textures.getTextureKeys())if(ART[key]&&key!==artKey&&!retained.has(key))scene.textures.remove(key);
  }
  const game=new Phaser.Game({
    type:Phaser.CANVAS,parent:host,width:W,height:journey?675:H,transparent:true,banner:false,
    audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},
    fps:{target:30,forceSetTimeOut:true},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    scene:{
      preload(){
        for(const key of retained)this.load.image(key,ART[key]);
        this.load.on('loaderror',()=>rejectReady(new Error('전투 원화를 불러오지 못했어요.')));
      },
      create(){
        scene=this;painting=this.add.image(0,0,artKey).setOrigin(0);fit(artKey,storyLayout);
        veil=this.add.rectangle(0,0,W,storyLayout?675:H,0x182b48,0).setOrigin(0).setDepth(1);
        this.time.addEvent({delay:1800,loop:true,callback:()=>{
          if(!motion()||storyLayout||petals>=4)return;
          const summer=season==='summer',winter=season==='winter',autumn=season==='autumn';
          const petal=keep(scene.add.ellipse(W*(.55+Math.random()*.4),summer?H*(.6+Math.random()*.3):15,summer?5:winter?4:9,winter?4:5,winter?0xe4f1f8:summer?0xf3dc8b:autumn?0xd6a05f:0xf1dfcb,.55).setDepth(3));petals++;
          tween(petal,{x:petal.x-(summer?35:winter?60:150),y:summer?petal.y-160:H*.85,angle:summer||winter?0:autumn?225:145,alpha:summer?0:.55,duration:3800,ease:'Sine.easeInOut'}).then(()=>{if(live.has(petal)){petals--;discard(petal);}});
        }});resolveReady();
      },
    },
  });
  return {
    ready,
    async prepare(keys){
      await ready;
      const next=new Set(['village',...keys]);
      for(const key of next)if(!ART[key])throw new Error('장면 구성을 확인하지 못했어요.');
      const missing=[...next].filter(key=>!scene.textures.exists(key));
      if(missing.length)await new Promise((resolve,reject)=>{
        let failed=false;
        const onError=()=>{failed=true;};
        scene.load.on('loaderror',onError);
        scene.load.once('complete',()=>{scene.load.off('loaderror',onError);failed?reject(new Error('원화를 불러오지 못했어요. 다시 시도해주세요.')):resolve();});
        for(const key of missing)scene.load.image(key,ART[key]);scene.load.start();
      });
      retained=next;
    },
    show(key,{story=false,season:nextSeason='spring',reverse:nextReverse=false}={}){
      if(!scene||!scene.textures.exists(key))throw new Error('이 장면의 원화를 찾지 못했어요.');
      season=nextSeason;reverse=nextReverse;veil.setFillStyle(0x182b48,reverse ? .09 : 0);
      if(key===artKey&&story===storyLayout){prune();return;}
      clear();artKey=key;storyLayout=story;fit(key,story);prune();
    },
    async event(event,onImpact=()=>{}) {
      await ready;
      if(event.type==='cast'){
        lastSpell=event.spell;
        const skill=SKILLS[event.spell];
        if(skill?.base>0){if(skill.kind==='blade')await slash();else await projectile(false,event.spell);}
      } else if(event.type==='enemyAttack'){lastSpell=null;await projectile(true);}
      else if(event.type==='hit'){
        onImpact();number(event.target,event.amount,event);
        if(motion()&&event.target==='player'&&event.amount>=10)scene.cameras.main.shake(duration(95),.0015);
        await pulse(event.target,event.amount===0?0xb6d5b3:event.target==='enemy'?spellColor(lastSpell):0xbc6a53);
      } else if(event.type==='heal'||event.type==='enemyHeal'){
        onImpact();const target=event.type==='heal'?'player':'enemy';number(target,event.amount,{heal:true});await pulse(target,0xc9df9d);
      } else if(event.type==='guard'||event.type==='focus')await ward(event.type==='focus');
    },
    clear,
    inspect(){return {art:artKey,story:storyLayout,season,reverse,ambient:{spring:'petals',summer:'light',autumn:'leaves',winter:'snow'}[season],petals,residentArt:scene?scene.textures.getTextureKeys().filter(key=>ART[key]):[],frame:game.loop.frame,canvasWidth:game.scale.gameSize.width,canvasHeight:game.scale.gameSize.height};},
    destroy(){game.destroy(true);},
  };
}
