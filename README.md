# 정선재 (SunJae Jeong)

[홈페이지](https://jaysj0226.github.io/)에서 연구와 개발 프로젝트를 소개합니다.  
Personal website for my research and software projects.

## 내용 수정

| 바꿀 내용 | 파일 |
| --- | --- |
| 첫 화면 자기소개와 이메일 | [profile.json](_data/profile.json) |
| 학력, 연구실, 지도교수 | [education.json](_data/education.json) |
| 경력 | [experience.json](_data/experience.json) |
| 수상, 장학금 | [awards.json](_data/awards.json) |
| 프로젝트 카드와 상세 설명 | [projects.json](_data/projects.json) |
| 논문, 발표, 그래프 | [research.json](research.json) |
| 이력서 | [SunJae-Jeong-CV.pdf](SunJae-Jeong-CV.pdf) |

경력을 추가할 때는 `experience.json`의 일반 항목을 복사해 맨 앞에 붙여 넣습니다. 인턴처럼 자연어 처리와 비전 과제를 따로 적을 때만 `vision`을 붙입니다. 항목 사이에 쉼표를 넣고 `date`, `title`, `description`을 고칩니다. `ko`는 한국어, `en`은 영어입니다. 이전 연구로 접어 둘 항목에는 `"earlier": true`를 추가합니다. 각 목록에서는 파일에 적은 순서대로 나옵니다.

- 프로젝트 목록은 처음 세 건을 먼저 보여줍니다. 각 항목의 `id`는 이력서 주소와 연구 상세에서 함께 사용합니다. 예를 들어 [청마루](https://jaysj0226.github.io/#project/cheongmaru)는 `cheongmaru`로 연결합니다. 프로젝트의 `repo`는 GitHub 저장소 이름입니다. 카드 순서를 바꿔도 같은 표지가 붙습니다. `category`에는 필터에 맞게 `ai`, `iot`, `mobile` 중 하나 이상을 넣습니다.
- [프로젝트 상세](_includes/projects.html)에서 그림을 연결합니다. [수동 분무 그래프](_includes/humidity.html)는 [고정한 측정 자료](https://github.com/jaysj0226/EasyRep/tree/c6a23027ae9a72d47f74d10e0431f0fc5bc41983/report-evidence/life-science/T2_humidity)를 사용합니다. 월별 판매량 예측은 [평가 기간](_includes/forecast.html)과 [평가 코드](https://github.com/jaysj0226/Predicting-Demand-Model/blob/main/forecast/evaluation.py)를 보여 줍니다. 앱 예시는 동작을 설명하기 위해 재구성했습니다.
- 논문은 기존 형식대로 한글과 영문을 배열에 차례로 씁니다. 공유 주소에 쓰이는 `id`는 유지합니다. 공개할 수 있는 자료만 커밋합니다.
- CV는 같은 이름으로 교체하면 첫 화면과 학력란의 다운로드 링크에 함께 반영됩니다.

GitHub에서 파일을 열고 연필 아이콘을 누릅니다. 수정한 내용을 새 브랜치에 커밋한 뒤 PR을 열고 `Project checks`가 통과하면 `main`에 병합합니다. 배포 상태는 [Actions](https://github.com/jaysj0226/jaysj0226.github.io/actions)에서 확인할 수 있습니다.

## 화면과 동작

- [index.html](index.html)에서 섹션 순서를 정하고, [\_includes](_includes)에서 각 섹션의 HTML을 수정합니다. 경력과 수상은 `timeline.html`을 함께 씁니다.
- [css](css)에는 공통 스타일과 홈, 프로젝트, 프로필, 연구 화면의 스타일이 있습니다.
- [js](js)의 `main.js`가 메뉴, 언어, 야간 모드를 관리합니다. 프로젝트와 연구의 공통 주소 및 복사 동작은 `dialogs.js`, 프로젝트 필터와 상세 창은 `projects.js`, 논문 링크와 본문과 그래프는 `research.js`와 `papers.js`에 있습니다.
- 게코는 `gecko.js`, 배경과 마우스와 터치 반응은 `landscape.js`, 카드 표지는 `covers.js`에서 그립니다.

GitHub Pages가 배포할 때 Jekyll로 페이지를 조립합니다. 로컬에서 미리 보려면 Jekyll이 설치된 환경에서 저장소 최상위 폴더로 이동해 `jekyll serve`를 실행하고 [로컬 페이지](http://localhost:4000/)를 엽니다.

## 밤하늘

야간 모드에서 게코 아래의 **공주 밤하늘**을 누르면 지도가 열립니다. 관측지가 낮이면 다음 저녁 하늘을 먼저 보여 줍니다. **지금**을 누르면 현재 시각으로 돌아오고, 슬라이더로 24시간 뒤까지 볼 수 있습니다. 배경은 달이나 밝은 행성 주변을 확대한 그림입니다. 지도는 머리 위를 중심으로 지평선까지 보여 줍니다.

**내 위치 사용**을 누를 때만 브라우저에 위치를 요청합니다. 위도와 경도는 소수점 한 자리로 반올림해 현재 페이지에서만 사용합니다. 도시를 고르거나 페이지를 새로 열면 이전 좌표가 남지 않습니다. 도시 목록과 시간대는 [sky.js](js/sky.js)에서 수정합니다.

- [ephemeris.js](js/ephemeris.js)에서 [Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy)로 달의 위상과 밝은 면의 방향, 천체의 고도와 방위각을 계산합니다. 별도 API 키는 필요 없습니다.
- [stars.js](js/stars.js)는 [d3-celestial](https://github.com/ofrohn/d3-celestial)의 별 1,042개와 별자리 88개의 연결선을 담고 있습니다. [sky-art.js](js/sky-art.js)에서 배경과 지도를 그립니다.
- 행성의 맨눈 관측 가능성은 밝기, 지평선 위 높이, 태양과의 각거리와 하늘 밝기로 추정합니다. 실제 구름, 주변 조명, 건물과 산의 높이는 반영하지 않습니다.
