'use strict';

/**
 * Генератор локальной SVG-графики CoffeeLab.
 * Запуск: npm run images
 * Создаёт логотипы, иллюстрации товаров, слайды главной, карту и favicon.
 * Никаких внешних ресурсов — всё работает офлайн.
 */
const fs = require('fs');
const path = require('path');

const PUBLIC = path.join(__dirname, '..', 'public');
const IMG = path.join(PUBLIC, 'images');
const PRODUCTS = path.join(IMG, 'products');
const SLIDES = path.join(IMG, 'slides');

for (const dir of [IMG, PRODUCTS, SLIDES]) fs.mkdirSync(dir, { recursive: true });

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', Arial, Helvetica, sans-serif";

/* ------------------------------ Базовые элементы ------------------------------ */

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function bean(x, y, rot, scale, fill, dark, opacity) {
  const op = opacity === undefined ? 1 : opacity;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})" opacity="${op}">
    <ellipse cx="0" cy="0" rx="15" ry="9.5" fill="${fill}"/>
    <path d="M-12 0 C-5 -5.5 5 5.5 12 0" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round" opacity=".72"/>
    <ellipse cx="-4" cy="-4" rx="5" ry="2" fill="#fff" opacity=".16"/>
  </g>`;
}

function leaf(x, y, rot, scale, fill, opacity) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})" opacity="${opacity === undefined ? 1 : opacity}">
    <path d="M0 0 C14 -18 40 -18 54 0 C40 18 14 18 0 0 Z" fill="${fill}"/>
    <path d="M4 0 H48" stroke="#fff" stroke-opacity=".32" stroke-width="1.4" stroke-linecap="round"/>
  </g>`;
}

function star(x, y, s, fill, opacity) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 C1.2 -3 3 -1.2 10 0 C3 1.2 1.2 3 0 10 C-1.2 3 -3 1.2 -10 0 C-3 -1.2 -1.2 -3 0 -10 Z" fill="${fill}" opacity="${opacity === undefined ? 0.7 : opacity}"/>`;
}

function brandMark() {
  return `<g transform="translate(36 38)" opacity=".72">
    <circle cx="0" cy="0" r="13" fill="#3B2418"/>
    <path d="M-6 -2 H5 V2 C5 6 2 8 -1 8 C-4 8 -6 6 -6 2 Z" fill="#FBF4EA"/>
    <path d="M5 0 h2 a3 3 0 0 1 0 5 h-2" fill="none" stroke="#FBF4EA" stroke-width="1.6"/>
    <path d="M-2.5 -5 c-1.5 -1.5 1.5 -2.5 0 -4 M1.5 -5 c-1.5 -1.5 1.5 -2.5 0 -4" fill="none" stroke="#E4B77D" stroke-width="1.4" stroke-linecap="round"/>
    <text x="22" y="6" font-family="${SERIF}" font-size="19" font-weight="700" fill="#3B2418">CoffeeLab</text>
  </g>`;
}

/* ------------------------------- Логотипы ------------------------------------ */

function logoSvg(light) {
  const markBg = light ? '#F6EFE6' : '#3B2418';
  const cup = light ? '#3B2418' : '#F6EFE6';
  const coffee = '#C68B59';
  const steam = light ? '#C68B59' : '#E4B77D';
  const textMain = light ? '#FBF7F1' : '#3B2418';
  const textAccent = light ? '#E4B77D' : '#C68B59';
  const tag = light ? '#EADBC8' : '#8A6F5C';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 292 72" width="292" height="72" role="img" aria-label="CoffeeLab">
  <rect x="0" y="6" width="60" height="60" rx="18" fill="${markBg}"/>
  <path d="M17 29 H43 V38 C43 46 38 51 30 51 C22 51 17 46 17 38 Z" fill="${cup}"/>
  <path d="M43 32 h4 a6.5 6.5 0 0 1 0 13 h-4" fill="none" stroke="${cup}" stroke-width="3.2" stroke-linecap="round"/>
  <ellipse cx="30" cy="29" rx="13" ry="3.6" fill="${cup}"/>
  <ellipse cx="30" cy="29" rx="10" ry="2.4" fill="${coffee}"/>
  <path d="M12 56 H48" stroke="${coffee}" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M25 23 c-3 -3 3 -5 0 -8 M35 23 c-3 -3 3 -5 0 -8" fill="none" stroke="${steam}" stroke-width="2.2" stroke-linecap="round"/>
  <text x="74" y="43" font-family="${SERIF}" font-size="33" font-weight="700" fill="${textMain}" letter-spacing="-.5">Coffee<tspan fill="${textAccent}">Lab</tspan></text>
  <text x="76" y="59" font-family="${SANS}" font-size="8.4" font-weight="600" letter-spacing="3.1" fill="${tag}">COFFEE &amp; ACCESSORIES</text>
</svg>`;
}

function markSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="18" fill="#3B2418"/>
  <path d="M18 28 H44 V38 C44 47 38 52 31 52 C24 52 18 47 18 38 Z" fill="#F6EFE6"/>
  <path d="M44 32 h4 a6.5 6.5 0 0 1 0 13 h-4" fill="none" stroke="#F6EFE6" stroke-width="3.4" stroke-linecap="round"/>
  <ellipse cx="31" cy="28" rx="14" ry="3.8" fill="#F6EFE6"/>
  <ellipse cx="31" cy="28" rx="10.5" ry="2.4" fill="#C68B59"/>
  <path d="M12 56 H50" stroke="#C68B59" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M26 22 c-3 -3 3 -5 0 -8 M36 22 c-3 -3 3 -5 0 -8" fill="none" stroke="#E4B77D" stroke-width="2.3" stroke-linecap="round"/>
</svg>`;
}

/* ---------------------------- Чашка (иллюстрация) ---------------------------- */

function cupGroup(opts) {
  const o = Object.assign({ steam: '#C68B59', steamOpacity: 0.45, glow: false }, opts || {});
  return `
  ${o.glow ? '<circle cx="260" cy="250" r="225" fill="#fff" opacity=".06"/>' : ''}
  <ellipse cx="260" cy="404" rx="176" ry="24" fill="#2A1810" opacity=".14"/>
  <ellipse cx="260" cy="392" rx="196" ry="35" fill="#EAD7C0"/>
  <ellipse cx="260" cy="387" rx="142" ry="21" fill="#F6EBDD"/>
  <path d="M364 262 C440 250 456 338 362 346" fill="none" stroke="#C9B49D" stroke-width="30" stroke-linecap="round"/>
  <path d="M366 268 C430 262 442 328 368 338" fill="none" stroke="#F8EEE0" stroke-width="13" stroke-linecap="round"/>
  <path d="M150 236 H370 C368 318 332 372 260 372 C188 372 152 318 150 236 Z" fill="url(#cupBody)"/>
  <path d="M330 244 C350 300 322 350 282 367 C336 362 368 316 370 238 Z" fill="#D9C4AB" opacity=".5"/>
  <path d="M174 252 C176 300 198 338 226 355" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="260" cy="236" rx="110" ry="22" fill="#FBF4EA"/>
  <ellipse cx="260" cy="238" rx="95" ry="15" fill="#4A2A1B"/>
  <ellipse cx="260" cy="238" rx="74" ry="9" fill="#9C6038" opacity=".85"/>
  <path d="M208 238 C228 230 250 247 270 238 C286 232 300 240 314 236" fill="none" stroke="#E4B77D" stroke-width="3" stroke-linecap="round" opacity=".72"/>
  <path d="M212 196 C190 160 238 140 216 94" fill="none" stroke="${o.steam}" stroke-width="10" stroke-linecap="round" opacity="${o.steamOpacity}"/>
  <path d="M262 190 C240 150 290 130 268 76" fill="none" stroke="${o.steam}" stroke-width="11" stroke-linecap="round" opacity="${o.steamOpacity}"/>
  <path d="M312 196 C292 164 332 146 314 108" fill="none" stroke="${o.steam}" stroke-width="9" stroke-linecap="round" opacity="${o.steamOpacity}"/>
  ${leaf(424, 352, -34, 1.25, '#3E6B52', 0.92)}
  ${leaf(456, 380, 16, 1.0, '#4F7A5F', 0.85)}
  ${leaf(402, 392, 128, 0.9, '#4F7A5F', 0.8)}
  ${bean(108, 398, -26, 1.55, '#8B5A36', '#3B2418')}
  ${bean(76, 356, 28, 1.2, '#C68B59', '#7A4A2A')}
  ${bean(446, 404, 18, 1.35, '#6B4226', '#2A1810')}
  ${bean(140, 126, 36, 0.95, '#C68B59', '#7A4A2A', 0.9)}
  ${star(190, 62, 0.8, '#E4B77D', 0.9)}
  ${star(390, 120, 0.6, '#E4B77D', 0.8)}
  ${star(452, 230, 0.5, '#E4B77D', 0.7)}
  `;
}

