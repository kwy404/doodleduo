// Builds the static site in docs/ in four languages (English at the root, pt, es and ja in
// folders): the home page, the 404 page, sitemap.xml, robots.txt, the favicon and the README
// banners. Strings come from site/i18n/<lang>.json, the art from site/art.mjs and the icons
// from docs/assets/icons.svg. The og image is rendered by site/og.mjs.
//
//   npm run site:build        (or: node site/build.mjs --check, used by CI)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DARK, DOODLES, LIGHT, VARS, bottle, door, duck, pairScene, room, tapKnob } from './art.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const docs = path.join(root, 'docs');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

export const LANGS = ['en', 'pt', 'es', 'ja'];
const SITE = 'https://kwy404.github.io/doodleduo/';
const BASE_PATH = '/doodleduo/';
const REPO = 'https://github.com/kwy404/doodleduo';
const AUTHOR_URL = 'https://github.com/kwy404';
const DATE = '2026-12-04';
const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css';
const VOODOO_JS = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js';
const LIBS = { monsoon: ['Monsoon', 'https://github.com/kwy404/monsoon'], voodoo: ['Voodoo.js', 'https://github.com/kwy404/Voodoo.js'] };
const PROJECTS = [
  ['Monsoon', 'https://kwy404.github.io/monsoon/'],
  ['Voodoo.js', 'https://kwy404.github.io/Voodoo.js/'],
  ['vueleap', 'https://kwy404.github.io/vueleap/'],
  ['graphemely', 'https://kwy404.github.io/graphemely/'],
  ['glyphfox', 'https://kwy404.github.io/glyphfox/'],
];
const META = {
  en: { html: 'en', og: 'en_US', hreflang: 'en' },
  pt: { html: 'pt-BR', og: 'pt_BR', hreflang: 'pt-BR' },
  es: { html: 'es', og: 'es_ES', hreflang: 'es' },
  ja: { html: 'ja', og: 'ja_JP', hreflang: 'ja' },
};
const WORDS = ['lamp', 'otter', 'river', 'cloud', 'pepper', 'violin'];

// ------------------------------------------------------------ helpers
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Visible text: escaped, and hyphens never start a new line (U+2011 does not break). */
const tx = (s) => esc(s).replaceAll('-', '\u2011');
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const dirOf = (lang) => (lang === 'en' ? '' : `${lang}/`);
const urlOf = (lang) => SITE + dirOf(lang);
const read = (...p) => readFileSync(path.join(root, ...p), 'utf8');
const put = (file, text) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
};

const dictionaries = {};
function strings(lang) {
  const data = (dictionaries[lang] ??= JSON.parse(read('site', 'i18n', `${lang}.json`)));
  const t = (key, vars = {}) => {
    const v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data);
    if (v === undefined) throw new Error(`site/i18n/${lang}.json: missing key ${key}`);
    return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : v;
  };
  t.data = data;
  return t;
}

// ------------------------------------------------------------ icons and art
const SPRITE_SRC = read('docs', 'assets', 'icons.svg');
const SYMBOLS = Object.fromEntries([...SPRITE_SRC.matchAll(/<symbol id="(i-[a-z0-9-]+)"[\s\S]*?<\/symbol>/g)].map((m) => [m[1], m[0]]));
const icon = (name, cls = 'bt-ic') => {
  if (!SYMBOLS[`i-${name}`]) throw new Error(`icon i-${name} is not in docs/assets/icons.svg`);
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
};
/** Inline sprite with only the symbols a page uses. */
const spriteFor = (html) => {
  const ids = [...new Set([...html.matchAll(/href="#(i-[a-z0-9-]+)"/g)].map((m) => m[1]))].sort();
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${ids.map((id) => SYMBOLS[id]).join('')}</defs></svg>`;
};

const brandMark = () => `<svg viewBox="58 8 134 88" aria-hidden="true" focusable="false">${duck(VARS, 'mabel')}</svg>`;

/** Favicon: the duck's head on a tile, drawn with the light palette. */
function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${LIGHT.wall}"/><rect x="2" y="2" width="60" height="60" rx="13" fill="none" stroke="${LIGHT.line}" stroke-width="3"/><svg x="3" y="12" width="58" height="40" viewBox="58 8 134 88">${duck(LIGHT, 'mabel')}</svg></svg>\n`;
}

