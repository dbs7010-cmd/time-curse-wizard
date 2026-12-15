# 최신 추가분

**추가 배치 2026-12-15 V2**: [길별 방어15·자세3·상점7·UI1·물시계 쉼터1 사전](IMAGE_DELIVERY_2026-12-15.json)과 [Claude 전달 안내](../../docs/IMAGE_DELIVERY.md#dec15delivery). 아래 기존106개 목록은 유지합니다.

최종 보스·누락 아이콘·스토어·엔딩 추가분은 [추가 납품 카탈로그](../ASSET_ADDITIONS_CATALOG.md)와 [출처·해시 사전](../IMAGE_ADDITIONS.json)을 우선 확인하세요. 기존 B안 기본 에셋은 아래 기록을 보존합니다.

# 그림별 설명과 사용 위치

이 문서는 생성 프롬프트 대신 **그려진 내용과 실제 파일·프레임**으로 그림을 찾는 사전입니다. `claude-assets.mjs`에는 같은 내용의 코드 주석이 있습니다.

시트는 통째로 표시하지 않습니다. 같은 이름이 있어도 `frame:skills-02/frost`와 `frame:status-01/frost`는 다른 그림입니다.

## backgrounds

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 수확 들판의 단층길<br>`entry:bg-autumn` | 왼쪽 풍차·오른쪽 곡간 사이로 낮은 과수원과 층진 황금 들판이 펼쳐진 넓은 흙길 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 꽃단 마을의 계단식 정원<br>`entry:bg-spring` | 여러 단의 돌 테라스와 꽃 핀 낮은 과수원, 오른쪽 곡선 온실 지붕·작은 집, 왼쪽 개울이 보이는 봄 마을 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 녹음의 현무암 수로<br>`entry:bg-summer` | 세로 현무암 절벽과 여러 층 폭포, 넓고 젖은 검은 바위 발판·갈대가 있는 여름 협곡 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 빙하 고개의 검은 암반<br>`entry:bg-winter` | 왼쪽 날카로운 얼음 기둥·오른쪽 빙하와 먼 설산, 작은 단일 시간의 탑 실루엣이 보이는 검은 암반 고개 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 수확 들판의 단층길 · 긴 세월 후<br>`entry:bg-autumn-returned` | 같은 풍차·곡간·밭 위치를 유지한 채 목재가 삭고 과수원의 가지가 굵어진 모습 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 꽃단 마을의 계단식 정원 · 긴 세월 후<br>`entry:bg-spring-returned` | 같은 테라스와 과수원이 굵어진 뿌리·갈라진 돌·이끼에 잠긴 모습 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 녹음의 현무암 수로 · 긴 세월 후<br>`entry:bg-summer-returned` | 같은 자연 협곡·폭포·바위 발판이 두꺼운 덩굴과 광물 줄무늬에 덮인 모습. 수차·새 건물은 없음 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 빙하 고개의 검은 암반 · 긴 세월 후<br>`entry:bg-winter-returned` | 같은 얼음 능선·먼 탑·암반 고개에 거대한 빙하 층과 깊은 얼음 균열이 더해진 모습 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 가라앉은 시계 과수원<br>`entry:scene-autumn-boss` | 원형으로 낮아진 석판 바닥 뒤에 숫자 없는 큰 황동 원판·톱니가 묻힌 과수원 유적 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 낙엽 든 옛 기록실<br>`entry:scene-autumn-event` | 왼쪽 책장과 오른쪽 커다란 격자 창, 뒤편 책상·낙엽과 넓은 돌바닥의 지붕 열린 기록실 내부 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 새순의 돌고리<br>`entry:scene-spring-boss` | 넓은 원형 석판 바닥과 둘레의 길쭉한 선돌, 뒤편 초원 언덕이 보이는 개방된 돌고리 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 온실 안뜰<br>`entry:scene-spring-event` | 왼쪽의 둥근 철제 유리 온실, 뒤편 분갈이 작업대, 오른쪽 벽돌 화단·덩굴 격자가 있는 안뜰 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 천둥의 수로 분지<br>`entry:scene-summer-boss` | 아득한 폭포 협곡 위의 거대한 수로 교각과 높은 끊어진 아치, 넓은 현무암 전투 발판 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 수차 작업장의 부두<br>`entry:scene-summer-event` | 왼쪽 거대한 목제 수차와 물 위 기둥 작업장, 넓은 나무 부두·밧줄·도구대가 있는 수로 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 시간의 탑 외곽 관문<br>`entry:scene-winter-boss` | 수직 부벽과 커다란 중앙 문이 있는 시간의 탑 외곽 관문, 양옆 얼음 기둥·넓은 갈라진 앞마당 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 산악 관측소의 돌계단<br>`entry:scene-winter-event` | 왼쪽 돔형 관측소·황동 망원경과 돌계단, 오른쪽 빙하 산맥을 내려다보는 난간과 넓은 석조 발판 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 가라앉은 시계 과수원 · 긴 세월 후<br>`entry:scene-autumn-boss-returned` | 같은 황동 원판·톱니와 과수원 위치에 두꺼운 오래된 뿌리가 감기고 바닥이 마모된 모습 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 낙엽 든 옛 기록실 · 긴 세월 후<br>`entry:scene-autumn-event-returned` | 같은 책장·창·책상 위치를 유지한 채 선반이 일부 무너지고 오래된 뿌리와 낙엽이 들어온 모습. 새 기계 장치는 없음 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 새순의 돌고리 · 긴 세월 후<br>`entry:scene-spring-boss-returned` | 같은 야외 돌고리와 선돌에 큰 꽃나무 뿌리·이끼가 자라고 돌바닥이 갈라진 모습. 온실 지붕은 없음 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 온실 안뜰 · 긴 세월 후<br>`entry:scene-spring-event-returned` | 같은 온실의 유리가 줄고 오래된 철제 골격·벽돌에 굵은 뿌리와 덩굴이 감긴 모습 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 천둥의 수로 분지 · 긴 세월 후<br>`entry:scene-summer-boss-returned` | 같은 높은 수로와 전투 발판의 돌이 침식되고 굵은 덩굴이 감긴 모습. 별도 수차는 없음 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 수차 작업장의 부두 · 긴 세월 후<br>`entry:scene-summer-event-returned` | 같은 수차의 날개가 일부 부서지고 목제 기둥·작업장·부두에 오래된 식생이 자란 모습 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 시간의 탑 외곽 관문 · 긴 세월 후<br>`entry:scene-winter-boss-returned` | 같은 탑 관문과 부벽에 거대한 고드름·빙벽이 쌓이고 앞마당 균열이 깊어진 모습 | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 산악 관측소의 돌계단 · 긴 세월 후<br>`entry:scene-winter-event-returned` | 같은 관측소·망원경·돌계단에 얼음층과 고드름이 두껍게 자라고 계단이 일부 묻힌 모습 | story-choice | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |
| 시간의 탑 최종 전투실<br>`entry:final-arena` | 시간의 탑 내부의 진자·석조 기둥과 열린 창 앞 전투 바닥. | battle | 원래 계절 이미지를 직접 선택한다. CSS 색조·눈/잎 파티클만으로 다른 계절을 만들지 않는다. 중앙 전투 바닥을 남기고 외곽만 crop 가능. |

## fx

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 검격<br>`entry:fx-blade-slash` | 짧게 휘어 지나가는 밝은 참격의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 검격 · 1/6<br>`frame:fx-blade-slash/blade-slash-01` | 짧게 휘어 지나가는 밝은 참격의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 검격 · 2/6<br>`frame:fx-blade-slash/blade-slash-02` | 짧게 휘어 지나가는 밝은 참격의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 검격 · 3/6<br>`frame:fx-blade-slash/blade-slash-03` | 짧게 휘어 지나가는 밝은 참격의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 검격 · 4/6<br>`frame:fx-blade-slash/blade-slash-04` | 짧게 휘어 지나가는 밝은 참격의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 검격 · 5/6<br>`frame:fx-blade-slash/blade-slash-05` | 짧게 휘어 지나가는 밝은 참격의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 검격 · 6/6<br>`frame:fx-blade-slash/blade-slash-06` | 짧게 휘어 지나가는 밝은 참격의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 저주<br>`entry:fx-curse` | 보라색 어둠과 저주 파동의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 저주 · 1/6<br>`frame:fx-curse/curse-01` | 보라색 어둠과 저주 파동의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 저주 · 2/6<br>`frame:fx-curse/curse-02` | 보라색 어둠과 저주 파동의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 저주 · 3/6<br>`frame:fx-curse/curse-03` | 보라색 어둠과 저주 파동의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 저주 · 4/6<br>`frame:fx-curse/curse-04` | 보라색 어둠과 저주 파동의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 저주 · 5/6<br>`frame:fx-curse/curse-05` | 보라색 어둠과 저주 파동의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 저주 · 6/6<br>`frame:fx-curse/curse-06` | 보라색 어둠과 저주 파동의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 화염 충돌<br>`entry:fx-fire-impact` | 목표 지점에서 퍼지는 주황 화염과 파편의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 화염 충돌 · 1/6<br>`frame:fx-fire-impact/fire-impact-01` | 목표 지점에서 퍼지는 주황 화염과 파편의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 화염 충돌 · 2/6<br>`frame:fx-fire-impact/fire-impact-02` | 목표 지점에서 퍼지는 주황 화염과 파편의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 화염 충돌 · 3/6<br>`frame:fx-fire-impact/fire-impact-03` | 목표 지점에서 퍼지는 주황 화염과 파편의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 화염 충돌 · 4/6<br>`frame:fx-fire-impact/fire-impact-04` | 목표 지점에서 퍼지는 주황 화염과 파편의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 화염 충돌 · 5/6<br>`frame:fx-fire-impact/fire-impact-05` | 목표 지점에서 퍼지는 주황 화염과 파편의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 화염 충돌 · 6/6<br>`frame:fx-fire-impact/fire-impact-06` | 목표 지점에서 퍼지는 주황 화염과 파편의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 불덩이 발사<br>`entry:fx-firebolt` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 불덩이 발사 · 1/6<br>`frame:fx-firebolt/firebolt-01` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 불덩이 발사 · 2/6<br>`frame:fx-firebolt/firebolt-02` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 불덩이 발사 · 3/6<br>`frame:fx-firebolt/firebolt-03` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 불덩이 발사 · 4/6<br>`frame:fx-firebolt/firebolt-04` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 불덩이 발사 · 5/6<br>`frame:fx-firebolt/firebolt-05` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 불덩이 발사 · 6/6<br>`frame:fx-firebolt/firebolt-06` | 오른쪽으로 뻗는 주황 불덩이와 불씨 꼬리의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 서리 충격<br>`entry:fx-frost` | 푸른 얼음 결정과 서리 파편의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 서리 충격 · 1/6<br>`frame:fx-frost/frost-01` | 푸른 얼음 결정과 서리 파편의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 서리 충격 · 2/6<br>`frame:fx-frost/frost-02` | 푸른 얼음 결정과 서리 파편의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 서리 충격 · 3/6<br>`frame:fx-frost/frost-03` | 푸른 얼음 결정과 서리 파편의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 서리 충격 · 4/6<br>`frame:fx-frost/frost-04` | 푸른 얼음 결정과 서리 파편의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 서리 충격 · 5/6<br>`frame:fx-frost/frost-05` | 푸른 얼음 결정과 서리 파편의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 서리 충격 · 6/6<br>`frame:fx-frost/frost-06` | 푸른 얼음 결정과 서리 파편의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 회복<br>`entry:fx-heal` | 위로 솟는 연녹색 잎 모양 회복 빛의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 회복 · 1/6<br>`frame:fx-heal/heal-01` | 위로 솟는 연녹색 잎 모양 회복 빛의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 회복 · 2/6<br>`frame:fx-heal/heal-02` | 위로 솟는 연녹색 잎 모양 회복 빛의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 회복 · 3/6<br>`frame:fx-heal/heal-03` | 위로 솟는 연녹색 잎 모양 회복 빛의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 회복 · 4/6<br>`frame:fx-heal/heal-04` | 위로 솟는 연녹색 잎 모양 회복 빛의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 회복 · 5/6<br>`frame:fx-heal/heal-05` | 위로 솟는 연녹색 잎 모양 회복 빛의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 회복 · 6/6<br>`frame:fx-heal/heal-06` | 위로 솟는 연녹색 잎 모양 회복 빛의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보상 획득<br>`entry:fx-reward` | 황금빛 작은 섬광과 광점의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 보상 획득 · 1/6<br>`frame:fx-reward/reward-01` | 황금빛 작은 섬광과 광점의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보상 획득 · 2/6<br>`frame:fx-reward/reward-02` | 황금빛 작은 섬광과 광점의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보상 획득 · 3/6<br>`frame:fx-reward/reward-03` | 황금빛 작은 섬광과 광점의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보상 획득 · 4/6<br>`frame:fx-reward/reward-04` | 황금빛 작은 섬광과 광점의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보상 획득 · 5/6<br>`frame:fx-reward/reward-05` | 황금빛 작은 섬광과 광점의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보상 획득 · 6/6<br>`frame:fx-reward/reward-06` | 황금빛 작은 섬광과 광점의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 시간 회귀<br>`entry:fx-rewind` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 시간 회귀 · 1/6<br>`frame:fx-rewind/rewind-01` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 시간 회귀 · 2/6<br>`frame:fx-rewind/rewind-02` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 시간 회귀 · 3/6<br>`frame:fx-rewind/rewind-03` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 시간 회귀 · 4/6<br>`frame:fx-rewind/rewind-04` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 시간 회귀 · 5/6<br>`frame:fx-rewind/rewind-05` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 시간 회귀 · 6/6<br>`frame:fx-rewind/rewind-06` | 푸른색·황동빛 두 갈래 회전 선과 잔광의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 전기 장치<br>`entry:fx-spark` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 전기 장치 · 1/6<br>`frame:fx-spark/spark-01` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 전기 장치 · 2/6<br>`frame:fx-spark/spark-02` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 전기 장치 · 3/6<br>`frame:fx-spark/spark-03` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 전기 장치 · 4/6<br>`frame:fx-spark/spark-04` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 전기 장치 · 5/6<br>`frame:fx-spark/spark-05` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 전기 장치 · 6/6<br>`frame:fx-spark/spark-06` | 금빛·청록빛으로 짧게 갈라지는 전기 섬광의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보호막<br>`entry:fx-ward` | 청록 마법 방벽과 원형 파동의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 보호막 · 1/6<br>`frame:fx-ward/ward-01` | 청록 마법 방벽과 원형 파동의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보호막 · 2/6<br>`frame:fx-ward/ward-02` | 청록 마법 방벽과 원형 파동의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보호막 · 3/6<br>`frame:fx-ward/ward-03` | 청록 마법 방벽과 원형 파동의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보호막 · 4/6<br>`frame:fx-ward/ward-04` | 청록 마법 방벽과 원형 파동의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보호막 · 5/6<br>`frame:fx-ward/ward-05` | 청록 마법 방벽과 원형 파동의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 보호막 · 6/6<br>`frame:fx-ward/ward-06` | 청록 마법 방벽과 원형 파동의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 강화<br>`entry:fx-ascend` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 강화 · 1/6<br>`frame:fx-ascend/fx-ascend-1` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 강화 · 2/6<br>`frame:fx-ascend/fx-ascend-2` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 강화 · 3/6<br>`frame:fx-ascend/fx-ascend-3` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 강화 · 4/6<br>`frame:fx-ascend/fx-ascend-4` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 강화 · 5/6<br>`frame:fx-ascend/fx-ascend-5` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 강화 · 6/6<br>`frame:fx-ascend/fx-ascend-6` | 황동 고리·끊어진 청록 원호와 위아래로 솟은 마름모 빛의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 챕터 전환<br>`entry:fx-chapter` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 챕터 전환 · 1/6<br>`frame:fx-chapter/fx-chapter-1` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 챕터 전환 · 2/6<br>`frame:fx-chapter/fx-chapter-2` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 챕터 전환 · 3/6<br>`frame:fx-chapter/fx-chapter-3` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 챕터 전환 · 4/6<br>`frame:fx-chapter/fx-chapter-4` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 챕터 전환 · 5/6<br>`frame:fx-chapter/fx-chapter-5` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 챕터 전환 · 6/6<br>`frame:fx-chapter/fx-chapter-6` | 낙엽·눈 결정·흰 파동이 도는 두 갈래 계절 소용돌이의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 큰 발톱 피격<br>`entry:fx-heavy-claw` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 큰 발톱 피격 · 1/6<br>`frame:fx-heavy-claw/fx-heavy-claw-1` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 큰 발톱 피격 · 2/6<br>`frame:fx-heavy-claw/fx-heavy-claw-2` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 큰 발톱 피격 · 3/6<br>`frame:fx-heavy-claw/fx-heavy-claw-3` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 큰 발톱 피격 · 4/6<br>`frame:fx-heavy-claw/fx-heavy-claw-4` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 큰 발톱 피격 · 5/6<br>`frame:fx-heavy-claw/fx-heavy-claw-5` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 큰 발톱 피격 · 6/6<br>`frame:fx-heavy-claw/fx-heavy-claw-6` | 굵게 겹치는 주황빛 세 갈래 발톱 자국의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 관통 피격<br>`entry:fx-pierce` | 짧고 날카로운 아이보리 충돌선의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 관통 피격 · 1/6<br>`frame:fx-pierce/fx-pierce-1` | 짧고 날카로운 아이보리 충돌선의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 관통 피격 · 2/6<br>`frame:fx-pierce/fx-pierce-2` | 짧고 날카로운 아이보리 충돌선의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 관통 피격 · 3/6<br>`frame:fx-pierce/fx-pierce-3` | 짧고 날카로운 아이보리 충돌선의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 관통 피격 · 4/6<br>`frame:fx-pierce/fx-pierce-4` | 짧고 날카로운 아이보리 충돌선의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 관통 피격 · 5/6<br>`frame:fx-pierce/fx-pierce-5` | 짧고 날카로운 아이보리 충돌선의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 관통 피격 · 6/6<br>`frame:fx-pierce/fx-pierce-6` | 짧고 날카로운 아이보리 충돌선의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 포자 폭발<br>`entry:fx-spore` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 포자 폭발 · 1/6<br>`frame:fx-spore/fx-spore-1` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 포자 폭발 · 2/6<br>`frame:fx-spore/fx-spore-2` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 포자 폭발 · 3/6<br>`frame:fx-spore/fx-spore-3` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 포자 폭발 · 4/6<br>`frame:fx-spore/fx-spore-4` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 포자 폭발 · 5/6<br>`frame:fx-spore/fx-spore-5` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 포자 폭발 · 6/6<br>`frame:fx-spore/fx-spore-6` | 황록색·갈색 포자 구름과 흩어지는 알갱이의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 덩굴 속박<br>`entry:fx-vine` | 목표를 짧게 감는 초록 덩굴의 6개 연속 프레임. 인물이나 배경이 포함되지 않은 투명 이펙트 시트. | battle | animation.frames 순서로 1회 재생. 모든 프레임은 같은 중심·픽셀 배율. 프레임마다 꽉 차게 확대하면 흔들린다. |
| 덩굴 속박 · 1/6<br>`frame:fx-vine/fx-vine-1` | 목표를 짧게 감는 초록 덩굴의 발생 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 덩굴 속박 · 2/6<br>`frame:fx-vine/fx-vine-2` | 목표를 짧게 감는 초록 덩굴의 확장 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 덩굴 속박 · 3/6<br>`frame:fx-vine/fx-vine-3` | 목표를 짧게 감는 초록 덩굴의 강조 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 덩굴 속박 · 4/6<br>`frame:fx-vine/fx-vine-4` | 목표를 짧게 감는 초록 덩굴의 잔광 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 덩굴 속박 · 5/6<br>`frame:fx-vine/fx-vine-5` | 목표를 짧게 감는 초록 덩굴의 소멸 시작 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |
| 덩굴 속박 · 6/6<br>`frame:fx-vine/fx-vine-6` | 목표를 짧게 감는 초록 덩굴의 소멸 프레임. | battle | 원점·배율을 고정하여 animation.frames 순서대로 재생. 이 한 프레임을 전체 애니메이션으로 보고하지 않는다. |

## characters

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 연금술사 · 주인공<br>`entry:hero-alchemist` | 황동 고글·가죽 작업 앞치마·기계 새·녹색 약병을 갖춘 호기심 많은 작업자 인상. 고글과 작은 반묶음의 헤어. 23세의 같은 얼굴·머리색을 공유하는 재능별 고정 초상. | battle, talent-select | 오른쪽을 향한 주인공. 얼굴·시전 손을 자르지 않는 contain 배치. 재능마다 새 인물을 만들거나 회차 성장에 따라 초상을 교체하지 않는다. |
| 수호자 · 주인공<br>`entry:hero-guardian` | 차분하고 든든한 표정, 넓고 둥근 중갑 어깨와 큰 전면 방패를 안정적으로 받친 자세. 단정한 짧은 옆가르마의 헤어. 23세의 같은 얼굴·머리색을 공유하는 재능별 고정 초상. | battle, talent-select | 오른쪽을 향한 주인공. 얼굴·시전 손을 자르지 않는 contain 배치. 재능마다 새 인물을 만들거나 회차 성장에 따라 초상을 교체하지 않는다. |
| 마법사 · 주인공<br>`entry:hero-mage` | 짙은 남색 망토, 상아색 셔츠, 황동 모래시계 브로치와 책을 든 청년. 오른손으로 마법을 시전. 자연스럽고 헝클어진 짧은 웨이브의 헤어. 23세의 같은 얼굴·머리색을 공유하는 재능별 고정 초상. | battle, talent-select | 오른쪽을 향한 주인공. 얼굴·시전 손을 자르지 않는 contain 배치. 재능마다 새 인물을 만들거나 회차 성장에 따라 초상을 교체하지 않는다. |
| 네크로맨서 · 주인공<br>`entry:hero-necromancer` | 낮춘 눈꺼풀·숙인 턱·닫힌 입의 음침한 표정, 높은 옷깃·검자주색 로브와 가슴 가까이 든 마법서·낮게 내린 손. 무겁게 내려오는 긴 앞머리의 헤어. 23세의 같은 얼굴·머리색을 공유하는 재능별 고정 초상. | battle, talent-select | 오른쪽을 향한 주인공. 얼굴·시전 손을 자르지 않는 contain 배치. 재능마다 새 인물을 만들거나 회차 성장에 따라 초상을 교체하지 않는다. |
| 마법기사 · 주인공<br>`entry:hero-spellblade` | 입을 다문 날카로운 눈빛, 단단한 흉갑·짧은 목갑·각진 어깨판과 전방을 경계하는 검 자세. 짧게 뒤로 넘긴 머리의 헤어. 23세의 같은 얼굴·머리색을 공유하는 재능별 고정 초상. | battle, talent-select | 오른쪽을 향한 주인공. 얼굴·시전 손을 자르지 않는 contain 배치. 재능마다 새 인물을 만들거나 회차 성장에 따라 초상을 교체하지 않는다. |

## monsters

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 가을 수호자<br>`entry:monster-boss-autumn` | 붉은 나뭇가지 뿔과 낙엽 갈기·나무 발톱의 용형 수호수. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 봄 수호자<br>`entry:monster-boss-spring` | 뿌리와 꽃가지 뿔을 넓게 펼친 거대한 봄의 수호수. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 여름 수호자<br>`entry:monster-boss-summer` | 길고 뾰족한 부리·금빛 볏·겹친 회백색 깃털과 발톱의 새형 수호자. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 겨울 수호자<br>`entry:monster-boss-winter` | 매서운 부리·푸른 수정 볏·겹친 얼음 깃털과 발톱의 새형 수호자. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 탄환갓 버섯<br>`entry:monster-dartSpore` | 씨앗 발사관이 튀어나온 넓은 자갈색 버섯. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 수피 감긴 뿌리<br>`entry:monster-huskRoot` | 겹친 속빈 수피로 둘러싸인 낮은 뿌리 짐승. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 흡수 포자<br>`entry:monster-leechSpore` | 흡수 촉수를 늘어뜨린 붉은 갓의 기생 버섯. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 이끼등불 버섯<br>`entry:monster-mushroom` | 작은 호박색 불빛이 비치는 청록색 버섯 포식자. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 바늘가지 뿌리<br>`entry:monster-needleRoot` | 바늘 같은 앞다리를 세운 마른 뿌리 포식자. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 가시뿌리<br>`entry:monster-thorn` | 늑대처럼 낮게 웅크린 각진 가시뿌리와 호박색 눈. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 가을 수호자 · 강화형<br>`entry:boss-autumn-returned` | 붉은 나뭇가지 뿔과 낙엽 갈기·나무 발톱의 용형 수호수의 훨씬 강해진 모습. 같은 개체 계보이며 노쇠하거나 다른 종으로 바뀐 모습이 아니다. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 봄 수호자 · 강화형<br>`entry:boss-spring-returned` | 뿌리와 꽃가지 뿔을 넓게 펼친 거대한 봄의 수호수의 훨씬 강해진 모습. 같은 개체 계보이며 노쇠하거나 다른 종으로 바뀐 모습이 아니다. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 여름 수호자 · 강화형<br>`entry:boss-summer-returned` | 길고 뾰족한 부리·금빛 볏·겹친 회백색 깃털과 발톱의 새형 수호자의 훨씬 강해진 모습. 같은 개체 계보이며 노쇠하거나 다른 종으로 바뀐 모습이 아니다. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 겨울 수호자 · 강화형<br>`entry:boss-winter-returned` | 매서운 부리·푸른 수정 볏·겹친 얼음 깃털과 발톱의 새형 수호자의 훨씬 강해진 모습. 같은 개체 계보이며 노쇠하거나 다른 종으로 바뀐 모습이 아니다. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |
| 몬스터 아틀라스 · mob-autumn-1-returned<br>`entry:mob-autumn-1-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 낙엽칼사마귀 · 강화형<br>`frame:mob-autumn-1-returned/autumn-leafMantis-returned` | 마른 붉은 낙엽 칼날을 세운 사마귀의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 등불여우 · 강화형<br>`frame:mob-autumn-1-returned/autumn-lanternFox-returned` | 호박색 등불 목주머니와 검은 잎귀의 적갈색 여우의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 수확허수아비 · 강화형<br>`frame:mob-autumn-1-returned/autumn-harvestScarecrow-returned` | 씨앗자루 머리와 굽은 낫팔을 가진 짚 허수아비의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 단풍엄니멧돼지 · 강화형<br>`frame:mob-autumn-1-returned/autumn-rustBoar-returned` | 단풍 모양 이마 판과 긴 엄니의 구릿빛 멧돼지의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-autumn-1<br>`entry:mob-autumn-1` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 낙엽칼사마귀<br>`frame:mob-autumn-1/autumn-leafMantis` | 마른 붉은 낙엽 칼날을 세운 사마귀. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 등불여우<br>`frame:mob-autumn-1/autumn-lanternFox` | 호박색 등불 목주머니와 검은 잎귀의 적갈색 여우. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 수확허수아비<br>`frame:mob-autumn-1/autumn-harvestScarecrow` | 씨앗자루 머리와 굽은 낫팔을 가진 짚 허수아비. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 단풍엄니멧돼지<br>`frame:mob-autumn-1/autumn-rustBoar` | 단풍 모양 이마 판과 긴 엄니의 구릿빛 멧돼지. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-autumn-2<br>`entry:mob-autumn-2` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 빈눈까마귀<br>`frame:mob-autumn-2/autumn-hollowCrow` | 상아색 눈 고리와 붉은 날개 끝의 검은 까마귀. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 밤송이집게<br>`frame:mob-autumn-2/autumn-seedCrab` | 밤송이 가시 갑각과 잎 집게를 가진 게. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 균사등곰<br>`frame:mob-autumn-2/autumn-myceliumBear` | 어깨에 선반버섯이 돋은 검은 곰. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-autumn-legacy-returned<br>`entry:mob-autumn-legacy-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 수피 감긴 뿌리 · 강화형<br>`frame:mob-autumn-legacy-returned/autumn-huskRoot-returned` | 겹친 속빈 수피로 둘러싸인 낮은 뿌리 짐승의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 이끼등불 버섯 · 강화형<br>`frame:mob-autumn-legacy-returned/autumn-mushroom-returned` | 작은 호박색 불빛이 비치는 청록색 버섯 포식자의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 탄환갓 버섯 · 강화형<br>`frame:mob-autumn-legacy-returned/autumn-dartSpore-returned` | 씨앗 발사관이 튀어나온 넓은 자갈색 버섯의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-spring-1-returned<br>`entry:mob-spring-1-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 가시산토끼 · 강화형<br>`frame:mob-spring-1-returned/spring-briarHare-returned` | 긴 잎 모양 귀와 가시 목깃을 가진 산토끼의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 꽃가루나방 · 강화형<br>`frame:mob-spring-1-returned/spring-petalMoth-returned` | 네 장의 연초록 꽃잎 날개와 말린 주둥이의 나방의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 개울독두꺼비 · 강화형<br>`frame:mob-spring-1-returned/spring-brookToad-returned` | 상아색 꽃 모양 독샘이 솟은 납작한 두꺼비의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 새싹멧돼지 · 강화형<br>`frame:mob-spring-1-returned/spring-mossBoar-returned` | 이끼 등과 양옆 엄니를 가진 멧돼지의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-spring-1<br>`entry:mob-spring-1` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 가시산토끼<br>`frame:mob-spring-1/spring-briarHare` | 긴 잎 모양 귀와 가시 목깃을 가진 산토끼. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 꽃가루나방<br>`frame:mob-spring-1/spring-petalMoth` | 네 장의 연초록 꽃잎 날개와 말린 주둥이의 나방. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 개울독두꺼비<br>`frame:mob-spring-1/spring-brookToad` | 상아색 꽃 모양 독샘이 솟은 납작한 두꺼비. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 새싹멧돼지<br>`frame:mob-spring-1/spring-mossBoar` | 이끼 등과 양옆 엄니를 가진 멧돼지. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-spring-2-returned<br>`entry:mob-spring-2-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 씨앗투구벌레 · 강화형<br>`frame:mob-spring-2-returned/spring-seedBeetle-returned` | 씨앗 껍질 갑각과 갈라진 나무 뿔의 벌레의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 버들올빼미 · 강화형<br>`frame:mob-spring-2-returned/spring-willowOwl-returned` | 버들잎 귀깃과 겹친 회녹색 날개의 올빼미의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 덩굴사마귀 · 강화형<br>`frame:mob-spring-2-returned/spring-vineMantis-returned` | 덩굴 더듬이와 갈고리 앞발을 가진 사마귀의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 꽃봉오리거북 · 강화형<br>`frame:mob-spring-2-returned/spring-budTortoise-returned` | 등에 상아색 꽃봉오리 갑각을 얹은 거북의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-spring-2<br>`entry:mob-spring-2` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 씨앗투구벌레<br>`frame:mob-spring-2/spring-seedBeetle` | 씨앗 껍질 갑각과 갈라진 나무 뿔의 벌레. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 버들올빼미<br>`frame:mob-spring-2/spring-willowOwl` | 버들잎 귀깃과 겹친 회녹색 날개의 올빼미. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 덩굴사마귀<br>`frame:mob-spring-2/spring-vineMantis` | 덩굴 더듬이와 갈고리 앞발을 가진 사마귀. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 꽃봉오리거북<br>`frame:mob-spring-2/spring-budTortoise` | 등에 상아색 꽃봉오리 갑각을 얹은 거북. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-spring-legacy-returned<br>`entry:mob-spring-legacy-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 가시뿌리 · 강화형<br>`frame:mob-spring-legacy-returned/spring-thorn-returned` | 늑대처럼 낮게 웅크린 각진 가시뿌리와 호박색 눈의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 바늘가지 뿌리 · 강화형<br>`frame:mob-spring-legacy-returned/spring-needleRoot-returned` | 바늘 같은 앞다리를 세운 마른 뿌리 포식자의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-1-returned<br>`entry:mob-summer-1-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 해비늘도마뱀 · 강화형<br>`frame:mob-summer-1-returned/summer-sunscaleLizard-returned` | 호박색 등돛과 녹색 비늘의 도마뱀의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 뇌우장수벌레 · 강화형<br>`frame:mob-summer-1-returned/summer-stormBeetle-returned` | 푸른 전기 마디와 갈라진 뿔의 검푸른 장수벌레의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 불씨말벌 · 강화형<br>`frame:mob-summer-1-returned/summer-emberWasp-returned` | 연기색 날개와 달아오른 배를 가진 말벌의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 갈대독사 · 강화형<br>`frame:mob-summer-1-returned/summer-reedSerpent-returned` | 갈대 볏과 초록 줄무늬 비늘의 독사의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-1<br>`entry:mob-summer-1` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 해비늘도마뱀<br>`frame:mob-summer-1/summer-sunscaleLizard` | 호박색 등돛과 녹색 비늘의 도마뱀. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 뇌우장수벌레<br>`frame:mob-summer-1/summer-stormBeetle` | 푸른 전기 마디와 갈라진 뿔의 검푸른 장수벌레. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 불씨말벌<br>`frame:mob-summer-1/summer-emberWasp` | 연기색 날개와 달아오른 배를 가진 말벌. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 갈대독사<br>`frame:mob-summer-1/summer-reedSerpent` | 갈대 볏과 초록 줄무늬 비늘의 독사. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-2<br>`entry:mob-summer-2` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 돛날개박쥐<br>`frame:mob-summer-2/summer-sailfinBat` | 짙은 청록 돛날개와 호박색 눈의 박쥐. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 여울집게<br>`frame:mob-summer-2/summer-riverCrab` | 둥근 돌 갑각과 큰 청록 집게의 게. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 늪가시악어<br>`frame:mob-summer-2/summer-mireCrocodile` | 이끼 낀 등능선과 쐐기 모양 턱의 악어. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 번개원숭이<br>`frame:mob-summer-2/summer-thunderMacaque` | 노란 갈래 수염과 짙은 털의 원숭이. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-3<br>`entry:mob-summer-3` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 연꽃히드라<br>`frame:mob-summer-3/summer-lotusHydra` | 한 몸에 두 머리와 연꽃 모양 목지느러미를 가진 수룡. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-winter-1<br>`entry:mob-winter-1` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 서리갈기늑대<br>`frame:mob-winter-1/winter-rimeWolf` | 푸른 얼음 갈기와 검은 주둥이의 회백색 늑대. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 설원스라소니<br>`frame:mob-winter-1/winter-snowLynx` | 긴 검은 귀깃과 수정 뺨털의 흰 스라소니. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 빙핵골렘<br>`frame:mob-winter-1/winter-iceGolem` | 돌 어깨와 청록 가슴 핵을 가진 각진 얼음 골렘. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 흑빙거미<br>`frame:mob-winter-1/winter-blackIceSpider` | 여덟 수정 다리와 청록 눈 무리의 흑빙 거미. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-winter-2-returned<br>`entry:mob-winter-2-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 눈보라망령 · 강화형<br>`frame:mob-winter-2-returned/winter-frostWight-returned` | 얼음 가면과 찢어진 망토의 눈보라 망령의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 빙하굴벌레 · 강화형<br>`frame:mob-winter-2-returned/winter-glacierWorm-returned` | 고리 모양 수정 턱을 벌린 얼음 굴벌레의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 빙각설수 · 강화형<br>`frame:mob-winter-2-returned/winter-paleElk-returned` | 수정 가지뿔이 달린 곰 체형의 설수. 파일 ID에 Elk가 있어도 사슴으로 해석하지 않는다의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 수정등거북 · 강화형<br>`frame:mob-winter-2-returned/winter-crystalTortoise-returned` | 평평한 수정 등껍질과 어두운 부리의 거북의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-winter-2<br>`entry:mob-winter-2` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 눈보라망령<br>`frame:mob-winter-2/winter-frostWight` | 얼음 가면과 찢어진 망토의 눈보라 망령. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 빙하굴벌레<br>`frame:mob-winter-2/winter-glacierWorm` | 고리 모양 수정 턱을 벌린 얼음 굴벌레. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 빙각설수<br>`frame:mob-winter-2/winter-paleElk` | 수정 가지뿔이 달린 곰 체형의 설수. 파일 ID에 Elk가 있어도 사슴으로 해석하지 않는다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 수정등거북<br>`frame:mob-winter-2/winter-crystalTortoise` | 평평한 수정 등껍질과 어두운 부리의 거북. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-winter-3-returned<br>`entry:mob-winter-3-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 눈칼올빼미 · 강화형<br>`frame:mob-winter-3-returned/winter-snowOwl-returned` | 검은 눈가와 얼음 날개깃의 흰 올빼미의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 얼음귀산토끼 · 강화형<br>`frame:mob-winter-3-returned/winter-shardHare-returned` | 갈라진 수정 귀와 날카로운 얼굴의 산토끼의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-winter-3<br>`entry:mob-winter-3` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 눈칼올빼미<br>`frame:mob-winter-3/winter-snowOwl` | 검은 눈가와 얼음 날개깃의 흰 올빼미. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 얼음귀산토끼<br>`frame:mob-winter-3/winter-shardHare` | 갈라진 수정 귀와 날카로운 얼굴의 산토끼. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-autumn-2-returned<br>`entry:mob-autumn-2-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 빈눈까마귀 · 강화형<br>`frame:mob-autumn-2-returned/autumn-hollowCrow-returned` | 상아색 눈 고리와 붉은 날개 끝의 검은 까마귀의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 밤송이집게 · 강화형<br>`frame:mob-autumn-2-returned/autumn-seedCrab-returned` | 밤송이 가시 갑각과 잎 집게를 가진 게의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 균사등곰 · 강화형<br>`frame:mob-autumn-2-returned/autumn-myceliumBear-returned` | 어깨에 선반버섯이 돋은 검은 곰의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-2-returned<br>`entry:mob-summer-2-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 돛날개박쥐 · 강화형<br>`frame:mob-summer-2-returned/summer-sailfinBat-returned` | 짙은 청록 돛날개와 호박색 눈의 박쥐의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 여울집게 · 강화형<br>`frame:mob-summer-2-returned/summer-riverCrab-returned` | 둥근 돌 갑각과 큰 청록 집게의 게의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 늪가시악어 · 강화형<br>`frame:mob-summer-2-returned/summer-mireCrocodile-returned` | 이끼 낀 등능선과 쐐기 모양 턱의 악어의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 번개원숭이 · 강화형<br>`frame:mob-summer-2-returned/summer-thunderMacaque-returned` | 노란 갈래 수염과 짙은 털의 원숭이의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-3-returned<br>`entry:mob-summer-3-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 연꽃히드라 · 강화형<br>`frame:mob-summer-3-returned/summer-lotusHydra-returned` | 한 몸에 두 머리와 연꽃 모양 목지느러미를 가진 수룡의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-summer-legacy-returned<br>`entry:mob-summer-legacy-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 흡수 포자 · 강화형<br>`frame:mob-summer-legacy-returned/summer-leechSpore-returned` | 흡수 촉수를 늘어뜨린 붉은 갓의 기생 버섯의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 몬스터 아틀라스 · mob-winter-1-returned<br>`entry:mob-winter-1-returned` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 서리갈기늑대 · 강화형<br>`frame:mob-winter-1-returned/winter-rimeWolf-returned` | 푸른 얼음 갈기와 검은 주둥이의 회백색 늑대의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 설원스라소니 · 강화형<br>`frame:mob-winter-1-returned/winter-snowLynx-returned` | 긴 검은 귀깃과 수정 뺨털의 흰 스라소니의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 빙핵골렘 · 강화형<br>`frame:mob-winter-1-returned/winter-iceGolem-returned` | 돌 어깨와 청록 가슴 핵을 가진 각진 얼음 골렘의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 흑빙거미 · 강화형<br>`frame:mob-winter-1-returned/winter-blackIceSpider-returned` | 여덟 수정 다리와 청록 눈 무리의 흑빙 거미의 강화형. 같은 종의 무장·힘이 커졌으며 단순 색 교체나 노쇠화가 아니다. | battle | 왼쪽을 향하는 적. 아틀라스 전체가 아니라 이 프레임을 사용. 머리·뿔·공격 부위가 잘리지 않도록 contain. |
| 최종 보스<br>`entry:final-boss` | 가면·황동 시간 고리·어두운 갑주를 가진 최종 보스. 정체나 새 이름을 확정하는 그림이 아니다. | battle | 왼쪽을 향해 주인공과 마주보게 배치. visibleBounds와 전체 실루엣을 기준으로 크기를 조정. 보스는 일반 적보다 크게, 머리·공격 부위 보존. |

## skills

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 스킬 아틀라스 · skills-01<br>`entry:skills-01` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 파이어볼<br>`frame:skills-01/fireball` | 밝은 불꽃 머리와 주황색 꼬리를 가진 불덩이. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 유리별 낙하<br>`frame:skills-01/comet` | 지면으로 내리꽂히는 보랏빛 별빛과 파편. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 세 갈래 불씨<br>`frame:skills-01/splitSpark` | 세 갈래로 날아가는 주황색 불씨. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 재의 문장<br>`frame:skills-01/ashBrand` | 갈라진 돌 위의 붉은 불꽃 문장. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 고요한 초점<br>`frame:skills-01/focusLens` | 빛을 한 점으로 모으는 황동 렌즈. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 되울림의 룬<br>`frame:skills-01/echoRune` | 겹친 청록색 고리와 파동. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 오래 남는 온기<br>`frame:skills-01/embers` | 속이 붉게 달아오른 숯 세 덩이. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 빛결 베기<br>`frame:skills-01/arcslash` | 은색 검과 흰 곡선 참격. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 새김의 검광<br>`frame:skills-01/runeEdge` | 청록 문장이 새겨진 빛나는 검신. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 되돌림의 자세<br>`frame:skills-01/riposte` | 방패 옆을 감아 나오는 반격 검. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 바람잎 연격<br>`frame:skills-01/flurry` | 나란히 날아가는 세 자루 검. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 가벼운 검끝<br>`frame:skills-01/edgeDrive` | 잎사귀와 바람이 감싼 검. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 거울의 칼날<br>`frame:skills-01/mirrorEdge` | 물에 비친 수직 검끝. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 서로 잇는 문장<br>`frame:skills-01/pairedRunes` | 서로 짝을 이룬 청색·주황색 룬. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 봄의 숨결<br>`frame:skills-01/bloom` | 초록 잎에 감싸인 밝은 꽃봉오리. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 햇살의 잔향<br>`frame:skills-01/sunburst` | 금빛 중심에서 퍼지는 햇살. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 스킬 아틀라스 · skills-02<br>`entry:skills-02` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 방패의 울림<br>`frame:skills-02/shieldbash` | 충돌 불꽃을 받는 은색 방패. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 나무성벽<br>`frame:skills-02/bulwark` | 층층이 솟은 단단한 바위 벽. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 축적된 파동<br>`frame:skills-02/returnStrike` | 방패에서 휘돌아 나오는 청록 파동. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 물러서지 않는 선<br>`frame:skills-02/bastion` | 돌 받침 위에 세워진 방패. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 겹겹의 수피<br>`frame:skills-02/denseArmor` | 겹친 갈색 나무 갑주 판. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 고요한 저수지<br>`frame:skills-02/reservoir` | 청록 물방울이 든 유리병. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 되쏘는 가시<br>`frame:skills-02/thorns` | 세 겹으로 감긴 가시 덩굴. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 시드는 매듭<br>`frame:skills-02/wither` | 말라 뒤틀린 보라색 뿌리. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 생명의 실<br>`frame:skills-02/drainThread` | 손과 연결된 붉은 생명 실. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 작은 망령<br>`frame:skills-02/boneWisp` | 보라 불꽃에 감싸인 해골 혼령. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 붉은 잉크의 서약<br>`frame:skills-02/bloodPact` | 붉은 밀랍에 닿은 깃펜. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 스미는 잉크<br>`frame:skills-02/graveInk` | 보라 잉크가 떨어지는 작은 병. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 회수의 인장<br>`frame:skills-02/siphonSeal` | 피 한 방울을 감싼 갈라진 붉은 인장. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 망령의 합창<br>`frame:skills-02/wispChorus` | 세 갈래 보라색 혼불. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 낙엽의 소용돌이<br>`frame:skills-02/gale` | 잎을 감아 올리는 연녹색 바람. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 눈꽃의 장막<br>`frame:skills-02/frost` | 세 갈래 청백색 얼음 결정. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 스킬 아틀라스 · skills-03<br>`entry:skills-03` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 불꽃 코일<br>`frame:skills-03/sparkcoil` | 불꽃이 튀는 황동 코일. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 황동 새의 둥지<br>`frame:skills-03/deployTurret` | 받침에 선 황동 기계 새. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 압력꽃 폭발<br>`frame:skills-03/detonate` | 깨지며 폭발하는 유리 약병. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 태엽을 더 감기<br>`frame:skills-03/overclock` | 톱니를 돌리는 황동 태엽 열쇠. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 맞물린 톱니<br>`frame:skills-03/gearTrain` | 맞물리는 세 개의 황동 톱니. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 붉은 촉매<br>`frame:skills-03/blastSalt` | 붉은 결정이 든 묶음 주머니. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 깊은 축전지<br>`frame:skills-03/capacitor` | 전기가 든 푸른 유리 축전 장치. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 풀잎의 봉합<br>`frame:skills-03/mend` | 실로 꿰맨 초록 잎. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 작은 보호문<br>`frame:skills-03/wardWeave` | 별빛이 비친 청록색 마법 방패. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 긴 호흡<br>`frame:skills-03/vitality` | 각진 붉은 하트. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 질긴 여행복<br>`frame:skills-03/ironhide` | 버클과 바느질이 있는 가죽 갑옷. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 이슬의 순환<br>`frame:skills-03/renewal` | 투명 이슬이 맺힌 잎. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 한 걸음 비켜서기<br>`frame:skills-03/evasion` | 바람 곡선을 따라 움직이는 갈색 장화. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 마력의 순환<br>`frame:skills-03/runeLeech` | 청록 룬과 붉은 핏방울. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 숨 고르는 걸음<br>`frame:skills-03/recovery` | 김이 나는 찻잔과 약초 잎. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |
| 흔들리지 않는 눈<br>`frame:skills-03/precision` | 작은 별빛을 반사하는 푸른 눈. 황동 사각 테두리를 포함한 스킬 아이콘. | battle, reward, upgrade, build-detail | 아이콘 자체에 테두리 있음. 활성 스킬은 행동 칸, 패시브는 빌드/보상 화면. 긴 효과 설명은 길게 누르기·상세 화면에만. |

## status

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 상태 아틀라스 · status-01<br>`entry:status-01` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 화상<br>`frame:status-01/burn` | 주황색 불꽃 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 중독<br>`frame:status-01/poison` | 해골이 비친 초록 독방울 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 보호막<br>`frame:status-01/shield` | 은색 방패 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 집중<br>`frame:status-01/focus` | 아이보리색 네 갈래 별 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 저주<br>`frame:status-01/curse` | 보라색 삼중 매듭 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 서리<br>`frame:status-01/frost` | 각진 푸른 얼음 결정 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 기절<br>`frame:status-01/stun` | 고리를 도는 황금 별 세 개 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 재생<br>`frame:status-01/regen` | 더하기 표시가 붙은 초록 잎 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 취약<br>`frame:status-01/vulnerable` | 갈라진 붉은 조준 고리 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 약화<br>`frame:status-01/weakness` | 부러진 은색 검 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 출혈<br>`frame:status-01/bleed` | 붉은 핏방울 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 회피<br>`frame:status-01/evasion` | 휘어 나가는 청록 화살표 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 치명타<br>`frame:status-01/critical` | 교차하며 번쩍이는 밝은 별 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 선행<br>`frame:status-01/priority` | 화살표가 붙은 회중시계 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 반격<br>`frame:status-01/counter` | 검을 감싸 도는 반원 화살표 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 흡혈<br>`frame:status-01/lifesteal` | 핏방울을 감싸는 순환 화살표 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 소환<br>`frame:status-01/summon` | 빛나는 눈이 있는 보라 유령 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 장치<br>`frame:status-01/device` | 황동 기계 새 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 충전<br>`frame:status-01/charge` | 원 안의 금빛 번개 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 방어<br>`frame:status-01/guard` | 체크 표시가 있는 방패 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 침묵<br>`frame:status-01/silence` | 가위표로 가로지른 말풍선 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 룬 연계<br>`frame:status-01/rune-link` | 맞물린 청록 사각 고리 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 보스 격노<br>`frame:status-01/boss-rage` | 붉게 빛나는 파충류 눈 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |
| 재사용 대기<br>`frame:status-01/cooldown` | 황동 틀의 모래시계 형태의 투명 상태 아이콘. | battle, build-detail | 상태가 있을 때만 24~32px 그림과 별도 남은 턴/중첩 숫자를 표시. 터치 설명이 있으면 전체 타겟 44px 이상. 그림 속 장식 시계 눈금은 실제 턴 수가 아니다. |

## system

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 시스템 아틀라스 · system-01<br>`entry:system-01` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 설정<br>`frame:system-01/settings` | 황동 톱니 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 가방<br>`frame:system-01/bag` | 가죽 배낭 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 마법서<br>`frame:system-01/book` | 닫힌 책 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 지도<br>`frame:system-01/map` | 접힌 지도 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 기록<br>`frame:system-01/history` | 되돌림 화살표가 붙은 회중시계 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 도움말<br>`frame:system-01/help` | 물음 표식 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 잠금<br>`frame:system-01/lock` | 작은 자물쇠 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 보석<br>`frame:system-01/gem` | 청록색 다면 보석 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 동전<br>`frame:system-01/coin` | 황동 동전 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 소리 켜짐<br>`frame:system-01/sound-on` | 소리 파동이 있는 스피커 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 소리 꺼짐<br>`frame:system-01/sound-off` | 가로막힌 스피커 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 뒤로<br>`frame:system-01/back` | 왼쪽 화살표 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 확인<br>`frame:system-01/confirm` | 체크 표시 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 닫기<br>`frame:system-01/close` | 가위표 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 새로고침<br>`frame:system-01/refresh` | 순환 화살표 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |
| 일시정지<br>`frame:system-01/pause` | 나란한 두 막대 형태의 투명 조작 아이콘. | battle, settings, inventory, talent-select, story-choice | 그림 20~28px, 조작 터치 영역 44px 이상. 접근성 이름 별도. 잠금은 유료 재능 카드 오른쪽 작은 표시용이며 가격·결제 완료 상태를 뜻하지 않는다. |

## ui

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| UI 아틀라스 · ui-01<br>`entry:ui-01` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 주 행동 버튼 · 기본<br>`frame:ui-01/button-primary` | 낡은 황동 테두리와 붉은 바탕. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 계속·시전·확인. 라벨은 별도 텍스트. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 주 행동 버튼 · 눌림<br>`frame:ui-01/button-primary-pressed` | 같은 붉은 버튼의 어두워진 눌림 면. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 누르는 동안만 기본 버튼과 교체. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 주 행동 버튼 · 비활성<br>`frame:ui-01/button-primary-disabled` | 같은 버튼의 회색 바탕. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 비활성 로직·접근성 속성도 함께 설정. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 보조 행동 버튼 · 기본<br>`frame:ui-01/button-secondary` | 황동 테두리와 청록 바탕. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 방어·취소·보조 행동. 라벨은 별도. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 보조 행동 버튼 · 눌림<br>`frame:ui-01/button-secondary-pressed` | 어두워진 청록 바탕. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 누르는 동안만 교체. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 보조 행동 버튼 · 비활성<br>`frame:ui-01/button-secondary-disabled` | 회색으로 낮아진 청록 바탕. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 비활성 로직도 함께 적용. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 이벤트 선택지 · 기본<br>`frame:ui-01/choice` | 가로로 긴 어두운 황동 프레임. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 짧은 선택 문구 한두 줄. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 이벤트 선택지 · 선택<br>`frame:ui-01/choice-selected` | 아이보리 안쪽 선이 강조된 선택지. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 색뿐 아니라 테두리 강조로 선택을 구분. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 적 체력바 테두리<br>`frame:ui-01/hp-enemy-frame` | 양끝이 뾰족한 얇은 황동 가로 틀. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 안쪽에 hp-fill-enemy를 넣고 수치는 별도 표시. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 주인공 체력바 테두리<br>`frame:ui-01/hp-player-frame` | 양끝이 뾰족한 얇은 황동 가로 틀. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 안쪽에 hp-fill-player를 넣고 수치는 별도 표시. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 스킬 칸 테두리<br>`frame:ui-01/skill-slot-frame` | 잘린 모서리와 나사가 있는 정사각 틀. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 스킬 그림 자체에 이미 테두리가 있어 이중으로 두껍게 둘러싸지 않는다. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 상태 칸 테두리<br>`frame:ui-01/status-slot-frame` | 작은 황동 사각 틀. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 상태 여러 개를 모두 큰 버튼처럼 두르지 말고 필요할 때만 사용. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| UI 아틀라스 · ui-overlays<br>`entry:ui-overlays` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 챕터 배너<br>`frame:ui-overlays/chapter-banner` | 양끝 황동 장식이 있는 얇은 띠. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 계절 아이콘과 짧은 장 제목. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 짧은 알림 띠<br>`frame:ui-overlays/toast-panel` | 작은 마름모 장식이 있는 가로 패널. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 보상·오류 등 한 줄 알림. 긴 설명은 금지. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 도움말 말풍선<br>`frame:ui-overlays/tooltip-panel` | 장식이 적은 어두운 작은 패널. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 길게 누른 스킬·상태의 짧은 설명. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 사망 안내 패널<br>`frame:ui-overlays/death-panel` | 깨진 모래시계가 붙은 어두운 패널. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 시간 회귀 안내와 재시작. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 인물 대화 패널<br>`frame:ui-overlays/dialogue-panel` | 황동 모서리의 낮은 가로 패널. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 대화 이름·짧은 본문. NPC 얼굴은 별도 초상. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 확인 창 패널<br>`frame:ui-overlays/confirm-panel` | 가운데 마름모 장식이 있는 가로 패널. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 확인·취소 버튼은 이 그림에 별도 겹친다. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| UI 아틀라스 · ui-panels<br>`entry:ui-panels` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 이벤트 본문 패널<br>`frame:ui-panels/event-panel` | 넓은 가로 석판과 황동 모서리. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 이야기·선택 화면. 전투 중앙을 큰 본문으로 덮지 않는다. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 보상 카드 · 기본<br>`frame:ui-panels/reward-card` | 세로로 긴 어두운 카드 틀. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 아이템·스킬 아이콘과 짧은 라벨을 위에 겹친다. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 보상 카드 · 선택<br>`frame:ui-panels/reward-selected` | 모서리 장식이 강조된 세로 카드. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 보상 선택 중 기본 카드와 교체. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 재능 카드 · 기본<br>`frame:ui-panels/talent-card` | 청록색 세로 카드 프레임. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 재능 초상과 이름. 유료 표식은 오른쪽 작은 자물쇠만. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 재능 카드 · 선택<br>`frame:ui-panels/talent-selected` | 황동 모서리가 강조된 청록 세로 카드. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 같은 주인공의 재능별 고정 초상을 배치. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |
| 설정 패널<br>`frame:ui-panels/settings-panel` | 넓고 어두운 가로 패널. 글자는 포함되어 있지 않다. | battle, story-choice, reward, talent-select, settings, death | 토글·음량 슬라이더·닫기 버튼을 별도 배치. scale9는 원본 픽셀 단위. 원본→화면 배율을 함께 적용해 작은 버튼의 모서리가 과도하게 커지지 않게 하며 글자 안쪽 여백을 확보한다. |

## illustrations

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 시간 회귀 일러스트<br>`entry:death-backdrop` | 깨진 모래시계와 사라지는 시간의 여운 | death | 전투 배경으로 재활용하지 않는다. UI 글자는 별도. |
| 타이틀 일러스트<br>`entry:title-backdrop` | 시간과 계절의 여정을 암시하는 판타지 풍경 | title | 전투 배경으로 재활용하지 않는다. UI 글자는 별도. |
| 재회 일러스트<br>`entry:reunion-illustration` | 청년과 과거 연인의 재회를 암시하는 장면. 저주 해제·최종 대사·새 정체를 확정하지 않는다 | ending | 전투 배경으로 재활용하지 않는다. UI 글자는 별도. |
| 발견한 보급 상자<br>`entry:vignette-cache` | 돌 위에 열린 철테 상자와 보상 주머니·작은 결정 | reward | 불투명한 전투 사이 삽화. 이벤트 상단의 이미지 창 안에 사용하며 전투 캐릭터 위에 투명 소품처럼 덮지 않는다. 과거 정물이며 최신 사용자 지시에 따라 쉼터 사용 제외. 대신 scene-water-clock.webp를 사용한다. |
| 잠깐의 야영<br>`entry:vignette-rest` | 낮은 불씨, 돌 화덕, 담요와 찻잔의 휴식 정물 | rest | 불투명한 전투 사이 삽화. 이벤트 상단의 이미지 창 안에 사용하며 전투 캐릭터 위에 투명 소품처럼 덮지 않는다. 계절 공통 근접 정물이다. |
| 마법서를 펼친 자리<br>`entry:vignette-study` | 펼친 책, 황동 모래시계·측정 도구와 빛나는 구슬 | upgrade | 불투명한 전투 사이 삽화. 이벤트 상단의 이미지 창 안에 사용하며 전투 캐릭터 위에 투명 소품처럼 덮지 않는다. 계절 공통 근접 정물이다. |
| 길 위의 보급 작업대<br>`entry:vignette-workshop` | 약병·약초·작은 저울·도구와 가죽 짐의 보급 정물 | merchant | 불투명한 전투 사이 삽화. 이벤트 상단의 이미지 창 안에 사용하며 전투 캐릭터 위에 투명 소품처럼 덮지 않는다. 계절 공통 근접 정물이다. |

## props

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 소품 아틀라스 · event-props<br>`entry:event-props` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 모닥불 (쉼터 사용 제외)<br>`frame:event-props/campfire` | 돌 고리 안의 작은 불과 말린 담요의 투명 단독 소품. | rest, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 돌 제단<br>`frame:event-props/altar` | 황동 별 장식과 그릇이 놓인 낮은 돌 제단의 투명 단독 소품. | study, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 닫힌 상자<br>`frame:event-props/chest-closed` | 철테와 자물쇠가 있는 나무 상자의 투명 단독 소품. | cache, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 열린 상자<br>`frame:event-props/chest-open` | 뚜껑이 열린 같은 나무 상자와 따뜻한 안쪽 빛의 투명 단독 소품. | cache, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 상인의 짐<br>`frame:event-props/merchant-pack` | 담요와 작은 약병을 단 가죽 배낭의 투명 단독 소품. | merchant, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 봉인된 연구 편지<br>`frame:event-props/research-letter` | 붉은 밀랍 봉인과 끈이 있는 접힌 편지의 투명 단독 소품. | story, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 강화 구슬<br>`frame:event-props/upgrade-orb` | 황동 받침 위의 다면 푸른 구슬의 투명 단독 소품. | upgrade, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |
| 보상 주머니<br>`frame:event-props/reward-pouch` | 황동 동전 몇 개가 보이는 열린 가죽 주머니의 투명 단독 소품. | reward, story-choice | 보존된 과거 소품. 최신 사용자 지시에 따라 쉼터에 사용하지 않는다. 새 쉼터는 scene-water-clock.webp. |

## items

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 아이템 아틀라스 · items-01<br>`entry:items-01` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 회복 물약<br>`frame:items-01/heal-tonic` | 붉은 액체가 든 마개 유리병 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 마력 물약<br>`frame:items-01/mana-tonic` | 푸른 액체가 든 마개 유리병 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 해독제<br>`frame:items-01/antidote` | 초록 액체가 든 약병 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 붕대<br>`frame:items-01/bandage` | 흰 천 붕대 묶음 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 약초<br>`frame:items-01/herb` | 초록 약초 잎 묶음 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 휴대 식량<br>`frame:items-01/ration` | 작은 빵과 식량 꾸러미 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 불씨 결정<br>`frame:items-01/ember-crystal` | 붉은 주황 결정 조각 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 서리 결정<br>`frame:items-01/frost-crystal` | 푸른 얼음 결정 조각 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 구리 반지<br>`frame:items-01/copper-ring` | 작은 구리 반지 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 모래시계 부적<br>`frame:items-01/hourglass-charm` | 황동 모래시계 목걸이 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 룬석<br>`frame:items-01/rune-stone` | 기하 문장이 있는 작은 돌 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 두루마리<br>`frame:items-01/scroll` | 끈으로 묶은 종이 두루마리 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 가죽 손목 보호대<br>`frame:items-01/leather-bracer` | 버클이 있는 갈색 보호대 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 여행 외투<br>`frame:items-01/travel-coat` | 접힌 어두운 천 외투 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 철제 부적<br>`frame:items-01/iron-amulet` | 어두운 금속 목걸이 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 도구 묶음<br>`frame:items-01/tool-kit` | 작은 금속 도구와 가죽 묶음 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 아이템 아틀라스 · seasonal-books<br>`entry:seasonal-books` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 봄의 마법서<br>`frame:seasonal-books/book-spring` | 상아색 표지에 초록 덩굴·흰 꽃이 감긴 책 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 여름의 마법서<br>`frame:seasonal-books/book-summer` | 청록색 표지에 금빛 태양과 파도 문양이 있는 책 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 가을의 마법서<br>`frame:seasonal-books/book-autumn` | 갈색 표지에 주황 낙엽·도토리가 달린 책 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |
| 겨울의 마법서<br>`frame:seasonal-books/book-winter` | 남색 표지에 흰 눈 결정·푸른 수정이 있는 책 형태의 투명 아이템 그림. | inventory, reward, merchant, story-choice | 보상·소지품 UI용. 획득량·가격·스탯은 코드의 별도 텍스트. 그림 수량이 실제 소지 수량을 뜻하지 않는다. 일반 아이템 16종은 얇은 황동 테두리를 포함하므로 굵은 테두리를 중복하지 않는다. |

## particles

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 파티클 아틀라스 · seasonal-particles<br>`entry:seasonal-particles` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 봄 · 분홍 꽃잎<br>`frame:seasonal-particles/spring-particle-1` | 분홍 꽃잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 봄 · 크림색 꽃잎<br>`frame:seasonal-particles/spring-particle-2` | 크림색 꽃잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 봄 · 작은 새잎<br>`frame:seasonal-particles/spring-particle-3` | 작은 새잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 봄 · 따뜻한 꽃가루 두 점<br>`frame:seasonal-particles/spring-particle-4` | 따뜻한 꽃가루 두 점 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 여름 · 반딧불 빛<br>`frame:seasonal-particles/summer-particle-1` | 반딧불 빛 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 여름 · 길쭉한 초록 잎<br>`frame:seasonal-particles/summer-particle-2` | 길쭉한 초록 잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 여름 · 작은 빛 한 점<br>`frame:seasonal-particles/summer-particle-3` | 작은 빛 한 점 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 여름 · 가느다란 솜털 씨앗<br>`frame:seasonal-particles/summer-particle-4` | 가느다란 솜털 씨앗 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 가을 · 노란 단풍잎<br>`frame:seasonal-particles/autumn-particle-1` | 노란 단풍잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 가을 · 말린 주황 잎<br>`frame:seasonal-particles/autumn-particle-2` | 말린 주황 잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 가을 · 길쭉한 구릿빛 잎<br>`frame:seasonal-particles/autumn-particle-3` | 길쭉한 구릿빛 잎 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 가을 · 붉은 낙엽<br>`frame:seasonal-particles/autumn-particle-4` | 붉은 낙엽 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 겨울 · 하얀 눈 결정<br>`frame:seasonal-particles/winter-particle-1` | 하얀 눈 결정 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 겨울 · 작은 얼음 알갱이<br>`frame:seasonal-particles/winter-particle-2` | 작은 얼음 알갱이 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 겨울 · 가느다란 얼음 조각<br>`frame:seasonal-particles/winter-particle-3` | 가느다란 얼음 조각 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |
| 겨울 · 흰 눈송이 알갱이<br>`frame:seasonal-particles/winter-particle-4` | 흰 눈송이 알갱이 한 조각의 투명 파티클. | battle, story-choice | 계절 배경을 대신하지 않는 저밀도 보조 효과. 텍스트·체력바 위에 겹치지 않고 모션 감소 설정에서는 정지/숨김. |

## portraits

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 인물 아틀라스 · supporting-portraits<br>`entry:supporting-portraits` | 여러 그림을 한 파일에 담은 묶음. 통째로 게임에 표시하지 말고 아래 frameId와 실제 좌표로 개별 그림을 가져온다. | asset-loading | 동일 간격 격자로 재분할하지 않는다. 각 atlas.json의 frames 사용. |
| 떠돌이 상인<br>`frame:supporting-portraits/travelling-merchant` | 회색 머리·갈색 코트·침낭을 단 여행 짐을 갖추고 손바닥을 펼쳐 웃는 상인 | story-dialogue, merchant | 대화 이벤트용. 고유 이름·사건은 확정하지 않은 역할 초상. 얼굴을 자르지 않는다. |
| 약초상<br>`frame:supporting-portraits/herbalist` | 적갈색 머리·초록 후드 망토와 약초 다발을 든 성인 | story-dialogue, merchant | 대화 이벤트용. 고유 이름·사건은 확정하지 않은 역할 초상. 얼굴을 자르지 않는다. |
| 기록 보관인<br>`frame:supporting-portraits/archive-keeper` | 묶은 흰 머리·둥근 안경·남색 망토를 갖추고 책을 든 기록 보관인 | story-dialogue, merchant | 대화 이벤트용. 고유 이름·사건은 확정하지 않은 역할 초상. 얼굴을 자르지 않는다. |
| 길목 경비<br>`frame:supporting-portraits/road-warden` | 갈색 머리·붉은 목천·가죽 갑옷을 갖추고 창을 든 경비 | story-dialogue, merchant | 대화 이벤트용. 고유 이름·사건은 확정하지 않은 역할 초상. 얼굴을 자르지 않는다. |
| 과거 연인<br>`entry:portrait-former-lover` | 어깨 길이 적갈색 머리·아이보리 리본·초록 망토와 연녹 보석 목걸이를 갖추고 한 손을 펼친 성인 여성. 외형은 사용자 위임으로 제작했으며 이름·사건·결말 대사는 이 그림이 정하지 않는다. | story-dialogue | 대화용 초상. 적이나 전투 배경으로 사용하지 않는다. 얼굴 보존. |
| 스승<br>`entry:portrait-mentor` | 회색 머리·짧은 수염·작은 안경의 나이 든 연구자. 갈색 연구복에 책과 황동 제도 도구를 갖춘 초상. 외형은 사용자 위임으로 제작했으며 이름·사건·결말 대사는 이 그림이 정하지 않는다. | story-dialogue | 대화용 초상. 적이나 전투 배경으로 사용하지 않는다. 얼굴 보존. |

## vector

| 그림 / 키 | 무엇을 그렸나 | 사용 위치 | 주의 |
|---|---|---|---|
| 적 체력 채움<br>`vector:hp-fill-enemy` | 체력 프레임 안쪽에 겹치는 단순 색 채움 | battle | 현재값/최댓값으로 가로 길이를 줄인다. 테두리·HP 숫자를 같이 늘리지 않는다. |
| 피해 잔량 채움<br>`vector:hp-fill-lag` | 체력 프레임 안쪽에 겹치는 단순 색 채움 | battle | 현재값/최댓값으로 가로 길이를 줄인다. 테두리·HP 숫자를 같이 늘리지 않는다. |
| 주인공 체력 채움<br>`vector:hp-fill-player` | 체력 프레임 안쪽에 겹치는 단순 색 채움 | battle | 현재값/최댓값으로 가로 길이를 줄인다. 테두리·HP 숫자를 같이 늘리지 않는다. |
| 앱 아이콘<br>`vector:app-icon` | 시간·마법을 상징하는 정사각 표식 | app-shell | 배포 아이콘 원본. 실제 스토어 크기별 내보내기는 앱 빌드 작업. |
| 가을 · 귀환 챕터 아이콘<br>`vector:chapter-autumn-returned` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 가을 챕터 아이콘<br>`vector:chapter-autumn` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 봄 · 귀환 챕터 아이콘<br>`vector:chapter-spring-returned` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 봄 챕터 아이콘<br>`vector:chapter-spring` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 여름 · 귀환 챕터 아이콘<br>`vector:chapter-summer-returned` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 여름 챕터 아이콘<br>`vector:chapter-summer` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 시간의 탑 챕터 아이콘<br>`vector:chapter-tower` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 겨울 · 귀환 챕터 아이콘<br>`vector:chapter-winter-returned` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 겨울 챕터 아이콘<br>`vector:chapter-winter` | 각 계절·탑을 기하학적으로 축약한 원형 장면 표식 | chapter-transition | 챕터 배너·경로 표시용. 파티클·스킬 아이콘으로 혼용하지 않는다. |
| 제목 로고<br>`vector:title-wordmark` | 정식 한글 제목을 SUIT 글자 윤곽으로 배치한 로고 | title | 라이선스 포함 서체 윤곽. 정식 제목과 종횡비를 보존. |
| 체크 상자 · 비활성<br>`vector:ui-checkbox-disabled` | 회색 테두리의 빈 상자 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 체크 상자 · 해제<br>`vector:ui-checkbox-off` | 황동 테두리의 빈 사각 상자 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 체크 상자 · 선택<br>`vector:ui-checkbox-on` | 체크가 있는 청록 사각 상자 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 구분선<br>`vector:ui-divider` | 작은 황동 마름모와 얇은 선 | all | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 입력 초점 테두리<br>`vector:ui-focus-ring` | 아이보리·청록 이중 외곽선 | all | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 불러오기 표시<br>`vector:ui-loading-spinner` | 일부만 밝은 황동 원호 | all | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 모달 뒤 어두움<br>`vector:ui-modal-backdrop` | 어두운 반투명 단색 면 | all | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 새 항목 알림<br>`vector:ui-notification-dot` | 아이보리 테두리의 작은 붉은 점 | inventory | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 사용 불가 스킬 덮개<br>`vector:ui-skill-unavailable` | 반투명 어두운 사각과 대각선 | battle | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 슬라이더 채움<br>`vector:ui-slider-fill` | 청록색 가로 채움 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 슬라이더 손잡이<br>`vector:ui-slider-thumb` | 황동 테두리 마름모 손잡이 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 슬라이더 바탕<br>`vector:ui-slider-track` | 낮은 가로 홈 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 터치 파동<br>`vector:ui-tap-pulse` | 얇은 아이보리·황동 동심원 | all | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 토글 · 비활성<br>`vector:ui-toggle-disabled` | 회색 토글 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 토글 · 꺼짐<br>`vector:ui-toggle-off` | 왼쪽에 손잡이가 있는 어두운 토글 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |
| 토글 · 켜짐<br>`vector:ui-toggle-on` | 오른쪽 손잡이와 체크가 있는 청록 토글 | settings | 원래 비율 유지. UI 상태 그림만 제공하며 실제 값 변경·클릭/드래그/로딩 종료·접근성 처리는 앱에서 연결. 슬라이더 fill은 값에 따라 가로 클립. 알림 점·구분선은 비조작 장식. |

## B안 추가 원화 · 2026-12-14

OpenAI 이미지 생성 도구로 제작했다. 저장소의 scene-spring-event.webp를 화풍 기준으로, icon-adaptive-foreground-432.png를 인물과 앱 아이콘 기준으로 사용했다. 기술 그림에는 fireball.webp의 황동 테두리와 모서리 알파를 적용했다. PNG 경로는 `art/b-source/codex-2026-12-14/` 기준이다. 기술 48종은 아래 시트 순서대로 각 4×4를 왼쪽 위부터 행 순으로 분리한 320×320 PNG이며, 공용 might는 별도 원화다.

- `sheets/skills-1.png` SHA-256 `fd08c06d117e17c4ec97038bf7f0144329ee5632b2a9795ac57299611db57e8d`
- `sheets/skills-2.png` SHA-256 `ece0396fdd9209871be912d84a2c6efba0eda6b95a4dfa29f2f443435ff0fe30`
- `sheets/skills-3.png` SHA-256 `6b874887c3a7468c03d32852f12b380c4c35d034baaed108ef61ff1fee25f021`

|그림|PNG|PNG SHA-256|배포 경로|크기|배포 SHA-256|
|---|---|---|---|---|---|
|탑의 저주|`prologue-1.png`|`8120130e206ca4927fddbc3f3b323ec216c7a7e991b269461c2ae24287a674ee`|`art-runtime/illus/prologue-1.webp`|1024×1536|`2c90601cb6e0a27e5604b54070d4137fbd4edc67e894aa45e04fc2ce8cdba342`|
|빈 기록실|`prologue-2.png`|`c8277dc6e7d555266a2b8ec3a17abc45e827cca2bef0326e12d5a834211c4ac2`|`art-runtime/illus/prologue-2.webp`|1024×1536|`3a76afaa5680afd8248dcf499c46b0a72d609d7753c999c1b22b7ee7e59a2d9c`|
|사계절 연구 노트|`prologue-3.png`|`61786066d42fa27ad634f1b52dc2fb5ce0632dcc05e9c08dd096ea50fb8a698b`|`art-runtime/illus/prologue-3.webp`|1024×1536|`e6c711f3c415cfe6ec8fbe1b60e4de1a3c31dd36b76e5528864ab5d26500ff60`|
|탑을 떠나는 청년|`prologue-4.png`|`1de2af8979d136b2b9dc991c7638d3d8bf93c08bacf9e576942d9c93e2096059`|`art-runtime/illus/prologue-4.webp`|1024×1536|`d61f55e45122fc67e06ac938f7a5ad7f3ad6174a3cb4a5eaa0fbf518242f01d3`|
|봄 돌다리|`scene-spring-bridge.png`|`857e0f91947e8219757ad5531cf7e302f084a95522bf9d4887cc797356ef3e8a`|`art-runtime/bg/scene-spring-bridge.webp`|1200×800|`3d0c21e8c5088ad5beec760969b2ab01737021d7498717898255783c9ad5862c`|
|공명|`resonance.png`|`e0563e099c597f0feeabacd89c93994cb28fe92186e5226bf709e13affb4d405`|`art-runtime/skill/resonance.webp`|112×112|`d61ca815412f1f460a5513229109364517a2440dc8c727e9ac00423327fcf45f`|
|빙결|`frostHeart.png`|`9d2a6a4daa957470d12979a210214f26bffb3dbe6b4c6e81905dffac4ebc0a7b`|`art-runtime/skill/frostHeart.webp`|112×112|`aea577f0d351779d55780d840afb71bf1ca1b07de7753477be11743117ee5a09`|
|비전 화살|`arcaneBolt.png`|`3bedf7b7ed82f23574071f5d3d52f435fd3d0807cb3234c6b2512756e0e92b9c`|`art-runtime/skill/arcaneBolt.webp`|112×112|`ffe113adcc58ad54700a2a613aaff9743578c3646cc2d648422ed981c78da606`|
|마력 연사|`arcaneVolley.png`|`54b8751aa96ff49dab40e0718f5ebd0a6f8d94b96ab274f087c12b5591ea508f`|`art-runtime/skill/arcaneVolley.webp`|112×112|`62885e1b13b930ae55f6689b238bf85f14870382adfbacf4d15da2cdb3bf7dbc`|
|마력 방패|`manaWard.png`|`fab28e30bb9564c7ed010663156850b5eb06c66c5f47ad6670a39128be3ae5e6`|`art-runtime/skill/manaWard.webp`|112×112|`5b6de86eafe552127f0574bd9abe7902704a04a33cf000c2b69709e53071eb67`|
|비전 붕괴|`arcaneCollapse.png`|`b818ee41558b81cfd4a6fbb42c3314a703737ee6352fc062126030ddb542ecca`|`art-runtime/skill/arcaneCollapse.webp`|112×112|`33768910294a8434047e9c3bca0e5ac0ae1af57591f241c0d065025765759a6d`|
|눈보라|`blizzard.png`|`e54784006611612673610ce5bcde2f5f0ee22da05ef289a0cb0a8430104e2074`|`art-runtime/skill/blizzard.webp`|112×112|`e815a866f7174ddf022ad16530149e62d4e026203e790b3b2fc2e0ea3e0018b9`|
|얼음 감옥|`iceCage.png`|`a9eb2be966337a9e7086f13d66431c5a951b62e6bfc886daa241454855047c69`|`art-runtime/skill/iceCage.webp`|112×112|`d27a1464fb7f7d12876b06af70c4a4dd9a6dd27956a19a4769afb7959cbf84d4`|
|깨뜨리기|`iceShatter.png`|`41f849f70f684f523f69fb82dc3a9051a64b17e086725536d9b226944c74115f`|`art-runtime/skill/iceShatter.webp`|112×112|`f54c45de6203e95fa7d2478bde8fe0faf8a68eb5124ce982550cfb9cf0da013e`|
|얼음 창|`iceLance.png`|`c350b63a6d7643864ab91e09b15a05591b608ef441d368cbf8b317d77be901fe`|`art-runtime/skill/iceLance.webp`|112×112|`b6b96cda992cc20bfffa0546674f5cb67a0df5423902bb34cf929c8c9b4df34b`|
|증기 폭발|`steamBurst.png`|`2c85df7226e403745f88bfbdadc64b5264e3722e47b28723eb7096daa864d447`|`art-runtime/skill/steamBurst.webp`|112×112|`d0a8117e82af57b82410ad9cb8d775d0bc6fc022c3a3241dcbeee3d4628163da`|
|연계|`linkArt.png`|`6cdb0f2c8f79690250de6b19a70e91fb7ca51732c76c705cc1ab2cfd0515838c`|`art-runtime/skill/linkArt.webp`|112×112|`4e12489dd26abee7f7199ffddd8cebabc4dea51a962ed0d8b3f0e8169efae62b`|
|마력 검|`spellEdge.png`|`1e01841722187fe7753a3c4160a22891b7e2d18a7134a3220311c289bd79e703`|`art-runtime/skill/spellEdge.webp`|112×112|`c0ae5184294d0b5ad3c0e387d166aead2f38723a4c0e06503587d3e7cf434d05`|
|되받아 베기|`counterCut.png`|`83bf4154c154896e953f5d8d52a63028b08f19e369499ad57f697df9985ec00e`|`art-runtime/skill/counterCut.webp`|112×112|`ee0d807cb7e8e508c4606e20cc8dacbd5d9a7a360116dc0a9677b976cc847d2d`|
|칼바람|`bladeStorm.png`|`f407597beeaaf5a786a742933153d70f7f5d10be5e03699741dadbd73fe96dbb`|`art-runtime/skill/bladeStorm.webp`|112×112|`669ae7cfcceb0b7c3872981ed70b218035fa1f5b0a950e1b4fdb081599d75ace`|
|끝베기|`finishCut.png`|`e55dd19eee3156e84d44849e28570aa7d2d500abf928cd027a68ea474262ba7c`|`art-runtime/skill/finishCut.webp`|112×112|`e1b9156a2b2e3dd2a7d16e822f448014509b67e98ac4449ff165be93a7b4cc96`|
|룬 베기|`runeSlash.png`|`b1d3d56059fe9d32f17c678cf402b76227524f6b686b13715afe57aef2b92624`|`art-runtime/skill/runeSlash.webp`|112×112|`a171cb4a37d1714ed0a7be0fed6f67519fe53689cbe819dcf50d602e5e0c82c7`|
|룬 해방|`runeBurst.png`|`3456b112662143ded7b5bd884988041e1eb6a44dfbad33f0bd3a94252451ab10`|`art-runtime/skill/runeBurst.webp`|112×112|`3c18194052ea5ca9e81d5e64f36eae0e5649a96cfc8ee63ff3697475b0cbebab`|
|칼막이|`edgeGuard.png`|`7d123b2647b08f30f501687a3935a450697687c8594a04433276f8ded351b63c`|`art-runtime/skill/edgeGuard.webp`|112×112|`0e322942bb91261ec5722fb1004d2f5485babcc91c51847918b719d854c1bf5d`|
|되갚기|`counterRush.png`|`834fe407b7807fb44b402e717eedd41646b261a441ea8cfd0b7ec979f7193962`|`art-runtime/skill/counterRush.webp`|112×112|`73188056bf2aef9059891518212756ffcabc63185661b88418566fd586094d49`|
|반격|`counterCore.png`|`575c141cab80dab171b2b754e5c883a5253527de23a70d2c77042bc0127cc90f`|`art-runtime/skill/counterCore.webp`|112×112|`8928b2387c735c7732a1bc57d36ba7dea5f1a402696ad0c00683ca96e8907b7e`|
|기세|`chargeWeight.png`|`f927831f542e17f0b11dda5c5401730a93ebdbed0d44431279bf35d5105be4ef`|`art-runtime/skill/chargeWeight.webp`|112×112|`926204dec78c2dbd8b09b010b3cf4a335c5e1b86cc9c84d233ae895c14375210`|
|가시 방패|`thornBash.png`|`c6879e9775b12b6aa77dff411be2a34e5146dd8860a461bab3a88ea8485a018e`|`art-runtime/skill/thornBash.webp`|112×112|`663040993df39aa7e3cda2afff9d1cfeb4ce2c2558e47f9a5b2ff2e377bfe0ad`|
|돌진|`chargeStrike.png`|`90e85b28c8d1ffe05b6979b3d693e8e76d276cd2569c5da653221311a7766d02`|`art-runtime/skill/chargeStrike.webp`|112×112|`0100489820a2dbd13544741579ceaaee84b00743882f96938fe7ab4c6dcd13c6`|
|방패 붕괴|`shieldCrash.png`|`30bd5fc9636795f6a61f3da02af0b9b98057098eb8b42b2d5aa65bc8d9b18427`|`art-runtime/skill/shieldCrash.webp`|112×112|`23bbadf59d7ce8ba056156b7a6c6b52641a5a38374805f85f02ab58b05e6049f`|
|가시 돋우기|`thornGrow.png`|`2f2c6f955c1a4becb7e8b840e16defc2eb6d7a6d662c31436657d70889513127`|`art-runtime/skill/thornGrow.webp`|112×112|`eb7008feed8263ae1aaa4016dbad5b664079938c8c70ec840df98372adc7db69`|
|가시 터뜨리기|`thornBurst.png`|`d7965112721b0af0b64551ae6ccc324503fcdbaf3678f05c755e87f2d76bdc22`|`art-runtime/skill/thornBurst.webp`|112×112|`65c3de4510d2c7c55c5fc4d3fa68e940bbb0c95a56506e09086b479f78686d80`|
|함성|`warCry.png`|`35fe5378493ed03396d09fb0c7a3b32b64abefa96cc07711a4936c1543757710`|`art-runtime/skill/warCry.webp`|112×112|`30639980e8622abd77f46373d7e5140a07689d52f9e1e570f91f0e9b7718ef65`|
|내리찍기|`heavyBlow.png`|`5d0b56f6f92722afa31b17bdf5981701d0c35d72a5bdcd8b6f27ed50d2d81f6c`|`art-runtime/skill/heavyBlow.webp`|112×112|`4459b0fd5c9c4f7bc050de13fedcbae736c1d6628a4be0c59a0fb0131b708e41`|
|대돌격|`rampage.png`|`789a22bfd066a7b82c06e466105d885635cc2a9485397de1b35f394a5aadbfee`|`art-runtime/skill/rampage.webp`|112×112|`d43f0956c27531b365ba62bdfd7037fd338985966c77c17057dafd8c9b73389d`|
|맞돌진|`clash.png`|`daef854cd84b60d447f1f1af25fbafdffb2ebbcb3118e2b88f561bf222f9be32`|`art-runtime/skill/clash.webp`|112×112|`28db58c05c608f2c2635dabac347a4b2bb18459341e05204abf16a3f3b6c9334`|
|시체 지배|`corpseLord.png`|`b52af20a833bbc02db0e3a68f50244e7dc4356f306c634a41be74a06b967d9a4`|`art-runtime/skill/corpseLord.webp`|112×112|`c82283facaf7e1f1622f0d9a753b35b04682bfee9ebd93e4c75dee2432a83864`|
|시체 돌격|`boneCharge.png`|`25903cb7e5b9abfa6fce42350a54e4652c3a4847329e72b1a7892a9d301f8f8d`|`art-runtime/skill/boneCharge.webp`|112×112|`8cf048156be64905b823155b839bfc1cc9f667fb7672742c2c46e3d96ba5fb6f`|
|망령 부르기|`wispCall.png`|`62b0de440f95df80a0ae8e8c103b9c57753209b8afdcc103ec7931af4564fe16`|`art-runtime/skill/wispCall.webp`|112×112|`0fbe47a8dea4fecd97f5c33c986a148a1044b2582f99e84844bba42fdb33c3c4`|
|흑마법 화살|`darkBolt.png`|`af4ffc109e80f389add5441ae0601d17d648d8dcc275e0f629bfe20d7926c455`|`art-runtime/skill/darkBolt.webp`|112×112|`96da8755358161f388852364063f9a9eb49e3542d36681906f0fa1a0b9f1ada2`|
|뼈 갑주|`boneArmor.png`|`10ef7574e60a20603204ef721ace72746ca1b4e6e2947bc9cdd4ae9ca2af2436`|`art-runtime/skill/boneArmor.webp`|112×112|`3dcbfb5e352cede5a0d9a050aee846cfe43eeac842d591199fbea2e181dc5d6d`|
|시체 폭발|`corpseBlast.png`|`7b9046f12650b285174a08d5db5578af3a9fc5eef88247d9f2e5f851e85ab1bf`|`art-runtime/skill/corpseBlast.webp`|112×112|`fdbc586969da323d5e57f7ce4cba0fad2507a83bd5d40e6fdd358e5446ee8a12`|
|망령 일제공격|`wispVolley.png`|`8261cb7eca2d9c873842e03b620a2efca0a1564e1ca61d403428e9e82323fb8c`|`art-runtime/skill/wispVolley.webp`|112×112|`858ab0010e0ac1419816c861b878ae7e65daf879a8a881ad9591c007e4d6b700`|
|망령 폭발|`wispBurst.png`|`1d08d25dc4eb3155f4af76c13c3cce47bef082b26e4d85778ac8c335c9cda08f`|`art-runtime/skill/wispBurst.webp`|112×112|`2fef2b6998d35e75492b9cff635f20604c3bddfe825c7a98d531ee1faa12455f`|
|제물|`sacrifice.png`|`9803acde95fb971552686a73b5d61e4e4d63b72a3f30765094dd71185f152d96`|`art-runtime/skill/sacrifice.webp`|112×112|`ad58d4dc8543dd373ef53ae5cc5dac74c5cd6fe05210c710bb4ac294cfb004a4`|
|시약|`reagentArt.png`|`e0a06373a985a0a0330bbbb21dd95cde727c9aefc5cf746aed221b0c42f9f600`|`art-runtime/skill/reagentArt.webp`|112×112|`a1420232d1466f5c7e98d9a2e5b86121cb62351564d4e3b652014eab12a07f75`|
|독|`venomGland.png`|`5099514832f89a045997bb7d60b735fa8bef67ce5ee064a1a56be033a85a0027`|`art-runtime/skill/venomGland.webp`|112×112|`88a9363e4983f2977ad9efe5fcea15b41a720655a6c205f290c60c8506e6604e`|
|독침|`venomDart.png`|`16f460c665150afdfdee6c9e8963d1ead69f597c0b7e75795603490ea79d1830`|`art-runtime/skill/venomDart.webp`|112×112|`41fc26205c21d523958c3a165ca322db838e440d3d43b2e38153da276755a153`|
|장치 명령|`deviceCommand.png`|`ed095d1711538db3f780e0169080f4b05902ef8be81b3c05eb225d09b1c48363`|`art-runtime/skill/deviceCommand.webp`|112×112|`bf8b2694f6b9a296d2d97877f92e4e21bf81d2d8d4b84f15fbf7dafe562ec46e`|
|압축 약병|`chargeVial.png`|`b96fa28063fdb22773ee43ad89c8b220e720d4b02329fc5a0f13d1f14019a7c1`|`art-runtime/skill/chargeVial.webp`|112×112|`8eb8b65454b6cddcd9a835050953eb7e48d634198958724655f14afeed07aa82`|
|섬광|`arcFlash.png`|`24b5fdfaed8f1165cf4f6e01e9fbdb94268519a2c5aa451ab7bfc28cdee74d83`|`art-runtime/skill/arcFlash.webp`|112×112|`b73fea56252a94d13d1a5f7c9cde12fb9adddc8f11df9fa89533092f73bce0c0`|
|독 터뜨리기|`venomBurst.png`|`b113159d5b1f624f157341b01725e0a3b504aec652201716c03c2608841b98e5`|`art-runtime/skill/venomBurst.webp`|112×112|`7fa6997a7d88cb00eb905dc3f76072ba2578e166bed6aa2171c4592775662c81`|
|일제 사격|`fullSalvo.png`|`f0c4763fa5959485d3348937451cd8acaaad832a5572b9e5a67423ffa1ba2049`|`art-runtime/skill/fullSalvo.webp`|112×112|`12d61e47ebedacce4e085507bfb112c0961bd2314635983ff17dfd297249db7c`|
|공격|`might.png`|`f6539cce63270cf806db26bd4f2ac614bf9e2693e18f1861044b0d837d5ecae5`|`art-runtime/skill/might.webp`|112×112|`f8a326f3596f6d1b4c1fc0e5ddda6c749dc95968568b54e47d1d7ce2bb224f81`|
|비를 피한 헛간|`roadside-shelter.png`|`5c7c94f4b998bb61c4c513f1312681bd4c5204add58009e1bc351588bb4a00a4`|`art-runtime/illus/roadside-shelter.webp`|800×450|`6d813e0faf49ebce6b4d23e1a143eb99bc9445de68cf1df956ec5ab17b674954`|
|별빛 유리 조각|`roadside-star.png`|`9c48b5690e2bd9665ea5abd09c5161dacbe74586883b662440d7f61f9a1bc036`|`art-runtime/illus/roadside-star.webp`|800×450|`e4a656365d1a600f9ea612e37cb1402c6c18cd0ee330b385854d0b4cbd6d1071`|
|뒤집힌 수레|`roadside-cart.png`|`aa70672ad82e87f3818b17c3580ec70ece85130bca5d0f27a2b8a95088dc276c`|`art-runtime/illus/roadside-cart.webp`|800×450|`389c7e3399d0e40b97a099e37ab25a711300953e7816fade5e69ee3ae2da3dc8`|
|iOS 아이콘|`icon-ios-1024.png`|`85a5ef99a492bf23dea35c678770b04be8f99da0ca43d0c24d30cd98c482de84`|`store/icon-ios-1024.png`|1024×1024|`b01d34e8bf1dc8eba8c19d8d40b05581416b799daf7afd6223d0c88b0bccc17d`|