function heroCupSvg(light) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 470" width="520" height="470" role="img" aria-label="Чашка свежесваренного кофе CoffeeLab">
  <defs>
    <linearGradient id="cupBody" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#FFFCF7"/><stop offset=".55" stop-color="#F8EEE1"/><stop offset="1" stop-color="#E8D6C0"/>
    </linearGradient>
  </defs>
  ${cupGroup({ steam: light ? '#E4B77D' : '#C68B59', steamOpacity: light ? 0.62 : 0.42, glow: !!light })}
</svg>`;
}

/* ------------------------------- Пакет кофе --------------------------------- */

function bagMarkup(p) {
  return `
  <defs>
    <linearGradient id="bagBody" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" stop-color="${p.body1}"/><stop offset="1" stop-color="${p.body2}"/>
    </linearGradient>
    <linearGradient id="bagLabel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.label}"/><stop offset="1" stop-color="#F4EADC"/>
    </linearGradient>
  </defs>
  <ellipse cx="320" cy="420" rx="160" ry="22" fill="#2A1810" opacity=".17"/>
  <path d="M214 86 Q214 70 230 70 H410 Q426 70 426 86 L440 402 Q440 418 424 418 H216 Q200 418 200 402 Z" fill="url(#bagBody)"/>
  <path d="M230 104 L224 398" stroke="#fff" stroke-opacity=".12" stroke-width="10" stroke-linecap="round"/>
  <path d="M414 104 L424 398" stroke="#000" stroke-opacity=".13" stroke-width="12" stroke-linecap="round"/>
  <rect x="214" y="72" width="212" height="30" rx="7" fill="${p.band}"/>
  <path d="M232 88 H408" stroke="#fff" stroke-opacity=".2" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>
  <text x="320" y="93" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" letter-spacing="2.6" fill="${p.label}">CoffeeLab</text>
  <rect x="236" y="150" width="168" height="212" rx="10" fill="url(#bagLabel)"/>
  <rect x="244" y="158" width="152" height="196" rx="6" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity=".62"/>
  <text x="320" y="180" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="700" letter-spacing="2.2" fill="${p.accent}">${esc(p.eyebrow || 'SINGLE ORIGIN')}</text>
  <text x="320" y="212" text-anchor="middle" font-family="${SERIF}" font-size="24" font-weight="700" fill="#3B2418">${esc(p.origin)}</text>
  <text x="320" y="231" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" letter-spacing="2.2" fill="#3B2418" opacity=".72">${esc(p.name)}</text>
  <line x1="268" y1="244" x2="372" y2="244" stroke="${p.accent}" stroke-width="1.2" opacity=".55"/>
  ${p.notes.map((line, i) => `<text x="320" y="${264 + i * 13}" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="600" letter-spacing=".7" fill="#3B2418" opacity=".7">${esc(line)}</text>`).join('')}
  <g>${[1, 2, 3, 4, 5].map((n) => `<circle cx="${298 + (n - 1) * 11}" cy="300" r="3.6" fill="${n <= p.roast ? p.accent : '#3B2418'}" opacity="${n <= p.roast ? 1 : 0.14}"/>`).join('')}</g>
  <text x="320" y="330" text-anchor="middle" font-family="${SANS}" font-size="7.4" font-weight="700" letter-spacing="1.8" fill="${p.accent}">${esc(p.badge)}</text>
  <circle cx="398" cy="350" r="31" fill="${p.accent}"/>
  <circle cx="398" cy="350" r="26" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
  <text x="398" y="350" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" fill="#FFF9F1">${esc(p.weight)}</text>
  <text x="398" y="363" text-anchor="middle" font-family="${SANS}" font-size="6.4" font-weight="700" letter-spacing="1.4" fill="#FFF9F1" opacity=".86">NET WT</text>
  `;
}

/* ------------------------------ Паучи (молотый) ------------------------------ */

function pouchMarkup(p) {
  const grounds = Array.from({ length: 26 }, (_, i) => {
    const x = 258 + ((i * 37) % 124);
    const y = 314 + ((i * 23) % 46);
    const r = 1.6 + ((i * 7) % 3) * 0.6;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 === 0 ? '#8B5A36' : '#3B2418'}" opacity="${0.45 + (i % 4) * 0.12}"/>`;
  }).join('');
  return `
  <defs>
    <linearGradient id="bagBody" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" stop-color="${p.body1}"/><stop offset="1" stop-color="${p.body2}"/>
    </linearGradient>
    <linearGradient id="bagLabel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.label}"/><stop offset="1" stop-color="#F4EADC"/>
    </linearGradient>
  </defs>
  <ellipse cx="320" cy="422" rx="162" ry="22" fill="#2A1810" opacity=".17"/>
  <path d="M212 118 Q212 94 236 94 H404 Q428 94 428 118 L442 406 Q442 420 428 420 H212 Q198 420 198 406 Z" fill="url(#bagBody)"/>
  <path d="M228 132 L222 404" stroke="#fff" stroke-opacity=".14" stroke-width="10" stroke-linecap="round"/>
  <path d="M414 132 L426 404" stroke="#000" stroke-opacity=".13" stroke-width="12" stroke-linecap="round"/>
  <rect x="220" y="94" width="200" height="24" rx="8" fill="${p.band}"/>
  <path d="M226 130 H414" stroke="${p.band}" stroke-width="3" stroke-dasharray="5 5" opacity=".85"/>
  <text x="320" y="112" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" letter-spacing="2.4" fill="${p.label}">CoffeeLab</text>
  <rect x="244" y="148" width="152" height="122" rx="9" fill="url(#bagLabel)"/>
  <rect x="251" y="155" width="138" height="108" rx="5" fill="none" stroke="${p.accent}" stroke-width="1.1" opacity=".6"/>
  <text x="320" y="173" text-anchor="middle" font-family="${SANS}" font-size="7.4" font-weight="700" letter-spacing="2" fill="${p.accent}">${esc(p.small)}</text>
  <text x="320" y="201" text-anchor="middle" font-family="${SERIF}" font-size="23" font-weight="700" fill="#3B2418">${esc(p.title1)}</text>
  <text x="320" y="220" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700" letter-spacing="2.4" fill="#3B2418" opacity=".72">${esc(p.title2)}</text>
  <line x1="272" y1="231" x2="368" y2="231" stroke="${p.accent}" stroke-width="1.1" opacity=".55"/>
  ${p.notes.map((line, i) => `<text x="320" y="${245 + i * 12}" text-anchor="middle" font-family="${SANS}" font-size="7.6" font-weight="600" letter-spacing=".6" fill="#3B2418" opacity=".7">${esc(line)}</text>`).join('')}
  <rect x="250" y="300" width="140" height="70" rx="10" fill="#4A2E1E"/>
  <rect x="250" y="300" width="140" height="70" rx="10" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  ${grounds}
  <path d="M260 306 C270 330 266 350 262 364" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".18"/>
  <text x="320" y="388" text-anchor="middle" font-family="${SANS}" font-size="7" font-weight="700" letter-spacing="1.8" fill="#FBF4EA" opacity=".8">${esc(p.badge)}</text>
  <circle cx="400" cy="352" r="31" fill="${p.accent}"/>
  <circle cx="400" cy="352" r="26" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
  <text x="400" y="352" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" fill="#FFF9F1">${esc(p.weight)}</text>
  <text x="400" y="365" text-anchor="middle" font-family="${SANS}" font-size="6.4" font-weight="700" letter-spacing="1.4" fill="#FFF9F1" opacity=".86">NET WT</text>
  `;
}

