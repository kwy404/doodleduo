// Checks the site and the READMEs in all four languages: every string exists in every
// language with the same placeholders, nothing is left in English, each built page has its own
// title, description, canonical, hreflang set and valid JSON-LD, the sitemap lists every
// language, the READMEs link to each other and every image and SVG they use exists and parses.
//   node scripts/check-i18n.mjs
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const LANGS = ['en', 'pt', 'es', 'ja'];
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => readFileSync(f, 'utf8');

// ---------- site strings
const dict = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(read(`site/i18n/${l}.json`))]));
const flat = (o, p = '') =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]));
const en = new Map(flat(dict.en));
const same = new Set(['lang.en', 'lang.pt', 'lang.es', 'lang.ja', 'foot.github', 'nav.home', 'meta.app']);
for (const l of LANGS.slice(1)) {
  const mine = new Map(flat(dict[l]));
  for (const k of en.keys()) if (!mine.has(k)) fail(`${l}: missing ${k}`);
  for (const k of mine.keys()) if (!en.has(k)) fail(`${l}: extra ${k}`);
  for (const [k, v] of mine) {
    const e = en.get(k);
    if (e === undefined) continue;
    if (typeof v !== 'string' || !v.trim()) fail(`${l}: ${k} is empty`);
    const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    if (ph(v) !== ph(e)) fail(`${l}: ${k} placeholders differ`);
    if (/[\u2013\u2014]/.test(v)) fail(`${l}: ${k} has a long dash`);
    if (v === e && e.length > 14 && !same.has(k)) fail(`${l}: ${k} is still English`);
  }
  if (dict[l].talk.points.split('|').length !== dict.en.talk.points.split('|').length) fail(`${l}: talk.points count differs`);
}

// ---------- built pages
const SITE = 'https://kwy404.github.io/doodleduo/';
const titles = new Set();
const descriptions = new Set();
for (const l of LANGS) {
  const file = l === 'en' ? 'docs/index.html' : `docs/${l}/index.html`;
  if (!existsSync(file)) {
    fail(`${file} is missing (run npm run site:build)`);
    continue;
  }
  const h = read(file);
  const grab = (re) => re.exec(h)?.[1];
  const title = grab(/<title>([^<]+)<\/title>/);
  const desc = grab(/<meta name="description" content="([^"]+)"/);
  if (!title) fail(`${file}: no title`);
  else if (titles.has(title)) fail(`${file}: duplicate title`);
  titles.add(title);
  if (!desc || desc.length < 70 || desc.length > 200) fail(`${file}: description length ${desc?.length}`);
  else if (descriptions.has(desc)) fail(`${file}: duplicate description`);
  descriptions.add(desc);
  const lang = grab(/<html lang="([^"]+)"/);
  if (!lang || lang.slice(0, 2) !== l) fail(`${file}: html lang is ${lang}`);
  const url = SITE + (l === 'en' ? '' : `${l}/`);
  if (!h.includes(`<link rel="canonical" href="${url}">`)) fail(`${file}: wrong canonical`);
  const alt = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map((m) => m[1]).sort().join();
  if (alt !== 'en,es,ja,pt-BR,x-default') fail(`${file}: hreflang set is ${alt}`);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:title', 'twitter:image']) if (!h.includes(`"${p}"`)) fail(`${file}: no ${p}`);
  if (!/og\.png\?v=[0-9a-f]{10}/.test(h)) fail(`${file}: og image not versioned`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      fail(`${file}: invalid JSON-LD`);
    }
  }
  for (const m of h.matchAll(/(?:src|href)="((?:\.\.\/)*(?:site\.js|site\.css|fonts\/fonts\.css|favicon\.svg))(\?v=[0-9a-f]{10})?"/g)) if (!m[2]) fail(`${file}: ${m[1]} is not versioned`);
  for (const m of h.matchAll(/\b(aria-label|alt|title)="([^"]*)"/g)) if (!m[2].trim()) fail(`${file}: empty ${m[1]}`);
  const text = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, '');
  if (l !== 'en' && /Draw together|Start a board|Six words/.test(text)) fail(`${file}: English text left`);
  if (/\{\w+\}/.test(text)) fail(`${file}: unreplaced placeholder`);
}
const sitemap = existsSync('docs/sitemap.xml') ? read('docs/sitemap.xml') : '';
for (const l of LANGS) if (!sitemap.includes(`<loc>${SITE}${l === 'en' ? '' : `${l}/`}</loc>`)) fail(`sitemap: no ${l}`);
if (!existsSync('docs/robots.txt') || !read('docs/robots.txt').includes('sitemap.xml')) fail('robots.txt is missing or has no sitemap');
if (!existsSync('docs/og.png')) fail('docs/og.png is missing');
else {
  const b = readFileSync('docs/og.png');
  if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630) fail('docs/og.png is not 1200 by 630');
}
if (!existsSync('docs/404.html') || !/noindex/.test(read('docs/404.html'))) fail('docs/404.html is missing or indexable');

// ---------- READMEs
const readmes = { en: 'README.md', pt: 'i18n/README.pt-BR.md', es: 'i18n/README.es.md', ja: 'i18n/README.ja.md' };
for (const [l, f] of Object.entries(readmes)) {
  if (!existsSync(f)) {
    fail(`${f} is missing`);
    continue;
  }
  const t = read(f);
  for (const [o, of] of Object.entries(readmes)) {
    if (o === l) continue;
    const rel = normalize(join(dirname(f) === '.' ? '' : '..', of)).replaceAll('\\', '/');
    const want = dirname(f) === 'i18n' && dirname(of) === 'i18n' ? of.replace('i18n/', '') : rel;
    const direct = dirname(f) === '.' ? of : want;
    if (!t.includes(`(${direct})`) && !t.includes(`"${direct}"`)) fail(`${f}: no link to ${direct}`);
  }
  for (const m of t.matchAll(/(?:src|srcset)="([^"]+)"|!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const ref = m[1] || m[2];
    if (/^https?:/.test(ref)) continue;
    if (!existsSync(normalize(join(dirname(f), ref)))) fail(`${f}: image ${ref} does not exist`);
  }
  if (!/one step|um passo|un paso|ワンステップ/i.test(t)) fail(`${f}: does not describe the one step pairing`);
}

// ---------- SVG files parse
const walk = (d) => readdirSync(d).flatMap((f) => (f === 'node_modules' || f === '.git' ? [] : statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
let svgs = 0;
for (const f of [...walk('assets'), ...walk('docs')].filter((x) => x.endsWith('.svg'))) {
  svgs++;
  const s = read(f).replace(/<!--[\s\S]*?-->|<\?xml[^>]*\?>/g, '');
  const stack = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[4] || /^(path|circle|rect|ellipse|line|use|stop|polygon|polyline)$/.test(m[2]) && !m[1] && m[3].endsWith('/')) continue;
    if (!m[1]) stack.push(m[2]);
    else if (stack.pop() !== m[2]) {
      fail(`${f}: unbalanced </${m[2]}>`);
      break;
    }
  }
  if (stack.length) fail(`${f}: unclosed <${stack.at(-1)}>`);
  if (!/^\s*<svg[\s>]/.test(s)) fail(`${f}: not an svg`);
}

// ---------- version
const version = JSON.parse(read('package.json')).version;
if (!new RegExp(`^## ${version.replaceAll('.', '\\.')}\\b`, 'm').test(read('CHANGELOG.md'))) fail(`CHANGELOG.md has no entry for ${version}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`i18n: ${en.size} strings x ${LANGS.length} languages, ${LANGS.length} pages, ${Object.keys(readmes).length} READMEs, ${svgs} SVGs ok`);
