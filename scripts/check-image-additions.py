#!/usr/bin/env python3
"""Delivery integrity/geometry checks; does not claim gameplay or store approval."""
from pathlib import Path
import json,hashlib,math
from PIL import Image
import numpy as np
R=Path(__file__).resolve().parents[1];M=json.loads((R/'art/IMAGE_ADDITIONS.json').read_text());sources=json.loads((R/M['sourceIndex']).read_text())['sources'];checks=[]
def check(name,ok):
 if not ok:raise AssertionError(name)
 checks.append(name)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
check('49 delivered files including one derived PWA icon',len(M['assets'])==49)
for s in sources:check(s['id']+' original PNG unchanged',sha(R/s['file'])==s['sha256'])
check('16 original generation PNGs',len(sources)==16)
for e in M['assets']:
 p=R/e['file'];im=Image.open(p).convert('RGBA');a=np.array(im)
 check(e['file']+' SHA256',sha(p)==e['sha256']);check(e['file']+' exact dimensions',im.size==(e['w'],e['h']))
 if e['role'] in ['monster','fx','skill','reward-item','equipment','sigil','adaptive-foreground']:
  check(e['file']+' true transparent corners',all(a[y,x,3]==0 for x,y in [(0,0),(-1,0),(0,-1),(-1,-1)]))
 if e['role'] in ['store-icon','derived-pwa-icon','store-feature','illustration']:check(e['file']+' opaque image',int(a[:,:,3].min())==255)
 if e.get('nativeFramePng'):
  x,y,w,h=e['atlasCrop'];original=np.array(Image.open(R/e['source']).convert('RGBA').crop((x,y,x+w,y+h)));frame=np.array(Image.open(R/e['nativeFramePng']).convert('RGBA'));check(e['id']+' extracted PNG hash',sha(R/e['nativeFramePng'])==e['nativeFrameSha256']);check(e['id']+' frame geometry',original.shape==frame.shape)
  check(e['id']+' extracted visible pixels preserved',np.array_equal(original[:,:,3],frame[:,:,3]) and np.array_equal(original[:,:,:3][original[:,:,3]>8],frame[:,:,:3][original[:,:,3]>8]))
 if e['role']=='fx':
  digests=[]
  for n,(x,y,w,h) in enumerate(e['frames']):
   check(e['id']+' frame '+str(n)+' in bounds',0<=x<x+w<=im.width and 0<=y<y+h<=im.height);q=a[y:y+h,x:x+w];check(e['id']+' frame '+str(n)+' has effect',int(q[:,:,3].max())>64);check(e['id']+' frame '+str(n)+' fades at border',max(int(q[0,:,3].max()),int(q[-1,:,3].max()),int(q[:,0,3].max()),int(q[:,-1,3].max()))<=16);digests.append(hashlib.sha256(q.tobytes()).hexdigest())
  check(e['id']+' six distinct frames at shared scale',len(set(digests))==6 and e['sharedScale'])
 if e['role']=='adaptive-foreground':
  ys,xs=np.where(a[:,:,3]>8);check('Adaptive foreground within288 square',int(xs.min())>=72 and int(xs.max())<360 and int(ys.min())>=72 and int(ys.max())<360);r=np.sqrt((xs+0.5-216)**2+(ys+0.5-216)**2);check('Adaptive foreground within288 circle',float(r.max())<=144)
check('No new image bigger than GitHub blob limit',all((R/e['file']).stat().st_size<100_000_000 for e in M['assets']))
report={'status':'DONE','passed':len(checks),'checks':checks,'requestedImages':48,'derivedPwaIcons':1,'unalteredGenerationPngs':16,'individualNativeIconPngs':36,'physicalPhoneTested':False,'googlePlayReviewTested':False,'scope':'File integrity, exact dimensions, transparency, sprite separation and adaptive safe area. Browser review is recorded separately.'}
(R/'docs/IMAGE_ADDITIONS_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False))