/* -------------------------------- Капсулы ----------------------------------- */

function capsuleMarkup(x, y, scale, fill1, fill2, rim) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="0" cy="40" rx="34" ry="9" fill="#2A1810" opacity=".16"/>
    <path d="M-31 -18 Q-31 -46 0 -46 Q31 -46 31 -18 L27 22 Q25 36 12 36 H-12 Q-25 36 -27 22 Z" fill="url(#capGrad)"/>
    <path d="M-24 -14 Q-24 -38 0 -38 Q24 -38 24 -14 L21 18 Q20 28 10 28 H-10 Q-20 28 -21 18 Z" fill="${fill2}" opacity=".35"/>
    <ellipse cx="0" cy="-22" rx="31" ry="9" fill="${rim}"/>
    <ellipse cx="0" cy="-23" rx="24" ry="6" fill="#3B2418" opacity=".22"/>
    <path d="M-20 26 H20" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>
    <path d="M-22 -10 Q-20 -34 -2 -38" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="8" cy="12" r="7" fill="#fff" opacity=".22"/>
    <path d="M5 12 h6 M8 9 v6" stroke="#fff" stroke-width="1.5" opacity=".75" stroke-linecap="round"/>
  </g>`;
}

function capsulesMarkup(p) {
  return `
  <defs>
    <linearGradient id="boxGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.box1}"/><stop offset="1" stop-color="${p.box2}"/>
    </linearGradient>
    <linearGradient id="capGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.capsule2}"/><stop offset="1" stop-color="${p.capsule1}"/>
    </linearGradient>
  </defs>
  <ellipse cx="320" cy="420" rx="180" ry="24" fill="#2A1810" opacity=".18"/>
  <rect x="184" y="112" width="272" height="282" rx="20" fill="url(#boxGrad)"/>
  <rect x="184" y="112" width="272" height="40" rx="20" fill="#000" opacity=".18"/>
  <rect x="184" y="132" width="272" height="20" fill="#000" opacity=".16"/>
  <text x="320" y="140" text-anchor="middle" font-family="${SERIF}" font-size="16" font-weight="700" letter-spacing="3" fill="${p.accent}">CoffeeLab</text>
  <rect x="208" y="168" width="224" height="146" rx="12" fill="${p.label}"/>
  <rect x="216" y="176" width="208" height="130" rx="8" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity=".6"/>
  <text x="320" y="196" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="700" letter-spacing="2.6" fill="${p.accent}">${esc(p.eyebrow)}</text>
  <text x="320" y="235" text-anchor="middle" font-family="${SERIF}" font-size="34" font-weight="700" fill="#3B2418">${esc(p.title)}</text>
  <text x="320" y="254" text-anchor="middle" font-family="${SANS}" font-size="10.5" font-weight="700" letter-spacing="2.6" fill="#3B2418" opacity=".7">${esc(p.sub)}</text>
  <line x1="264" y1="266" x2="376" y2="266" stroke="${p.accent}" stroke-width="1.2" opacity=".55"/>
  ${p.notes.map((line, i) => `<text x="320" y="${281 + i * 13}" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="600" letter-spacing=".7" fill="#3B2418" opacity=".7">${esc(line)}</text>`).join('')}
  <circle cx="412" cy="340" r="30" fill="${p.accent}"/>
  <text x="412" y="340" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#FFF9F1">${esc(p.weight)}</text>
  <text x="412" y="353" text-anchor="middle" font-family="${SANS}" font-size="6.4" font-weight="700" letter-spacing="1.4" fill="#FFF9F1" opacity=".86">VOLUME</text>
  ${capsuleMarkup(252, 366, 1.25, p.capsule1, p.capsule2, p.rim)}
  ${capsuleMarkup(320, 380, 1.42, p.capsule1, p.capsule2, p.rim)}
  ${capsuleMarkup(390, 366, 1.25, p.capsule1, p.capsule2, p.rim)}
  `;
}

/* ------------------------------- Аксессуары --------------------------------- */

function v60Markup() {
  return `
  <defs>
    <linearGradient id="ceramic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF9"/><stop offset="1" stop-color="#E8DCCB"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>
    <linearGradient id="brew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4A2A"/><stop offset="1" stop-color="#3B2418"/></linearGradient>
  </defs>
  <ellipse cx="320" cy="428" rx="164" ry="22" fill="#2A1810" opacity=".17"/>
  <path d="M250 286 Q236 400 260 416 H380 Q404 400 390 286 Z" fill="url(#glass)" stroke="#fff" stroke-opacity=".8" stroke-width="2.5"/>
  <path d="M256 352 Q320 344 384 352 V404 Q384 412 376 412 H264 Q256 412 256 404 Z" fill="url(#brew)" opacity=".9"/>
  <ellipse cx="320" cy="352" rx="64" ry="10" fill="#9C6038"/>
  <path d="M268 300 Q262 360 268 400" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>
  <path d="M282 220 H358 L372 270 H268 Z" fill="#EADBC8" opacity=".55"/>
  <path d="M196 148 H444 L372 296 H268 Z" fill="url(#ceramic)" stroke="#D9C9B5" stroke-width="2"/>
  <ellipse cx="320" cy="148" rx="124" ry="25" fill="#FFFDF9" stroke="#D9C9B5" stroke-width="2"/>
  <ellipse cx="320" cy="150" rx="106" ry="19" fill="#EADBC8"/>
  <ellipse cx="320" cy="152" rx="92" ry="14" fill="#FFF9F0"/>
  <path d="M216 160 C236 196 262 244 280 286 M248 160 C262 200 280 244 294 290 M292 160 C296 204 304 248 310 292 M340 160 C336 204 330 248 326 292 M386 160 C370 204 350 248 336 290 M420 160 C394 200 364 246 344 288" fill="none" stroke="#D9C9B5" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
  <path d="M446 172 h22 a11 11 0 0 1 0 22 h-24" fill="none" stroke="#E8DCCB" stroke-width="12" stroke-linecap="round"/>
  <rect x="266" y="290" width="108" height="12" rx="6" fill="#E8DCCB"/>
  <text x="320" y="232" text-anchor="middle" font-family="${SERIF}" font-size="30" font-weight="700" fill="#A9703F">V60</text>
  <text x="320" y="250" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="700" letter-spacing="2.4" fill="#8A6F5C">CERAMIC DRIPPER · 02</text>
  <path d="M270 120 C256 100 286 88 272 64" fill="none" stroke="#C68B59" stroke-width="7" stroke-linecap="round" opacity=".4"/>
  <path d="M320 114 C306 92 338 80 322 54" fill="none" stroke="#C68B59" stroke-width="7" stroke-linecap="round" opacity=".4"/>
  <path d="M370 120 C358 100 386 88 372 66" fill="none" stroke="#C68B59" stroke-width="7" stroke-linecap="round" opacity=".4"/>
  ${bean(112, 408, -28, 1.5, '#8B5A36', '#3B2418')}
  ${bean(522, 414, 22, 1.35, '#6B4226', '#2A1810')}
  ${leaf(500, 330, -30, 1.1, '#3E6B52', 0.9)}
  ${leaf(470, 356, 150, 0.85, '#4F7A5F', 0.85)}
  `;
}

function grinderMarkup() {
  return `
  <defs>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9E4DD"/><stop offset=".35" stop-color="#FFFDF9"/><stop offset=".7" stop-color="#CFC8BF"/><stop offset="1" stop-color="#A9A198"/></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9A6B44"/><stop offset=".4" stop-color="#B9855A"/><stop offset="1" stop-color="#7A5232"/></linearGradient>
    <linearGradient id="hopper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F3E9DA"/><stop offset="1" stop-color="#D6C3A8"/></linearGradient>
  </defs>
  <ellipse cx="320" cy="426" rx="158" ry="22" fill="#2A1810" opacity=".17"/>
  <rect x="258" y="180" width="124" height="30" rx="10" fill="url(#hopper)"/>
  <path d="M282 152 H358 L370 184 H270 Z" fill="url(#hopper)"/>
  <ellipse cx="320" cy="152" rx="40" ry="9" fill="#FBF4EA"/>
  ${bean(308, 148, -30, 0.7, '#8B5A36', '#3B2418')}
  ${bean(334, 150, 25, 0.62, '#6B4226', '#2A1810')}
  <rect x="252" y="206" width="136" height="184" rx="18" fill="url(#steel)" stroke="#A9A198" stroke-width="1.5"/>
  <rect x="252" y="290" width="136" height="42" fill="url(#wood)"/>
  <path d="M262 298 H378 M262 306 H378 M262 314 H378 M262 322 H378" stroke="#fff" stroke-opacity=".12" stroke-width="1.4"/>
  <rect x="252" y="376" width="136" height="22" rx="9" fill="#5A4638"/>
  <path d="M270 218 V284" stroke="#fff" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>
  <rect x="284" y="238" width="72" height="34" rx="7" fill="#FBF4EA" stroke="#D9C9B5"/>
  <text x="320" y="252" text-anchor="middle" font-family="${SANS}" font-size="7.4" font-weight="700" letter-spacing="1.8" fill="#A9703F">COFFEE</text>
  <text x="320" y="264" text-anchor="middle" font-family="${SERIF}" font-size="12" font-weight="700" fill="#3B2418">CG-01</text>
  <path d="M320 152 V112" stroke="#3B2418" stroke-width="9" stroke-linecap="round"/>
  <path d="M320 112 H404" stroke="#3B2418" stroke-width="9" stroke-linecap="round"/>
  <circle cx="414" cy="112" r="19" fill="#C68B59" stroke="#8F5A33" stroke-width="2"/>
  <circle cx="408" cy="106" r="6" fill="#fff" opacity=".35"/>
  <text x="320" y="318" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#FBF4EA" opacity=".92" letter-spacing="1.5">CoffeeLab</text>
  ${bean(150, 408, -28, 1.45, '#8B5A36', '#3B2418')}
  ${bean(492, 410, 24, 1.3, '#6B4226', '#2A1810')}
  ${bean(474, 382, -10, 1.0, '#C68B59', '#7A4A2A')}
  ${leaf(496, 332, -32, 1.0, '#3E6B52', 0.88)}
  `;
}

function pitcherMarkup() {
  return `
  <defs>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D6D2CC"/><stop offset=".28" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E2DED8"/><stop offset=".82" stop-color="#B5AFA7"/><stop offset="1" stop-color="#918B83"/></linearGradient>
    <linearGradient id="milk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFE2CF"/></linearGradient>
  </defs>
  <ellipse cx="320" cy="424" rx="162" ry="23" fill="#2A1810" opacity=".17"/>
  <path d="M392 196 C470 190 478 320 398 338" fill="none" stroke="#B5AFA7" stroke-width="28" stroke-linecap="round"/>
  <path d="M396 202 C456 200 462 306 400 328" fill="none" stroke="#EDEAE4" stroke-width="13" stroke-linecap="round"/>
  <path d="M244 168 L214 150 L236 190 Z" fill="#D6D2CC"/>
  <path d="M250 160 H384 L402 310 Q406 392 320 398 Q234 392 238 310 Z" fill="url(#steel)" stroke="#9C958C" stroke-width="1.5"/>
  <ellipse cx="317" cy="162" rx="67" ry="14" fill="#FBF4EA" stroke="#B5AFA7" stroke-width="1.5"/>
  <ellipse cx="317" cy="163" rx="58" ry="10" fill="url(#milk)"/>
  <path d="M270 168 C286 156 312 172 330 164 C344 158 358 164 366 160" fill="none" stroke="#D9BFA2" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <path d="M264 196 C256 260 256 330 272 372" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="10" stroke-linecap="round"/>
  <path d="M374 196 C388 270 386 340 366 380" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="10" stroke-linecap="round"/>
  <text x="320" y="266" text-anchor="middle" font-family="${SERIF}" font-size="19" font-weight="700" fill="#3B2418" opacity=".82">CoffeeLab</text>
  <text x="320" y="282" text-anchor="middle" font-family="${SANS}" font-size="7.4" font-weight="700" letter-spacing="2.2" fill="#5B4032" opacity=".65">STAINLESS STEEL</text>
  <rect x="398" y="374" width="104" height="36" rx="18" fill="#3B2418"/>
  <text x="450" y="397" text-anchor="middle" font-family="${SERIF}" font-size="16" font-weight="700" fill="#FBF4EA">350 ml</text>
  ${bean(140, 410, -26, 1.5, '#8B5A36', '#3B2418')}
  ${bean(506, 416, 22, 1.3, '#6B4226', '#2A1810')}
  ${leaf(152, 352, -40, 1.0, '#3E6B52', 0.9)}
  ${leaf(120, 380, 160, 0.8, '#4F7A5F', 0.8)}
  ${star(188, 140, 0.7, '#E4B77D', 0.8)}
  `;
}

function filtersMarkup() {
  const stack = [];
  for (let i = 0; i < 6; i++) {
    const rot = -18 + i * 4.2;
    const cy = 330 - i * 9;
    stack.push(`<ellipse cx="278" cy="${cy}" rx="122" ry="92" transform="rotate(${rot} 278 ${cy})" fill="${i === 5 ? '#FFFBF5' : i % 2 ? '#F8EFE0' : '#F3E7D5'}" stroke="#D9C6AC" stroke-width="2"/>`);
  }
  return `
  <ellipse cx="320" cy="426" rx="176" ry="23" fill="#2A1810" opacity=".17"/>
  <rect x="376" y="128" width="142" height="262" rx="16" fill="#B9855A"/>
  <rect x="376" y="128" width="142" height="40" rx="16" fill="#8F5F3A"/>
  <rect x="376" y="150" width="142" height="18" fill="#8F5F3A"/>
  <path d="M392 160 H502" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-dasharray="4 6"/>
  <rect x="394" y="196" width="106" height="140" rx="10" fill="#FBF4EA"/>
  <text x="447" y="220" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="700" fill="#A9703F" letter-spacing="1">CoffeeLab</text>
  <text x="447" y="268" text-anchor="middle" font-family="${SERIF}" font-size="44" font-weight="700" fill="#3B2418">100</text>
  <text x="447" y="286" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="700" letter-spacing="2.4" fill="#3B2418" opacity=".7">FILTER PAPERS</text>
  <line x1="410" y1="296" x2="484" y2="296" stroke="#C68B59" stroke-width="1.2"/>
  <text x="447" y="314" text-anchor="middle" font-family="${SANS}" font-size="8" font-weight="700" letter-spacing="2" fill="#A9703F">SIZE 02</text>
  <text x="447" y="344" text-anchor="middle" font-family="${SANS}" font-size="7" font-weight="600" letter-spacing="1.4" fill="#8A6F5C">UNBLEACHED</text>
  ${stack.join('')}
  <ellipse cx="278" cy="286" rx="70" ry="48" transform="rotate(3 278 286)" fill="none" stroke="#D9C6AC" stroke-width="2.5" stroke-dasharray="5 5"/>
  <ellipse cx="278" cy="288" rx="46" ry="30" transform="rotate(3 278 288)" fill="#F3E7D5" opacity=".65"/>
  ${bean(112, 408, -28, 1.4, '#8B5A36', '#3B2418')}
  ${bean(500, 428, 20, 1.1, '#6B4226', '#2A1810')}
  ${leaf(560, 120, -28, 1.0, '#3E6B52', 0.88)}
  ${star(150, 140, 0.8, '#E4B77D', 0.85)}
  `;
}

function placeholderMarkup() {
  return `
  <defs>
    <linearGradient id="cupBody" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#FFFCF7"/><stop offset=".55" stop-color="#F8EEE1"/><stop offset="1" stop-color="#E8D6C0"/></linearGradient>
  </defs>
  <g transform="translate(60 6) scale(0.86)">
    ${cupGroup({ steam: '#C68B59', steamOpacity: 0.4 })}
  </g>
  `;
}

/* ----------------------------- Сборка товаров -------------------------------- */

const PRODUCTS_SPEC = [
  {
    file: 'ethiopia-yirgacheffe.svg', type: 'bag', c1: '#EEF0E4', c2: '#C9D6C4', accent: '#3E6B52', beanFill: '#7A5236',
    body1: '#4B7A5D', body2: '#2F5741', band: '#274A37', label: '#FBF6EC', accentLabel: '#C68B59', roast: 2,
    origin: 'ETHIOPIA', name: 'YIRGACHEFFE', notes: ['JASMINE · BERGAMOT', 'PEACH · HONEY'], weight: '250 g', badge: 'FILTER ROAST'
  },
  {
    file: 'colombia-supremo.svg', type: 'bag', c1: '#F8E9D9', c2: '#EBCBA9', accent: '#C68B59', beanFill: '#8B5A36',
    body1: '#C0643E', body2: '#93452A', band: '#7E3A22', label: '#FBF4EA', accentLabel: '#A9703F', roast: 3,
    origin: 'COLOMBIA', name: 'SUPREMO', notes: ['MILK CHOCOLATE · CARAMEL', 'RED APPLE'], weight: '250 g', badge: 'MEDIUM ROAST'
  },
  {
    file: 'brazil-santos.svg', type: 'bag', c1: '#F6EBCF', c2: '#E0C98F', accent: '#3E6B52', beanFill: '#8B5A36',
    body1: '#C99B3F', body2: '#9C7428', band: '#80601F', label: '#FBF4EA', accentLabel: '#3E6B52', roast: 4,
    origin: 'BRAZIL', name: 'SANTOS', notes: ['HAZELNUT · DARK CHOCOLATE', 'BROWN SUGAR'], weight: '1000 g', badge: 'ESPRESSO ROAST'
  },
  {
    file: 'kenya-aa.svg', type: 'bag', c1: '#F6E4D7', c2: '#E2B9A1', accent: '#C68B59', beanFill: '#8B5A36',
    body1: '#B24B35', body2: '#853324', band: '#6E2A1D', label: '#FBF4EA', accentLabel: '#A9703F', roast: 2,
    origin: 'KENYA', name: 'AA', notes: ['BLACKCURRANT · GRAPEFRUIT', 'DARK CHOCOLATE'], weight: '250 g', badge: 'LIGHT ROAST'
  },
  {
    file: 'guatemala-antigua.svg', type: 'bag', c1: '#ECEDD9', c2: '#C7D0AB', accent: '#C68B59', beanFill: '#7A5236',
    body1: '#668050', body2: '#475F37', band: '#394E2C', label: '#FBF4EA', accentLabel: '#A9703F', roast: 3,
    origin: 'GUATEMALA', name: 'ANTIGUA', notes: ['CACAO · CINNAMON', 'BAKED APPLE'], weight: '250 g', badge: 'MEDIUM ROAST'
  },
  {
    file: 'rwanda-bourbon.svg', type: 'bag', c1: '#EDE5EC', c2: '#D1C0D8', accent: '#C68B59', beanFill: '#7A5236',
    body1: '#735386', body2: '#523A61', band: '#422E4F', label: '#FBF4EA', accentLabel: '#A9703F', roast: 2,
    origin: 'RWANDA', name: 'BOURBON', notes: ['ROSE · APRICOT', 'BLACK TEA'], weight: '250 g', badge: 'LIGHT ROAST'
  },
  {
    file: 'dark-roast-espresso.svg', type: 'bag', c1: '#EDE3D9', c2: '#CDB9A6', accent: '#C68B59', beanFill: '#8B5A36',
    body1: '#3B3430', body2: '#1F1A17', band: '#161210', label: '#F3E7D8', accentLabel: '#C68B59', roast: 5,
    origin: 'ESPRESSO', name: 'DARK ROAST', notes: ['DARK CHOCOLATE · ALMOND', 'BURNT CARAMEL'], weight: '1000 g', badge: 'DARK ROAST'
  },
  {
    file: 'ground-morning-blend.svg', type: 'pouch', c1: '#F7EAD6', c2: '#E7CDA8', accent: '#3E6B52', beanFill: '#7A5236',
    body1: '#CDA679', body2: '#A67C50', band: '#7C5B3A', label: '#FBF4EA', accentLabel: '#3E6B52', roast: 3,
    small: 'GROUND COFFEE', title1: 'MORNING', title2: 'BLEND', notes: ['NUTS · MILK CHOCOLATE', 'CARAMEL'], weight: '250 g', badge: 'GROUND FOR FILTER'
  },
  {
    file: 'decaf-colombia.svg', type: 'pouch', c1: '#DFEBE6', c2: '#BBD3CA', accent: '#C68B59', beanFill: '#7A5236',
    body1: '#45766C', body2: '#2B514A', band: '#23433D', label: '#FBF4EA', accentLabel: '#A9703F', roast: 3,
    small: 'GROUND COFFEE', title1: 'COLOMBIA', title2: 'DECAF', notes: ['CACAO · PLUM', 'SUGARCANE'], weight: '250 g', badge: 'SUGARCANE DECAF'
  },
  {
    file: 'capsules-lungo.svg', type: 'capsules', c1: '#F7EAD6', c2: '#E9CDA6', accent: '#C68B59', beanFill: '#7A5236',
    box1: '#4A2E20', box2: '#2A1810', label: '#FBF4EA', accentLabel: '#E4B77D', title: 'LUNGO', sub: 'x10 CAPSULES', eyebrow: 'NESPRESSO ORIGINAL',
    notes: ['ROASTED ALMOND', 'CARAMEL · 110 ml'], weight: '110 ml', capsule1: '#C68B59', capsule2: '#E4B77D', rim: '#F3D9B8'
  },
  {
    file: 'capsules-espresso.svg', type: 'capsules', c1: '#F2E2DC', c2: '#DDB9AB', accent: '#C68B59', beanFill: '#7A5236',
    box1: '#7A3528', box2: '#4E1F17', label: '#FBF4EA', accentLabel: '#E4B77D', title: 'ESPRESSO', sub: 'x10 CAPSULES', eyebrow: 'NESPRESSO ORIGINAL',
    notes: ['DARK CHOCOLATE', 'INTENSE CREMA · 40 ml'], weight: '40 ml', capsule1: '#C68B59', capsule2: '#3B2418', rim: '#E9C79E'
  },
  {
    file: 'v60-dripper.svg', type: 'v60', c1: '#EEEAE0', c2: '#D2C8B6', accent: '#C68B59', beanFill: '#7A5236'
  },
  {
    file: 'coffee-grinder-hand.svg', type: 'grinder', c1: '#ECE3D7', c2: '#CFBEA9', accent: '#C68B59', beanFill: '#7A5236'
  },
  {
    file: 'milk-pitcher.svg', type: 'pitcher', c1: '#E6EBE8', c2: '#C2D1CB', accent: '#C68B59', beanFill: '#7A5236'
  },
  {
    file: 'filter-papers.svg', type: 'filters', c1: '#F2EADA', c2: '#DCCBAF', accent: '#C68B59', beanFill: '#7A5236'
  }
];

function buildProductSvg(spec) {
  let inner = '';
  let bg = { c1: spec.c1, c2: spec.c2, accent: spec.accent, beanFill: spec.beanFill };
  if (spec.type === 'bag') {
    inner = bagMarkup({ ...spec, accent: spec.accentLabel });
  } else if (spec.type === 'pouch') {
    inner = pouchMarkup({ ...spec, accent: spec.accentLabel });
  } else if (spec.type === 'capsules') {
    inner = capsulesMarkup({ ...spec, accent: spec.accentLabel, weight: spec.weight });
  } else if (spec.type === 'v60') {
    inner = v60Markup();
  } else if (spec.type === 'grinder') {
    inner = grinderMarkup();
  } else if (spec.type === 'pitcher') {
    inner = pitcherMarkup();
  } else if (spec.type === 'filters') {
    inner = filtersMarkup();
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480" role="img" aria-label="CoffeeLab — ${esc(spec.file.replace('.svg', '').replace(/-/g, ' '))}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${spec.c1}"/><stop offset="1" stop-color="${spec.c2}"/></linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".52"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bg)"/>
  <rect width="640" height="480" fill="url(#glow)"/>
  <circle cx="320" cy="252" r="218" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
  <circle cx="320" cy="252" r="176" fill="#fff" opacity=".15"/>
  <circle cx="84" cy="90" r="34" fill="#fff" opacity=".18"/>
  <circle cx="576" cy="404" r="46" fill="${spec.accent}" opacity=".12"/>
  ${bean(72, 394, -28, 1.3, spec.beanFill, '#3B2418')}
  ${bean(570, 118, 24, 1.15, spec.beanFill, '#3B2418')}
  ${bean(582, 386, -40, 0.95, spec.beanFill, '#3B2418')}
  ${brandMark()}
  ${inner}
</svg>`;
}

