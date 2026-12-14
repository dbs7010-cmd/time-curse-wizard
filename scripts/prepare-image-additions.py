#!/usr/bin/env python3
"""Export the complete Codex image batch from untouched imagegen PNGs.

Only geometric atlas extraction, proportional resizing, PNG/WebP encoding and
metadata registration happen here. Illustration edits were made with imagegen.
Requires Python3, Pillow (inspection) and ImageMagick7 (magick).
A full art-runtime/index.json is extended when present, never replaced by a partial index.
"""
from pathlib import Path
import json,hashlib,subprocess,shutil
from PIL import Image
R=Path(__file__).resolve().parents[1];SRC=R/'art/b-source/codex-2026-12-09';OUT=R/'art-runtime'
MAGICK=shutil.which('magick')
if not MAGICK:raise SystemExit('ImageMagick7 magick is needed to regenerate; delivered files can be used directly.')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
sources=json.loads((SRC/'source-index.json').read_text())['sources'];by={int(Path(s['file']).stem):s for s in sources};assets=[]
for s in sources:assert sha(R/s['file'])==s['sha256'],'Original PNG changed: '+s['file']
def export(n,file,size,title,role,id=None,collection=None,ops=None,extra=None):
 src=R/by[n]['file'];dst=R/file;dst.parent.mkdir(parents=True,exist_ok=True)
 args=[MAGICK,str(src),*(ops or []),'-filter','Lanczos','-depth','8','-strip']
 if file.endswith('.webp'):args+=['-define','webp:lossless=true','-define','webp:exact=true','-quality','100']
 else:args+=['-define','png:color-type=6' if role=='adaptive-foreground' else 'png:color-type=2']
 subprocess.run([*args,str(dst)],check=True,capture_output=True)
 im=Image.open(dst);assert im.size==tuple(size),(file,im.size,size)
 e={'id':id or Path(file).stem,'nameKo':title,'role':role,'file':file,'w':size[0],'h':size[1],'source':by[n]['file'],'sourceSha256':by[n]['sha256'],'sha256':sha(dst),'bytes':dst.stat().st_size,'packing':ops or []}
 if collection:e['collection']=collection
 if extra:e.update(extra)
 assets.append(e)
# Same box and orientation as the shipped enemy, with a small clear margin.
for n,id,title in [(19,'final-boss','시간의 악마 · 가면'),(7,'final-boss-unmasked','시간의 악마 · 가면이 떨어지는 순간')]:
 export(n,'art-runtime/monster/'+id+'.webp',(900,818),title,'monster',id,'monsters',['-resize','884x802','-background','none','-gravity','center','-extent','900x818'],{'facing':'left','identityRevealed':False})
