import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { services } from './content.mjs';

const root = new URL('../', import.meta.url);
const jobs = JSON.parse(readFileSync(new URL('cases.json', import.meta.url), 'utf8'));
const used = new Set(['cases', 'menu', 'main', 'services', 'area', 'faq', 'more', 'total', 'photo',
  'case-name', 'to-service', 'estimate', 'estimate-title', 'town', 'sms', 'draft', 'notice']);
const hashes = new Set();
const required = ['slug', 'id', 'area', 'title', 'note', 'alt'];
const fields = new Set([...required, 'work']);

export function html(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function dimensions(b, file) {
  const tag = offset => b.toString('ascii', offset, offset + 4);
  if (b.length < 30 || tag(0) !== 'RIFF' || tag(8) !== 'WEBP' || b.readUInt32LE(4) + 8 !== b.length)
    throw Error(file + ' 파일이 올바른 WebP가 아닙니다.');
  const chunk = tag(12);
  if (chunk === 'VP8 ' && b.readUIntLE(23, 3) === 0x2a019d)
    return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
  if (chunk === 'VP8L' && b[20] === 47) {
    const bits = b.readUInt32LE(21);
    return [(bits & 16383) + 1, ((bits >>> 14) & 16383) + 1];
  }
  if (chunk === 'VP8X' && !(b[20] & 2)) {
    if (b[20] & 8) throw Error(file + ' 사진에서 EXIF 위치 정보 등을 먼저 제거하세요.');
    return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  }
  throw Error(file + ' 파일을 일반 정지 사진 WebP로 다시 저장하세요.');
}

export const cases = jobs.map((item,i) => {
  const label = 'site/cases.json ' + (i+1) + '번째 사례';
  for (const key of required) {
    if (!Object.hasOwn(item,key)) throw Error(label + ' 누락된 항목 ' + key);
  }
  for (const [key,value] of Object.entries(item)) {
    if (!fields.has(key) || typeof value !== 'string' || !value.trim() || value !== value.trim() ||
        /[\u0000-\u001f\u00b7\ufffd]/.test(value))
      throw Error(label + ' 확인할 항목 ' + key);
  }
  if (!services.some(s => s.slug === item.slug)) throw Error(label + ' 알 수 없는 시공 분야 ' + item.slug);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id) || used.has(item.id)) throw Error(label + ' 잘못되거나 중복된 id ' + item.id);
  used.add(item.id);
  const file = 'case-' + item.id + '.webp';
  const b = readFileSync(new URL(file,root));
  const hash = createHash('sha256').update(b).digest('hex');
  if (hashes.has(hash)) throw Error('사진이 중복되었습니다. ' + file);
  hashes.add(hash);
  const [width,height] = dimensions(b,file);
  if (!width || !height) throw Error('사진 크기 확인 필요 ' + file);
  return {...item, file, width, height};
});

const files = new Set(cases.map(p => p.file));
for (const file of readdirSync(root)) {
  if (/^case-.*\.webp$/i.test(file) && !files.has(file)) throw Error('사례에서 빠진 사진 ' + file);
}
for (const s of services) {
  if (!cases.some(p => p.slug === s.slug)) throw Error('사진이 없는 분야 ' + s.slug);
}
