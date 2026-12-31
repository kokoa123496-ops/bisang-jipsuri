import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { company, services, commonFAQ } from './content.mjs';
import { cases, html as encode } from './cases.mjs';
import { pageHead, searchFiles } from './search.mjs';
import * as page from './sections.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8').replaceAll('\r\n','\n');
const mode = process.argv[2];
assert([undefined,'--check','--live'].includes(mode) && process.argv.length <= 3,
  'node site/build.mjs [--check | --live]');
const generated = new Map();
const search = searchFiles();
const urls = new Set(['/',...services.map(s => '/' + s.slug)]);
const checks = ['googlebad1da2ba3f3dbfb.html','1b1bf9eb00e963a5ae679b512629c78e.txt'];
for (const name of checks) assert(read(name).includes(name.split('.')[0]),'소유권 확인 파일이 잘못되었습니다. ' + name);
for (const asset of ['site.js','site.css','mark.svg','bisang.woff2','Pretendard-LICENSE.txt'])
  assert(readFileSync(new URL('assets/'+asset,root)).length > 0,asset);
assert(page.featured.length && page.featured.every(Boolean),'홈 대표 사진의 id를 확인하세요.');
assert.equal(new Set(page.featured).size, page.featured.length, '홈 대표 사진이 중복되었습니다.');

for (const s of [null,...services]) {
  const projects = s ? cases.filter(p => p.slug === s.slug) : cases;
  const photos = s ? projects : [...page.featured,...cases.filter(p => !page.featured.includes(p))];
  const faq = s?.faq || commonFAQ;
  const html = `<!doctype html>
<html lang="ko">
<head>
${pageHead(s, photos, faq)}
</head>
<body>
${page.header()}
<main id="main">
  ${page.hero(s, projects)}
  ${s ? page.scope(s) : page.fields()}
  ${page.gallery(s, projects)}
  ${s ? page.fields(s) : ''}
  ${page.areaBlock()}
  ${page.questions(faq)}
</main>
${page.contact()}
${page.dialogs(s)}
</body>
</html>
`.replace(/[ \t]+$/gm,'');
  const path = '/' + (s?.slug || '');
  const canonical = company.home + path.slice(1);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML id 중복 ' + path);
  assert(html.includes(`<link rel="canonical" href="${canonical}">`));
  assert(!/noindex|localhost|\u00b7|\ufffd|undefined/.test(html),path);
  assert.equal(html.match(/<h1>/g)?.length,1);
  assert.equal(html.match(/<article class="case"/g)?.length,projects.length);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const webpage = graph.find(node=>node['@type']==='WebPage');
  assert.equal(webpage.url,canonical);
  assert.equal(webpage.image.length,projects.length);
  assert(search['sitemap.xml'].includes(`<loc>${canonical}</loc>`));
  for (const p of projects) {
    assert(ids.includes(p.id) && html.includes(encode(p.note)) && html.includes('src="'+p.file+'"'),p.id);
    assert(webpage.image.some(im=>im.contentUrl === company.home+p.file && im.description === p.alt),p.file);
    assert(search['sitemap.xml'].includes(company.home + p.file),p.file);
  }
  generated.set(path, {file:(s?.slug || 'index') + '.html', text:html,ids});
}
for (const [path, {text}] of generated) {
  for (const [,href] of text.matchAll(/<a [^>]*href="([/#][^"]*)"/g)) {
    const [dest,anchor] = href.split('#');
    assert(urls.has(dest || path) && (!anchor || generated.get(dest || path).ids.includes(anchor)),path+' -> '+href);
  }
}
for (const [file,text] of Object.entries(search)) generated.set('/'+file,{file,text:text+'\n'});

// 오류 화면은 사이트맵과 정상 URL 목록에 넣지 않는다.
const missingPage = {file:'404.html', text:page.notFound()};
for (const {file,text} of [...generated.values(),missingPage]) {
  if (mode) assert(read(file) === text,file+'이 원본과 다릅니다. node site/build.mjs로 갱신하세요.');
  else writeFileSync(new URL(file,root),text);
}
console.log(`${mode ? '검사' : '생성'} 완료. 페이지 ${urls.size}개, 시공 사진 ${cases.length}장, 검색 파일 ${Object.keys(search).length}개`);

if (mode === '--live') {
  // Cloudflare가 삽입하는 분석 스크립트와 무관하게 공개된 사례와 메타데이터를 대조한다.
  const same = (actual,expected,name) => assert(actual === expected,'운영 사이트와 차이가 있습니다. ' + name);
  const get = async path => {
    const res = await fetch(new URL(path,company.home),{signal:AbortSignal.timeout(15000)});
    assert(res.ok && !/noindex/i.test(res.headers.get('X-Robots-Tag')||''),path+' HTTP '+res.status);
    return res;
  };
  for (const [path, {file,text,ids}] of generated) {
    const response = await get(path);
    assert.equal(response.status,200,path);
    assert(!response.redirected,'대표 URL이 다른 주소로 이동합니다. '+path);
    if (file === 'sitemap.xml') assert.match(response.headers.get('content-type') || '',/^(application|text)\/xml\b/i);
    if (file === 'sitemap.txt' || file === 'robots.txt')
      assert.match(response.headers.get('content-type') || '',/^text\/plain\b/i,file);
    const actual = (await response.text()).replaceAll('\r\n','\n');
    if (ids) {
      for (const pattern of [/<title>.*?<\/title>/,/<link rel="canonical"[^>]*>/,/<meta name="robots"[^>]*>/,/<main[\s\S]*?<\/main>/,/<script type="application\/ld\+json">[\s\S]*?<\/script>/])
        same(actual.match(pattern)?.[0],text.match(pattern)[0],file);
    } else same(actual.trim(),text.trim(),file);
  }
  const missing = await fetch(new URL('/bisang-jipsuri-missing-page-check',company.home),
    {redirect:'manual',signal:AbortSignal.timeout(15000)});
  assert.equal(missing.status,404,'없는 주소는 HTTP 404를 반환해야 합니다.');
  assert.match(await missing.text(),/<meta name="robots" content="noindex">/);
  for (const file of ['assets/site.css','assets/site.js','assets/mark.svg','assets/bisang.woff2',...checks,cases[0].file]) {
    const remote = Buffer.from(await (await get('/'+file)).arrayBuffer());
    assert(remote.equals(readFileSync(new URL(file,root))), '운영 파일 불일치 '+file);
  }
  console.log('운영 사이트 대조 완료. ' + company.home + ' ' + cases[0].id);
}
