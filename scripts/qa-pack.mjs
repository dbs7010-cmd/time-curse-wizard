// Builds the local test package of the game from dist/ (after `npm run build`).
// No server, sign-in or purchase: the server address is blanked, the web build has no sign-in or store,
// and the game keeps its saves in the browser of the computer that runs it (its own port, 47301).
// Usage: node scripts/qa-pack.mjs <out-dir>
import { cp, mkdir, readFile, readdir, rm, writeFile, chmod } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, relative, sep } from 'node:path';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist'),out=resolve(process.argv[2]||resolve(root,'qa-pack'));
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
await cp(dist,out,{recursive:true});
await rm(resolve(out,'index.html'),{force:true});
const build=(await readFile(resolve(out,'trial/build-info.js'),'utf8')).match(/BUILD_ID="([^"]+)"/)?.[1]||'?';
const launcher=(await readFile(resolve(root,'scripts/qa/launcher.html'),'utf8')).replace('BUILD','빌드 '+build);
await writeFile(resolve(out,'index.html'),launcher);
await mkdir(resolve(out,'qa'),{recursive:true});
await cp(resolve(root,'tests/policy.mjs'),resolve(out,'qa/policy.js'));
const cfg=resolve(out,'src/native-config.js'),text=await readFile(cfg,'utf8'),blank=text.replace(/apiBase:'[^']*'/,"apiBase:''");
if(blank===text)throw new Error('apiBase not found');await writeFile(cfg,blank);
for(const f of ['serve.ps1','run-windows.bat','run-mac-linux.command'])await cp(resolve(root,'scripts/qa',f),resolve(out,f));
await chmod(resolve(out,'run-mac-linux.command'),0o755);
async function files(dir){const found=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())found.push(...await files(p));else found.push(p);}return found;}
const list=(await files(out)).map(p=>relative(out,p).split(sep).join('/')).filter(p=>p!=='MANIFEST.sha256').sort();
const lines=[];for(const p of list)lines.push(createHash('sha256').update(await readFile(resolve(out,p))).digest('hex')+'  '+p);
const manifest=lines.join('\n')+'\n';await writeFile(resolve(out,'MANIFEST.sha256'),manifest);
console.log(JSON.stringify({build,files:list.length,manifest:createHash('sha256').update(manifest).digest('hex')}));
