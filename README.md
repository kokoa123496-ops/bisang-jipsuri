# 비상집수리

[운영 홈페이지](https://bisang-jipsuri.pages.dev/)와 [욕실 안전바 설치 사례](https://bisang-jipsuri.pages.dev/safety-bar)

## 피클에게 새 사례를 맡길 때

[업데이트 지시서](AGENTS.md)를 먼저 읽게 하고 공개 가능한 현장 사진, 지역, 실제 작업 내용을 함께 주세요. 다음 문장을 복사해 쓸 수 있습니다.

> AGENTS.md를 읽고 이번 현장을 시공 사례 맨 앞에 추가해 줘. 지역은 [시, 구, 동], 작업은 [설치 또는 교체한 것], 현장 설명은 [실제로 한 작업과 확인 결과]야. 첨부한 사진을 쓰고 기존 사례와 디자인은 유지해 줘. 빌드와 검사를 마치고 변경한 파일과 미리보기를 보여줘.

바로 게시하려면 마지막 문장에 “검사 통과 후 main에 올리고 실제 주소에서 새 사례가 보이는지 확인해 줘”를 덧붙이세요. 작업 인원, 시간과 사용한 제품은 알고 있는 경우만 적으면 됩니다.

## 저장소 구조

최상위 HTML, WebP 사진과 `assets/`가 사이트 파일입니다. Cloudflare Pages의 기존 주소를 유지합니다. 사이트를 열 때 서버 프로그램이나 데이터베이스가 필요 없습니다.

| 수정할 내용 | 원본 |
| --- | --- |
| 현장 사진과 설명 | `case-아이디.webp`와 [site/cases.json](site/cases.json) |
| 상호, 출장 지역, 시공 안내와 질문 | [site/content.mjs](site/content.mjs) |
| 화면 구성, 대표 사진, 문의 항목 | [site/sections.mjs](site/sections.mjs) |
| 그림, 레이아웃, 동작 | `site/icons.mjs`, `assets/site.css`, `assets/site.js` |
| 검색 정보, 사이트맵 | [site/search.mjs](site/search.mjs) |

## 생성과 검사

Node.js 22 이상에서 저장소 최상위 폴더를 기준으로 실행합니다. 별도 패키지 설치는 없습니다.

```sh
node site/build.mjs
node site/build.mjs --check
node --check assets/site.js
node --test site/test.mjs
```

`index.html`을 브라우저에서 열면 배포 전에 확인할 수 있습니다.

## 실제 게시

현재 운영 사이트는 Cloudflare Pages 직접 업로드 방식입니다. GitHub에 푸시한 뒤 [피클의 게시 절차](AGENTS.md)에 따라 `node site/prepare.mjs`로 만든 폴더만 기존 프로젝트에 올리세요. 게시된 다음에는 `node site/build.mjs --live`로 운영 사이트와 대조합니다. 이 명령은 공개 페이지를 읽기만 합니다.

글꼴은 Pretendard Variable을 줄인 Bisang Sans입니다. 포함되지 않은 글자는 기기의 한글 글꼴을 사용합니다. [글꼴 라이선스](assets/Pretendard-LICENSE.txt)