/* --------------------------------- Слайды ----------------------------------- */

function slide1() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="1600" height="700" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A1810"/><stop offset=".55" stop-color="#3B2418"/><stop offset="1" stop-color="#5A3826"/></linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#D69A62" stop-opacity=".5"/><stop offset=".6" stop-color="#C68B59" stop-opacity=".16"/><stop offset="1" stop-color="#C68B59" stop-opacity="0"/></radialGradient>
    <linearGradient id="cupBody" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#FFFCF7"/><stop offset=".55" stop-color="#F8EEE1"/><stop offset="1" stop-color="#E8D6C0"/></linearGradient>
  </defs>
  <rect width="1600" height="700" fill="url(#bg)"/>
  <ellipse cx="1210" cy="330" rx="560" ry="480" fill="url(#glow)"/>
  <circle cx="1210" cy="350" r="330" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>
  <circle cx="1210" cy="350" r="392" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>
  <circle cx="1210" cy="350" r="264" fill="none" stroke="#E4B77D" stroke-opacity=".14" stroke-width="1.5" stroke-dasharray="4 10"/>
  <g opacity=".55">${bean(90, 618, -28, 2.4, '#5A3826', '#2A1810')}${bean(170, 668, 20, 1.8, '#4A2C1E', '#2A1810')}</g>
  <g transform="translate(892 62) scale(1.2)">${cupGroup({ steam: '#E4B77D', steamOpacity: 0.5 })}</g>
  ${bean(842, 566, -32, 2.1, '#8B5A36', '#2A1810')}
  ${bean(1500, 170, 26, 1.9, '#C68B59', '#7A4A2A')}
  ${bean(1440, 628, 38, 1.7, '#6B4226', '#1E120C')}
  ${bean(760, 120, 12, 1.5, '#C68B59', '#7A4A2A', 0.8)}
  ${leaf(1420, 560, -30, 2.2, '#3E6B52', 0.85)}
  ${leaf(1480, 606, 20, 1.7, '#4F7A5F', 0.8)}
  ${star(880, 200, 1.4, '#E4B77D', 0.75)}
  ${star(1520, 300, 1.0, '#E4B77D', 0.7)}
  ${star(1040, 86, 0.9, '#E4B77D', 0.65)}
  <circle cx="1560" cy="60" r="160" fill="#fff" opacity=".025"/>
  <circle cx="60" cy="360" r="130" fill="#fff" opacity=".02"/>
