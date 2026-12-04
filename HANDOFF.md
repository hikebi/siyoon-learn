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

- 국어·영어·수학의 집에 각각 문제 5개가 있다. 오답에는 힌트가 나오고, 정답을 고르면 다음 문제로 넘어갈 수 있다.
- 세 집을 처음 완료할 때마다 별을 하나 얻는다. 같은 집을 다시 풀어도 별이 중복 지급되지 않는다. 별은 총 3개이며, 아이템을 선택해도 차감되지 않는다.
- 기본 조합은 양갈래(`braids`) + 민트 탐험복(`explorer`) + 안경 없음(`none`)이다. 옷장에서 헤어스타일 16종·복장 12벌·안경 6종(안경 없음 + 5종)을 독립적으로 고를 수 있어 **총 1,152가지 조합**을 지원하며, `옆 앞머리 단발` 한 가지에서만 정면의 한쪽 눈을 가린다.
- 누적 별 1·2·3개에서 단계별로 머리·복장·안경이 자동으로 열린다. 별 3개에서 전체 아이템을 사용할 수 있다. 잠긴 카드에는 필요한 남은 별 수가 표시되고 미리보기는 볼 수 있다. 정확한 아이템별 기준은 `game.mjs`의 `catalog`를 확인한다.
- 고른 모습은 `128×128` 고해상도 치비 도트 페이퍼돌 합성(`hair-back → body → hair-front → glasses → hair-over`, 양갈래 기본 헤어는 `outfit-*.png` 직접 사용 후 `glasses → hair-braids-over` 순으로 합성)으로 마을 캐릭터·하단 말풍선·교실·옷장 미리보기에 반영된다. 걷기 방향이 `explorer` + 13종 준비 헤어(`HAIR_4DIR_IDS`) 조합일 때는 `384×384` 3×3 시트(`walk-explorer-braids.png`, `walk-body-explorer.png`)와 뒷·옆 헤어(`hair-*-{up,side}.png`)·측면 안경(`glasses-*-side.png`)으로 상/하/좌/우 4방향 페이퍼돌 걷기와 발밑 흙먼지·대기 눈 깜빡임을 렌더링하며, 미생성 조합(`crown`·`halfup`·`curls` 및 나머지 11벌 복장)은 기존 걷기 바운스/숨쉬기/틸트·좌우 반전 폴백으로 동작한다. 에셋 로딩 전 폴백으로 32×32 픽셀 프레임이 유지된다.
- 별과 착용 선택은 같은 브라우저의 `localStorage`에 저장된다. 집별 별 키는 `siyoon-learn-star:<houseId>`, 착용 키는 `siyoon-learn-wardrobe`다.
- 맵 카메라가 플레이어를 따라가며 줌은 현재 1.55다. `PIXEL_SCALE = 2` 고해상도 마을 캔버스(`1408×880`)와 3차 베지어·픽셀 SDF 도트 길/광장·Y-정렬 렌더링을 사용하며, 키보드 방향키와 화면 방향키, 집 입구 근처 들어가기 버튼으로 이용할 수 있다.

## 파일 안내

| 파일 | 역할 |
| --- | --- |
| `index.html`, `style.css` | 풀스크린 마을 HUD, 방향키, 문제 풀이, 옷장(`헤어`·`복장`·`안경` 탭) UI와 반응형 레이아웃 |
| `game.mjs` | 입력, 카메라 업데이트, `PIXEL_SCALE = 2` 화면 렌더링, 퀴즈 진행, 별 저장, 옷장 해금(`catalog`)과 착용 |
| `learning.mjs` | 과목별 문제, 집 위치, 맵 경계, 충돌과 카메라, 퀴즈 상태 함수 |
| `art.mjs` | `/assets/*.png` 프리로드, `128×128` 캐릭터 페이퍼돌(`hair-over` 포함) 및 4방향 페이퍼돌 걷기(`WALK_BODY_OUTFITS`, `HAIR_4DIR_IDS`) 합성, 2× 픽셀 SDF 도트 마을 지형·Y-정렬 씬·교실 렌더링 |
| `assets/*.png` | 고해상도 치비 도트 투명 PNG 116개 (복장 12, 분리 바디 12, 4방향 걷기 시트 2, 헤어 15종 앞/뒤 30 + `hair-braids-front` 1 + 안경 위 앞머리 16 + 뒷·옆 헤어 26, 안경 정면 5 + 측면 5, 집 3, 나무·꽃덤불·표지판 4) |
| `character-sprites.mjs` | 32×32 파스텔 SD 기본 캐릭터(20프레임) 픽셀 그리드 및 폴백 팔레트 |
| `docs/references/` | 고해상도 치비 도트 목표 스타일(`style-reference.png`) 및 시윤이 메인 시안(`siyoon-hires-hero.jpg`) |
| `tools/draw-pixelbolt.mjs` | Pixelbolt 레시피 작성과 빌드. 마을·교실·캐릭터 프레임 생성 |
| `tools/wardrobe-recipes.mjs` | 머리 앞·뒤 레이어와 복장 레시피 |
| `pixelbolt-art.mjs` | 빌드된 픽셀 데이터. 레시피를 수정하고 다시 생성한다 |
| `serve.mjs`, `game.test.mjs` | 개발용 HTTP 서버(`/assets/*.png` 정적 서빙 포함)와 핵심 기능 테스트 |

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

