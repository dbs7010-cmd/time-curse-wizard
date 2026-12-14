import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
const root=resolve(import.meta.dirname,'..');
const art=JSON.parse(await readFile(resolve(root,'assets/art/provenance.json'),'utf8'));
const score=JSON.parse(await readFile(resolve(root,'assets/audio/score.json'),'utf8'));
const entries=[];
for(const entry of art){
  const encounter=entry.file==='spring-duel.webp'||/^(spring|summer|autumn|winter)-(mage|knight)-/.test(entry.file);
  entries.push({file:'assets/art/'+entry.file,
    category:entry.file.startsWith('portrait-')?'actor-portrait':encounter?'battle-illustration':entry.file==='characters.webp'?'character-atlas':entry.file==='caster-talents.webp'?'talent-portrait-atlas':'background',
    usedAt:entry.file.startsWith('portrait-')?'Layered semi-realistic battle actor: opposing upper-body portrait, local hit/heal flash, short recoil and cast anchors':encounter?'Historical composite encounter illustration; retained fixed trial and fallback':entry.file==='characters.webp'?'Enemies, herbalist and four seasonal guardians; legacy full-body hero/hourglass tiles unused':entry.file==='caster-talents.webp'?'Five fixed talent close-ups in the legacy full game':entry.file.startsWith('forest')?'Battle and boss arena':'Season concept, title, village, event and chapter screens',
    origin:'Original project artwork generated with OpenAI image generation',rights:'Generated project asset; source reference images are not distributed',sourceSha256:entry.source_sha256});
}
for(const entry of score)entries.push({file:'assets/audio/'+entry.file,category:entry.file.endsWith('.mp3')?'music':'sound-effect',usedAt:entry.file.replace(/\.(mp3|wav)$/,''),origin:entry.source,rights:'Original notes, additive synthesis and procedural sound design; no third-party samples',seconds:entry.seconds,loop:Boolean(entry.loop)});
for(const file of ['assets/ui/icons.svg','assets/ui/battle-glyphs.svg','assets/ui/marks.svg','assets/ui/logo.svg','assets/ui/app-icon.svg','assets/ui/icon-192.png','assets/ui/icon-512.png','assets/ui/leaf-canopy.svg','src/style.css','src/experience.css','src/storybook.css','src/tokens.css','trial/trial.css','trial/journey.css'])entries.push({file,category:'interface-and-effects',usedAt:file.endsWith('style.css')||file.endsWith('experience.css')||file.endsWith('storybook.css')?'Original buttons, choice results, cards, health bars, particles, casting, impacts, death and rewind':file.endsWith('icons.svg')?'24 original SVG symbols used in actions, HUD, inventory and menus':'Game interface, app identity and atmospheric foreground',origin:'Original vector/CSS design for this project; PNG icons are rendered from app-icon.svg',rights:'Project original design; no extracted game UI'});
for(const file of ['Pretendard-Regular.woff2','Pretendard-SemiBold.woff2'])entries.push({file:'assets/fonts/'+file,category:'font',usedAt:'Locally bundled Korean interface, combat and narrative typography',origin:'https://github.com/orioncactus/pretendard',rights:'SIL Open Font License 1.1; unchanged font binaries with assets/fonts/OFL.txt'});
const additions=JSON.parse(await readFile(resolve(root,'art/IMAGE_ADDITIONS.json'),'utf8'));
for(const entry of entries){const added=additions.assets.find(e=>e.file===entry.file);if(added){entry.origin='Original project image generated with OpenAI imagegen; proportional PNG export from '+added.source;entry.sourceSha256=added.sourceSha256;entry.rights='Generated project art; OpenAI terms apply; no third-party samples or extracted UI';}}
for(const entry of entries){const bytes=await readFile(resolve(root,entry.file));if(bytes.length<80)throw new Error('Empty asset: '+entry.file);entry.bytes=bytes.length;entry.sha256=createHash('sha256').update(bytes).digest('hex');}
const spriteNames=['23-year-old wizard','thorn root','mushroom sprite','spring guardian','summer guardian','autumn guardian','winter guardian','herbalist','hourglass concept (unused; not canonical final boss)'];
await writeFile(resolve(root,'assets/manifest.json'),JSON.stringify({format:1,entries,atlas:{file:'assets/art/characters.webp',columns:3,rows:3,sprites:spriteNames.map((name,index)=>({name,index,column:index%3,row:Math.floor(index/3)}))},references:{distributed:false,guide:'docs/PRODUCTION.md',originalGameExtraction:false},externalRuntimeAssets:[],fonts:'Pretendard Regular and SemiBold, SIL OFL 1.1; local files, no font CDN'},null,2));
console.log('Catalogued '+entries.length+' asset/source entries with provenance and SHA-256.');