</svg>`;
}

function slide2() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="1600" height="700" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FAF1E5"/><stop offset=".55" stop-color="#F1DFC9"/><stop offset="1" stop-color="#E3C6A4"/></linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".85"/><stop offset=".65" stop-color="#FFFFFF" stop-opacity=".25"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1600" height="700" fill="url(#bg)"/>
  <ellipse cx="1240" cy="330" rx="520" ry="430" fill="url(#glow)"/>
  <circle cx="1240" cy="350" r="318" fill="#FBF4EA" opacity=".7"/>
  <circle cx="1240" cy="350" r="360" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
  <circle cx="1240" cy="350" r="252" fill="none" stroke="#C68B59" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="4 10"/>
  <g opacity=".6">${bean(110, 600, -28, 2.3, '#C68B59', '#7A4A2A')}${bean(190, 660, 20, 1.7, '#B9855A', '#7A4A2A')}</g>
  <g transform="translate(932 76) scale(1.08)">${bagMarkup({
    body1: '#4B7A5D', body2: '#2F5741', band: '#274A37', label: '#FBF6EC', accent: '#C68B59',
    roast: 2, origin: 'ETHIOPIA', name: 'YIRGACHEFFE', notes: ['JASMINE · BERGAMOT', 'PEACH · HONEY'],
    weight: '250 g', badge: 'FILTER ROAST'
  })}</g>
  ${bean(950, 640, -28, 1.7, '#8B5A36', '#3B2418')}
  ${bean(1490, 620, 24, 1.9, '#6B4226', '#2A1810')}
  ${bean(1520, 180, -18, 1.6, '#8B5A36', '#3B2418')}
  ${bean(890, 180, 24, 1.2, '#C68B59', '#7A4A2A', 0.85)}
  ${leaf(1520, 540, -34, 1.9, '#3E6B52', 0.85)}
  ${leaf(880, 520, 150, 1.6, '#4F7A5F', 0.75)}
  ${star(1580, 330, 1.2, '#C68B59', 0.6)}
  ${star(900, 110, 1.0, '#C68B59', 0.55)}
  <circle cx="40" cy="60" r="170" fill="#fff" opacity=".22"/>
</svg>`;
}