// ------------------------------------------------------------ cache busting
// Ten hex of a sha256 over every site asset, appended as ?v= to each local script, stylesheet
// and image the pages load.
const VERSIONED = ['docs/site.js', 'docs/site.css', 'docs/fonts/fonts.css'];
export const V = createHash('sha256')
  .update(VERSIONED.map((f) => f + '\n' + read(...f.split('/'))).join('\n'))
  .update(faviconSvg())
  .update(existsSync(path.join(docs, 'og.png')) ? readFileSync(path.join(docs, 'og.png')) : '')
  .digest('hex')
  .slice(0, 10);

// ------------------------------------------------------------ the page
const LANG_BOOT = `<script>(function(){try{var k='doodleduo:lang',s=localStorage.getItem(k);if(s)return;var l=(navigator.language||'').slice(0,2).toLowerCase();if(l==='pt'||l==='es'||l==='ja'){localStorage.setItem(k,l);location.replace(l+'/'+location.search+location.hash)}else localStorage.setItem(k,'en')}catch(e){}})();</script>`;
const THEME_BOOT = `<script>(function(){var r=document.documentElement,t=null;try{t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t)}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.setAttribute('data-theme',t);r.style.colorScheme='only '+t})();</script>`;
const CS_FORCE = read('site', 'cs-force.html').trim();

function head({ lang, t, base, title, description, ld }) {
  const alt = LANGS.map((l) => `<link rel="alternate" hreflang="${META[l].hreflang}" href="${urlOf(l)}">`).join('\n');
  const others = LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${META[l].og}">`).join('\n');
  return `<!doctype html>
<html lang="${META[lang].html}" data-theme="light">
<head>${CS_FORCE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
${THEME_BOOT}
${lang === 'en' ? LANG_BOOT : ''}
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${urlOf(lang)}">
${alt}
<link rel="alternate" hreflang="x-default" href="${urlOf('en')}">
<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#f2f7f6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1a21" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="doodleduo">
<meta property="og:locale" content="${META[lang].og}">
${others}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${urlOf(lang)}">
<meta property="og:image" content="${SITE}og.png?v=${V}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t('meta.ogAlt'))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}og.png?v=${V}">
<meta name="twitter:image:alt" content="${esc(t('meta.ogAlt'))}">
<link rel="icon" href="${base}favicon.svg?v=${V}" type="image/svg+xml">
<link rel="stylesheet" href="${base}fonts/fonts.css?v=${V}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${base}site.css?v=${V}">
<script src="${VOODOO_JS}" data-manual defer></script>
<script type="module" src="${base}site.js?v=${V}"></script>
<script type="application/ld+json">${json(ld)}</script>
</head>`;
}

