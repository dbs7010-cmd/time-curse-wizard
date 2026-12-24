// Native (Google Play / App Store) web bundle: the built game from dist/ without the old root
// game, the service worker or the web-only commerce stub. Capacitor copies native-www/ into the apps.
// Usage: npm run build && node scripts/build-native.mjs && npx cap sync
import { cp, rm, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const root=resolve(import.meta.dirname,'..'),from=resolve(root,'dist'),out=resolve(root,'native-www');
await rm(out,{recursive:true,force:true});
for(const name of ['trial','src','assets','art-runtime','manifest.webmanifest'])await cp(resolve(from,name),resolve(out,name),{recursive:true});
// The 3-minute boss demo page is a web-only preview; the app opens play.html (demo-fixture.js stays: app.js imports it).
for(const name of ['trial/demo.html','trial/demo.css'])await rm(resolve(out,name),{force:true});
// The app opens the journey directly; there is no web shell or service worker inside the app.
await writeFile(resolve(out,'index.html'),`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>시간과 저주와 마법사</title><style>html,body{margin:0;background:#101714}</style><script>location.replace('trial/play.html'+location.search);</script></head><body></body></html>`);
await writeFile(resolve(out,'sw.js'),'self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(self.registration.unregister()));');
// Native boot: no service worker; same loading note and retry as the web boot.
await writeFile(resolve(out,'trial/boot.js'),`globalThis.__tcwNative=true;
const note=document.querySelector('.loading-note');
try{await import('./app.js');}
catch{if(note)note.textContent='여정을 불러오지 못했어요. 다시 시도해주세요.';const retry=document.createElement('button');retry.className='primary';retry.textContent='다시 불러오기';retry.onclick=()=>location.reload();note?.after(retry);}
`);
// Inside the app the WebView sits between the status and navigation bars (Capacitor pads it when the
// page does not ask for viewport-fit=cover), so nothing is drawn under the clock or the back button.
{const p=resolve(out,'trial/play.html');await writeFile(p,(await readFile(p,'utf8')).replace(', viewport-fit=cover',''));}
console.log('native-www ready');
