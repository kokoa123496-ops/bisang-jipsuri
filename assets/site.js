'use strict';
const $ = (sel, root = document) => root.querySelector(sel);
const all = (sel, root = document) => [...root.querySelectorAll(sel)];
const localFile = location.protocol === 'file:';
function route(url) {
  if (!localFile || !url.startsWith('/')) return url;
  const [path, anchor] = url.slice(1).split('#');
  return (path || 'index') + '.html' + (anchor ? '#' + anchor : '');
}
if (localFile) all('a[href^="/"]').forEach(a => a.setAttribute('href',route(a.getAttribute('href'))));

const mobileMenu = $('.menu-btn');
function setMenu(open) {
  mobileMenu.setAttribute('aria-expanded',String(open));
  mobileMenu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  $('#menu').classList.toggle('open',open);
}
mobileMenu.addEventListener('click', () => setMenu(!$('#menu').classList.contains('open')));
document.addEventListener('click', e => {
  if (!mobileMenu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#menu').classList.contains('open')) {
    setMenu(false);
    mobileMenu.focus();
  }
});

function carousel() {
  const slides = all('.slide');
  if (slides.length < 2) return;
  let index = 0;
  function turn(step) {
    index = (index + slides.length + step) % slides.length;
    $('img',slides[index]).loading = 'eager';
    slides.forEach((el,i) => { el.hidden = i !== index; });
    $('.count b').textContent = String(index+1).padStart(2,'0');
  }
  for (const button of all('[data-turn]')) button.addEventListener('click', () => turn(+button.dataset.turn));
  const stage = $('.showcase');
  stage.addEventListener('keydown', e => {
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      const focus = e.target.matches('.slide');
      turn(e.key==='ArrowLeft' ? -1 : 1);
      if (focus) slides[index].focus();
    }
  });
  let start;
  stage.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  stage.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0], dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY-start.clientY)*1.5) turn(dx < 0 ? 1 : -1);
    start = null;
  });
}
carousel();

function filters() {
  const buttons = all('[data-filter]'), more = $('#more'), cards = all('.case');
  if (!more) return;
  let group = 'all', limit = 6;
  function list() {
    const selected = cards.filter(p => group==='all' || group===p.dataset.group);
    const visible = selected.slice(0,limit);
    for (const p of cards) {
      p.hidden = !visible.includes(p);
      if (!p.hidden) $('img',p).loading = 'eager';
    }
    for (const b of buttons) b.setAttribute('aria-pressed',String(group===b.dataset.filter));
    more.hidden = limit >= selected.length;
    $('span',more).textContent = `${visible.length} / ${selected.length}`;
    $('#total').textContent = `시공 사례 ${selected.length}개 중 ${visible.length}개 표시`;
    return visible;
  }
  for (const b of buttons) b.addEventListener('click', () => {
    group = b.dataset.filter;
    limit = 6;
    list();
  });
  more.addEventListener('click', () => {
    const first = limit;
    limit += 6;
    $('.case-link',list()[first]).focus({preventScroll:true});
  });
  list();
}
filters();

const estimate = $('#estimate'), photo = $('#photo');
const choices = all('.choices input'), sms = $('#sms');
const sendTo = sms.getAttribute('href');
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const help = $('#notice').textContent;
function refresh() {
  const jobs = choices.filter(el => el.checked).map(el => el.value).join(', ') || '집수리';
  const town = $('#town').value.trim();
  const text = `안녕하세요. ${town?town+'에서 ':''}${jobs} 견적을 문의드립니다. 방문 가능한 일정과 예상 비용을 알려주세요.`;
  $('#draft').textContent = text;
  sms.href = sendTo + (ios?'&':'?') + 'body=' + encodeURIComponent(text);
  $('#notice').textContent = help;
}
estimate.addEventListener('input',refresh);
for (const button of all('[data-copy]')) button.addEventListener('click',async () => {
  const number = button.dataset.copy==='number';
  const target = number ? button : $('#draft');
  const text = target.textContent.trim();
  let success = false;
  try {
    await navigator.clipboard.writeText(text);
    success = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(target);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { success = document.execCommand('copy'); } catch {}
    if (success) selection.removeAllRanges();
  }
  $('#notice').textContent = success ? (number?'전화번호를':'문의 문구를')+' 복사했습니다.' : '선택한 내용을 길게 누르거나 Ctrl+C로 복사해 주세요.';
});

if (typeof estimate.showModal === 'function') {
  for (const modal of [estimate,photo]) {
    $('.close',modal).addEventListener('click',() => modal.close());
    modal.addEventListener('click',e => {
      if (e.target !== modal) return;
      const r = modal.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
    });
  }
  for (const link of all('[data-ask]')) link.addEventListener('click', e => {
    e.preventDefault();
    if (photo.open) {
      const option = choices.find(el => el.dataset.slug === photo.dataset.job);
      if (option) option.checked = true;
      photo.close();
    }
    refresh();
    estimate.showModal();
    estimate.scrollTop = 0;
  });
  for (const card of all('.case')) $('.case-link',card).addEventListener('click',e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    const image = $('img',card).cloneNode();
    image.loading = 'eager';
    $('.photo-view').replaceChildren(image);
    $('.caption-info').replaceChildren($('.place',card).cloneNode(true));
    $('#case-name').textContent = $('h3',card).textContent;
    $('.note').replaceChildren(...all('.case-text > *',card).map(el => el.cloneNode(true)));
    photo.dataset.job = card.dataset.job;
    const detail = !!$('.gallery.full');
    $('#to-service').href = route(detail ? '/#cases' : '/' + card.dataset.job + '#' + card.id);
    $('#to-service').firstChild.textContent = detail?'전체 사례 ':'시공 안내 ';
    photo.showModal();
    photo.scrollTop = 0;
  });
}
document.documentElement.classList.add('ready');
