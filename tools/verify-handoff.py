"""Verify the checked-out art, original PNGs, fonts and annotated entry counts."""
from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[1];A=R/'art/b';S=R/'art/b-source';M=json.loads((A/'manifest.json').read_text());checks=0
for e in M['entries']:
 for p,digest in [(A/e['file'],e['sha256']),(S/e['png'],e['sourceSha256'])]:
  assert hashlib.sha256(p.read_bytes()).hexdigest()==digest,str(p);checks+=1
 if e.get('atlas'):assert (A/e['atlas']).is_file()
for e in M['vectorAssets']:
 assert hashlib.sha256((A/e['file']).read_bytes()).hexdigest()==e['sha256'];checks+=1
for p in [M['fonts']['primary'],*M['fonts']['fallbacks'],*M['fonts']['licenses']]:assert (A/p).is_file(),p
assert len(M['entries'])==106
assert len(json.loads((A/'spec/monster-assets.json').read_text()))==89
assert len(json.loads((S/'index.json').read_text())['sourceFiles'])==106
print(json.dumps({'status':'DONE','sha256Checks':checks,'runtimeRasterFiles':106,'originalPngFiles':106,'vectors':len(M['vectorAssets']),'monsterForms':89,'gameIntegrationVerified':False},ensure_ascii=False))
