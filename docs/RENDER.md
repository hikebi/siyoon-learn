# Render에 게시하기

이 게임은 브라우저에서 실행되므로 Render **Static Site**로 게시한다. 별도 웹 서버나 데이터베이스는 필요 없다. Render의 정적 사이트 무료 제공 범위와 사용량 제한은 배포 시 대시보드에서 확인한다.

## Blueprint로 배포

1. 이 배포 설정이 포함된 브랜치를 GitHub에 푸시한다.
2. Render에 로그인하고 **New → Blueprint**에서 `hikebi/siyoon-learn` 저장소를 연결한다. GitHub 권한을 요청하면 이 저장소에 대한 접근을 허용한다.
3. 배포 설정이 들어 있는 브랜치를 선택한다. 저장소 루트의 `render.yaml`을 읽어 정적 사이트 `siyoon-learn`을 생성한다.
4. 설정과 요금을 확인하고 배포한다. 완료 후 Render가 표시하는 HTTPS 주소로 접속한다.

## 대시보드에서 직접 생성

**New → Static Site**에서도 같은 저장소와 브랜치를 선택해 배포할 수 있다.

| 항목 | 값 |
| --- | --- |
| Name | `siyoon-learn` (중복이면 다른 이름) |
| Root Directory | 비워 둠 (저장소 루트) |
| Build Command | `npm run build` |
| Publish Directory | `dist` |

Start Command나 환경 변수는 필요 없다. 자동 배포를 활성화하면 선택한 브랜치에 푸시할 때마다 갱신된다.

## 게시 내용과 확인

`npm run build`는 실행에 필요한 HTML·CSS·JavaScript와 `assets/`, `questions/`를 `dist/`에 복사한다. 문서·테스트·개발 도구는 게시하지 않는다. 로컬 서버 실행은 기존처럼 `npm start`, 핵심 기능 확인은 `npm test`다.

배포 완료 후 마을 화면, 캐릭터 이미지, 각 과목의 문제, 옷장, 새로고침 후 저장 유지를 확인한다. `.mjs` 요청은 JavaScript MIME 유형으로, 문제 JSON과 PNG는 정상 파일로 응답해야 한다. 없는 경로를 `index.html`로 보내는 SPA rewrite는 추가하지 않는다.

별·착용·풀이 기록은 브라우저의 `localStorage`에 저장된다. 기존 미리보기와 Render는 주소가 달라 기존 기록이 자동으로 옮겨지지 않는다. 다른 기기나 브라우저와의 진행 동기화도 제공하지 않는다. Render 주소나 사용자 도메인을 바꾸면 저장 공간 역시 달라진다.
