#!/usr/bin/env python3
"""Package the selected PNGs. Only crop, proportional resize and lossless WebP export."""
from pathlib import Path
import hashlib
import json
import subprocess
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art/b-source/codex-2026-12-15'
MANIFEST = ROOT / 'art/b/IMAGE_DELIVERY_2026-12-15.json'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()

# Columns: basename, Korean name, source sheet, zero-based cell, meaning, integration hint.
ASSETS = [
    ('guard-mage', '마력 장막', 'guards', 0, '펼친 마법서 앞을 반투명 청록 육각 장막이 가린다.', 'GUARD_ART.mage'),
    ('guard-spellblade', '받아치기', 'guards', 1, '비스듬히 세운 검에서 공격이 튕기며 푸른 불꽃이 튄다.', 'GUARD_ART.spellblade'),
    ('guard-guardian', '버티기', 'guards', 2, '커다란 방패를 땅에 박아 버티며 돌바닥에 균열이 생긴다.', 'GUARD_ART.guardian'),
    ('guard-necromancer', '뼈 방벽', 'guards', 3, '바닥에서 솟은 갈비뼈가 아치형 벽을 이루고 보랏빛 기운이 감돈다.', 'GUARD_ART.necromancer'),
    ('guard-alchemist', '연막', 'guards', 4, '깨진 약병에서 회색과 연두색 연기가 따로 피어오른다.', 'GUARD_ART.alchemist'),
    ('shop-gems-1', '작은 보석 주머니', 'shop-gems-a', 0, '갈색 가죽 주머니에 청록 보석 몇 알이 담겨 있다.', 'commerce-view.js: 보석 상품 1'),
    ('shop-gems-2', '푸른 보석 주머니', 'shop-gems-a', 1, '황동 고리가 달린 더 큰 남색 주머니에서 파란 보석이 넘친다.', 'commerce-view.js: 보석 상품 2'),
    ('shop-gems-3', '숲빛 보석 상자', 'shop-gems-a', 2, '열린 나무 상자와 뚜껑, 내부의 숲빛 초록 보석.', 'commerce-view.js: 보석 상품 3'),
    ('shop-gems-4', '황동 보석 궤짝', 'shop-gems-a', 3, '곡면 뚜껑과 두꺼운 황동 장식의 궤짝에 푸른 보석이 가득하다.', 'commerce-view.js: 보석 상품 4'),
    ('shop-gems-5', '별빛 보석 금고', 'shop-special', 0, '별 문양 황동 장식의 남색 금고. 살짝 열린 문으로 보석과 별빛이 보인다.', 'commerce-view.js: 보석 상품 5'),
    ('shop-pass', '계절 여행권', 'shop-special', 1, '잎·태양·단풍·눈꽃 네 문양이 있는 양피지 허가증과 작은 모래시계.', 'commerce-view.js: 여행권 그림. 혜택/가격을 뜻하지 않음'),
    ('shop-bundle', '세 재능 묶음', 'shop-special', 2, '수호자의 방패, 해골 잠금장치가 있는 흑마법 책, 연금술 약병을 한 묶음으로 배치.', 'commerce-view.js: 유료 3재능 묶음. 무료 마법사/마법기사는 포함하지 않음'),
    ('ui-hourglass', '모래시계 상태 아이콘', 'hourglass', 0, '굵은 금색 틀과 잘록한 유리, 위아래에 나뉜 모래. 상단 모래가 약 절반 남은 상태.', 'Claude: art-runtime/ui/hourglass.webp로 복사'),
    ('scene-camp-fire', '수호자를 만나기 전 쉼터', 'camp', 0, '계절색을 약하게 한 낡은 돌 아치 아래 쉼터. 인물 없이 모닥불, 담요, 컵과 돌 위의 작은 모래시계.', '공통 쉼터 장면. 상단은 대화 여백; 모래시계가 잘리지 않도록 contain 또는 안전영역 확인'),
]


def magick(*args):
    subprocess.run(['magick', *map(str, args)], check=True)


