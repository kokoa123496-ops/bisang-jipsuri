import { company as co, services } from './content.mjs';
import { cases, html } from './cases.mjs';
import { icon, drawing } from './icons.mjs';

const phone = co.phone.replaceAll('-', '');
const brand = `<a class="brand" href="/" aria-label="비상집수리 홈"><img src="assets/mark.svg" alt="" width="42" height="42">${co.name}</a>`;
const blog = `<a class="blog" href="${co.blog}" target="_blank" rel="noopener noreferrer">블로그 ${icon('diagonal')}</a>`;
const call = `<a class="btn dark call" href="tel:${phone}">${icon('phone')}${co.phone}</a>`;

const serviceOf = p => services.find(s => s.slug === p.slug);
const area = name => `<span class="place">${icon('pin')}${name}</span>`;
const numbered = n => String(n).padStart(2,'0');
const ask = (text='사진으로 견적 문의') => `<a class="btn primary" href="sms:${phone}" data-ask>${icon('message')}${text}</a>`;
const photo = (p,prime=false,lazy=false) => `<img width="${p.width}" height="${p.height}" src="${p.file}" alt="${html(p.alt)}" ${prime?'fetchpriority="high"':lazy?'loading="lazy"':'fetchpriority="low"'}>`;

export function header() {
  return `<a href="#main" class="skip">본문으로 이동</a>
<header class="topbar"><div class="wrap head">
  ${brand}
  <nav aria-label="주 메뉴" id="menu">
    <a href="#services">시공 분야</a><a href="#cases">시공 사례</a><a href="#area">출장 지역</a><a href="#faq">자주 묻는 질문</a>${blog}
  </nav>
  ${call}
  <button class="menu-btn js" aria-label="메뉴 열기" aria-expanded="false" aria-controls="menu">${icon('menu')}${icon('close')}</button>
</div></header>`;
}

