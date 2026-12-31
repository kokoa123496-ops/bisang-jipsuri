const lines = {
  phone: '<path d="m8 3 2.2 5.1-2.8 2.2a16 16 0 0 0 6.3 6.3l2.2-2.8L21 16v3.3a2 2 0 0 1-2.2 2A18.6 18.6 0 0 1 2.7 5.2a2 2 0 0 1 2-2.2Z"/>',
  pin: '<path d="M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  message: '<path d="M21.5 11.5c0 4.7-4.2 8.5-9.5 8.5a11 11 0 0 1-4.4-.9L3 21l1-5a7.8 7.8 0 0 1-1.5-4.5C2.5 6.8 6.7 3 12 3s9.5 3.8 9.5 8.5Z"/><path stroke-width="2.5" d="M8 11.6h.01M12 11.6h.01M16 11.6h.01"/>',
  left: '<path d="m14.5 5-7 7 7 7"/>',
  right: '<path d="m9.5 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  arrow: '<path d="M3.5 12h17M14 5.5l6.5 6.5-6.5 6.5"/>',
  diagonal: '<path d="M5.5 18.5 18 6M6.5 6H18v11.5"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
  camera: '<path d="M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
};
export function icon(key) {
  return `<svg aria-hidden="true" class="ico i-${key}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${lines[key]}</svg>`;
}

// 각 도구를 같은 선 굵기와 색으로 그린 시공 분야 안내 그림
const drawings = {
  'safety-bar': `<g transform="rotate(-34 32 32)">
    <circle cx="12" cy="32" r="9" fill="#e3ebf0"/><circle cx="52" cy="32" r="9" fill="#e3ebf0"/>
    <path d="M8 32v-8a7 7 0 0 1 7-7h34a7 7 0 0 1 7 7v8a4 4 0 0 1-8 0v-7H16v7a4 4 0 0 1-8 0Z" fill="white"/>
    <rect x="20" y="16" width="24" height="10" rx="2" fill="#ff9155"/>
    <path d="M26 16v5m6-5v5m6-5v5" stroke-width="1.65"/>
    </g><path d="M10 13h8m-4-4v8M50 44v6m-3-3h6" stroke="#f46b27" />`,
  'kitchen-hood': `<path d="M23 8h18v17H23z" fill="white"/><path d="M35 8h6v17h-6" fill="#e3ebf0" stroke="none"/>
    <path d="M23 8h18v17H23zM22 24 6 36h52L42 24z" fill="none"/>
    <rect x="6" y="36" width="52" height="8" rx="2" fill="#e3ebf0"/><path d="M12 40h.2m4.5 0h.2" stroke-width="2.7"/>
    <path d="M20 56c-5-4 5-5 0-8m12 8c-5-4 5-5 0-8m12 8c-5-4 5-5 0-8" stroke="#f46b27" stroke-width="3"/>`,
  'sink-bowl': `<path d="M15 35V20a11 11 0 0 1 22 0v4h-6v-4a5 5 0 0 0-10 0v15" fill="#e3ebf0"/><path d="M10 29h5m-5-3v6"/>
    <path d="M10 39h44v7q0 9-9 9H19q-9 0-9-9Z" fill="#e3ebf0"/><rect x="6" y="34" width="52" height="6" rx="2" fill="white"/>
    <path d="M31 28v2m6-2v2M51 11v12m-6-6h12m-11 7v4m-2-2h4" stroke="#f46b27"/><path d="M17 45q0 5 5 5h7"/>`,
  'threshold-floor': `<path d="M14 53V8h32v44M20 53V14h20v38" fill="#e3ebf0"/>
    <path d="m20 14 17 6v37l-17-5Z" fill="white"/><path d="M31.5 36v2" stroke-width="3.8"/>
    <path d="M7 53h13m17 0h21"/><path d="M41 35h16m-6-6 6 6-6 6M42 48h3m5 0h3" stroke="#f46b27" stroke-width="3"/>`,
  'stair-rail': `<path d="M6 56v-8h13v-9h13v-9h13v-9h12v35Z" fill="#e3ebf0"/>
    <path d="M11 48V36m34-6V13M28 39V24"/>
    <path d="M8 32 45 7h10a3 3 0 0 1 0 6h-8L11 37c-3.8 2.5-6.7-2.3-3-5Z" fill="#ff9155"/>
    <path d="M47 48h4m-18 0h8" stroke-linecap="round"/>`,
  'deck-repair': `<path d="M6 42h52v9H6z" fill="#e3ebf0"/><path d="M11 51v5h9v-5m24 0v5h9v-5"/>
    <path d="m6 42 10-29h32l10 29Z" fill="#ffcfad"/><path d="m24 13-5 29m13-29v29m8-29 5 29"/>
    <path d="m18 20-3 10m11-2-1 8m12-16 1 7m10 1 2 7" stroke="#bd4a12" stroke-width="1.9"/>
    <path d="M12 46.5h.1m39.8 0h.1" stroke-width="3"/>`,
  bollard: `<path d="M7 55h50"/><path d="M35 51V19a7 7 0 0 1 14 0v32" fill="#e3ebf0"/><path d="M35 24h14v6H35z" fill="#ff9155"/>
    <path d="M17 51V15a8 8 0 0 1 16 0v36" fill="white"/><path d="M17 20h16v7H17zM17 33h16v7H17z" fill="#ff9155"/>
    <rect x="29" y="50" width="24" height="5" rx="2" fill="#e3ebf0"/><rect x="13" y="49" width="24" height="6" rx="2" fill="#e3ebf0"/>`,
  'picture-rail': `<path d="M5 12h54"/><rect x="9" y="14" width="46" height="5" rx="2" fill="#ff9155"/>
    <path d="M20 19v12m24-12v12"/>
    <circle cx="20" cy="21" r="2.1" fill="white" stroke-width="1.8"/><circle cx="44" cy="21" r="2.1" fill="white" stroke-width="1.8"/>
    <rect x="12" y="31" width="40" height="25" rx="2" fill="white"/>
    <rect x="17" y="36" width="30" height="15" rx="1" fill="#e3ebf0" stroke-width="1.6"/>
    <circle cx="41.5" cy="40.5" r="2.6" fill="#ff9155" stroke="none"/>
    <path d="M19 49l6-5 5 4 7-7 6 8" stroke="#f46b27" stroke-width="2.1"/>`,
};

export function drawing(slug) {
  return `<svg class="drawing" aria-hidden="true" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linejoin="round" stroke-linecap="round">${drawings[slug]}</svg>`;
}
