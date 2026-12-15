# 클로드에게 전달 — 추가 미술 완료본

## 2026-12-15 두 번째 전달분 — 계절 수호자 8장

격노 그림은 기존 `art/b/monsters/monster-boss-<계절>.webp`와 같은 크기의 투명 PNG입니다. 수호자의 흔적은 인물이 없는 720×900 세로 배경입니다. [생성 원본 PNG 8장](../art/b-source/codex-2026-12-15b/)은 같은 파일명으로 보관했습니다.

| 수호자 | 격노 그림 | 격노 크기 | 흔적 배경 |
|---|---|---|---|
| 꽃뿔 | [guardian-spring-rage.png](../art/b/monsters/guardian-spring-rage.png) | 1296×1213 | [scene-spring-trail.png](../art/b/backgrounds/scene-spring-trail.png) · 부러진 가지의 분홍 가시 |
| 햇살깃 | [guardian-summer-rage.png](../art/b/monsters/guardian-summer-rage.png) | 1358×1159 | [scene-summer-trail.png](../art/b/backgrounds/scene-summer-trail.png) · 한 점에서 뻗은 협곡의 그을음 |
| 낙엽관 | [guardian-autumn-rage.png](../art/b/monsters/guardian-autumn-rage.png) | 1312×1199 | [scene-autumn-trail.png](../art/b/backgrounds/scene-autumn-trail.png) · 낙엽 속 작은 뼈 |
| 서리날개 | [guardian-winter-rage.png](../art/b/monsters/guardian-winter-rage.png) | 1312×1199 | [scene-winter-trail.png](../art/b/backgrounds/scene-winter-trail.png) · 설원의 날개 자국과 얼음 송곳 |

후속 작업으로 체력 50% 미만에서 격노 그림으로 전환하고, ‘수호자의 흔적’ 칸에 계절별 배경을 연결해 주세요. 런타임 변환과 미리 불러오기, 휴대폰 플레이 검증은 아직 진행하지 않았습니다.

## 2026-12-15 첫 번째 전달분과 이전 기록