## 최근 진행 현황 및 다음 작업 (2026-12-03 업데이트)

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
- **검증 현황**: `npm test` 5/5 통과(`learning.mjs` 무변경), 태블릿 가로(`1180×820`) 브라우저에서 `/assets/*.png` 정상 로드·콘솔/네트워크 오류 0건·교실/옷장/마을 화면 정상 확인.

### 완료된 3단계 작업 (2026-12-04, 4방향 진짜 걷기 아키텍처 & 1단계 78조합)
- **기본 시윤이 4방향 걷기 시트 구축 & 보정** (`assets/walk-explorer-braids.png`, `art.mjs`):
  - `384×384` 3×3 걷기 시트(Down / Up / Right, Left는 `art.mjs` 좌우 반전)를 적용하고, Down 걷기 시 `Idle`을 `outfit-explorer.png` 기준(`dy=-1`)으로 교체 및 `Step B` 상체(가방·머리핀)를 `Step A`에서 이식해 깜빡임을 제거하고 `Up Idle` 등 가방을 보정했다.
- **13종 헤어·측면 안경·탐험복 4방향 페이퍼돌 1단계** (`assets/walk-body-explorer.png`, `assets/hair-*-{up,side}.png`, `assets/hair-braids-front.png`, `assets/glasses-*-side.png`, `art.mjs`):
  - 13종 헤어(`braids`, `bob`, `ponytail`, `pixie`, `tucked`, `lowtwins`, `bun`, `waves`, `doubles`, `straight`, `headband`, `sidebraid`, `bubble`) 뒷·옆모습(`hair-*-{up,side}.png`), `hair-braids-front.png`, 측면 안경 5종(`glasses-*-side.png`), 숏헤어 걷기 바디 `walk-body-explorer.png`를 생성·정렬해 `art.mjs`(`WALK_BODY_OUTFITS`, `HAIR_4DIR_IDS`)에 연결하고 발밑 흙먼지(`updateAndDrawFootPuffs`)·대기 눈 깜빡임(`drawEyeBlink`)·미생성 조합 폴백을 적용했다.
- **검증 현황**: `npm test` 6/6 통과, 태블릿 가로(`1180×820`) 브라우저에서 4방향 걷기 및 `높은 포니테일 + 민트 탐험복 + 분홍 안경` 착용 상태 콘솔/네트워크 오류 0건 확인. (이미지 생성기 429 할당량 한도로 나머지 3종 헤어 + 11벌 복장은 다음 세션 확장 대기)

### 다음 추천 작업
1. **나머지 4방향 에셋 생성으로 1,152조합 완성 (할당량 초기화 후)**:
   - ① 나머지 헤어 3종(`crown`, `halfup`, `curls`) 뒷·옆 3×2 시트 1장을 생성·슬라이싱해 `assets/hair-*-{up,side}.png`를 추가하고 `art.mjs`의 `HAIR_4DIR_IDS`에 편입.
   - ② 나머지 11벌 복장(`raincoat`~`space`) 숏헤어 3×3 걷기 바디(`assets/walk-body-<outfit>.png`)를 생성해 `art.mjs`의 `WALK_BODY_OUTFITS`에 추가.
2. **교실 퀴즈(`#room`) 및 옷장(`#wardrobe`) 모달 UI 파스텔 리뉴얼**: 풀스크린 마을과 어울리는 동물의 숲/스타듀밸리 풍 모달 디자인·인터랙션 통일.

## 후속 작업에 참고할 현재 범위

- 옷장 `안경` 탭은 추가되었으나, 눈 모양·표정 등 얼굴 부위를 바꾸는 선택 UI는 아직 없다.
- 현재 학습 콘텐츠는 집마다 고정 문제 5개다. 별은 첫 완료로 지급되는 진행 보상이다.
- 별과 착용 설정은 브라우저 저장소에 있다. 로그인과 기기 간 게임 진행 동기화는 구현 범위에 포함되지 않았다.
- 다음 에이전트는 사용자의 다음 요청을 기준으로 작업한다. 이 문서는 별도의 기능 추가나 배포 지시가 아니다.