function buildPage(lang) {
  const t = strings(lang);
  const base = lang === 'en' ? '' : '../';
  const appUrl = `${base}app/`;
  const C = VARS;
  const A = (n) => `<a href="${appUrl}">${n}</a>`;
  void A;

  // ----- header
  const navItems = ['words', 'talk', 'merge', 'tools', 'privacy', 'faq'];
  const langItems = LANGS.map(
    (l) => `<li><a href="${base}${dirOf(l) || './'}" hreflang="${META[l].hreflang}" lang="${META[l].html}"${l === lang ? ' aria-current="true"' : ''}>${esc(t(`lang.${l}`))}</a></li>`,
  ).join('');
  const header = `<header class="bt-head" :class="{ 'is-scrolled': UI.scrolled }">
<div class="bt-head-in">
<a class="bt-brand" href="${base}${dirOf(lang) || './'}" aria-label="${esc(t('nav.home'))}">${brandMark()}<span>doodleduo</span></a>
<nav class="bt-nav" id="site-nav" aria-label="${esc(t('nav.main'))}" :class="{ 'is-open': UI.open }">${navItems
    .map((k) => `<a href="#${k}" @click="closeMenus()">${tx(t(`nav.${k}`))}</a>`)
    .join('')}</nav>
<div class="bt-head-end">
<div class="bt-langs">
<button type="button" class="bt-lang-btn" id="lang-btn" aria-haspopup="true" aria-expanded="false" :aria-expanded="UI.lang ? 'true' : 'false'" aria-controls="lang-list" aria-label="${esc(t('nav.lang'))}: ${esc(t(`lang.${lang}`))}" @click="UI.lang = !UI.lang">${icon('globe')}<span>${lang.toUpperCase()}</span></button>
<ul class="bt-lang-list" id="lang-list" aria-label="${esc(t('nav.lang'))}" style="display:none" v-show="UI.lang">${langItems}</ul>
</div>
<style>@media(max-width:480px){.sponsor-link{display:none!important}}</style><a class="bt-iconbtn sponsor-link" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor"><svg viewBox="0 0 24 24" width="20" height="20" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><button type="button" class="bt-tap" aria-label="${esc(t('nav.theme'))}" title="${esc(t('nav.themeTitle'))}" aria-pressed="false" :aria-pressed="UI.dark ? 'true' : 'false'" @click="toggleTheme()">${tapKnob(C)}</button>
<button type="button" class="bt-iconbtn bt-menu-btn" id="menu-btn" aria-label="${esc(t('nav.menu'))}" aria-controls="site-nav" aria-expanded="false" :aria-expanded="UI.open ? 'true' : 'false'" @click="UI.open = !UI.open">${icon('menu', 'bt-ic')}</button>
</div></div></header>`;

  // ----- hero
  const [clearA, clearB] = t('hero.clear').split('{n}');
  const brushes = ['finger', 'palm', 'sponge'];
  const bubbles = [
    [8, 12, 11, 0], [24, 18, 9, 3], [46, 10, 14, 6], [62, 20, 8, 2], [78, 14, 12, 5], [90, 22, 10, 8], [36, 16, 7, 9], [70, 12, 9, 11],
  ]
    .map(([x, s, d, tt]) => `<i style="--x:${x}%;--s:${s}px;--d:${tt}s;--t:${d + 6}s"></i>`)
    .join('');
  const hero = `<section class="bt-hero" aria-labelledby="hero-title"><div class="bt-wrap">
<div class="bt-mirror"><div class="bt-glass bt-hero-glass" id="hero-glass" role="group" aria-label="${esc(t('hero.mirrorLabel'))}">
<div class="bt-room" role="img" aria-label="${esc(t('hero.sceneAlt'))}">${room(C, { dark: false }).replace('role="img" ', '')}</div>
<canvas class="bt-fog" id="hero-fog" aria-hidden="true"></canvas>
<div class="bt-bubbles" aria-hidden="true">${bubbles}</div>
<div class="bt-copy">
<p class="bt-eyebrow">${tx(t('hero.eyebrow'))}</p>
<h1 class="bt-h1" id="hero-title">${tx(t('hero.title'))}</h1>
<p class="bt-lead">${tx(t('hero.lead'))}</p>
<div class="bt-cta"><a class="bt-btn" href="${appUrl}">${icon('pen')}${tx(t('hero.start'))}</a><a class="bt-btn bt-btn-ghost" href="#words">${tx(t('hero.story'))}</a></div>
<div class="bt-tools">
<div class="bt-seg" role="radiogroup" aria-label="${esc(t('hero.mirrorLabel'))}" @keydown="radioKey($event)">${brushes
    .map(
      (b) => `<button type="button" role="radio" aria-checked="${b === 'finger'}" tabindex="${b === 'finger' ? 0 : -1}" :aria-checked="UI.brush === '${b}' ? 'true' : 'false'" :tabindex="UI.brush === '${b}' ? 0 : -1" @click="UI.brush = '${b}'">${tx(t(`hero.${b}`))}</button>`,
    )
    .join('')}</div>
<button type="button" class="bt-btn bt-btn-ghost bt-btn-sm" @click="refogHero()">${tx(t('hero.fogAgain'))}</button>
<span class="bt-hint">${icon('wave', 'bt-ic')}<span>${tx(t('hero.hint'))}</span></span>
<span class="bt-clear" aria-hidden="true">${esc(clearA)}<span v-text="UI.clear">0</span>${esc(clearB)}</span>
</div>
</div>
</div></div>
</div></section>`;

  // ----- six words
  const ways = [
    ['type', 'words', 'type', 'typeText'],
    ['scan', 'qr', 'scan', 'scanText'],
    ['link', 'link', 'link', 'linkText'],
  ];
  const wordsSec = `<section class="bt-sec bt-rise" id="words" aria-labelledby="words-title"><div class="bt-wrap">
<div class="bt-sec-head"><p class="bt-kicker">${tx(t('words.eyebrow'))}</p><h2 class="bt-h2" id="words-title">${tx(t('words.title'))}</h2><p class="bt-sub">${tx(t('words.sub'))}</p></div>
<div class="bt-words-grid">
<figure class="bt-mini"><div class="bt-mirror"><div class="bt-glass bt-words-glass" id="words-glass" role="group" aria-label="${esc(t('words.mirrorLabel'))}">
<div><ol class="bt-wordlist" lang="en">${WORDS.map((w) => `<li>${w}</li>`).join('')}</ol><p class="bt-link-note">${tx(t('words.linkNote'))}</p></div>
<canvas class="bt-fog" id="words-fog" aria-hidden="true"></canvas>
</div></div>
<figcaption><button type="button" class="bt-btn bt-btn-ghost bt-btn-sm" aria-pressed="false" :aria-pressed="UI.wordsClear ? 'true' : 'false'" @click="toggleWords()"><span v-show="!UI.wordsClear">${tx(t('words.wipe'))}</span><span style="display:none" v-show="UI.wordsClear">${tx(t('words.fog'))}</span></button></figcaption></figure>
<ul class="bt-ways">${ways
    .map(([, ic, k, kt]) => `<li class="bt-card"><span class="bt-way-ic">${icon(ic)}</span><h3>${tx(t(`words.${k}`))}</h3><p>${tx(t(`words.${kt}`))}</p></li>`)
    .join('')}</ul>
</div>
<div class="bt-card bt-ok" role="note">${icon('check', 'bt-ic')}<h3>${tx(t('words.confirmTitle'))}</h3><p>${tx(t('words.confirm'))}</p></div>
</div></section>`;

  // ----- talk
  const draw = `<svg class="bt-draw" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path pathLength="1" d="${DOODLES.house}"/><path pathLength="1" d="${DOODLES.heart}"/><path pathLength="1" d="${DOODLES.wave}"/></svg>`;
  const cursor = (cls, who, name) =>
    `<div class="bt-cursor ${cls}"><svg viewBox="0 0 18 26" aria-hidden="true" focusable="false"><path d="M2 2 L2 20 L7 15 L12 24 L15 22.5 L10 13 L17 13 Z"/></svg><b>${esc(name)}</b><span class="bt-cam"><svg viewBox="58 8 134 88" aria-hidden="true" focusable="false">${duck(C, who)}</svg></span></div>`;
  const talk = `<section class="bt-sec bt-rise" id="talk" aria-labelledby="talk-title"><div class="bt-wrap"><div class="bt-talk">
<div><p class="bt-kicker">${tx(t('talk.eyebrow'))}</p><h2 class="bt-h2" id="talk-title">${tx(t('talk.title'))}</h2><p class="bt-sub">${tx(t('talk.sub'))}</p>
<ul class="bt-points">${t('talk.points').split('|').map((p) => `<li>${tx(p)}</li>`).join('')}</ul></div>
<div class="bt-card bt-panel" role="group" aria-label="${esc(t('talk.sceneAlt'))}">
<div class="bt-doodle">${draw}${cursor('bt-cur-a', 'mabel', t('merge.ana'))}${cursor('bt-cur-b', 'otto', t('merge.bia'))}</div>
<div class="bt-chat"><p class="bt-msg"><b>${esc(t('merge.ana'))}</b>${tx(t('talk.q'))}</p><p class="bt-msg bt-msg-r"><b>${esc(t('merge.bia'))}</b><q>${tx(t('talk.q'))}</q>${tx(t('talk.a'))}</p></div>
<ul class="bt-reacts" aria-hidden="true"><li>${icon('heart', 'bt-ic')}2</li><li>${icon('laugh', 'bt-ic')}1</li></ul>
<div class="bt-callbar" aria-hidden="true">${icon('mic')}${icon('camera')}${icon('screen')}<span>${esc(t('talk.inCall', { n: 3 }))}</span></div>
</div></div></div></section>`;

  // ----- same board
  const strokes = `<svg class="bt-strokes" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path class="p1" pathLength="1" d="${DOODLES.house}"/><path class="p2" pathLength="1" d="${DOODLES.sun}"/><path class="p3" pathLength="1" d="${DOODLES.heart}"/><path class="p4" pathLength="1" d="${DOODLES.wave}"/></svg>`;
  const who = [
    ['ana', 'var(--pink)', false],
    ['bia', 'var(--aqua)', false],
    ['caio', 'var(--duck)', true],
  ];
  const merge = `<section class="bt-sec bt-rise" id="merge" aria-labelledby="merge-title"><div class="bt-wrap">
<div class="bt-sec-head"><p class="bt-kicker">${tx(t('merge.eyebrow'))}</p><h2 class="bt-h2" id="merge-title">${tx(t('merge.title'))}</h2><p class="bt-sub">${tx(t('merge.sub'))}</p></div>
<div class="bt-trio" role="group" aria-label="${esc(t('merge.sceneAlt'))}">${who
    .map(
      ([k, c, late]) =>
        `<figure><div class="bt-mirror"><div class="bt-glass${late ? ' bt-late' : ''}">${strokes}</div></div><figcaption><i class="bt-who" style="--c:${c}"></i>${tx(t(`merge.${k}`))}${late ? `<small>${tx(t('merge.late'))}</small>` : ''}</figcaption></figure>`,
    )
    .join('')}</div>
<p class="bt-card bt-same">${icon('check', 'bt-ic')}${tx(t('merge.same'))}</p>
</div></section>`;

  // ----- tools shelf
  const items = t('tools.items');
  const shapes = ['pump', 'jar', 'tube', 'flask'];
  const colors = [C.aqua, C.pink, C.duck, C.lilac, C.leaf, C.towel];
  const icons = ['pen', 'highlighter', 'rect', 'note', 'select', 'undo', 'pinch', 'boards', 'install'];
  const shelf = (from) =>
    `<div class="bt-shelf">${items
      .slice(from, from + 3)
      .map(
        ([h, p], i) =>
          `<div class="bt-item">${bottle(C, shapes[(from + i) % 4], colors[(from + i) % 6], icons[from + i])}<h3>${tx(h)}</h3><p>${tx(p)}</p></div>`,
      )
      .join('')}</div>`;
  const tools = `<section class="bt-sec bt-rise" id="tools" aria-labelledby="tools-title"><div class="bt-wrap">
<div class="bt-sec-head"><p class="bt-kicker">${tx(t('tools.eyebrow'))}</p><h2 class="bt-h2" id="tools-title">${tx(t('tools.title'))}</h2></div>
<div class="bt-shelves">${shelf(0)}${shelf(3)}${shelf(6)}</div>
</div></section>`;

  // ----- privacy
  const privacy = `<section class="bt-sec bt-rise" id="privacy" aria-labelledby="privacy-title"><div class="bt-wrap">
<div class="bt-sec-head"><p class="bt-kicker">${tx(t('privacy.eyebrow'))}</p><h2 class="bt-h2" id="privacy-title">${tx(t('privacy.title'))}</h2></div>
<div class="bt-door-grid"><div class="bt-door" role="img" aria-label="${esc(t('privacy.sceneAlt'))}">${door(C, esc(t('privacy.occupied')))}</div>
<ol class="bt-plates">${t('privacy.points').map((p) => `<li class="bt-card"><span>${tx(p)}</span></li>`).join('')}</ol></div>
</div></section>`;

  // ----- faq
  const faqItems = t('faq.items');
  const faq = `<section class="bt-sec bt-rise" id="faq" aria-labelledby="faq-title"><div class="bt-wrap">
<div class="bt-sec-head"><p class="bt-kicker">${tx(t('faq.eyebrow'))}</p><h2 class="bt-h2" id="faq-title">${tx(t('faq.title'))}</h2></div>
<div class="bt-card bt-cabinet">${faqItems
    .map(
      ([q, a], i) =>
        `<div class="bt-drawer" v-data="{ open: false }" :class="{ 'is-open': open }"><h3><button type="button" class="bt-q" id="faq-q-${i}" aria-expanded="false" :aria-expanded="open ? 'true' : 'false'" aria-controls="faq-a-${i}" @click="open = !open"><span>${tx(q)}</span><i class="bt-knob" aria-hidden="true"></i></button></h3><p class="bt-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}" style="display:none" v-show="open">${tx(a)}</p></div>`,
    )
    .join('')}</div>
<noscript><style>.bt-a{display:block!important}</style></noscript>
</div></section>`;

  // ----- end and footer
  const end = `<section class="bt-sec bt-end bt-rise" aria-labelledby="end-title"><div class="bt-wrap">
<div role="img" aria-label="${esc(t('end.alt'))}">${pairScene(C)}</div>
<h2 class="bt-h2" id="end-title">${tx(t('end.title'))}</h2><p class="bt-sub">${tx(t('end.sub'))}</p>
<a class="bt-btn" href="${appUrl}">${icon('pen')}${tx(t('end.cta'))}</a>
</div></section>`;

  const built = t('foot.built', { monsoon: `<a href="${LIBS.monsoon[1]}">${LIBS.monsoon[0]}</a>`, voodoo: `<a href="${LIBS.voodoo[1]}">${LIBS.voodoo[0]}</a>` });
  const link = (href, text) => `<li><a href="${href}">${tx(text)}</a></li>`;
  const footer = `<footer class="bt-floor"><div class="bt-wrap"><div class="bt-mat"><div class="bt-mat-in">
<div class="bt-foot-about"><a class="bt-brand" href="${base}${dirOf(lang) || './'}" aria-label="${esc(t('nav.home'))}">${brandMark()}<span>doodleduo</span></a><p>${tx(t('foot.about'))}</p></div>
<div class="bt-foot-col"><h2>${tx(t('foot.product'))}</h2><ul>${link(appUrl, t('foot.app'))}${link(`${REPO}/blob/main/CHANGELOG.md`, t('foot.changelog'))}${link(REPO, t('foot.source'))}${link(`${REPO}/issues`, t('foot.issues'))}${link(`${REPO}/security`, t('foot.security'))}</ul></div>
<div class="bt-foot-col"><h2>${tx(t('foot.languages'))}</h2><ul>${LANGS.map((l) => `<li><a href="${base}${dirOf(l) || './'}" hreflang="${META[l].hreflang}" lang="${META[l].html}">${esc(t(`lang.${l}`))}</a></li>`).join('')}</ul></div>
<div class="bt-foot-col"><h2>${tx(t('foot.more'))}</h2><ul>${PROJECTS.map(([n, u]) => `<li><a href="${u}">${tx(n)}</a></li>`).join('')}</ul></div>
</div></div>
<p class="bt-foot-line">${tx(t('foot.madeBy'))} <a href="${AUTHOR_URL}">Alexandre Kohler</a> <span aria-hidden="true">\u00b7</span> <a href="${AUTHOR_URL}">kwy404 ${tx(t('foot.github'))}</a></p>
<p class="bt-foot-line">${built}</p>
</div></footer>`;

  const body = `<body>
<a class="bt-skip" href="#main">${esc(t('nav.skip'))}</a>
<div class="bt-wall">
${header}
<main id="main">
${hero}
${wordsSec}
${talk}
${merge}
${tools}
${privacy}
${faq}
${end}
</main>
</div>
${footer}
</body>
</html>
`;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${urlOf(lang)}#app`,
        name: 'doodleduo',
        url: urlOf(lang),
        description: t('meta.description'),
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires JavaScript and WebRTC',
        softwareVersion: pkg.version,
        inLanguage: LANGS.map((l) => META[l].hreflang),
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        image: `${SITE}og.png?v=${V}`,
        license: 'https://opensource.org/licenses/MIT',
        author: { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR_URL },
        sameAs: [REPO],
      },
      {
        '@type': 'FAQPage',
        inLanguage: META[lang].hreflang,
        mainEntity: faqItems.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
  const doc = head({ lang, t, base, title: t('meta.title'), description: t('meta.description'), ld }) + '\n' + body;
  return doc.replace('<body>', `<body>\n${spriteFor(body)}`);
}