// 없는 주소가 여러 단계로 되어 있어도 로고와 스타일이 정상적으로 열린다.
export function notFound() {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>페이지를 찾을 수 없습니다 | ${co.name}</title>
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<header class="wrap head"><a class="brand" href="/"><img src="/assets/mark.svg" alt="" width="42" height="42">${co.name}</a></header>
<main class="hero detail">
  <div class="intro wrap block">
    <span class="place">404</span>
    <h1>페이지를 찾을 수 없습니다</h1>
    <p>주소를 확인하거나 아래에서 시공 사례를 찾아보세요.</p>
    <div class="actions"><a class="btn primary" href="/">홈으로</a><a class="btn line" href="/#cases">시공 사례 보기</a></div>
  </div>
</main>
</body>
</html>
`;
}

export const featured = ['sink-bowl-mapo','bath-bar-mokdong','hood-songpa','stair-rail-marble','deck-gwangjin'].map(id => cases.find(p => p.id === id));

function carousel(photos) {
  const multi = photos.length > 1;
  return `<section class="showcase" aria-label="대표 시공 사진">
    <div class="slides" aria-live="polite" aria-atomic="true">
    ${photos.map((p,i) => `<a class="slide" ${i?'hidden':''} href="/${p.slug}#${p.id}">
      ${photo(p,!i,i>0)}
      <span class="caption">${area(html(p.area))}<strong>${html(p.title)} ${icon('diagonal')}</strong></span>
    </a>`).join('\n')}
    </div>
    ${multi ? `<div class="controls js">
      <span class="count" aria-hidden="true"><b>01</b> / ${numbered(photos.length)}</span>
      <button aria-label="이전 사진" data-turn="-1">${icon('left')}</button>
      <button aria-label="다음 사진" data-turn="1">${icon('right')}</button>
    </div>`:''}
  </section>`;
}

export function hero(s, projects) {
  const title = `<span class="stroke">집수리<svg aria-hidden="true" viewBox="0 0 185 16" preserveAspectRatio="none"><path fill="#ff833e" d="M1 10C27 3 115-4 175 4Q189 8 180 10C111 7 50 12 5 16Q-1 16 1 10Z"/></svg></span>, 어디를<br>손봐 드릴까요?`;
  return `<section class="hero ${s?'detail':''}"><div class="wrap split">
    <div class="intro">
      ${s ? `<nav class="crumb" aria-label="현재 위치"><a href="/">비상집수리</a> ${icon('right')} <span>${s.name}</span></nav>` : area('서울, 경기, 인천 출장 시공')}
      <h1>${s?s.name:title}</h1>
      <p>${s?s.lead:'욕실 안전바 설치부터 주방 후드, 싱크볼 교체까지.<br>사진을 보내주시면 방문 전에 견적을 알려드려요.'}</p>
      <div class="actions">${ask()}<a class="btn line" href="#cases">시공 사례 보기 ${icon('arrow')}</a></div>
    </div>
    ${carousel(s ? projects : featured)}
  </div></section>`;
}

export function fields(s) {
  return `<nav class="services wrap" aria-label="시공 분야" id="services">
    ${services.map(item => `<a href="/${item.slug}" ${item===s?'aria-current="page"':''}>${drawing(item.slug)}<span>${item.label}</span></a>`).join('\n')}
  </nav>`;
}

export function scope(s) {
  return `<section class="scope wrap block">
    <h2>시공할 때 살피는 부분</h2>
    <div class="steps">${s.scope.map(([title,note],i) => `<div><span>${numbered(i+1)}</span><h3>${title}</h3><p>${note}</p></div>`).join('\n')}</div>
    <div class="tip">${icon('camera')}<div><h3>견적을 문의하실 때</h3><p>${s.photo}</p></div>${ask('문자 문의')}</div>
  </section>`;
}

function card(p,detail,index) {
  const s = serviceOf(p);
  return `<article class="case" id="${p.id}" data-group="${s.group}" data-job="${s.slug}">
    <a class="case-link" href="${detail?p.file:'/'+s.slug+'#'+p.id}" ${detail?'aria-label="'+html(p.title)+' 사진 확대"':''}>
      <span class="case-photo">${photo(p,false,index >= 6)}</span>
      ${area(html(p.area))}<h3>${html(p.title)} ${icon('diagonal')}</h3>
    </a>
    <div class="case-text" ${detail?'':'hidden'}><p>${html(p.note)}</p>${p.work?`<small>${html(p.work)}</small>`:''}</div>
  </article>`;
}

export function gallery(s, projects) {
  const filter = [['all','전체'],['safety','안전과 이동'],['kitchen','주방 설비'],['outside','실외 시설'],['interior','실내 설치']];
  return `<section class="wrap block gallery ${s?'full':''}" id="cases">
    <div class="section-head"><h2>${s?'지역별 시공 사례':'시공 사례'}</h2>
    ${s ? `<a class="more-link" href="/#cases">전체 사례 보기 ${icon('arrow')}</a>` :
    `<div class="filters js" role="group" aria-label="분야별 시공 사례">
      ${filter.map(([key,name]) => `<button data-filter="${key}" aria-pressed="${key==='all'}">${name}</button>`).join('')}
    </div>`}</div>
    <div class="job-list">${projects.map((p,index) => card(p,!!s,index)).join('\n')}</div>
    ${s?'':`<div class="gallery-more js"><button class="btn line" id="more">시공 사례 더 보기 <span></span>${icon('plus')}</button>
    <span class="sr" aria-live="polite" id="total"></span></div>`}
  </section>`;
}

export function areaBlock() {
  return `<section class="coverage" id="area"><div class="wrap block two-col">
    <div><h2>출장 지역</h2><p>주말과 공휴일에도 일정을 맞춰 방문합니다.</p></div>
    <div>
      <dl>
        <dt>서울</dt><dd>서울 전 지역</dd>
        <dt>경기</dt><dd>화성 동탄, 수원, 평택, 오산, 용인, 성남, 군포, 고양, 광주 등</dd>
        <dt>인천</dt><dd>미추홀구를 비롯한 인천 지역</dd>
      </dl>
      <p>목록에 없는 수도권 지역은 동네 이름을 문자로 남겨주세요. 방문 가능 여부를 확인해 드립니다.</p>
    </div>
  </div></section>`;
}

export function questions(faq) {
  return `<section class="wrap block two-col questions" id="faq">
    <h2>자주 묻는 질문</h2>
    <div>${faq.map(([q,a]) => `<details><summary>${q}${icon('down')}</summary><p>${a}</p></details>`).join('\n')}</div>
  </section>`;
}

export function contact() {
  return `<section class="contact"><div class="wrap">
    <div><h2>고칠 곳을 사진으로 보내주세요.</h2><p>전체 모습과 고칠 부분을 한 장씩 찍고, 동네 이름도 알려주세요.</p></div>
    <div class="actions">${call}${ask('문자로 견적 문의')}</div>
  </div></section>
  <footer><div class="wrap">
    <div class="foot-head">${brand}${blog}</div>
    <p><span>상호 ${co.legal}</span><span>대표 ${co.owner}</span><span>사업자등록번호 ${co.id}</span><a href="tel:${phone}">전화 ${co.phone}</a></p>
    <p>© ${co.name}</p>
  </div></footer>
  <div class="dock">${call}${ask('문자 견적 문의')}</div>`;
}

export function dialogs(s) {
  const close = `<button class="close" aria-label="닫기" type="button">${icon('close')}</button>`;
  const special = [
    ['욕실 환풍기', '욕실 환풍기 교체'], ['식기건조대', '식기건조대 설치'], ['계단 논슬립', '계단 논슬립 시공'],
    ['주차, 도로 시설', '주차, 도로 안전시설물'],['기타 집수리', '기타 집수리 상담']
  ];
  const options = [...services.map(item => [item.slug==='kitchen-hood'?'주방 후드':item.label,item.request,item.slug]),...special];
  return `<dialog id="photo" aria-labelledby="case-name">
    ${close}<div class="photo-view"></div>
    <div class="info"><div class="caption-info"></div><h2 id="case-name"></h2><div class="note"></div>
      <div class="actions">${ask('견적 문의')}<a class="btn line" id="to-service" href="/#services">시공 안내 ${icon('arrow')}</a></div>
    </div>
  </dialog>
  <dialog id="estimate" aria-labelledby="estimate-title">
    ${close}<h2 id="estimate-title">문자로 견적 문의</h2>
    <p>문자 앱에서 수리할 곳의 사진을 첨부해 주세요.</p>
    <fieldset><legend>필요한 작업 <span>여러 개 선택 가능</span></legend>
    <div class="choices">${options.map(([name,val,slug]) => `<label><input type="checkbox" value="${val}" data-slug="${slug||''}" ${slug && s?.slug===slug?'checked':''}><span>${name}</span></label>`).join('')}</div></fieldset>
    <label class="town" for="town">방문할 동네 <span>선택</span></label>
    <input id="town" type="text" maxlength="40" placeholder="예) 화성시 동탄동" autocomplete="off">
    <div class="preview"><button type="button" data-copy="number" aria-label="전화번호 복사">${co.phone} ${icon('copy')}</button><p id="draft"></p></div>
    <div class="actions"><button type="button" class="btn line" data-copy="draft">${icon('copy')}문구 복사</button>
      <a class="btn primary" id="sms" href="sms:${phone}">${icon('message')}문자 앱 열기</a>
    </div>
    <div role="status" id="notice">문자 앱이 없는 PC에서는 문구를 복사해 주세요.</div>
  </dialog>`;
}