**첫 번째 전달분 V2: 길별 방어15＋공용 자세3, 상점7, 모래시계1, 모닥불을 뺀 쉼터1 — 총27개를 준비했습니다.** [방어·상점·모래시계·쉼터 전달 안내](#dec15delivery)를 먼저 읽으세요. 이전 납품48개와 PWA 파생본1개도 그대로 보존했습니다.

**이전 배치 납품 기록입니다.** 요청 이미지48개와 동일 그림의 PWA192px 파생본1개를 납품했습니다. 기존17개에, 최신 IMAGE_REQUESTS에 추가된 물품6·장비15·문장10개를 포함한 수입니다.

- 그림별 한국어 설명·파일·규격·원본·해시: [추가 카탈로그](../art/ASSET_ADDITIONS_CATALOG.md).
- 기계가 읽는 사전/변환 명령: [IMAGE_ADDITIONS.json](../art/IMAGE_ADDITIONS.json).
- PNG원본: [원본 폴더](../art/b-source/codex-2026-12-09/), [16개 원본의 출처·SHA256](../art/b-source/codex-2026-12-09/source-index.json).
- [전체 검수 이미지](art-additions-preview/overview.jpg) · [규격·투명도·해시 검사](IMAGE_ADDITIONS_QA.json) · [브라우저 검사](IMAGE_ADDITIONS_BROWSER_QA.json).

원본16개는 생성 도구의 PNG를 그대로 복사한 것입니다. frames/의36개PNG는 각 아이콘을 원본 시트에서 자른 파일이며 별도의 새 생성 원본이라고 부르지 않습니다. WebP는 기하학적 분리/크기 조정 후 무손실로 저장했습니다. 그림의 내용 수정과 배경 제거는 이미지 생성 도구로 수행했습니다.

## 파일과 의미

| 구분 | 경로 | 규격 |
|---|---|---|
| 가면 보스/가면 해제 | art-runtime/monster/final-boss.webp, final-boss-unmasked.webp | 각900×818,투명 |
| 누락스킬5개 | art-runtime/skill/{rot,graveCall,corpseThrone,toxicMist,emberVial}.webp | 각112×112 |
| 물품6개 | art-runtime/skill/{ember,heart,cinder,bark,well,dew}.webp | 각112×112 |
| 장비15개 | art-runtime/skill/gear-{passiveID}.webp | 각112×112 |
| 문장10개 | art-runtime/sigil/{sigilID}.webp | 각112×112,둥근금속인장 |
| FX3개 | art-runtime/fx/fx-{raise,toxin,reagent}.webp | 각768×512,6프레임 |
| 엔딩 기억3장 | art-runtime/illus/ending-{snow,archive,summer}.webp | 각800×450 |
| 엔딩 마지막 | art-runtime/illus/ending-bridge.webp | 800×1200 |
| 앱/파생PWA | assets/ui/icon-512.png, icon-192.png | 512×512,192×192,RGB불투명 |
| 적응형 전경 | store/icon-adaptive-foreground-432.png | 432×432,중앙288안전영역 |
| 대표이미지 | store/feature-1024x500.png | 1024×500,제목로고만 |

장비ID `gear:focusLens`의 파일은 `gear-focusLens.webp`입니다. 콜론을 파일명에서 빼 Windows와 호환되게 했으며 ID의 의미는 유지합니다. 15개 ID와 이름은 카탈로그를 따릅니다.

가면 해제본은 단단한 얼굴·목의 볼륨을 그림자에 숨겼습니다. 눈·정체·동기·저주 원인 단서는 그리지 않았고 ‘얼굴이 없는 존재’ 설정도 추가하지 않았습니다. 마지막 돌다리는 같은 봄 아침의 뒷모습과 잘린 소매 리본을 보여 주며, 기존 reunion을 교체하지 않습니다.

## 이번 마감에서 보완한 것

- 미리보기 WebP 대신 생성 도구 PNG원본16장과 출처·SHA256을 동봉했습니다. 개별아이콘 추출PNG36장도 제공합니다.
- 엔딩 기억3장은 요청한800×450으로 맞췄습니다. 적응형 전경은 가로·세로 모두288안에 들어가도록 비율을 유지했습니다.
- 가면 해제본이 빈 투구처럼 보이던 부분은 이미지 생성 도구에서 실체 있는 얼굴의 그림자로 보정했습니다.
- 새 물품6·장비15·문장10아이콘을 완성하고 대응ID를 등록했습니다.

## 현재 게임 브랜치에서 가져오기

main에는 **미술 납품 파일**을 모았습니다. 클로드의 진행 중인 게임/밸런스 브랜치는 유지했습니다. 최신 게임에는 이전 미리보기 WebP가 일부 적용되어 있었으므로, PNG 원본과 최종 규격으로 다시 내보내면 됩니다.

현재 게임 브랜치에서 아래 **선택한 파일만** 가져옵니다. 게임 소스 전체를 main버전으로 되돌리지 마세요.

```sh
git fetch origin main
git restore --source origin/main -- \
  art/IMAGE_ADDITIONS.json art/ASSET_ADDITIONS_CATALOG.md \
  art/b-source/codex-2026-12-09/source-index.json \
  ':(glob)art/b-source/codex-2026-12-09/*.png' \
  scripts/prepare-image-additions.py scripts/check-image-additions.py \
  docs/IMAGE_DELIVERY.md
python3 scripts/prepare-image-additions.py
python3 scripts/check-image-additions.py
```

재생성에는 Python3/Pillow와 ImageMagick7의 magick이 필요합니다. 납품된 파일을 그대로 쓸 때는 변환 도구가 필요하지 않습니다. 미술 폴더명 codex-2026-12-09는 기존 클로드 수령 경로와의 호환을 위한 배치명입니다. 07~19번호를 유지하고 새 시트20~22를 추가했습니다. 원본 PNG를 우선하며 이전에 받은 WebP를 반복 압축하지 않습니다.

새 스크립트는 완전한 art-runtime/index.json이 있으면 기존 데이터에 합쳐 index.js도 갱신합니다. **완전한 인덱스가 없는 main에서는 부분 인덱스로 대체하지 않고**, 별도 codex-additions.json만 만듭니다. 기본 미술을 재생성하는 경우에는 prepare-art.py 다음에 prepare-image-additions.py를 실행합니다.

## 클로드가 이어서 연결할 부분

- 보스·기존엔딩과 새5스킬은 기존 경로를 사용합니다. 3개 엔딩 기억은 요청 규격800×450으로 정정했습니다.
- basic 물품6개는 기존 skillArt(id)에서 읽을 수 있도록 skillIcons에 등록됩니다.
- 장비와 문장은 현재 일부 화면이 SVG기호만 고르는 조건문을 사용합니다. 보상 화면에서 equipment 또는 data.sigil인 경우에도 skillArt를 선택하고, 장비는 data.skill 대신 **원래의 보상id(gear:...)**, 문장은 sigilForesight 같은 원래id를 넘깁니다. 문장은 sigils와 skillIcons에 함께 등록했습니다.
- trial/b-art.js의 episodeKeys 고정 FX목록에 raise/toxin/reagent를 넣어 실제 시전 전에 로드합니다. 그림 파일과 인덱스가 있는 것과 텍스처가 실제 로드된 것은 구분합니다.
- 가면 해제 그림의 엔딩 표시 타이밍은 기존 엔딩 문장을 기준으로 연결합니다. 그림을 보고 새 정체 반전을 만들지 않습니다.
- 적응형 전경은 중앙288 사각형과 지름288 원 모두 검사했습니다. 권장 배경색 #15313a. 실제 Android리소스 등록·Play콘솔 업로드·스토어 심사와 폰 검증은 다음 단계입니다.

이 납품에서 전투 규칙·재능 수치·보상 확률·스토리는 수정하지 않았습니다. 앱의 모든 화면에 새 장비/문장이 실제 표시됐다고 보고하지 않습니다. 클로드는 위 로더/이미지선택 조건을 연결한 뒤 게임에서 확인하세요.

## 실제 확인 결과

파일333검사, 브라우저11검사, 클로드 게임08fcaae의 런타임45경로 확인을 통과했습니다. 재생성49파일의SHA256이 같은 도구 환경에서 동일하게 재현됐습니다. main기준119단위검사·웹빌드도 통과했습니다. [검증 요약](IMAGE_DELIVERY_VALIDATION.json)과 [게임 인덱스 연결 검사](IMAGE_ADDITIONS_INTEGRATION_QA.json)를 보세요. 이는 장비/문장UI조건·FX사전로딩·가면해제시점을 모두 실제 게임에 연결했다는 뜻은 아닙니다.

## 검수 보기

저장소 루트에서 `python3 -m http.server 8765` 실행 후 `/art-preview/image-additions.html`을 엽니다. 실제49파일·최종전장 합성·밝은/어두운 바탕·FX6프레임·적응형 마스크를 확인할 수 있습니다. 뷰어는 개발 검수 화면입니다.

[브라우저 그림 모음](art-additions-preview/overview.jpg) / [최종 전투 구도](art-additions-preview/battle.jpg) / [작은 아이콘](art-additions-preview/icons.jpg) / [스토어 이미지](../store/feature-1024x500.png).


---

<a id="dec15delivery"></a>

## 2026-12-15 V2 — 길별 방어·공용 자세·돌수로 쉼터

**DONE: 방어15개＋자세3개＋상점7개＋모래시계1개＋쉼터1개 = 현재 사용 그림27개.** [갱신 요청서](art-requests/codex-art-2026-12-15-v2.md)를 기준으로 했습니다. 사용자 최신 지시 **“모닥불말고 다른걸로”**가 첨부의 모닥불 문구보다 우선합니다.

쉼터는 **돌수로와 청동 물시계가 있는 빈 휴식 공간**으로 새로 구성했습니다. 불·불씨·화덕·텐트·담요·야영 장비·인물은 없습니다. 수로를 가로지르는 낮은 다리와 빈 돌벤치, 벤치 위 작은 모래시계가 있습니다. 이야기의 정체나 저주 원인 설정은 추가하지 않았습니다.

### 파일 위치와 원본

- **바로 연결할 방어/자세18개**: [art-runtime/skill](../art-runtime/skill/)의 아래 정확한 파일명. 모두512×512, 바깥 실제 알파 투명, 짙은 내부 바탕과 황동 테두리. 동일 파일을 `art/b/`에도 넣었습니다.
- 상점7개와 UI 모래시계는 이전 완성본 그대로입니다. 가격·월패스 혜택·결제 권한은 변경하지 않았습니다.
- 새 쉼터: [scene-water-clock.webp](../art/b/scene-water-clock.webp),1440×1800. 예전 `art/b/scene-camp-fire.webp`도 **동일한 새 그림 바이트**로 교체했습니다. 이 이름은 경로 호환용이며 그림에 불이 있다는 뜻이 아닙니다. 새 연결은 `scene-water-clock.webp`를 우선하세요.
- [그림 설명·재능/길·파일·원본·SHA256 사전](../art/b/IMAGE_DELIVERY_2026-12-15.json).
- [새 PNG원본4개와 이전 출처를 합친 인덱스](../art/b-source/codex-2026-12-15-v2/source-index.json), [새 생성 지시 기록](../art/b-source/codex-2026-12-15-v2/generation-record.json), [새로 추출/이름 대응한 PNG19개](../art/b-source/codex-2026-12-15-v2/frames/).
- [방어15개](art-2026-12-15-preview/guards.jpg) · [자세3개](art-2026-12-15-preview/stances.jpg) · [새 쉼터](art-2026-12-15-preview/camp.jpg) · [전체 검수](art-2026-12-15-preview/overview.jpg).

| 파일 | 규격 | 재능·길 / 용도 | 그림 내용 |
|---|---|---|---|
| `guard-flameWard.webp` | 512×512 | 마법사·화염 | 작은 인물 앞에 수직으로 일렁이는 주황 불꽃 방어벽. 파이어볼과 구별. |
| `guard-veil.webp` | 512×512 | 마법사·비전 | 펼친 마법서 앞을 반투명 청록 육각 장막이 가린다. |
| `guard-frostArmor.webp` | 512×512 | 마법사·서리 | 어깨와 팔을 감싸는 푸른 얼음 결정 갑옷. |
| `guard-sidestep.webp` | 512×512 | 마법기사·검무 | 상체를 틀어 빗겨 피하며 검과 푸른 잔상이 남는 모습. |
| `guard-runeWard.webp` | 512×512 | 마법기사·마검 | 검 앞에 떠오르는 푸른 원형 방패. 마법서의 육각 장막과 다른 형태. |
| `guard-parry.webp` | 512×512 | 마법기사·반격검 | 비스듬히 세운 검에서 공격이 튕기며 푸른 불꽃이 튄다. |
| `guard-hold.webp` | 512×512 | 수호자·철벽 | 커다란 방패를 땅에 박아 버티며 돌바닥에 균열이 생긴다. |
| `guard-thornArmor.webp` | 512×512 | 수호자·가시 | 철제 방패와 어깨 갑옷에 함께 감긴 굵은 가시덩굴. |
| `guard-brace.webp` | 512×512 | 수호자·돌격 | 낮게 앞으로 내민 방패와 단단히 디딘 한 발. 수직으로 꽂는 버티기와 구별. |
| `guard-boneWall.webp` | 512×512 | 네크로맨서·시체/흑마법 | 바닥에서 솟은 갈비뼈가 아치형 벽을 이루고 보랏빛 기운이 감돈다. |
| `guard-wispGuard.webp` | 512×512 | 네크로맨서·망령 | 작은 인물의 몸 주위를 도는 푸른 망령 불빛 세 개. |
| `guard-smoke.webp` | 512×512 | 연금술사·폭발 | 깨진 약병과 파편 위로 피어오르는 회색 연기. 초록 독 안개 없음. |
| `guard-smokeVeil.webp` | 512×512 | 연금술사·독 | 겹쳐진 짙은 연두·초록 독 안개와 작은 물방울. 약병·회색 연기 없음. |
| `guard-deviceWall.webp` | 512×512 | 연금술사·기계 | 겹쳐진 금속 판과 맞물린 황동 톱니가 만든 보호벽. |
| `guard-default.webp` | 512×512 | 공통 예비 | 황동 테두리와 중앙 돌기가 있는 단순한 둥근 철제 방패. |
| `stance-firm.webp` | 512×512 | 전 재능 공용 | 넓게 디딘 두 장화와 돌바닥을 둘러싼 납작한 금빛 원. |
| `stance-riposte.webp` | 512×512 | 전 재능 공용 | 공격을 막은 한 손바닥에서 오른쪽 위로 되튀는 붉은 충격 화살표. |
| `stance-poise.webp` | 512×512 | 전 재능 공용 | 같은 23세 주인공의 가늘게 뜬 눈과 겨눈 검지 끝의 얇은 빛. |
| `scene-water-clock.webp` | 1440×1800 | 계절 공통 | 인물과 불 없이 물이 흐르는 돌수로, 낮은 다리, 청동 물시계, 빈 벤치 위 작은 모래시계. 상단 벽은 대화 여백. |
| `shop-gems-1.webp` | 512×512 | 상점 | 갈색 가죽 주머니에 청록 보석 몇 알이 담겨 있다. |
| `shop-gems-2.webp` | 512×512 | 상점 | 황동 고리가 달린 더 큰 남색 주머니에서 파란 보석이 넘친다. |
| `shop-gems-3.webp` | 512×512 | 상점 | 열린 나무 상자와 뚜껑, 내부의 숲빛 초록 보석. |
| `shop-gems-4.webp` | 512×512 | 상점 | 곡면 뚜껑과 두꺼운 황동 장식의 궤짝에 푸른 보석이 가득하다. |
| `shop-gems-5.webp` | 512×512 | 상점 | 별 문양 황동 장식의 남색 금고. 살짝 열린 문으로 보석과 별빛이 보인다. |
| `shop-pass.webp` | 512×512 | 상점 | 잎·태양·단풍·눈꽃 네 문양이 있는 양피지 허가증과 작은 모래시계. |
| `shop-bundle.webp` | 512×512 | 상점 | 수호자의 방패, 해골 잠금장치가 있는 흑마법 책, 연금술 약병을 한 묶음으로 배치. |
| `ui-hourglass.webp` | 128×128 | 상태줄 | 굵은 금색 틀과 잘록한 유리, 위아래에 나뉜 모래. 상단 모래가 약 절반 남은 상태. |

### Claude가 연결할 순서

1. `trial/app.js`의 **길별 GUARD_ART**에 `guard-{방어ID}.webp`를 연결합니다. `stance-{firm,riposte,poise}.webp`는 **공용 STANCE_ART**입니다. 재능당 그림1개로 다시 축약하지 마세요. `guard-default`는 길 미선택 등의 예비 이미지입니다.
2. `trial/commerce-view.js`의 보석5종/여행권/유료3재능 묶음은 기존 상점7개를 연결합니다. `shop-bundle`의 방패·해골 책·약병은 수호자·네크로맨서·연금술사이며, 무료 마법사/마법기사는 포함하지 않습니다.
3. `ui-hourglass.webp`를 `art-runtime/ui/hourglass.webp`로 복사하고 해당 브랜치의 인덱스/해시를 갱신합니다.16/20px에서 확인한128px 투명 심벌입니다.
4. 공통 쉼터 이벤트는 `scene-water-clock.webp`를 사용합니다. **기존 `vignette-rest` 야영 그림과 `event-props/campfire` 소품을 쉼터에 사용하거나 겹치지 마세요.** 이전 생성본 `art/b-source/codex-2026-12-15/camp.png`는 출처 기록으로만 보존했고 인덱스에 historicalRejected로 표시했습니다. 실제 로더/폴백에 사용하지 않습니다.
5. 새 쉼터는 상단 벽이 대화 여백입니다. `contain`을 우선하고 `cover`를 쓸 때는 오른쪽 물시계와 왼쪽 모래시계가 잘리지 않는지 확인합니다. 이전 `scene-camp-fire.webp` URL을 계속 쓴다면 내용SHA가 바뀌었으므로 해당 이미지 캐시/버전도 갱신하세요.
6. 게임에서 방어/자세 보상, 상점/상태줄, 공통 쉼터를390/430px와 실제 폰으로 확인합니다. 새 그림 사전을 기존 전체 런타임 인덱스로 덮어쓰지 말고 필요한 항목을 합치세요. 전투 상태·결제 로직은 이번 미술 납품에서 변경하지 않았습니다.

### 현재 게임 브랜치에 가져오기

현재 개발 소스를 main으로 되돌리지 말고 아래 **미술/검수/전달 파일만** 가져옵니다. 동일 경로에 본인 미커밋 수정이 있으면 먼저 보존합니다.

```sh
git fetch origin main
git restore --source origin/main -- \
  art/b/IMAGE_DELIVERY_2026-12-15.json \
  ':(glob)art/b/guard-*.webp' ':(glob)art/b/stance-*.webp' \
  ':(glob)art/b/shop-*.webp' art/b/ui-hourglass.webp \
  art/b/scene-water-clock.webp art/b/scene-camp-fire.webp \
  ':(glob)art-runtime/skill/guard-*.webp' \
  ':(glob)art-runtime/skill/stance-*.webp' \
  art/b-source/codex-2026-12-15 art/b-source/codex-2026-12-15-v2 \
  scripts/prepare-art-2026-12-15.py scripts/check-art-2026-12-15.py \
  scripts/browser-art-2026-12-15.py \
  art-preview/december-15.html art-preview/december-15.mjs \
  docs/IMAGE_DELIVERY.md docs/art-requests/codex-art-2026-12-15-v2.md \
  docs/ART_2026_12_15_QA.json docs/ART_2026_12_15_BROWSER_QA.json \
  docs/art-2026-12-15-preview
```

완성 파일을 그대로 쓰면 변환 도구가 필요 없습니다. 새 원화에서 파일을 다시 내보낼 때만 Python3/Pillow와 ImageMagick7의 `magick`을 사용합니다. 변환기는 모닥불 원본을 다시 기본 쉼터로 내보내지 않도록 수정했습니다.

```sh
python3 scripts/prepare-art-2026-12-15.py
python3 scripts/check-art-2026-12-15.py
# 선택: Playwright + Chromium 설치 환경의 미술 브라우저 검수
python3 scripts/browser-art-2026-12-15.py
```

검수 페이지는 저장소 루트에서 `python3 -m http.server 8765` 실행 후 `/art-preview/december-15.html`입니다. 밝은/어두운 바탕·작은 방어 아이콘·16/20px 모래시계를 확인할 수 있습니다. 실제 게임 UI나 전투 검증으로 부르지 않습니다.

### 검증 · 출처 · 남은 작업

- **DONE**: [파일295항목](ART_2026_12_15_QA.json), [브라우저13항목](ART_2026_12_15_BROWSER_QA.json) 통과. 정확한27개 이름·규격·투명 여백·원본/추출PNG해시·기존8개 유지·런타임18파일의 바이트 일치·쉼터 별칭 교체를 확인했습니다. Chromium에서390/430px, 밝은/어두운 바탕과 모든27그림 디코드를 확인했습니다.
- **DONE**: [실행 검증 요약](ART_2026_12_15_VALIDATION.json). 기존 `npm run check`, 단위 테스트119개, `npm run build` 통과. 게임 코드 변경이 없으므로 웹 빌드 버전은 기존 `566c92262340`입니다.
- **제작 범위**: 이번 새 생성PNG4개는 방어 원화2시트, 자세1시트, 새 쉼터1장입니다. 여기서 신규 그림15개(새 아이콘14＋쉼터1)를 얻었습니다. 방어4개는 이전에 요청과 일치했던 원화를 정확한 길ID로 재사용했고, 상점7＋UI1도 그대로 유지했습니다. 현재27개 전체를 이번에 새로 그렸다고 보고하지 않습니다.
- **출처**: 연결된 OpenAI 이미지 생성 도구로 제작했습니다. 기존 자작 B미술만 화풍/인물 참고로 사용했고 원작 게임의 원화/아이콘/영상 프레임을 납품 이미지에 넣지 않았습니다. PNG원본은 변경 없이 보존하고, ImageMagick은 기하학적 분리/크기 조정/패딩/무손실WebP 내보내기에만 사용했습니다.
- **이전 기록**: [V1 파일 사전](../art/b-source/codex-2026-12-15/delivery-v1.json)과 PNG는 출처 추적용입니다. 그 사전의 모닥불 파일/5종 재능별 매핑은 현재 연결 지침이 아닙니다. 기존106개 기본미술 사전은 변경하지 않았으며, 예전 야영/모닥불 소품은 현재 쉼터에서 제외합니다.
- **NEXT / 미검증**: Claude의 GUARD_ART/STANCE_ART 및 상점/상태줄/쉼터 실제 게임 연결, 실기기 가독성·터치·전투 검수, 실제 광고·결제/스토어 검증. 이번 미술 검수를 해당 기능의 완료로 보고하지 않습니다.
