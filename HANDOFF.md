# 시윤이의 공부마을 개발 인수인계

## 프로젝트 목표

초등학교 2학년 아이가 태블릿을 가로로 놓고 즐기는 한국어 학습 게임이다. 귀여운 16비트 레트로 도트 스타일의 쿼터뷰 마을을 돌아다니며 국어·영어·수학 집을 방문한다. 집 안에서 문제를 풀어 얻은 별로 머리와 복장을 열고, 꾸민 캐릭터로 다시 마을을 탐험한다.

- 프로젝트 저장소 [hikebi/siyoon-learn](https://github.com/hikebi/siyoon-learn)
- 클라우드 작업 경로 `/workspace/siyoon-learn`
- [클라우드 게임 미리보기](https://2123bdc5c6608191ae1eb1fd04ccf356--3000--preview.chatgpt.site/)는 연결된 환경에서 포트 3000으로 서버가 실행 중일 때 사용한다.
- 사용자는 집·회사·모바일 등 여러 기기에서 개발 작업을 이어가고 싶어 한다. 다른 환경에서 이어갈 때는 위 GitHub 저장소를 체크아웃하거나 전달받은 소스 묶음을 풀고 이 문서를 읽는다.

## 사용자가 요청한 사항

| 영역 | 요구사항 |
| --- | --- |
| 마을 | 넓게 탐험할 수 있는 맵과 가까운 줌. 첫 화면에 전체 맵이 보일 필요는 없다. 각 과목의 집 입구로 이동해 들어가는 흐름 |
| 화면과 조작 | 태블릿 가로 화면 우선. 화면에 터치 방향키와 들어가기 버튼 표시 |
| 그래픽 | HTML5 Canvas와 바닐라 JavaScript 또는 Phaser.js. 현재 구현은 바닐라 JavaScript. 16×16 타일과 32×32 캐릭터. 외부 이미지 파일을 로드하지 않고 Canvas에서 픽셀 데이터로 그림. `imageSmoothingEnabled = false` 필수 |
| 캐릭터 | 세밀한 여자 탐험가. 대기와 이동 애니메이션. 헤어스타일·얼굴·복장을 나중에 바꿀 수 있는 구성 |
| 꾸미기 | 헤어스타일과 복장을 다양하게 제공. 앞머리가 눈을 가리는 스타일은 하나만 두고, 나머지는 양쪽 눈이 보이게 그림 |
| 보상 | 별을 모으면 꾸미기 아이템을 해금하는 흐름 |
| 제작 도구 | [Pixelbolt](https://github.com/skulitom/Pixelbolt)로 마을과 캐릭터를 새로 그림. 참고용으로 인터넷의 실제 헤어스타일 시안도 검토함 |

## 현재 구현

- 국어·영어·수학의 집에서는 `questions/`(과목별 60문항, 총 180문항)에서 미출제 문제를 랜덤으로 5개씩 뽑아 출제하며, 한 번 출제된 문제는 `siyoon-learn-used-questions:<houseId>`에 저장되어 다시 출제되지 않는다. 정답을 맞힌 문제는 `siyoon-learn-solved-questions:<houseId>`에 기록된다.
- 세 집을 처음 완료할 때마다 별을 하나 얻는다. 같은 집을 다시 풀어도 별이 중복 지급되지 않는다. 별은 총 3개이며, 아이템을 선택해도 차감되지 않는다.
- 마을 남서쪽에 **시윤이의 집**(`assets/house-home.png`, `(162, 290)`)이 있으며, 집(공부 집 3채 + 시윤이의 집) 앞에서는 문이 열리고 빛나는 출입구로 걸어 들어가고 걸어 나오는 애니메이션 + 원형 아이리스 화면 전환이 재생된다.
- **시윤이의 집 내부**(`280×196` 걸어 다닐 수 있는 실내 방): 왼쪽 **옷장**에서 머리·복장·안경을 꾸밀 수 있고(`방으로` 복귀), 오른쪽 **복습 책상**에서 지금까지 푼 문제를 과목별 카드(정답·풀이 펼치기)와 랜덤 5문제 **복습 퀴즈**(별·미출제 기록에 영향 없음)로 다시 복습할 수 있다. 아래쪽 **현관문**이나 상단 `마을로 나가기` 버튼으로 마을로 돌아간다.
- 기본 조합은 양갈래(`braids`) + 민트 탐험복(`explorer`) + 안경 없음(`none`)이다. 옷장에서 헤어스타일 16종·복장 12벌·안경 6종(안경 없음 + 5종)을 독립적으로 고를 수 있어 **총 1,152가지 조합**을 지원하며, `옆 앞머리 단발` 한 가지에서만 정면의 한쪽 눈을 가린다.
- 누적 별 1·2·3개에서 단계별로 머리·복장·안경이 자동으로 열린다. 별 3개에서 전체 아이템을 사용할 수 있다. 잠긴 카드에는 필요한 남은 별 수가 표시되고 미리보기는 볼 수 있다. 정확한 아이템별 기준은 `game.mjs`의 `catalog`를 확인한다.
- 고른 모습은 `128×128` 고해상도 치비 도트 페이퍼돌 합성(`hair-back → body → hair-front → glasses → hair-over`, 양갈래 기본 헤어는 `outfit-*.png` 직접 사용 후 `glasses → hair-braids-over` 순으로 합성)으로 마을 캐릭터·실내 방·하단 말풍선·교실·옷장 미리보기에 반영된다. 걷기 방향이 `explorer` + 13종 준비 헤어(`HAIR_4DIR_IDS`) 조합일 때는 `384×384` 3×3 시트(`walk-explorer-braids.png`, `walk-body-explorer.png`)와 뒷·옆 헤어(`hair-*-{up,side}.png`)·측면 안경(`glasses-*-side.png`)으로 상/하/좌/우 4방향 페이퍼돌 걷기와 발밑 흙먼지·대기 눈 깜빡임을 렌더링하며, 미생성 조합(`crown`·`halfup`·`curls` 및 나머지 11벌 복장)은 기존 걷기 바운스/숨쉬기/틸트·좌우 반전 폴백으로 동작한다. 에셋 로딩 전 폴백으로 32×32 픽셀 프레임이 유지된다.
- 별과 착용 선택은 같은 브라우저의 `localStorage`에 저장된다. 집별 별 키는 `siyoon-learn-star:<houseId>`, 착용 키는 `siyoon-learn-wardrobe`다.
- 맵 카메라가 플레이어를 따라가며 줌은 현재 1.55다. `PIXEL_SCALE = 2` 고해상도 마을 캔버스(`1408×880`)와 3차 베지어·픽셀 SDF 도트 길/광장·Y-정렬 렌더링을 사용하며, 키보드 방향키와 화면 방향키, 집 입구 근처 들어가기 버튼으로 이용할 수 있다.

## 파일 안내

| 파일 | 역할 |
| --- | --- |
| `index.html`, `style.css` | 풀스크린 마을·집 HUD(`마을로 나가기`), 방향키, 문제 풀이, 옷장(`헤어`·`복장`·`안경` 탭), 복습 노트(`#review`) UI와 반응형 레이아웃 |
| `game.mjs` | 입력, 마을↔집 문 출입·아이리스 전환, 카메라 업데이트, `PIXEL_SCALE = 2` 화면 렌더링, 180문항 랜덤 퀴즈·복습 노트·복습 퀴즈, 별 저장, 옷장 해금(`catalog`)과 착용 |
| `learning.mjs` | 과목별 문제, 집 및 시윤이의 집(`homeHouse`) 위치·실내 방(`homeRoom`), 맵 경계, 충돌·카메라·복습 문제 수집·추출 함수 |
| `art.mjs` | `/assets/*.png` 프리로드, `128×128` 캐릭터 페이퍼돌(`hair-over` 포함)·4방향 페이퍼돌 걷기(`WALK_BODY_OUTFITS`, `HAIR_4DIR_IDS`), 2× 픽셀 SDF 도트 마을 지형·열린 문/아이리스 전환·실내 방(`buildHomeRoom`, `drawHomeScene`)·Y-정렬 렌더링 |
| `assets/*.png` | 고해상도 치비 도트 투명 PNG 122개 (복장 12, 분리 바디 12, 4방향 걷기 시트 2, 헤어 15종 앞/뒤 30 + `hair-braids-front` 1 + 안경 위 앞머리 16 + 뒷·옆 헤어 26, 안경 정면 5 + 측면 5, 집 4(`house-home` 포함), 나무·꽃덤불·표지판 4, 시윤이의 집 실내 배경·가구 5(`room-{home-bg,wardrobe,desk,bed,plant}`)) |
| `character-sprites.mjs` | 32×32 파스텔 SD 기본 캐릭터(20프레임) 픽셀 그리드 및 폴백 팔레트 |
| `docs/references/` | 고해상도 치비 도트 목표 스타일(`style-reference.png`) 및 시윤이 메인 시안(`siyoon-hires-hero.jpg`) |
| `tools/draw-pixelbolt.mjs` | Pixelbolt 레시피 작성과 빌드. 마을·교실·캐릭터 프레임 생성 |
| `tools/wardrobe-recipes.mjs` | 머리 앞·뒤 레이어와 복장 레시피 |
| `pixelbolt-art.mjs` | 빌드된 픽셀 데이터. 레시피를 수정하고 다시 생성한다 |
| `serve.mjs`, `game.test.mjs` | 개발용 HTTP 서버(`/assets/*.png`, `/questions/*.json` 정적 서빙 포함)와 핵심 기능 테스트 |

## 실행과 확인

Node.js로 프로젝트 루트에서 실행한다. 게임 실행에는 npm 의존성 설치나 Pixelbolt 설치가 필요 없다.

```sh
npm start
npm test
```

서버 기본 포트는 3000이다. 브라우저에서 실행한 뒤 터치 방향키로 집에 들어가 문제를 풀고, 별 0·1·2·3개에서 옷장이 단계별로 열리는지 확인한다. 새 머리와 옷을 착용해 걸어보고, 새로고침 뒤에도 선택이 유지되는지 확인한다. 기존 검증에는 태블릿 가로 화면, 세 과목 15문제, 오답 힌트, 별 중복 방지, 옷장 착용과 저장을 포함했다. 당시의 브라우저 검증 스크립트는 임시 파일이었고 프로젝트 자동화는 `npm test`에 포함된 테스트다.

그래픽을 수정할 때는 Pixelbolt 체크아웃을 따로 준비한다. 마지막 빌드에 사용한 리비전은 `aecea42130b678f9d796f49632a09adac3aeaaa8`이다. 필요하면 마지막 인수에 Pixelbolt Studio에서 열 레시피를 출력할 디렉터리를 지정한다.

```sh
node tools/draw-pixelbolt.mjs /path/to/Pixelbolt
node tools/draw-pixelbolt.mjs /path/to/Pixelbolt /tmp/siyoon-pixelbolt-recipes
```

클라우드 시안은 `/workspace/generated_images`에 있다. 최신 복장 비교는 `pixelbolt-outfits-12.png`, 추가 헤어는 `pixelbolt-hairstyles-new.png`, 옷장 화면은 `pixelbolt-wardrobe-unlock.png`다. 그래픽 빌드 소스는 위 프로젝트 파일에 포함된다.

## 최근 진행 현황 및 다음 작업 (2026-12-04 업데이트)

### 완료된 1단계 작업 (2026-12-02)
- **메인 화면 풀스크린 리디자인** (`index.html`, `style.css`, `game.mjs`, `learning.mjs`): 태블릿 가로(`1180×820`) 풀스크린 마을 맵 + 반투명 파스텔 플로팅 HUD(상단 타이틀·과목별 별 뱃지·옷장 버튼, 하단 둥근 방향키·캐릭터 말풍선·골드 `들어가기` 버튼) 적용. 카메라 중심을 `0.58`로 조정.
- **기본 캐릭터 32×32 코지 도트 개선** (`character-sprites.mjs`, `art.mjs`): 동물의 숲·스타듀밸리 풍 코코아 플럼 외곽선 및 파스텔 민트 탐험복 20프레임 폴백 적용.
- **고해상도 치비 도트 목표 시안 확정**: [style-reference.png](docs/references/style-reference.png) 및 정면 시안 [siyoon-hires-hero.jpg](docs/references/siyoon-hires-hero.jpg) 저장.

### 완료된 2단계 작업 (2026-12-03, 옵션 B 캐릭터 + 마을 배경 고해상도 완성)
- **고해상도 치비 도트 캐릭터 시스템 (`128×128`, 총 1,152가지 조합)**:
  - 복장 12종 투명 PNG(`assets/outfit-*.png`) 및 양갈래 제거 바디 12종(`assets/body-*.png`) 구축.
  - 헤어 16종 완성: 기본 양갈래(`braids`)는 `outfit-*.png` 직접 사용, 나머지 15종은 `assets/hair-*-{front,back}.png`(30개) 페이퍼돌 레이어(`hair-back → body → hair-front → glasses`)로 합성. `옆 앞머리 단발(bob)`만 한쪽 눈을 가리고 나머지 15종은 양쪽 눈이 모두 보이게 제작.
  - 안경 6종 추가: 안경 없음(`none`) + 도트 오버레이 5종(`assets/glasses-{round,pink,gold,mint,star}.png`), 옷장에 `안경` 탭 추가 및 `siyoon-learn-wardrobe` `localStorage` 저장.
- **고해상도 마을 배경 & Y-정렬 렌더링** (`serve.mjs`, `art.mjs`, `game.mjs`):
  - 과목별 집 3채(`assets/house-{korean,english,math}.png`), 나무 2종(`tree-green.png`, `tree-peach.png`), 꽃덤불(`bush-flowers.png`), 표지판(`signpost.png`) 추출 및 배치.
  - `PIXEL_SCALE = 2` 적용(`1408×880` 파스텔 지형 캔버스), 집·소품·캐릭터 Y-정렬 렌더링, 걷기 바운스/숨쉬기/틸트 애니메이션, `serve.mjs` `/assets/*.png` 정적 서빙 추가.
- **마을 길·잔디 지형 도트 리뉴얼** (`art.mjs`):
  - 3차 베지어 곡선 + `smin` 합류부 기반 `704×440`→`1408×880` 2× 픽셀 SDF 도트 지형 구축 (코코아 브라운 길 테두리, 풀잎 그림자 림, 2×2 Bayer 잔디 패치 디더링).
  - 중앙 조약돌 메달리온·12돌 테두리 광장, 집 앞 맞이돌, 길 방향별 곡선 픽셀 디딤돌 4종, 길가 클로버·작은 꽃 포인트 추가 및 소품 여백 조정.
- **안경·목 정렬 및 앞머리 위 레이어 보강** (`art.mjs`, `assets/`):
  - 15종 헤어 눈·턱 기준 좌표 정렬, 턱선 보호 컷 및 12종 바디(`assets/body-*.png`) 목 옆 잔여 흰 구멍 정리, 안경 5종 높이(`y=34..44`) 보정으로 볼 터치·입 노출.
  - 16종 앞머리·옆머리 오버레이(`assets/hair-*-over.png`) 추가 및 `glasses` 위 합성 적용(`옆 앞머리 단발`의 왼쪽 앞머리가 안경알 위로 자연스럽게 내려오도록 처리).

### 완료된 3단계 작업 (2026-12-03 ~ 12-04, 180문항 랜덤·4방향 걷기·시윤이의 집)
- **180문항 랜덤·비중복 출제 연동** (`learning.mjs`, `serve.mjs`, `game.mjs`, `game.test.mjs`):
  - `questions/*.json`(과목별 60문제, 총 180문제)을 `serve.mjs`에서 서빙하고 미출제 문제 중 랜덤 5문제씩 출제(`drawQuizQuestions`).
  - 출제 이력을 `siyoon-learn-used-questions:<houseId>`에 저장해 중복 출제를 방지하고, 정답 풀이 설명·남은 새 문제 수·전체 완료 후 초기화 옵션을 추가.
- **기본 시윤이 4방향 걷기 시트 & 13종 헤어·측면 안경 1단계** (`assets/walk-explorer-braids.png`, `assets/walk-body-explorer.png`, `assets/hair-*-{up,side}.png`, `assets/glasses-*-side.png`, `art.mjs`):
  - `384×384` 3×3 걷기 시트와 13종 헤어(`HAIR_4DIR_IDS`) 뒷·옆모습, 측면 안경 5종, 발밑 흙먼지(`updateAndDrawFootPuffs`)·대기 눈 깜빡임(`drawEyeBlink`)·미생성 조합 폴백 연결.
- **시윤이의 집, 문 출입 애니메이션, 실내 복습 & 옷장 꾸미기** (`assets/house-home.png`, `learning.mjs`, `art.mjs`, `index.html`, `style.css`, `game.mjs`):
  - 마을 남서쪽 `(162, 290)`에 민트 지붕·하트 문패의 `시윤이의 집` 추가 및 길·앞마당 소품 재배치.
  - 공부 집 3채와 시윤이의 집 입장·퇴장 시 문이 열리고 빛나는 출입구로 걸어 들어가고 걸어 나오는 애니메이션 + 원형 아이리스 화면 전환(`drawIrisTransition`) 구현.
  - `280×196` 걸어 다닐 수 있는 시윤이의 집 실내(`buildHomeRoom`, `drawHomeScene`, 별 장식 선반·옷장·거울·복습 책상·침대·화분)를 마을 지도와 동일한 고해상도 16비트 코지 도트 에셋 5종(`room-home-bg.png`, `room-wardrobe.png`, `room-desk.png`, `room-bed.png`, `room-plant.png`)과 바닥 그림자·Y-정렬로 업그레이드(로딩 전 프로시저럴 폴백 유지).
  - 집 안 **옷장**에서 헤어·복장·안경 꾸미기, **복습 책상**(`#review`)에서 `siyoon-learn-solved-questions:<houseId>`에 저장된 푼 문제를 과목별 카드(정답·풀이 보기)와 랜덤 5문제 **복습 퀴즈**로 다시 풀기 지원.
- **검증 현황**: `npm test` **9/9 통과**, 태블릿 가로(`1180×820`) Playwright E2E로 4방향 걷기·문 출입·시윤이의 집 고해상도 실내 이동·옷장/안경 착용·복습 노트/복습 퀴즈 완료·마을 복귀 및 122개 PNG/180문항 로드(오류 0건) 확인.

### 다음 추천 작업
1. **나머지 4방향 에셋 생성으로 1,152조합 완성 (할당량 초기화 후)**:
   - ① 나머지 헤어 3종(`crown`, `halfup`, `curls`) 뒷·옆 3×2 시트 1장을 생성·슬라이싱해 `assets/hair-*-{up,side}.png`를 추가하고 `art.mjs`의 `HAIR_4DIR_IDS`에 편입.
   - ② 나머지 11벌 복장(`raincoat`~`space`) 숏헤어 3×3 걷기 바디(`assets/walk-body-<outfit>.png`)를 생성해 `art.mjs`의 `WALK_BODY_OUTFITS`에 추가.
2. **교실 퀴즈(`#room`) 및 옷장(`#wardrobe`) 모달 UI 파스텔 리뉴얼**: 복습 노트(`#review`)와 동일한 크림·우드 톤으로 통일.

## 아트 에셋 제작 규칙 (다른 에이전트 작업 시 필수 준수)

새 배경·가구·소품·캐릭터 에셋을 추가할 때는 마을 지도와 실내 방의 퀄리티 편차가 생기지 않도록 아래 규칙을 반드시 따른다.

1. **레퍼런스 이미지 첨부 고정**:
   - 이미지 생성 시 반드시 기존 기준 에셋을 레퍼런스로 함께 전달해 색감·선 굵기·픽셀 밀도를 통일한다.
   - 기준 파일: `docs/references/style-reference.png`, `assets/house-home.png`, `assets/room-home-bg.png`, `assets/room-wardrobe.png`
2. **화풍 및 시점 통일**:
   - **스타일**: 스타듀밸리·동물의 숲 풍 16-bit/32-bit 코지 파스텔 도트 아트, 짙은 코코아 브라운 외곽선(`#4f3342` 계열), 따뜻한 파스텔 팔레트.
   - **시점**: 아이소메트릭(기울어진 3/4 시점) 금지. 반드시 **정면 탑다운 RPG 직교 시점(`straight-on front-facing orthographic top-down RPG view`)**으로 생성한다.
   - Canvas `rect()`로 임시 사각형 그래픽을 대체하는 대신 고해상도 PNG를 `assets/`에 추가하고 `art.mjs`(`VILLAGE_ASSET_IDS` 등)에 연결한다. 기존 프로시저럴 그리기는 로딩 전 폴백으로만 유지한다.
3. **이미지 생성 핵심 프롬프트 키워드**:
   - **실내/배경**: `cozy 16-bit/32-bit pastel pixel art, top-down RPG interior, straight-on orthographic front view, dark cocoa-brown pixel outlines, warm sunlit honey-oak wood floor, crisp pixel clusters, no text, no characters, no furniture`
   - **단독 가구/소품**: `single game sprite on pure solid #FFFFFF white background, straight-on front-facing top-down RPG view (NOT isometric, NOT angled), matching the exact pixel density and dark cocoa-brown outline of the reference image, no ground shadow, no text`
4. **투명 PNG 추출 규칙**:
   - 순백(`#FFFFFF`) 배경에 단독 생성한 뒤 **외곽 flood-fill + 2-pass 흰색 테두리(fringe) 제거**로 투명 PNG를 추출한다.
   - 공책·베개·눈동자처럼 **내부에 흰색 요소가 있는 스프라이트는 전체 내부 구멍 일괄 제거 금지** — 다리 사이 등 하단 영역만 선택 제거한다.
5. **시각 검증 및 재생성 기준**:
   - 반영 직후 배경+소품 합성 또는 실제 브라우저(`1180×820`) 스크린샷을 직접 확인한다.
   - 시점이 기울어졌거나 흰 테두리(halo)·구멍이 보이면 그대로 쓰지 않고 프롬프트를 보완해 **재생성**한다.
   - 최종적으로 `npm test` 전체 통과와 콘솔·네트워크 오류 0건을 확인한다.

## 후속 작업에 참고할 현재 범위

- 옷장 `안경` 탭은 추가되었으나, 눈 모양·표정 등 얼굴 부위를 바꾸는 선택 UI는 아직 없다.
- 학습 콘텐츠는 `questions/*.json` 기준 과목별 60문제(총 180문제)이며, `learning.mjs`의 기본 5문제는 오프라인/페치 실패 폴백으로 유지된다. 별은 집별 첫 완료로 지급되는 진행 보상이다.
- 별, 착용 설정, 출제·풀이 기록은 브라우저 `localStorage`에 있다. 로그인과 기기 간 게임 진행 동기화는 구현 범위에 포함되지 않았다.
- 다음 에이전트는 사용자의 다음 요청을 기준으로 작업한다. 이 문서는 별도의 기능 추가나 배포 지시가 아니다.
