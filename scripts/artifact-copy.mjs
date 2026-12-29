// 2026-12-30 (엉성이님 '여기서 바로 하게'): turn the local QA package into a copy that runs as a private claude.ai artifact
// page, which opens inside a sandboxed frame. Service workers are refused there and may throw on access, and storage may
// be missing, so the copy starts without them; nothing else changes. Usage: node scripts/artifact-copy.mjs <pack> <out>
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [src,out]=process.argv.slice(2);if(!src||!out)throw new Error('usage: artifact-copy <pack> <out>');
rmSync(out,{recursive:true,force:true});cpSync(src,out,{recursive:true});
for(const f of ['run-mac-linux.command','run-windows.bat','serve.ps1','sw.js','README.md','MANIFEST.sha256'])rmSync(join(out,f),{force:true});
const edit=(file,fn)=>{const p=join(out,file);writeFileSync(p,fn(readFileSync(p,'utf8')));};
const swap=(s,a,b)=>{if(!s.includes(a))throw new Error('artifact-copy: missing '+a.slice(0,60));return s.replace(a,b);};
edit('trial/boot.js',s=>{
  s=swap(s,"const controlled=Boolean(navigator.serviceWorker?.controller);","// claude.ai artifact copy: service workers are refused in the page's frame and may throw on access.\nlet controlled=false;try{controlled=Boolean(navigator.serviceWorker?.controller);}catch{}");
  s=swap(s,"try{\n  if('serviceWorker' in navigator){","try{\n  try{if('serviceWorker' in navigator){");
  return swap(s,"  await import('./app.js');\n  navigator.serviceWorker?.removeEventListener('controllerchange',onChange);","  }catch{}\n  await import('./app.js');\n  try{navigator.serviceWorker?.removeEventListener('controllerchange',onChange);}catch{}");
});
const shim=`<script>/* claude.ai artifact copy: if this frame has no storage, keep saves in memory for the visit. */
(function(){function mem(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}
['localStorage','sessionStorage'].forEach(function(n){try{var s=window[n];s.setItem('__t','1');s.removeItem('__t');}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true});}catch(_){}}});})();</script>`;
for(const f of ['trial/play.html','trial/demo.html','index.html'])if(existsSync(join(out,f)))edit(f,s=>{let t=swap(s,'<head>','<head>\n'+shim);
  if(f==='index.html'&&!t.includes('claude:search'))t=t.replace('</title>','</title>\n<meta name="claude:search" content="모바일 턴제 판타지 로그라이크 게임의 비공개 테스트 실행판. 재능을 고르고 계절을 따라 전투하며 기본 공격을 파생시키고 기술을 모아 합성한다. 어두운 양피지와 금빛 화면의 RPG.">');return t;});
console.log(JSON.stringify({out}));
