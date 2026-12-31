# 비상집수리 홈페이지 관리 지시서

피클을 비롯한 작업자는 이 문서를 먼저 읽는다. 홈페이지 주소는 https://bisang-jipsuri.pages.dev/ 이고 저장소는 `kokoa123496-ops/bisang-jipsuri`다. `main`은 운영 배포에 사용하는 브랜치다. 작업이 끝났다는 판단은 공개 주소에서 변경을 확인한 뒤에 한다.

Cloudflare Pages 프로젝트는 `bisang-jipsuri`다. **직접 업로드 방식이므로 GitHub에 푸시해도 고객이 보는 화면은 그대로다. 게시 요청이 있으면 아래 Cloudflare 배포까지 진행한다.**

## 매일 시공 사례를 추가할 때

1. `git status -sb`와 `git remote -v`로 저장소와 작업 상태를 확인한다. 다른 사람이 작업 중인 내용은 보존한다. 깨끗한 작업 폴더에서 `git pull --ff-only origin main`으로 최신 자료를 받는다.
2. 사용자가 공개하도록 제공한 실제 현장 사진과 설명을 확인한다. 이전에 올린 현장인지 `site/cases.json`과 기존 사진을 대조한다. 사진, 지역, 작업 내용 중 빠진 필수 정보만 질문한다. 날짜마다 자동으로 사례를 만들지 않는다.
3. 공개용 사진은 위치 정보와 EXIF를 제거한 정지 WebP로 준비한다. 번호판, 얼굴, 호수, 주소 스티커, 서류가 보이지 않도록 확인한다. 사진은 원본 비율을 존중하고 대표 화면에서는 가운데가 잘릴 수 있으니 확인한다. 새 파일은 저장소 최상위에 `case-아이디.webp`로 둔다. 소문자 영문, 숫자, 하이픈으로 고유한 아이디를 정한다. 이전 파일을 덮어쓰지 않는다.
4. `site/cases.json` 배열 맨 앞에 한 건을 넣는다. 이 순서가 홈의 시공 사례와 해당 분야의 첫 사진에 반영된다. 홈 상단 대표 사진 다섯 장은 `site/sections.mjs`의 `featured`에서 별도로 관리한다. 사용자가 요청하지 않으면 유지한다.
5. `node site/build.mjs`로 다시 생성한다. 폴더를 바꾸거나 파일을 수동으로 복제하지 않는다. 생성된 HTML, 사이트맵, robots.txt, llms.txt는 직접 편집하지 않는다.
6. `node site/build.mjs --check`, `node --test site/test.mjs`, `node --check assets/site.js`를 실행한다. `index.html`을 열어 PC와 휴대폰 크기에서 새 카드, 사진 확대, 분야별 링크, 전화번호, 문자 초안을 확인한다. 테스트 중 실제 전화와 문자를 보내지 않는다.
7. 사용자의 게시 지시 범위에서만 커밋하고 푸시한다. 시안만 요청한 경우 로컬에서 멈춘다. 아래 목록대로 변경분을 검토한 뒤 일반 푸시한다. 동시 작업이 감지되면 최신 커밋과 사례를 비교하고 중복 없이 다시 생성한다. 강제 푸시나 다른 사람의 작업 삭제는 하지 않는다.
8. 배포 후 `node site/build.mjs --live`로 검증한다. 홈, 해당 분야 상세 주소, 새 사진, 사이트맵의 적용을 확인한 뒤 커밋 링크와 고객이 열어 볼 주소를 보고한다. GitHub 반영과 실제 운영 반영을 구분한다.

## 한 건의 형식

아래는 이미 등록된 실제 사례다. 형식만 참고하고 같은 사례를 다시 올리지 않는다.

```json
{
  "slug": "safety-bar",
  "id": "bath-bar-mokdong",
  "area": "서울 양천구 목동",
  "title": "욕실 입구와 변기 옆 안전바 설치",
  "note": "화장실 입구 스위치 옆과 변기 옆에 일자형 손잡이를 하나씩 세로로 달았습니다. 휴지걸이와 선반은 옮기지 않고 손이 닿는 자리를 찾았습니다.",
  "alt": "목동 욕실에서 문과 선반 사이 타일 벽에 세로로 단 흰색 안전손잡이"
}
```

- `id`에는 `case-`와 `.webp`를 붙이지 않는다. 위 예시의 실제 파일은 `case-bath-bar-mokdong.webp`다. 공개 주소는 `/safety-bar#bath-bar-mokdong`이다. 기존 id는 외부 링크에도 쓰이므로 유지한다.
- `area`에는 구나 동까지 적는다. 아파트 동호수, 정확한 주소, 고객 이름, 연락처를 공개하지 않는다.
- `title`에는 무엇을 어디에 설치하거나 고쳤는지 짧게 적는다. `note`는 현장의 불편, 살린 부분, 교체한 부분과 확인 결과 중 실제로 확인한 내용을 두세 문장으로 쓴다. `alt`는 사진을 못 보는 사람도 물건과 위치를 떠올리게 한 문장으로 쓴다.
- `work`는 선택 사항이다. 실제로 알려 준 인원과 시간만 적는다. 정보가 없으면 필드를 뺀다. 가격, 날짜, 보증, 고객 후기, 자격, 순위, 효과를 추측하지 않는다. 새 지역 사례가 생겼다고 출장 범위를 임의로 확대하지 않는다.
- 기본 단위는 한 현장에 대표 사진 한 장이다. 같은 현장의 다른 각도를 별도 작업으로 부풀리지 않는다. 여러 장을 함께 게시해야 하면 기존 id를 살려 갤러리 구조와 검사를 먼저 확장한다.
- 일반 텍스트만 쓴다. HTML, 키워드 반복, 과장 문구, 표시용 가운뎃점을 쓰지 않는다. 사진과 무관한 지역명을 끼워 넣지 않는다.

