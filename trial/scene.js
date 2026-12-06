import * as Phaser from './vendor/phaser.esm.js';
import { ART } from './assets.js';
import { SKILLS } from '../src/skills.js';

const W=900,H=1125;
const POINTS={hand:{x:W*.44,y:H*.64},enemy:{x:W*.76,y:H*.40},player:{x:W*.27,y:H*.61}};

// Render-only adapter. Damage, turns, cooldowns and death are owned by engine.js.
export function createRenderer(host,{motion=()=>true,speed=()=>1,journey=false}={}) {
  let scene,painting,artKey='springDuel',storyLayout=false,petals=0;
  const live=new Set();
  let resolveReady,rejectReady;
  const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});
  const duration=ms=>motion()?ms/speed():1;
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
      fontFamily:'Arial, sans-serif',fontSize:blocked?'32px':label?'39px':critical?'62px':'52px',fontStyle:'bold',
      color:heal?'#d6eab1':target==='enemy'?'#fff5df':'#ffd0ba',stroke:'#28352c',strokeThickness:6,
    }).setOrigin(.5).setDepth(20));
    tween(text,{y:motion()?text.y-75:text.y,alpha:0,duration:460,delay:duration(160)}).then(()=>discard(text));
    if(absorbed&&!blocked){
      const label=keep(scene.add.text(p.x,p.y-3,'막음 '+absorbed,{fontFamily:'Arial',fontSize:'23px',color:'#d8e9dc',stroke:'#243b35',strokeThickness:3}).setOrigin(.5).setDepth(20));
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
    const color=enemy?0xc7b78d:spell==='ashBrand'?0xdc9f67:artKey.startsWith('knight')?0xa2cbd7:0xf6c276;
    const glow=keep(scene.add.circle(from.x,from.y,enemy?11:16,color,.28).setDepth(10));
    const core=keep(scene.add.circle(from.x,from.y,enemy?5:7,enemy?0x4b6150:0xffedba).setDepth(11));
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
  function clear(){for(const object of [...live]){scene?.tweens.killTweensOf(object);discard(object);}petals=0;scene?.cameras.main.resetFX();}
  const game=new Phaser.Game({
    type:Phaser.CANVAS,parent:host,width:W,height:H,transparent:true,banner:false,
    audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},
    fps:{target:30,forceSetTimeOut:true},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    scene:{
      preload(){
        for(const [key,url] of Object.entries(ART))if(journey||key==='springDuel')this.load.image(key,url);
        this.load.on('loaderror',()=>rejectReady(new Error('전투 원화를 불러오지 못했어요.')));
      },
      create(){
        scene=this;painting=this.add.image(0,0,'springDuel').setOrigin(0).setDisplaySize(W,H);
        this.time.addEvent({delay:1800,loop:true,callback:()=>{
          if(!motion()||storyLayout||petals>=4)return;
          const petal=keep(scene.add.ellipse(W*(.55+Math.random()*.4),15,9,5,0xf1dfcb,.55).setDepth(3));petals++;
          tween(petal,{x:petal.x-150,y:H*.85,angle:145,duration:3800,ease:'Sine.easeInOut'}).then(()=>{if(live.has(petal)){petals--;discard(petal);}});
        }});resolveReady();
      },
    },
  });
  return {
    ready,
    show(key,{story=false}={}){
      if(!scene||!scene.textures.exists(key))throw new Error('이 장면의 원화를 찾지 못했어요.');
      if(key===artKey&&story===storyLayout)return;
      clear();artKey=key;storyLayout=story;
      const height=story?675:H;
      game.scale.setGameSize(W,height);scene.cameras.main.setSize(W,height);
      const source=scene.textures.get(key).getSourceImage(),scale=Math.max(W/source.width,height/source.height);
      painting.setTexture(key).setDisplaySize(source.width*scale,source.height*scale).setPosition((W-source.width*scale)/2,(height-source.height*scale)/2);
    },
    async event(event,onImpact=()=>{}) {
      await ready;
      if(event.type==='cast'){
        const skill=SKILLS[event.spell];
        if(skill?.base>0){if(skill.kind==='blade')await slash();else await projectile(false,event.spell);}
      } else if(event.type==='enemyAttack')await projectile(true);
      else if(event.type==='hit'){
        onImpact();number(event.target,event.amount,event);
        if(motion()&&event.target==='player'&&event.amount>=10)scene.cameras.main.shake(duration(95),.0015);
        await pulse(event.target,event.amount===0?0xb6d5b3:event.target==='enemy'?0xf9d39d:0xbc6a53);
      } else if(event.type==='heal'||event.type==='enemyHeal'){
        onImpact();const target=event.type==='heal'?'player':'enemy';number(target,event.amount,{heal:true});await pulse(target,0xc9df9d);
      } else if(event.type==='guard'||event.type==='focus')await ward(event.type==='focus');
    },
    clear,
    inspect(){return {art:artKey,story:storyLayout,petals,frame:game.loop.frame,canvasWidth:game.scale.gameSize.width,canvasHeight:game.scale.gameSize.height};},
    destroy(){game.destroy(true);},
  };
}