function slide3() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="1600" height="700" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B382B"/><stop offset=".55" stop-color="#2A5140"/><stop offset="1" stop-color="#3E6B52"/></linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#E4B77D" stop-opacity=".42"/><stop offset=".6" stop-color="#C68B59" stop-opacity=".14"/><stop offset="1" stop-color="#C68B59" stop-opacity="0"/></radialGradient>
    <linearGradient id="capGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4B77D"/><stop offset="1" stop-color="#C68B59"/></linearGradient>
  </defs>
  <rect width="1600" height="700" fill="url(#bg)"/>
  <ellipse cx="1220" cy="350" rx="540" ry="460" fill="url(#glow)"/>
  <circle cx="1220" cy="350" r="320" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="2"/>
  <circle cx="1220" cy="350" r="380" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>
  <circle cx="1220" cy="350" r="258" fill="none" stroke="#E4B77D" stroke-opacity=".22" stroke-width="1.5" stroke-dasharray="4 10"/>
  <g opacity=".55">${bean(90, 618, -28, 2.4, '#5A3826', '#1B382B')}${bean(170, 668, 20, 1.8, '#8B5A36', '#1B382B')}</g>
  <ellipse cx="1230" cy="606" rx="270" ry="34" fill="#0E2119" opacity=".4"/>
  ${capsuleMarkup(1070, 420, 3.0, '#C68B59', '#E4B77D', '#F3D9B8')}
  ${capsuleMarkup(1236, 448, 3.5, '#C68B59', '#E4B77D', '#F3D9B8')}
  ${capsuleMarkup(1410, 420, 3.0, '#C68B59', '#E4B77D', '#F3D9B8')}
  ${bean(970, 600, -32, 1.9, '#C68B59', '#7A4A2A')}
  ${bean(1510, 250, 26, 1.8, '#8B5A36', '#2A1810')}
  ${bean(1550, 560, 38, 1.6, '#6B4226', '#1E120C')}
  ${leaf(960, 160, -24, 2.0, '#4F7A5F', 0.9)}
  ${leaf(1010, 122, 40, 1.5, '#3E6B52', 0.8)}
  ${star(1000, 300, 1.3, '#E4B77D', 0.75)}
  ${star(1530, 380, 1.0, '#E4B77D', 0.7)}
  <circle cx="60" cy="80" r="150" fill="#fff" opacity=".025"/>
