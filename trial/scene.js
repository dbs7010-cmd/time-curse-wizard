import * as Phaser from './vendor/phaser.esm.js';
import { ART } from './assets.js';

const W=900,H=1125;
const POINTS={hand:{x:W*.44,y:H*.64},enemy:{x:W*.76,y:H*.40},player:{x:W*.27,y:H*.61}};

// Render-only adapter. Damage, turns, cooldowns and death are owned by engine.js.
export function createRenderer(host,{motion=()=>true,speed=()=>1}={}) {
  let scene;
  const live=new Set();
  let resolveReady,rejectReady;
  const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});
  const duration=ms=>motion()?ms/speed():1;
  const keep=object=>{live.add(object);return object;};
  const discard=object=>{live.delete(object);object.destroy();};
  function tween(target,config) {
    return new Promise(resolve=>scene.tweens.add({targets:target,...config,duration:duration(config.duration||180),onComplete:resolve}));
  }
  function number(target,amount,{heal=false,critical=false,absorbed=0}={}) {
    const p=POINTS[target];
    const text=keep(scene.add.text(p.x,p.y-65,(heal?'+':'−')+amount,{
      fontFamily:'Arial, sans-serif',fontSize:critical?'62px':'52px',fontStyle:'bold',
      color:heal?'#d6eab1':target==='enemy'?'#fff5df':'#ffd0ba',stroke:'#28352c',strokeThickness:6,
    }).setOrigin(.5).setDepth(20));
    tween(text,{y:motion()?text.y-75:text.y,alpha:0,duration:460,delay:duration(160)}).then(()=>discard(text));
    if(absorbed){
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
    const from=enemy?POINTS.enemy:POINTS.hand,to=enemy?POINTS.player:POINTS.enemy;
    const color=enemy?0xc7b78d:spell==='ashBrand'?0xdc9f67:0xf6c276;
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
  const game=new Phaser.Game({
    type:Phaser.CANVAS,parent:host,width:W,height:H,transparent:true,banner:false,
    audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},
    fps:{target:30,forceSetTimeOut:true},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    scene:{
      preload(){this.load.image('spring-duel',ART.springDuel);this.load.on('loaderror',()=>rejectReady(new Error('전투 원화를 불러오지 못했어요.')));},
      create(){scene=this;this.add.image(0,0,'spring-duel').setOrigin(0).setDisplaySize(W,H);resolveReady();},
    },
  });
  return {
    ready,
    async event(event,onImpact=()=>{}) {
      await ready;
      if(event.type==='cast'){
        if(['fireball','ashBrand'].includes(event.spell))await projectile(false,event.spell);
      } else if(event.type==='enemyAttack')await projectile(true);
      else if(event.type==='hit'){
        onImpact();number(event.target,event.amount,event);
        if(motion()&&event.target==='player'&&event.amount>=10)scene.cameras.main.shake(duration(95),.0015);
        await pulse(event.target,event.target==='enemy'?0xf9d39d:0xbc6a53);
      } else if(event.type==='heal'||event.type==='enemyHeal'){
        onImpact();const target=event.type==='heal'?'player':'enemy';number(target,event.amount,{heal:true});await pulse(target,0xc9df9d);
      } else if(event.type==='guard'||event.type==='focus')await ward(event.type==='focus');
    },
    clear(){for(const object of [...live]){scene?.tweens.killTweensOf(object);discard(object);}scene?.cameras.main.resetFX();},
    destroy(){game.destroy(true);},
  };
}
