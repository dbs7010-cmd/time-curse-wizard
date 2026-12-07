# 전투 그림 표시 보정 — 클로드 적용 지침

이 문서는 **원화 납품과 게임 완성의 경계**를 명시합니다. `runtime/battle-presentation.mjs`는 실제 브라우저에서 작동하는 Canvas2D 코드이며, 게임 엔진의 전투 상태를 변경하지 않습니다. 원화는 그대로 보존했습니다. 원래 게임의 Phaser 장면에는 아직 연결하지 않았습니다.

## 확인한 결과

9가지 일반/귀환/보스 조합의 보정 전후를 실제로 보았습니다. 배경의 세부 구조·계절색을 유지하면서 대비와 채도를 조금 낮추고, 인물에는 어두운 얇은 윤곽과 좌상단의 따뜻한 윤곽광을 더했습니다. 전체를 두꺼운 흰 선으로 감싸지 않습니다. 네크로맨서는 빛의 세기를 0.72로 낮춰 가라앉은 인상을 유지합니다.

`PRESENTATION_QA.json`의 13개 항목이 통과했습니다. 주인공 5종과 몬스터 89종을 실제로 그려 투명 모서리와 불투명 내부 색상 보존을 검사했습니다. 표시 캐시는 약 11 MiB 이내였으나, 이것은 **이 모듈의 임시 캔버스 캐시**입니다. 브라우저가 보유한 원본 이미지/GPU 텍스처/게임 전체 메모리를 뜻하지 않습니다.

## 구현 예

```js
import {createBattlePresentation, actorAnchor} from './runtime/battle-presentation.mjs';
const paint = createBattlePresentation({pixelRatio:2});
// canvas 780×520, CSS 390×260인 경우입니다. 다른 비율은 실제 값으로 바꾸세요.
paint.drawBackground(ctx, backgroundImage, {x:0,y:0,w:780,h:520});
const heroRect = paint.drawActor(ctx, heroImage, null,
  {x:16,y:110,w:355,h:385}, {rimStrength:talent==='necromancer' ? .72 : 1});
const enemyRect = paint.drawActor(ctx, enemySheet, alias.frame,
  {x:445,y:110,w:300,h:385}, {state:hit?'hit':'normal', reducedMotion});
const cast = actorAnchor(heroRect, anchors[talent].cast);
// cast는 아래 spec/battle-layout.json의 원화 전체 좌표를 화면에 변환한 시작점.
// 스킬 결과 계산은 기존 엔진에 맡기고, 충돌 시점에 피해 숫자·HP·음향을 함께 표시.
```

`drawActor`는 이미지/아틀라스 프레임을 잘라내지 않고 `contain`으로 배치합니다. 얼굴·손·검끝이 안전한지 실제 장면에서 다시 보세요. 같은 크기의 박스가 모든 몬스터의 실제 몸집을 의미하지는 않습니다. 종별 크기 조정은 엔진/콘텐츠 데이터에서 다룹니다. `spec/battle-layout.json`은 검수 예시 좌표와 초상별 시전 기준점입니다.

`drawBackground`의 예시는 가로 전투 창과 같은 비율의 배경을 사용합니다. 세로 전체 화면으로 늘릴 때는 별도 cover/contain 정책을 적용하고 건축물과 원근을 찌그러뜨리지 마세요. 배경을 수평 반전하면 원화의 광원도 반전됩니다. 주인공/몬스터는 이미 서로를 보는 방향이므로 기본적으로 반전하지 않습니다.

## Phaser 연결 시

Canvas2D 모듈은 Phaser의 WebGL 파이프라인에 자동으로 끼워지지 않습니다. 현재 장면이 Phaser이므로 선택한 초상/적을 작은 CanvasTexture로 캐시하거나 같은 규칙의 알파 마스크/색상 파이프라인으로 옮겨야 합니다. 기존 `trial/portrait-scene.js`의 사건 재생과 충돌 콜백을 유지하고, 표시만 교체하세요. 이 포팅을 완료한 것으로 보고하지 마세요.

- HP/상태/피해량의 진실은 엔진 상태입니다. 그림의 효과를 보고 수치를 계산하지 않습니다.
- 타격 80~120ms를 시작값으로 삼고 모션 감소에서는 흔들림 없이 알파/숫자로 결과를 전달합니다. 실제 폰 체감 검증은 남아 있습니다.
- 선택 피드백은 적의 투명 마스크에만 들어갑니다. 피격 사각형이 배경·주인공을 덮지 않아야 합니다.
- 반복 렌더링 때 마스크를 매번 만들지 말고 캐시하세요. 계절/적 변경 시 `clear()`와 Phaser 텍스처 해제를 함께 처리합니다.
- 보스 등장/피해 숫자/잔상/효과음의 실제 전투 상태 연결은 앱 작업입니다.
- `drawNineSlice`는 원본 픽셀 인셋을 표시 배율에 맞춥니다. 버튼의 글자·입력·disabled 상태는 DOM/게임 코드에서 연결합니다.

## 직접 확인하는 파일

- `preview/separation-review.html`: 9개 장면 보정 전후, 선택/피격/모션 감소 조작.
- `preview/battle-compositions.html`: 계절·귀환·보스 12개 배치.
- `preview/ui-review.html`: 화면 13종과 실제 버튼 상태·토글·선택 조작.
- `preview/cast-anchor-review.html`: 다섯 원화의 실제 시전 시작점과 좌표.
- `preview/talent-personality.html`: 재능 5종, 이전/수정 비교, 작은 화면/흑백 확인.

패키지 폴더에서 `python3 -m http.server 8765` 후 열 수 있습니다. 검수용 HTML의 모든 그림 일괄 로드 방식을 게임의 시작 로더에 복사하지 마세요.