// ------------------------------------------------------------ 404
function buildNotFound() {
  const C = VARS;
  const sections = LANGS.map((lang) => {
    const t = strings(lang);
    return `<section class="bt-lost-copy" lang="${META[lang].html}" data-lang="${lang}"><h1 class="bt-h1">${tx(t('notFound.h1'))}</h1><p class="bt-lead">${tx(t('notFound.text'))}</p><a class="bt-btn" href="${BASE_PATH}${dirOf(lang)}">${tx(t('notFound.home'))}</a></section>`;
  }).join('\n');
  const en = strings('en');
  const pick = `<script>(function(){var l=null;try{l=localStorage.getItem('doodleduo:lang')}catch(e){}if(!l)l=(navigator.language||'en').slice(0,2).toLowerCase();var s=document.querySelectorAll('[data-lang]'),f=null,i;for(i=0;i<s.length;i++)if(s[i].getAttribute('data-lang')===l)f=s[i];if(!f)return;for(i=0;i<s.length;i++)if(s[i]!==f)s[i].hidden=true;document.documentElement.lang=f.getAttribute('lang')})();</script>`;
  const body = `<body>
<div class="bt-wall bt-lost"><main id="main" class="bt-wrap"><div class="bt-mirror"><div class="bt-glass bt-lost-glass">
<div class="bt-lost-art" role="img" aria-label="${esc(en('end.alt'))}">${pairScene(C)}</div>
<div class="bt-copy"><p class="bt-eyebrow">404</p>
${sections}
</div></div></div></main></div>
${pick}
</body>
</html>
`;
  const doc = `<!doctype html>
<html lang="en" data-theme="light">
<head>${CS_FORCE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
${THEME_BOOT}
<title>${esc(en('notFound.title'))}</title>
<meta name="description" content="${esc(en('notFound.text'))}">
<meta name="robots" content="noindex">
<link rel="icon" href="${BASE_PATH}favicon.svg?v=${V}" type="image/svg+xml">
<link rel="stylesheet" href="${BASE_PATH}fonts/fonts.css?v=${V}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${BASE_PATH}site.css?v=${V}">
</head>
${body}`;
  return doc;
}

