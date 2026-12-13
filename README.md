# 정선재 · SunJae Jeong

[홈페이지](https://jaysj0226.github.io/)에서 연구와 개발 프로젝트를 소개합니다.  
Personal website for my research and software projects.

## 내용 수정

| 바꿀 내용 | 파일 |
| --- | --- |
| 첫 화면 인사말, 자기소개, 이메일 | [profile.json](_data/profile.json) |
| 학력, 연구실, 지도교수 | [education.json](_data/education.json) |
| 경력 | [experience.json](_data/experience.json) |
| 수상, 장학금 | [awards.json](_data/awards.json) |
| 프로젝트 카드와 상세 설명 | [projects.json](_data/projects.json) |
| 논문, 발표, 그래프 | [research.json](research.json) |
| 이력서 | [SunJae-Jeong-CV.pdf](SunJae-Jeong-CV.pdf) |

경력을 추가할 땐 `experience.json`에서 첫 번째 항목을 복사해 맨 앞에 붙여 넣습니다. 항목 사이에 쉼표를 넣고 `date`, `title`, `description`을 고칩니다. `ko`는 한국어, `en`은 영어입니다. 화면에는 파일에 적은 순서대로 나옵니다.

- 프로젝트의 `repo`는 GitHub 저장소 이름입니다. 카드 순서를 바꿔도 같은 표지가 붙습니다. `category`에는 필터에 맞게 `ai`, `iot`, `mobile` 중 하나 이상을 넣습니다.
- 논문은 기존 형식대로 한글과 영문을 배열에 차례로 씁니다. 공유 주소에 쓰이는 `id`는 유지합니다. 공개할 수 있는 자료만 커밋합니다.
- CV는 같은 이름으로 교체하면 첫 화면과 학력란의 다운로드 링크에 함께 반영됩니다.

GitHub에서 파일을 열고 연필 아이콘을 누릅니다. 수정한 내용을 새 브랜치에 커밋한 뒤 PR을 열고 `Project checks`가 통과하면 `main`에 병합합니다. 배포 상태는 [Actions](https://github.com/jaysj0226/jaysj0226.github.io/actions)에서 확인할 수 있습니다.

## 화면과 동작

- [index.html](index.html)에서 섹션 순서를 정하고, [\_includes](_includes)에서 각 섹션의 HTML을 수정합니다. 경력과 수상은 `timeline.html`을 함께 씁니다.
- [css](css)에는 공통 스타일과 홈, 프로젝트, 프로필, 연구 화면의 스타일이 있습니다.
- [js](js)의 `main.js`가 메뉴, 언어, 야간 모드를 관리합니다. 프로젝트 필터와 상세 창은 `projects.js`, 논문 링크와 본문·그래프는 `research.js`와 `papers.js`에 있습니다.
- 게코는 `gecko.js`, 배경과 마우스·터치 반응은 `landscape.js`, 카드 표지는 `covers.js`에서 그립니다.

GitHub Pages가 배포할 때 Jekyll로 페이지를 조립합니다. 로컬에서 미리 보려면 Jekyll이 설치된 환경에서 저장소 최상위 폴더로 이동해 `jekyll serve`를 실행하고 [로컬 페이지](http://localhost:4000/)를 엽니다.