def icons(n,cols,rows,items,folder='skill',role='skill'):
 src=R/by[n]['file'];im=Image.open(src).convert('RGBA');cells=[]
 for i,(id,title) in enumerate(items):
  x0=round(i%cols*im.width/cols);x1=round((i%cols+1)*im.width/cols);y0=round(i//cols*im.height/rows);y1=round((i//cols+1)*im.height/rows)
  a=im.getchannel('A').crop((x0,y0,x1,y1));box=a.point(lambda v:255 if v>8 else 0).getbbox();assert box,(n,id)
  cells.append((id,title,x0,y0,x1,y1,box))
 side=min(min(min(c[4]-c[2],c[5]-c[3]) for c in cells),max(max(c[6][2]-c[6][0],c[6][3]-c[6][1]) for c in cells)+4)
 for id,title,x0,y0,x1,y1,b in cells:
  l=max(x0,min(x1-side,round(x0+(b[0]+b[2])/2-side/2)));t=max(y0,min(y1-side,round(y0+(b[1]+b[3])/2-side/2)))
  safe=id.replace(':','-');rect=f'{side}x{side}+{l}+{t}';native=SRC/'frames'/f'{safe}.png';native.parent.mkdir(exist_ok=True)
  subprocess.run([MAGICK,str(src),'-crop',rect,'+repage','-depth','8','-strip',str(native)],check=True,capture_output=True)
  export(n,f'art-runtime/{folder}/{safe}.webp',(112,112),title,role,id,'sigils' if role=='sigil' else 'skillIcons',['-crop',rect,'+repage','-resize','112x112'],{'atlasCrop':[l,t,side,side],'nativeFramePng':str(native.relative_to(R)),'nativeFrameSha256':sha(native)})
icons(18,3,2,list(zip(['rot','graveCall','corpseThrone','toxicMist','emberVial'],['쇠약의 숨','시체의 부름','시체 군주','독 안개','불씨 약병'])))
icons(20,3,2,list(zip(['ember','heart','cinder','bark','well','dew'],['선명한 불씨','단단한 심장','남겨진 온기','숲의 감싸임','맑은 샘','새벽의 이슬'])),role='reward-item')
gearids=['focusLens','echoRune','embers','edgeDrive','mirrorEdge','pairedRunes','denseArmor','reservoir','thorns','graveInk','siphonSeal','wispChorus','gearTrain','blastSalt','capacitor']
gearnames=['유리빛 초점','울림 고리','재를 담은 핀','바람잎 검유','거울 조각 검집','쌍문장 숫돌','겹수피 어깨덮개','이슬 담는 병','가시 매듭','뼈촉 깃펜','붉은 실 인장','망령의 작은 종','맞춤 황동 나사','붉은 촉매 주머니','유리 축전통']
icons(21,4,4,[('gear:'+i,n) for i,n in zip(gearids,gearnames)],role='equipment')
sigilids=['sigilForesight','sigilCalm','sigilBreaker','sigilScatter','sigilEmber','sigilEcho','sigilWard','sigilHunger','sigilPure','sigilFirst']
sigilnames=['눈의 문장','잔잔한 물결 방패의 문장','금 간 보호막의 문장','흩어지는 불꽃의 문장','잿불의 문장','세 겹 고리의 문장','되비치는 거울의 문장','이빨의 문장','맑은 잎의 문장','앞으로 기운 모래시계의 문장']
icons(22,4,3,list(zip(sigilids,sigilnames)),folder='sigil',role='sigil')
for n,id,title in [(12,'toxin','독 안개'),(13,'raise','시체 소환'),(14,'reagent','시약 혼합 폭발')]:
 export(n,f'art-runtime/fx/fx-{id}.webp',(768,512),title,'fx',id,'fx',['-resize','768x512'],{'frames':[[c*256+6,r*256+6,244,244] for r in range(2) for c in range(3)],'frameMs':70,'frameCount':6,'sharedScale':True})
for n,id,title in [(10,'ending-snow','엔딩 · 눈길'),(9,'ending-archive','엔딩 · 낡은 기록실'),(11,'ending-summer','엔딩 · 여름의 불빛')]:
 export(n,f'art-runtime/illus/{id}.webp',(800,450),title,'illustration',id,'illustrations',['-resize','800x450^','-gravity','center','-extent','800x450','-alpha','off'])
export(8,'art-runtime/illus/ending-bridge.webp',(800,1200),'엔딩 마지막 장 · 돌다리와 잘린 리본','illustration','ending-bridge','illustrations',['-resize','800x1200^','-gravity','center','-extent','800x1200','-alpha','off'])
export(16,'assets/ui/icon-512.png',(512,512),'스토어 앱 아이콘','store-icon',ops=['-resize','512x512','-alpha','off'])
export(16,'assets/ui/icon-192.png',(192,192),'PWA 앱 아이콘 · 동일 그림 파생본','derived-pwa-icon',ops=['-resize','192x192','-alpha','off'])
fore=Image.open(R/by[15]['file']).convert('RGBA');b=fore.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();x,y,r,bottom=b
export(15,'store/icon-adaptive-foreground-432.png',(432,432),'적응형 앱 아이콘 전경','adaptive-foreground',ops=['-crop',f'{r-x}x{bottom-y}+{x}+{y}','+repage','-resize','284x284','-background','none','-gravity','center','-extent','432x432'],extra={'safeArea':[72,72,288,288],'recommendedBackground':'#15313a'})
export(17,'store/feature-1024x500.png',(1024,500),'구글 플레이 대표 이미지','store-feature',ops=['-crop','1536x750+0+90','+repage','-resize','1024x500','-alpha','off'],extra={'onlyText':'시간과 저주와 마법사'})
manifest={'format':1,'scope':'Original requested batch plus the latest IMAGE_REQUESTS reward/equipment/sigil additions.','rights':'Original project imagery generated with OpenAI imagegen; OpenAI terms apply; no third-party game assets extracted.','sourceIndex':str((SRC/'source-index.json').relative_to(R)),'requestedImages':48,'derivedPwaIcons':1,'assets':assets,'skillFxOverrides':{'rot':'curse','graveCall':'raise','toxicMist':'toxin','detonate':'reagent','emberVial':'fire-impact'},'baseArtPreserved':True}
(R/'art/IMAGE_ADDITIONS.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
# Standalone additions index can be merged into the complete game's index later.
registered={'monsters':{},'skillIcons':{},'sigils':{},'fx':{},'illustrations':{},'skillFx':manifest['skillFxOverrides']}
for e in assets:
 collection=e.get('collection')
 if not collection:continue
 d={'file':str(Path(e['file']).relative_to('art-runtime')),'w':e['w'],'h':e['h']}
 if e['role']=='monster':d.update(name=e['nameKo'],kind='final-boss',returned=False,season=None)
 if e['role']=='fx':d.update(frames=e['frames'],frameMs=e['frameMs'])
 registered[collection][e['id']]=d
 if collection=='sigils':registered['skillIcons'][e['id']]=d
(OUT/'codex-additions.json').write_text(json.dumps(registered,ensure_ascii=False,indent=1)+'\n')
full=OUT/'index.json'
if full.exists():
 index=json.loads(full.read_text())
 for key,values in registered.items():index.setdefault(key,{}).update(values)
 text=json.dumps(index,ensure_ascii=False,indent=1);full.write_text(text+'\n');(OUT/'index.js').write_text('// Generated from base art and art/IMAGE_ADDITIONS.json.\nexport default '+text+';\n');status='Full runtime index extended.'
else:status='No full runtime index in this branch; codex-additions.json is ready. The base game code was preserved.'
print(json.dumps({'deliveredImages':len(assets),'requested':48,'extraDerived':1,'rawPngSources':len(sources),'runtimeIndex':status},ensure_ascii=False))