| 시공 내용 | slug | 생성되는 파일 |
| --- | --- | --- |
| 욕실 또는 거실 안전바 | `safety-bar` | `safety-bar.html` |
| 주방 후드, 욕실 환풍기 | `kitchen-hood` | `kitchen-hood.html` |
| 싱크볼, 수전 | `sink-bowl` | `sink-bowl.html` |
| 문턱 제거, 바닥 미장 | `threshold-floor` | `threshold-floor.html` |
| 계단 손잡이, 논슬립 | `stair-rail` | `stair-rail.html` |
| 데크, 방부목 계단 | `deck-repair` | `deck-repair.html` |
| 주차장 볼라드 | `bollard` | `bollard.html` |

## 커밋과 복구

- 사례 한 건의 일반적인 변경 대상은 새 WebP, `site/cases.json`, `index.html`, 해당 상세 HTML, `sitemap.xml`이다. `git add`는 확인한 파일만 지정한다. `git diff --cached --stat`와 `git diff --cached --check`로 검사한다. 사진과 생성 파일을 같은 커밋에 담는다. 커밋 제목은 실제 지역과 작업이 드러나게 쓴다.
- 공개 저장소다. 임시 사진, 대화 전문, 개인 계정, 토큰, 쿠키, 설정 비밀, 로그, 백업 폴더를 커밋하지 않는다. 작업 중간 자료는 저장소 바깥에 둔다.
- 운영 게시가 승인된 작업은 `git push origin main`으로 올린다. `git status -sb`가 깨끗하고 `git rev-parse HEAD`와 `git ls-remote origin refs/heads/main`의 커밋이 같은지 확인한 뒤 아래 절차로 업로드한다.
- 게시 오류가 생기면 먼저 원인과 영향을 확인한다. 복구가 승인되면 Cloudflare Pages의 직전 정상 운영 배포로 복구하고 GitHub도 해당 커밋만 `git revert`로 되돌려 동기화한다. 기존 커밋을 지우지 않는다.
- 홈페이지와 네이버 블로그 주소, 대표 번호, 상호, 사업자 정보, 기존 분야 경로, 검색 소유권 확인 파일 및 메타 태그를 보존한다. Search Console 제출, 광고 설정 변경, 외부 메시지 전송은 게시와 별개다.
- `site/search.mjs`에서 같은 페이지 목록으로 사진을 포함한 `sitemap.xml`과 대표 주소만 한 줄씩 담은 `sitemap.txt`를 만든다. 두 주소 모두 `robots.txt`에 유지한다. 기존 분야에 사진만 추가할 때는 텍스트 목록이 바뀌지 않는 것이 정상이다. 사례마다 Search Console에 반복 제출하지 않는다.

## Cloudflare에 실제로 게시하는 순서

1. 기존 소유자 계정의 공식 Wrangler CLI를 사용한다. 아래는 PowerShell 예시다. 다른 환경에서는 같은 값으로 실행한다. 인증이 만료된 경우에만 소유자가 공식 로그인 화면에서 직접 승인한다. 저장소나 채팅에 토큰을 남기지 않는다.
2. `npx wrangler@4 pages project list`에서 `bisang-jipsuri.pages.dev`와 `bisang-jipsuri`가 일치하는지 확인한다. `npx wrangler@4 pages deployment list --project-name=bisang-jipsuri --environment=production`으로 직전 운영 버전과 브랜치를 확인한다. 대상이 안 보이면 계정을 확인하고 새 프로젝트 생성은 취소한다.
3. 다음 명령으로 고객용 파일만 `_work/pages-...`에 모은다. 매번 새로 생성된 폴더를 사용한다. 작업 폴더 전체나 `site`, `_work` 전체는 올리지 않는다.

```powershell
$folder = node site/prepare.mjs
if ($LASTEXITCODE -ne 0 -or $folder -notmatch '^_work/pages-[a-zA-Z0-9]+$') { throw '배포 폴더 생성 실패' }
$sha = git rev-parse HEAD
if ($LASTEXITCODE -ne 0 -or $sha -notmatch '^[a-f0-9]{40}$') { throw '커밋 확인 실패' }
npx wrangler@4 pages deploy $folder --project-name=bisang-jipsuri --branch=main --commit-hash=$sha
if ($LASTEXITCODE -ne 0) { throw 'Cloudflare 업로드 실패' }
node site/build.mjs --live
```

4. 운영 반영까지 잠시 걸릴 수 있다. 대조가 실패하면 잠시 뒤 `node site/build.mjs --live`만 다시 실행한다. 계속 다르면 배포 내역, 대표 주소, 검색 허용 태그, 사진 내용과 사이트맵 형식을 확인한다. 없는 주소가 홈으로 잘못 열리지 않도록 배포 폴더 최상위에 `404.html`을 유지한다. 없는 주소의 응답은 HTTP 404여야 한다.
5. 새 사례의 실제 주소는 `https://bisang-jipsuri.pages.dev/분야#아이디`다. 브라우저에서 해당 사진, 글, 연락처를 확인한다. GitHub만 반영됐거나 Cloudflare 인증이 필요한 경우에는 무엇이 남았는지 정확히 설명한다.

## 새로운 종류의 작업

기존 일곱 분야에 맞지 않는 작업은 억지로 분류하지 않는다. 사용자가 새 분야 개설을 요청하면 `site/content.mjs`의 services, `site/icons.mjs`, `site/sections.mjs`의 분류와 문의 항목을 함께 검토한다. 새 경로와 사진이 홈, 분야별 안내, 구조화 데이터, 사이트맵과 실제 문자 초안에 모두 반영되는지 확인한다.
