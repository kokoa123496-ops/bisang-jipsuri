import { company as co, services } from './content.mjs';
import { cases, html } from './cases.mjs';

const base = co.home;
const businessId = base + '#business';
const siteId = base + '#website';
const areaServed = co.area.map(name => ({ '@type': 'Place', name }));
export const homeTitle = '비상집수리 | 서울, 경기, 인천 욕실 안전바 설치와 주방 집수리';
export const homeDescription = '서울, 경기, 인천으로 출장 가는 비상집수리입니다. 욕실 안전바 설치, 주방 후드와 싱크볼 교체, 문턱 제거, 계단 손잡이, 액자레일 설치, 데크 수리, 볼라드 보수 사례를 보고 사진으로 견적을 문의하세요.';

const business = {
  '@type':'HomeAndConstructionBusiness', '@id':businessId, name:co.name,
  legalName:co.legal, url:base, sameAs:[co.blog], telephone:'+82-' + co.phone.slice(1), taxID:co.id,
  founder:{'@type':'Person',name:co.owner},
  image:base + 'case-sink-bowl-mapo.webp', areaServed,
  hasOfferCatalog:{ '@type':'OfferCatalog', name:'출장 시공 분야',
    itemListElement:services.map(s => ({ '@type':'Offer', url:base + s.slug,
      itemOffered:{ '@type':'Service', '@id':base + s.slug + '#service', name:s.name, url:base + s.slug }
    }))
  }
};
const site = { '@type':'WebSite', '@id':siteId, name:co.name, url:base, inLanguage:'ko-KR', publisher:{'@id':businessId} };

export function pageHead(service, photos, faq) {
  const url = base + (service?.slug || '');
  const title = service ? service.title + ' | ' + co.name : homeTitle;
  const desc = service?.desc || homeDescription;
  const image = photos[0];
  const about = service ? url + '#service' : businessId;
  const graph = [business, site, {
    '@type':'WebPage', '@id':url + '#page', url, name:title, description:desc, inLanguage:'ko-KR',
    isPartOf:{'@id':siteId}, about:{'@id':about}, primaryImageOfPage:{'@id':base + image.file},
    hasPart:{'@id':url + '#faq'}, ...(service ? {breadcrumb:{'@id':url + '#breadcrumb'}} : {}),
    image:photos.map(p => ({'@type':'ImageObject', '@id':base + p.file, contentUrl:base + p.file,
      caption:p.area + ' ' + p.title, description:p.alt, width:p.width, height:p.height}))
  }, {
    '@type':'FAQPage', '@id':url + '#faq', url:url + '#faq', name:'자주 묻는 질문', inLanguage:'ko-KR',
    mainEntity:faq.map(([name,text]) => ({'@type':'Question', name, acceptedAnswer:{'@type':'Answer',text}}))
  }];
  if (service) graph.push({
    '@type':'Service','@id':about, url, name:service.name, serviceType:service.name,
    description:desc, provider:{'@id':businessId}, areaServed,
    image:photos.map(p => base + p.file)
  }, {
    '@type':'BreadcrumbList','@id':url + '#breadcrumb',itemListElement:[
      {'@type':'ListItem',position:1,name:co.name,item:base},
      {'@type':'ListItem',position:2,name:service.name,item:url}
    ]
  });
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="msvalidate.01" content="91EFF7291E872AEA89729740047B3C76">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#ffffff">
<meta name="format-detection" content="telephone=no">
<link rel="canonical" href="${url}">
<meta property="og:locale" content="ko_KR">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${co.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base + image.file}">
<meta property="og:image:width" content="${image.width}">
<meta property="og:image:height" content="${image.height}">
<meta property="og:image:alt" content="${html(image.alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="preload" as="font" href="assets/bisang.woff2" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
<script src="assets/site.js" defer></script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>`;
}

export function searchFiles() {
  const slugs = ['', ...services.map(s => s.slug)];
  const urls = slugs.map(slug => {
    const photos = cases.filter(p => !slug || slug === p.slug);
    return `  <url>
    <loc>${base + slug}</loc>
${photos.map(p => `    <image:image><image:loc>${base + p.file}</image:loc></image:image>`).join('\n')}
  </url>`;
  });
  return {
    'sitemap.xml':`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>`,
    'sitemap.txt':slugs.map(slug => base + slug).join('\n'),
    'robots.txt':`User-agent: *
Allow: /

Sitemap: ${base}sitemap.xml
Sitemap: ${base}sitemap.txt`,
    'llms.txt':`# ${co.name}

> ${homeDescription}

- [홈페이지](${base})
- 전화와 문자 ${co.phone}
- 출장 지역은 서울, 경기, 인천입니다. 주말 및 공휴일은 일정을 조율해 방문합니다.
- [시공 블로그](${co.blog})

## 시공 분야

${services.map(s => `- [${s.name}](${base + s.slug}) ${s.desc}`).join('\n')}`
  };
}
