import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of ['index.html', 'manifest.webmanifest', 'src', 'assets']) {
  await cp(resolve(root, name), resolve(out, name), { recursive: true });
}
// Isolated reference-first encounter. The original game remains at the root.
await cp(resolve(root, 'trial'), resolve(out, 'trial'), { recursive: true });
await mkdir(resolve(out, 'trial/vendor'), { recursive: true });
await cp(resolve(root, 'node_modules/phaser/dist/phaser.esm.min.js'), resolve(out, 'trial/vendor/phaser.esm.js'));
await cp(resolve(root, 'node_modules/phaser/LICENSE.md'), resolve(out, 'trial/vendor/PHASER-LICENSE.md'));
async function files(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) found.push(...await files(path));
    else found.push(path);
  }
  return found;
}
// Runtime B art: copied for on-demand loading, but never precached (see AGENTS.md).
await cp(resolve(root, 'art-runtime'), resolve(out, 'art-runtime'), { recursive: true });
const paths = (await files(out)).filter(path => !relative(out, path).startsWith('art-runtime'));
const checksums = {};
for (const path of paths) checksums[relative(out, path)] = createHash('sha256').update(await readFile(path)).digest('hex');
const version = createHash('sha256').update(JSON.stringify(checksums)).update(await readFile(resolve(root,'scripts/build.mjs'))).digest('hex').slice(0, 12);
const shell = Object.keys(checksums);
const worker = `const CACHE='tcw-${version}';
const ROOT=new URL('./',self.location.href);
const CORE=${JSON.stringify(['./', ...shell])}.map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tcw-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('message',e=>{if(e.data?.type==='tcw-schema'&&e.ports[0])e.ports[0].postMessage({spring:1,version:'${version}'});});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==ROOT.origin||!new URL(e.request.url).pathname.startsWith(ROOT.pathname))return;e.respondWith(caches.open(CACHE).then(async c=>{const url=new URL(e.request.url),hit=await c.match(e.request)||(e.request.mode==='navigate'&&await c.match(url.origin+url.pathname));if(hit)return hit;try{const r=await fetch(e.request);if(r.ok&&r.type!=='opaque')await c.put(e.request,r.clone());return r;}catch(err){if(e.request.mode==='navigate')return c.match(ROOT.href);throw err;}}));});
`;
await writeFile(resolve(out, 'sw.js'), worker);
await writeFile(resolve(out, 'build-info.json'), JSON.stringify({ version, checksums }, null, 2));
const lazy = (await files(resolve(out, 'art-runtime'))).length;
console.log(`Built ${paths.length} files → dist/ · ${version} (+${lazy} art files loaded on demand)`);
