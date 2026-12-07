/**
 * 시간과 저주와 마법사 · B 원화용 가벼운 Canvas2D 표시 보정.
 * 원본 PNG/WebP를 수정하지 않는다. 모든 길이는 호출한 캔버스 좌표이며
 * pixelRatio는 캔버스 픽셀 / 실제 CSS 픽셀이다. 사진 전체 흰 테두리나 배경 흔들림 없음.
 * Phaser에서는 이 결과를 캐시 CanvasTexture로 사용하거나 같은 값을 셰이더에 옮긴다.
 */
export const DEFAULT_PROFILE = Object.freeze({
  enabled:true, pixelRatio:2,
  backgroundSaturation:0.78, backgroundContrast:0.88, backgroundBrightness:0.97,
  backgroundWash:'#7b8582', backgroundWashAlpha:0.035,
  contourCssPx:0.55, contourColor:'#17232e', contourAlpha:0.58,
  rimCssPx:0.72, rimColor:'#e4d6b6', rimAlpha:0.48,
  selectedCssPx:0.95, selectedAlpha:0.58, hitAlpha:0.22,
  maxCachePixels:3000000, maxCacheEntries:24
});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;};
const whole=im=>({x:0,y:0,w:im.naturalWidth||im.width,h:im.naturalHeight||im.height});
const validFrame=(im,f)=>{const a=whole(im);if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.w<=0||f.h<=0||f.x<0||f.y<0||f.x+f.w>a.w||f.y+f.h>a.h)throw Error('Actual atlas frame is outside the image');};
export function fitRect(frame,box,align='bottom'){
 const scale=Math.min(box.w/frame.w,box.h/frame.h),w=frame.w*scale,h=frame.h*scale;
 return {x:box.x+(box.w-w)/2,y:box.y+(align==='bottom'?box.h-h:(box.h-h)/2),w,h};
}
export function actorAnchor(rect,point=[.5,.5]){return {x:rect.x+rect.w*point[0],y:rect.y+rect.h*point[1]};}
export function createBattlePresentation(options={}){
 const profile={...DEFAULT_PROFILE,...options},cache=new Map(),imageIds=new WeakMap();let serial=0,pixels=0,hits=0,misses=0;
 function tint(base,color){const c=canvas(base.width,base.height),x=c.getContext('2d');x.drawImage(base,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);return c;}
 function prepared(im,frame,width,height){
  validFrame(im,frame);if(!imageIds.has(im))imageIds.set(im,++serial);
  const w=Math.max(1,Math.ceil(width)),h=Math.max(1,Math.ceil(height));
  const key=[imageIds.get(im),frame.x,frame.y,frame.w,frame.h,w,h].join(':');
  if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);hits++;return v;}
  misses++;const base=canvas(w,h),x=base.getContext('2d');x.drawImage(im,frame.x,frame.y,frame.w,frame.h,0,0,w,h);
  const v={base,dark:tint(base,profile.contourColor),rim:tint(base,profile.rimColor),pixels:w*h*3};
  while(cache.size&&(pixels+v.pixels>profile.maxCachePixels||cache.size>=profile.maxCacheEntries)){const [k,old]=cache.entries().next().value;cache.delete(k);pixels-=old.pixels;}
  if(v.pixels<=profile.maxCachePixels){cache.set(key,v);pixels+=v.pixels;}
  return v;
 }
 function drawBackground(ctx,im,box,enabled=profile.enabled){
  ctx.save();if(enabled&&'filter'in ctx)ctx.filter=`saturate(${profile.backgroundSaturation}) contrast(${profile.backgroundContrast}) brightness(${profile.backgroundBrightness})`;
  ctx.drawImage(im,box.x,box.y,box.w,box.h);ctx.restore();
  if(enabled){ctx.save();ctx.globalAlpha=profile.backgroundWashAlpha;ctx.fillStyle=profile.backgroundWash;ctx.fillRect(box.x,box.y,box.w,box.h);ctx.restore();}
 }
 function drawActor(ctx,im,frame,box,opts={}){
  frame=frame||whole(im);const rect=fitRect(frame,box,opts.align||'bottom'),v=prepared(im,frame,rect.w,rect.h),enabled=opts.enabled??profile.enabled;
  const ratio=opts.pixelRatio||profile.pixelRatio;ctx.save();
  if(enabled){
   const r=profile.contourCssPx*ratio;ctx.globalAlpha=profile.contourAlpha;
   for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])ctx.drawImage(v.dark,rect.x+dx*r,rect.y+dy*r,rect.w,rect.h);
   // 광원 쪽에만 얇은 윤곽 빛. 같은 세계의 왼쪽 위 조명을 유지한다.
   ctx.globalAlpha=profile.rimAlpha*(opts.rimStrength??1);const rim=profile.rimCssPx*ratio;ctx.drawImage(v.rim,rect.x-rim*.75,rect.y-rim,rect.w,rect.h);
   if(opts.state==='selected'){
    ctx.globalAlpha=profile.selectedAlpha;const d=profile.selectedCssPx*ratio;
    for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(v.rim,rect.x+dx*d,rect.y+dy*d,rect.w,rect.h);
   }
  }
  ctx.globalAlpha=1;ctx.drawImage(v.base,rect.x,rect.y,rect.w,rect.h);
  // 알파 마스크를 쓰므로 피격 색이 얼굴의 네모 칸이나 배경을 칠하지 않는다.
  if(opts.state==='hit'){ctx.globalAlpha=profile.hitAlpha*(opts.reducedMotion ? .55 : 1);ctx.drawImage(v.rim,rect.x,rect.y,rect.w,rect.h);}
  ctx.restore();return rect;
 }
 return {profile,drawBackground,drawActor,actorAnchor,fitRect,clear(){cache.clear();pixels=0;},getCacheStats(){return {entries:cache.size,pixels,bytes:pixels*4,hits,misses,limitPixels:profile.maxCachePixels};}};
}
/** 모서리 인셋은 원본 픽셀. 작은 버튼에서는 인셋도 같은 UI 배율로 줄인다. */
export function drawNineSlice(ctx,im,f,box,insets={left:8,right:8,top:8,bottom:8}){
 validFrame(im,f);const q=insets,w=box.w,h=box.h,m=Math.min(1,w/f.w,h/f.h),sx=[0,q.left,f.w-q.right,f.w],sy=[0,q.top,f.h-q.bottom,f.h],dx=[0,q.left*m,w-q.right*m,w],dy=[0,q.top*m,h-q.bottom*m,h];
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)ctx.drawImage(im,f.x+sx[x],f.y+sy[y],sx[x+1]-sx[x],sy[y+1]-sy[y],box.x+dx[x],box.y+dy[y],dx[x+1]-dx[x],dy[y+1]-dy[y]);
}
