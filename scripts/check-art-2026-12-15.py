#!/usr/bin/env python3
"""Verify delivered dimensions, alpha, original hashes and atlas extraction integrity."""
from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parents[1]
M = json.loads((R / 'art/b/IMAGE_DELIVERY_2026-12-15.json').read_text())
S = json.loads((R / M['sourceIndex']).read_text())
checks = []
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def check(name, result):
    if not result:
        raise AssertionError(name)
    checks.append(name)


expected = {'guard-mage', 'guard-spellblade', 'guard-guardian', 'guard-necromancer',
            'guard-alchemist', *(f'shop-gems-{n}' for n in range(1, 6)),
            'shop-pass', 'shop-bundle', 'ui-hourglass', 'scene-camp-fire'}
check('Exactly the 14 requested basenames', {a['id'] for a in M['assets']} == expected)
check('Five original generation PNGs', len(S['sources']) == 5)
for s in S['sources']:
    p = R / s['file']
    check(s['id'] + ': original PNG hash', sha(p) == s['sha256'])
    check(s['id'] + ': original PNG dimensions', Image.open(p).size == (s['w'], s['h']))
for e in M['assets']:
    p = R / e['file']; im = Image.open(p).convert('RGBA'); a = np.array(im)
    check(e['id'] + ': exact file path', e['file'] == 'art/b/' + e['id'] + '.webp')
    check(e['id'] + ': SHA256', sha(p) == e['sha256'])
    check(e['id'] + ': exact requested dimensions', im.size == (e['w'], e['h']))
    if e['transparent']:
        check(e['id'] + ': transparent outer margins', int(a[0, :, 3].max()) == 0 and
              int(a[-1, :, 3].max()) == 0 and int(a[:, 0, 3].max()) == 0 and int(a[:, -1, 3].max()) == 0)
        check(e['id'] + ': visible non-placeholder content', int((a[:, :, 3] > 128).sum()) > im.width * im.height * .2)
    else:
        check(e['id'] + ': opaque scene', int(a[:, :, 3].min()) == 255)
    check(e['id'] + ': source hash', sha(R / e['source']) == e['sourceSha256'])
    check(e['id'] + ': native extracted PNG hash', sha(R / e['nativeFramePng']) == e['nativeFrameSha256'])
    x, y, w, h = e['extractRegion']; cx, cy, cw, ch = e['atlasCell']
    check(e['id'] + ': crop remains in its own atlas cell', cx <= x and cy <= y and x + w <= cx + cw and y + h <= cy + ch)
    source = np.array(Image.open(R / e['source']).convert('RGBA').crop((x, y, x + w, y + h)))
    frame = np.array(Image.open(R / e['nativeFramePng']).convert('RGBA'))
    check(e['id'] + ': original alpha and visible pixels preserved',
          np.array_equal(source[:, :, 3], frame[:, :, 3]) and
          np.array_equal(source[:, :, :3][source[:, :, 3] > 8], frame[:, :, :3][source[:, :, 3] > 8]))
check('14 different image hashes', len({e['sha256'] for e in M['assets']}) == 14)
check('All deliverables under GitHub blob limit', all((R / e['file']).stat().st_size < 100_000_000 for e in M['assets']))
report = {'status': 'DONE', 'passed': len(checks), 'checks': checks,
          'deliveredWebps': 14, 'unalteredGenerationPngs': 5, 'nativeExtractPngs': 14,
          'gameplayIntegrationTested': False, 'physicalPhoneTested': False,
          'scope': 'Art file integrity only. Actual browser rendering is recorded separately.'}
(R / 'docs/ART_2026_12_15_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({k: v for k, v in report.items() if k != 'checks'}, ensure_ascii=False))