def main():
    SOURCE.mkdir(parents=True, exist_ok=True)
    frames = SOURCE / 'frames'
    frames.mkdir(exist_ok=True)
    generation = json.loads((SOURCE / 'generation-record.json').read_text())
    sources = []
    for job in generation['jobs']:
        p = SOURCE / (job['id'] + '.png')
        im = Image.open(p)
        sources.append({'id': job['id'], 'file': str(p.relative_to(ROOT)), 'w': im.width,
                        'h': im.height, 'sha256': sha(p), 'bytes': p.stat().st_size,
                        'origin': 'OpenAI image_gen.imagegen; original output PNG copied unchanged',
                        'originalOutputBasename': Path(job['path']).name,
                        'promptRecord': 'generation-record.json'})
    (SOURCE / 'source-index.json').write_text(json.dumps({'batchId': generation['batchId'],
        'sources': sources, 'rights': 'New generated artwork directed for this game. References are existing B game art; no Winter Tower original assets included.',
        'editing': 'No repainting or algorithmic background removal. Packaging uses geometric extraction and proportional resizing only.'}, ensure_ascii=False, indent=2) + '\n')
    delivered = []
    for stem, name, sheet, cell, description, integration in ASSETS:
        src = SOURCE / (sheet + '.png')
        im = Image.open(src).convert('RGBA')
        cols, rows = (3, 2) if sheet == 'guards' else ((2, 2) if sheet.startswith('shop-') else (1, 1))
        assert im.width % cols == 0 and im.height % rows == 0
        cw, ch = im.width // cols, im.height // rows
        cx, cy = (cell % cols) * cw, (cell // cols) * ch
        tile = im.crop((cx, cy, cx + cw, cy + ch))
        if sheet == 'camp':
            crop = (0, 0, cw, ch)
        else:
            # Ignore nearly invisible outer antialias pixels when locating the crop.
            # Pixels inside the resulting rectangle are preserved, including all alpha values.
            box = tile.getchannel('A').point(lambda x: 255 if x > 16 else 0).getbbox()
            assert box, stem
            crop = (cx + box[0], cy + box[1], box[2] - box[0], box[3] - box[1])
        x, y, w, h = crop
        native = frames / (stem + '.png')
        magick(src, '-crop', f'{w}x{h}+{x}+{y}', '+repage', native)
        target = ROOT / 'art/b' / (stem + '.webp')
        if sheet == 'camp':
            tw, th = 1440, 1800
            magick(native, '-filter', 'Lanczos', '-resize', f'{tw}x{th}^', '-gravity', 'center',
                   '-extent', f'{tw}x{th}', '-define', 'webp:lossless=true', target)
        else:
            tw = th = 128 if sheet == 'hourglass' else 512
            bound = 112 if sheet == 'hourglass' else (480 if sheet == 'guards' else 460)
            magick(native, '-filter', 'Lanczos', '-resize', f'{bound}x{bound}', '-background', 'none',
                   '-gravity', 'center', '-extent', f'{tw}x{th}', '-define', 'webp:lossless=true', target)
        delivered.append({'id': stem, 'nameKo': name, 'file': str(target.relative_to(ROOT)),
            'w': tw, 'h': th, 'transparent': sheet != 'camp',
            'role': 'guard' if sheet == 'guards' else ('shop' if sheet.startswith('shop-') else sheet),
            'descriptionKo': description, 'integrationKo': integration,
            'source': str(src.relative_to(ROOT)), 'sourceSha256': sha(src),
            'atlasCell': [cx, cy, cw, ch], 'extractRegion': list(crop),
            'nativeFramePng': str(native.relative_to(ROOT)), 'nativeFrameSha256': sha(native),
            'export': 'Proportional Lanczos resize, centered transparent padding, lossless WebP' if sheet != 'camp' else 'Proportional resize then centered 4:5 crop (less than one native pixel at sides), lossless WebP',
            'sha256': sha(target), 'bytes': target.stat().st_size})
    MANIFEST.write_text(json.dumps({'schemaVersion': 1, 'batchId': 'codex-2026-12-15',
        'sourceIndex': 'art/b-source/codex-2026-12-15/source-index.json',
        'request': 'docs/art-requests/codex-art-2026-12-15.md',
        'style': 'Approved B: clean ink, matte three-value cel shading, aged brass frames for guard cards only',
        'scope': '14 delivered art files. Claude integrates UI and verifies actual gameplay on its game branch.',
        'assets': delivered}, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'exported': len(delivered), 'originalPngs': len(sources),
        'nativeExtractPngs': len(delivered), 'webpBytes': sum(e['bytes'] for e in delivered)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
