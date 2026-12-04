// Opens every site page at eight widths in a real browser and fails on horizontal scroll, on
// text that sticks out of its box and on console errors. Needs a Chrome or Chromium:
//   BROWSER=/path/to/chrome node scripts/site-layout.mjs [baseUrl]
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const WIDTHS = [320, 375, 414, 768, 1024, 1280, 1440, 1920];
const PAGES = ['', 'pt/', 'es/', 'ja/', '404.html'];
const exe = process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let base = process.argv[2];
let server = null;
if (!base) {
  server = serve(8131);
  base = 'http://localhost:8131/doodleduo/';
}
const browser = await chromium.launch({ executablePath: exe });
let bad = 0;
for (const theme of ['light', 'dark']) {
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, locale: 'en-US' });
    for (const page of PAGES) {
      const p = await ctx.newPage();
      const errors = [];
      p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(base + page, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.querySelectorAll('.bt-rise').forEach((e) => e.classList.add('is-in')));
      const found = await p.evaluate(() => {
        const out = [];
        const de = document.documentElement;
        if (de.scrollWidth !== de.clientWidth) out.push(`page scrolls sideways (${de.scrollWidth} > ${de.clientWidth})`);
        for (const el of document.querySelectorAll('main *, header *, footer *')) {
          if (el.closest('svg') || el.closest('.bt-glass') && el.tagName === 'CANVAS') continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const r = el.getBoundingClientRect();
          if (!r.width) continue;
          const parent = el.parentElement;
          if (!parent || parent === document.body) continue;
          const pr = parent.getBoundingClientRect();
          const ps = getComputedStyle(parent);
          if (ps.position === 'absolute' || cs.position === 'absolute' || ps.overflow !== 'visible') continue;
          if (r.right > pr.right + 1.5 || r.left < pr.left - 1.5) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} sticks out of ${parent.tagName.toLowerCase()}.${String(parent.className).split(' ')[0]}`);
          if (el.scrollWidth > el.clientWidth + 1 && ['visible'].includes(cs.overflowX) && el.children.length === 0 && cs.display !== 'inline') out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} text wider than its box`);
        }
        return [...new Set(out)].slice(0, 6);
      });
      if (found.length || errors.length) {
        bad++;
        console.log(`FAIL ${theme} ${w} ${page || 'index'}: ${[...found, ...errors].join(' | ')}`);
      }
      await p.close();
    }
    await ctx.close();
  }
}
await browser.close();
server?.close?.();
console.log(bad ? `${bad} page checks failed` : `layout ok: ${PAGES.length} pages x ${WIDTHS.length} widths x 2 themes`);
process.exit(bad ? 1 : 0);
