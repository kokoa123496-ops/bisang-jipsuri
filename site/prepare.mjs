/* Direct Upload에서 필요한 정적 파일만 모은다. 네트워크 요청이나 배포는 하지 않는다. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import { cases } from './cases.mjs';
import { services } from './content.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
execFileSync(process.execPath,['site/build.mjs','--check'],{cwd:root,stdio:['ignore','ignore','inherit']});
const files = [
  'index.html', ...services.map(s=>s.slug+'.html'), ...cases.map(p=>p.file),
  'sitemap.xml','sitemap.txt','robots.txt','llms.txt','_headers','404.html',
  'googlebad1da2ba3f3dbfb.html','1b1bf9eb00e963a5ae679b512629c78e.txt',
  'assets/mark.svg','assets/site.css','assets/site.js','assets/bisang.woff2','assets/Pretendard-LICENSE.txt'
];
const work = join(root,'_work');
mkdirSync(work,{recursive:true});
const dest = mkdtempSync(join(work,'pages-'));
mkdirSync(join(dest,'assets'));
for (const path of files) copyFileSync(join(root,path),join(dest,path));
console.log(relative(root,dest).replaceAll('\\','/'));