// ------------------------------------------------------------ banners for the README
let fontData = '';
function bannerFont() {
  if (!fontData) {
    const file = path.join(root, 'docs', 'fonts', 'finger-paint-latin-400-normal.woff2');
    fontData = readFileSync(file).toString('base64');
  }
  return fontData;
}

function banner(mode) {
  const c = mode === 'dark' ? DARK : LIGHT;
  const dark = mode === 'dark';
  const grout = dark ? '#061016' : '#cfdddc';
  const tile = dark ? '#0b1a21' : '#f2f7f6';
  const frameA = dark ? '#9fb4bc' : '#f7fafb';
  const frameB = dark ? '#3f5963' : '#aebcc4';
  const glass1 = dark ? '#123845' : '#eef8fa';
  const glass2 = dark ? '#0a2430' : '#cde9ef';
  const fog = dark ? '#5c8794' : '#e7f4f6';
  const tubScene = room(c, { dark }).replace('class="room-svg" viewBox="0 0 740 470"', 'x="700" y="46" width="520" height="330" viewBox="0 0 740 470"').replace(' role="img"', '');
  const ink = dark ? '#e9f3f1' : '#14303d';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 420" width="1280" height="420" role="img" aria-label="doodleduo: two rubber ducks in a bathtub behind a steamed mirror">
<title>doodleduo</title>
<defs>
<style>@font-face{font-family:'Finger Paint';src:url(data:font/woff2;base64,${bannerFont()}) format('woff2')}.t{font-family:'Finger Paint',cursive}</style>
<pattern id="tiles" width="120" height="64" patternUnits="userSpaceOnUse"><rect width="120" height="64" fill="${tile}"/><path d="M0 1H120M0 33H120M60 1V33M0 33V65M120 33V65" fill="none" stroke="${grout}" stroke-width="2"/></pattern>
<linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${frameA}"/><stop offset=".4" stop-color="${frameB}"/><stop offset=".65" stop-color="${frameA}"/><stop offset="1" stop-color="${frameB}"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${glass1}"/><stop offset="1" stop-color="${glass2}"/></linearGradient>
<clipPath id="gc"><rect x="36" y="34" width="1208" height="352" rx="28"/></clipPath>
</defs>
<rect width="1280" height="420" fill="url(#tiles)"/>
<rect x="22" y="20" width="1236" height="380" rx="42" fill="url(#fr)" stroke="${c.line}" stroke-width="4"/>
<rect x="36" y="34" width="1208" height="352" rx="28" fill="url(#gl)" stroke="${c.line}" stroke-width="4"/>
<g clip-path="url(#gc)">${tubScene}
<rect x="36" y="34" width="620" height="352" fill="${fog}" opacity="${dark ? '.62' : '.9'}"/>
<path d="M640 34 C700 120 610 200 680 386 L36 386 L36 34 Z" fill="${fog}" opacity="${dark ? '.62' : '.9'}"/>
<text class="t" x="84" y="196" font-size="112" fill="${ink}" opacity=".94">doodleduo</text>
<text class="t" x="88" y="262" font-size="28" fill="${dark ? '#a8c0c8' : '#3f5963'}">draw together, mirror to mirror</text>
<rect x="88" y="305" width="236" height="26" rx="13" fill="${c.pinkD}" stroke="${c.line}" stroke-width="3"/>
<text x="206" y="324" text-anchor="middle" font-family="monospace" font-size="15" font-weight="700" fill="#ffffff">six words, no account</text>
</g></svg>
`;
}

// ------------------------------------------------------------ sitemap and robots
function sitemap() {
  const alt = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${META[l].hreflang}" href="${urlOf(l)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en')}"/>`;
  const urls = LANGS.map((l) => `  <url>\n    <loc>${urlOf(l)}</loc>\n    <lastmod>${DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${l === 'en' ? '1.0' : '0.9'}</priority>\n${alt}\n  </url>`);
  urls.push(`  <url>\n    <loc>${SITE}app/</loc>\n    <lastmod>${DATE}</lastmod>\n    <priority>0.8</priority>\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}
const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;

// ------------------------------------------------------------ write
export function outputs() {
  const files = new Map();
  for (const lang of LANGS) files.set(path.join(docs, dirOf(lang), 'index.html'), buildPage(lang));
  files.set(path.join(docs, '404.html'), buildNotFound());
  files.set(path.join(docs, 'sitemap.xml'), sitemap());
  files.set(path.join(docs, 'robots.txt'), robots());
  files.set(path.join(docs, 'favicon.svg'), faviconSvg());
  files.set(path.join(docs, 'assets', 'head-dark.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="58 8 134 88" width="134" height="88" aria-hidden="true">${duck(DARK, 'mabel')}</svg>\n`);
  files.set(path.join(docs, 'assets', 'mascot-dark.svg'), pairScene(DARK).replace('role="img" ', 'aria-hidden="true" ') + '\n');
  files.set(path.join(root, 'assets', 'banner.svg'), banner('light'));
  files.set(path.join(root, 'assets', 'banner-dark.svg'), banner('dark'));
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const files = outputs();
  let stale = 0;
  for (const [file, text] of files) {
    const same = existsSync(file) && readFileSync(file, 'utf8') === text;
    if (check) {
      if (!same) {
        stale++;
        console.error(`stale: ${path.relative(root, file)}`);
      }
    } else if (!same) put(file, text);
  }
  if (check && stale) {
    console.error('Run: npm run site:build');
    process.exit(1);
  }
  console.log(check ? `site: ${files.size} files up to date (v=${V})` : `site: ${files.size} files written (v=${V})`);
}
