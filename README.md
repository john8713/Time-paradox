# TIME PARADOX · 타임 패러독스

![타임 패러독스 타이틀 아트](portal.png)

22세기에서 출발해 과거로 이동하고, 지역에 영향력을 투자해 미래를 바꾸는 2~4인 전략 보드게임입니다. 8라운드가 끝나면 지역과 시대 지배, 목표와 업적 점수를 합산해 승자를 가립니다.

## 플레이 방법

- **AI 대전**에서 컴퓨터 상대를 1~3명 선택합니다.
- **함께 플레이**에서는 2~4명이 한 기기를 돌려 가며 플레이합니다. 차례가 바뀌면 기기를 넘기고 본인이 ‘내 화면 열기’를 누르세요. 원격 네트워크 대전은 지원하지 않습니다.
- 처음에는 중앙에서 인접한 지역으로 이동하고, 남은 1 AP로 토큰을 투자해 보세요. 한 시대에서 지역 3곳을 점령하면 시대를 지배합니다.
- 규칙은 게임 안의 **게임 가이드**와 [원본 설정집 PDF](book.pdf)에서 볼 수 있습니다. 카드 도감에 실물 카드 144장이 수록되어 있습니다.

## 실행과 저장

저장소를 내려받고 압축을 푼 뒤 같은 폴더에 파일을 모두 둔 상태로 `index.html`을 브라우저에서 여세요. 별도 설치와 빌드가 필요 없습니다. 마지막 한 판은 브라우저의 로컬 저장소를 사용할 수 있을 때 자동으로 저장됩니다. 기기와 브라우저, 접속 주소가 달라지면 저장 기록이 공유되지 않습니다.

## GitHub Pages로 실행하기

1. [GitHub 파일 업로드 안내](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)를 따라 압축을 푼 파일 전체를 저장소 최상위에 올리고 커밋합니다. 저장소 첫 화면에 `index.html`이 보여야 합니다.
2. 저장소의 **Settings → Pages → Build and deployment**에서 **Source**를 **Deploy from a branch**로 선택합니다.
3. 파일을 올린 브랜치(예: `main`)와 **/ (root)** 를 선택하고 **Save**를 누릅니다.
4. 배포가 끝나면 **Settings → Pages**에 표시된 사이트 주소로 접속합니다. [GitHub Pages 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

공개 사이트에서는 게임과 함께 포함된 그림, 소스 코드, 설정집도 방문자가 열람할 수 있습니다.

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 게임 시작 페이지 |
| `style.css` | 화면 구성과 반응형 스타일 |
| `data.js` | 시대 이름과 카드 데이터 |
| `engine.js` | 게임 규칙, AI 판단, 결산 |
| `ui.js` | 화면, 조작, 효과음, 저장 |
| `art.js` | 카드, 타일, 보드 등 이미지 185개 |
| `portal.png` | 타이틀 배경 |
| `book.pdf` | 한국어 설정집과 인쇄 키트 |