</svg>`;
}

/* --------------------------------- Карта ------------------------------------ */

function mapSvg() {
  const buildings = [];
  const blocks = [
    [70, 150, 190, 96], [286, 170, 150, 76], [470, 110, 170, 78], [676, 90, 160, 70], [860, 150, 110, 86],
    [90, 300, 170, 92], [290, 300, 120, 90], [600, 300, 150, 90], [780, 290, 150, 82],
    [420, 420, 140, 66], [610, 430, 160, 70], [820, 420, 140, 72], [80, 470, 180, 80]
  ];
  blocks.forEach(([x, y, w, h], i) => {
    buildings.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${i % 3 === 0 ? '#E7DBC9' : i % 3 === 1 ? '#EADFD0' : '#E3D6C3'}" stroke="#D9CBB8" stroke-width="1.5"/>`);
  });

  const bldgs = [];
  for (let i = 0; i < 34; i++) {
    const x = 90 + ((i * 53) % 780);
    const y = 170 + ((i * 71) % 300);
    bldgs.push(`<rect x="${x}" y="${y}" width="${18 + (i % 4) * 8}" height="${12 + (i % 3) * 5}" rx="4" fill="#CDBEA9" opacity=".6"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" width="1000" height="620" role="img" aria-label="Схематичная карта Владимира: кофейня CoffeeLab на улице Большая Московская, 19а">
  <defs>
    <linearGradient id="mapBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5EFE4"/><stop offset="1" stop-color="#EBE1D1"/></linearGradient>
    <linearGradient id="river" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B9D6D2"/><stop offset="1" stop-color="#9FC6C4"/></linearGradient>
    <filter id="pinShadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#2A1810" flood-opacity=".3"/></filter>
    <filter id="cardShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#2A1810" flood-opacity=".25"/></filter>
  </defs>
  <rect width="1000" height="620" fill="url(#mapBg)"/>

  <!-- парк -->
  <path d="M70 470 H250 Q270 470 270 490 V560 Q270 585 245 585 H70 Z" fill="#CFE0C6"/>
  <g fill="#A9C69C">
    <circle cx="105" cy="510" r="18"/><circle cx="140" cy="535" r="22"/><circle cx="188" cy="512" r="17"/><circle cx="222" cy="548" r="20"/><circle cx="170" cy="560" r="14"/>
  </g>
  <text x="112" y="492" font-family="${SANS}" font-size="12" font-weight="700" fill="#4C6B48">Центральный парк</text>

  <!-- кварталы -->
  ${buildings.join('\n  ')}
  ${bldgs.join('\n  ')}

  <!-- река -->
  <path d="M0 590 C140 566 260 596 400 584 C560 570 660 604 820 584 C900 574 960 580 1000 572 L1000 620 L0 620 Z" fill="url(#river)"/>
  <path d="M0 600 C150 580 270 606 410 594 C560 582 670 612 830 594 C900 586 960 590 1000 584" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
  <text x="640" y="612" font-family="${SANS}" font-size="11.5" font-style="italic" font-weight="600" fill="#4F7F7E" letter-spacing="1">р. Клязьма</text>

  <!-- улицы: подложка + полотно -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M40 566 L450 360 L720 250 L960 130" stroke="#D8C9B4" stroke-width="38"/>
    <path d="M40 566 L450 360 L720 250 L960 130" stroke="#FFFDF8" stroke-width="28"/>
    <path d="M300 70 L380 220 L420 380 L400 560" stroke="#D8C9B4" stroke-width="24"/>
    <path d="M300 70 L380 220 L420 380 L400 560" stroke="#FFFDF8" stroke-width="16"/>
    <path d="M120 230 L540 250 L840 290 L980 320" stroke="#D8C9B4" stroke-width="20"/>
    <path d="M120 230 L540 250 L840 290 L980 320" stroke="#FFFDF8" stroke-width="13"/>
    <path d="M560 80 L600 240 L640 420 L700 560" stroke="#D8C9B4" stroke-width="20"/>
    <path d="M560 80 L600 240 L640 420 L700 560" stroke="#FFFDF8" stroke-width="13"/>
    <path d="M80 420 L300 430 L520 470 L760 520" stroke="#D8C9B4" stroke-width="18"/>
    <path d="M80 420 L300 430 L520 470 L760 520" stroke="#FFFDF8" stroke-width="11"/>
  </g>

  <!-- подписи улиц -->
  <g font-family="${SANS}" font-size="12.5" font-weight="700" fill="#8A7A69">
    <text x="500" y="300" transform="rotate(-26 500 300)" letter-spacing=".6">ул. Большая Московская</text>
    <text x="336" y="180" transform="rotate(74 336 180)" letter-spacing=".4">ул. Девическая</text>
    <text x="770" y="278" transform="rotate(6 770 278)" letter-spacing=".4">ул. Гагарина</text>
    <text x="640" y="470" transform="rotate(68 640 470)" letter-spacing=".4">ул. Октябрьская</text>
  </g>

  <!-- Соборная площадь -->
  <g transform="translate(500 392)">
    <circle r="26" fill="#F6E9D3" stroke="#C68B59" stroke-width="2"/>
    <path d="M-12 8 H12 M-8 8 V-4 M0 8 V-12 M8 8 V-4 M-11 -4 H11 M0 -12 V-17" fill="none" stroke="#A9703F" stroke-width="2.4" stroke-linecap="round"/>
    <text x="0" y="46" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="700" fill="#7C6A5C">Соборная площадь</text>
  </g>

  <!-- Золотые ворота -->
  <g transform="translate(790 214)">
    <rect x="-19" y="-18" width="38" height="36" rx="8" fill="#F6E9D3" stroke="#C68B59" stroke-width="2"/>
    <path d="M-9 12 V-8 H9 V12 M-5 12 V2 H5 V12" fill="none" stroke="#A9703F" stroke-width="2.2"/>
    <text x="0" y="38" text-anchor="middle" font-family="${SANS}" font-size="11.5" font-weight="700" fill="#7C6A5C">Золотые ворота</text>
  </g>

  <!-- остановка -->
  <g transform="translate(452 336)">
    <rect x="-10" y="-10" width="20" height="20" rx="5" fill="#3E6B52"/>
    <text x="0" y="4" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="#fff">A</text>
  </g>

  <!-- метка CoffeeLab -->
  <g transform="translate(590 302)" filter="url(#pinShadow)">
    <circle r="38" fill="#C68B59" opacity=".22"/>
    <circle r="27" fill="#C68B59" opacity=".32"/>
    <path d="M0 34 C-8 22 -26 8 -26 -10 A26 26 0 1 1 26 -10 C26 8 8 22 0 34 Z" fill="#3B2418"/>
    <circle cx="0" cy="-10" r="17" fill="#F6EFE6"/>
    <path d="M-9 -11 H7 V-4 C7 1 4 4 0 4 C-5 4 -8 1 -8 -4 Z" fill="#3B2418"/>
    <path d="M7 -8 h3 a3.5 3.5 0 0 1 0 7 h-3" fill="none" stroke="#3B2418" stroke-width="2"/>
    <path d="M-3 -15 c-2 -2 2 -3 0 -5 M2 -15 c-2 -2 2 -3 0 -5" fill="none" stroke="#C68B59" stroke-width="1.7" stroke-linecap="round"/>
  </g>

  <!-- карточка подписи -->
  <g transform="translate(440 142)" filter="url(#cardShadow)">
    <rect width="304" height="84" rx="16" fill="#3B2418"/>
    <circle cx="32" cy="42" r="18" fill="#C68B59"/>
    <path d="M25 37 h11 v6 a6 6 0 0 1 -11 0 Z" fill="#FFF9F1"/>
    <path d="M36 39 h3 a3 3 0 0 1 0 6 h-3" fill="none" stroke="#FFF9F1" stroke-width="1.8"/>
    <text x="60" y="38" font-family="${SERIF}" font-size="23" font-weight="700" fill="#FBF7F1">CoffeeLab</text>
    <text x="60" y="57" font-family="${SANS}" font-size="11.5" font-weight="600" fill="#EADBC8" opacity=".9">ул. Большая Московская, 19а</text>
    <text x="60" y="73" font-family="${SANS}" font-size="10" font-weight="600" fill="#E4B77D">Ежедневно · 09:00–22:00</text>
    <path d="M142 84 L154 84 L148 96 Z" fill="#3B2418"/>
  </g>

  <!-- компас -->
  <g transform="translate(922 70)">
    <circle r="32" fill="#FFFDF8" stroke="#D8C9B4" stroke-width="1.5"/>
    <path d="M0 -21 L8 6 L0 1 L-8 6 Z" fill="#C68B59"/>
    <text x="0" y="-36" text-anchor="middle" font-family="${SERIF}" font-size="14" font-weight="700" fill="#3B2418">N</text>
  </g>

  <!-- масштаб и примечание -->
  <g transform="translate(44 40)">
    <rect width="232" height="34" rx="17" fill="#FFFDF8" opacity=".92" stroke="#E2D6C5"/>
    <path d="M18 17 H78 M18 12 V22 M48 13 V21 M78 12 V22" stroke="#3B2418" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <text x="92" y="21" font-family="${SANS}" font-size="10.5" font-weight="600" fill="#5B4032">0 — 200 м · схема</text>
  </g>
  <text x="960" y="604" text-anchor="end" font-family="${SANS}" font-size="9.5" fill="#9A8877">Схематичная карта · не для навигации</text>
</svg>`;
}

/* --------------------------------- Запись ----------------------------------- */

function write(rel, content) {
  const full = path.join(PUBLIC, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content.trim() + '\n', 'utf8');
  return full;
}

let count = 0;

write('images/logo.svg', logoSvg(false));
write('images/logo-light.svg', logoSvg(true));
write('images/logo-mark.svg', markSvg());
write('images/hero-cup.svg', heroCupSvg(false));
write('images/hero-cup-light.svg', heroCupSvg(true));
count += 5;

write('images/slides/slide-1.svg', slide1());
write('images/slides/slide-2.svg', slide2());
write('images/slides/slide-3.svg', slide3());
count += 3;

for (const spec of PRODUCTS_SPEC) {
  write('images/products/' + spec.file, buildProductSvg(spec));
  count += 1;
}

write(
  'images/products/placeholder.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480" role="img" aria-label="CoffeeLab — изображение товара">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4EBDD"/><stop offset="1" stop-color="#E2C8A8"/></linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bg)"/>
  <rect width="640" height="480" fill="url(#glow)"/>
  <circle cx="320" cy="252" r="218" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>
  <circle cx="320" cy="252" r="176" fill="#fff" opacity=".18"/>
  ${brandMark()}
  ${placeholderMarkup()}
</svg>`
);
count += 1;

write('images/map-vladimir.svg', mapSvg());
count += 1;

console.log(`☕ Сгенерировано SVG-файлов: ${count}`);
console.log('   Логотипы, 3 слайда, 15 товаров + placeholder, hero-чашка, карта Владимира.');
console.log('   Папка: ' + IMG);
