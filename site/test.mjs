import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cases } from './cases.mjs';
import { company, services } from './content.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const build = (cwd,...args) => spawnSync(process.execPath,['site/build.mjs',...args],{cwd,encoding:'utf8'});
const original = JSON.parse(readFileSync(join(root,'site/cases.json'),'utf8'));

test('게시될 파일과 소스 일치', () => {
  const result = build(root,'--check');
  assert.equal(result.status,0,result.stderr);
});

test('사이트맵에는 대표 주소만 포함하고 오류 화면은 검색에서 제외', () => {
  const read = file => readFileSync(join(root,file),'utf8');
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(urls,[company.home,...services.map(s => company.home + s.slug)]);
  assert.equal(read('sitemap.txt').replaceAll('\r\n','\n'),urls.join('\n')+'\n');
  const maps = [...read('robots.txt').matchAll(/^Sitemap: (\S+)$/gm)].map(m => m[1]);
  assert.deepEqual(maps,[company.home+'sitemap.xml',company.home+'sitemap.txt']);
  assert.match(read('index.html'),/href="\/safety-bar"/);
  assert.match(read('404.html'),/<meta name="robots" content="noindex">/);
});

test('실제 사례를 별도 사본에 넣어 홈과 상세 페이지 및 사이트맵 변경 검사', t => {
  const parent = realpathSync(tmpdir());
  const dir = mkdtempSync(join(parent,'bisang-update-'));
  t.after(()=>{
    const scratch = realpathSync(dir);
    assert.equal(dirname(scratch),parent);
    assert(basename(scratch).startsWith('bisang-update-'));
    rmSync(scratch,{recursive:true});
  });
  const read = file => readFileSync(join(dir,file),'utf8');
  const copy = (from,to=from) => copyFileSync(join(root,from),join(dir,to));
  const save = list => writeFileSync(join(dir,'site/cases.json'),JSON.stringify(list));
  const run = (...args) => {
    const result = build(dir,...args);
    assert.equal(result.status,0,result.stderr);
  };
  const rejected = (reason,...args) => {
    const result = build(dir,...args);
    assert.notEqual(result.status,0);
    assert.match(result.stderr,reason);
  };

  mkdirSync(join(dir,'site'));
  mkdirSync(join(dir,'assets'));
  for (const file of ['build','cases','content','icons','search','sections','prepare']) copy('site/'+file+'.mjs');
  copy('_headers');
  for (const file of ['mark.svg','site.js','site.css','bisang.woff2','Pretendard-LICENSE.txt']) copy('assets/'+file);
  for (const file of ['googlebad1da2ba3f3dbfb.html','1b1bf9eb00e963a5ae679b512629c78e.txt']) copy(file);
  for (const p of cases) copy(p.file);
  save(original);
  run();
  const prepared = spawnSync(process.execPath,['site/prepare.mjs'],{cwd:dir,encoding:'utf8'});
  assert.equal(prepared.status,0,prepared.stderr);
  for (const file of ['404.html','sitemap.xml','sitemap.txt','robots.txt'])
    assert.equal(read(join(prepared.stdout.trim(),file)),read(file));
  const publishedUrls = read('sitemap.txt');

  const current = original[0];
  const next = {...current,id:'local-test-only',title:'"A" & <B>'};
  save([current,...original]);
  rejected(/중복된 id/);
  save([{...next,slug:'no-such-service'},...original]);
  rejected(/시공 분야/);
  save([{...next,alt:''},...original]);
  rejected(/확인할 항목/);
  save([next,...original]);
  rejected(/ENOENT/);
  const file = 'case-'+next.id+'.webp';
  copy(cases[0].file,file);
  rejected(/중복되었습니다/);
  // 실제 사진에 테스트 전용 RIFF 부가 블록을 붙여 같은 바이트의 사진을 거부하는 검사와 추가 경로를 분리한다.
  const fixture = Buffer.concat([readFileSync(join(root,cases[0].file)),Buffer.from('JUNK\0\0\0\0')]);
  fixture.writeUInt32LE(fixture.length-8,4);
  writeFileSync(join(dir,file),fixture);
  rejected(/원본과 다릅니다/,'--check');
  assert.equal(read('index.html'),readFileSync(join(root,'index.html'),'utf8').replaceAll('\r\n','\n'));
  run();
  run('--check');
  for (const page of ['index',...services.map(s=>s.slug)]) {
    const doc = read(page+'.html');
    const applies = page === 'index' || page === next.slug;
    assert.equal(doc.includes(file),applies,page);
    if (applies) {
      assert(doc.includes('&quot;A&quot; &amp; &lt;B&gt;'));
      assert.equal(doc.match(/<article class="case" id="([^"]+)"/)[1],next.id);
    }
  }
  assert.equal(read('sitemap.xml').split(file).length-1,2);
  assert.equal(read('sitemap.txt'),publishedUrls,'기존 분야에 사례만 추가하면 페이지 주소는 유지돼야 합니다.');
});
