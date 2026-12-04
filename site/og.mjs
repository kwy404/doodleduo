// Renders docs/og.png (1200 by 630) from the banner art with a real browser.
//   BROWSER=/path/to/chrome node site/og.mjs
import { writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { LIGHT, room } from './art.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const fonts = pathToFileURL(path.join(root, 'docs/fonts/')).href;
const c = LIGHT;
const sceneSvg = room(c).replace(' role="img"', '').replace('class="room-svg"', 'width="640" height="406"');
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:'Finger Paint';src:url(${fonts}finger-paint-latin-400-normal.woff2)}
@font-face{font-family:'Nunito Sans';font-weight:200 1000;src:url(${fonts}nunito-sans-latin-wght-normal.woff2)}
@font-face{font-family:'Sono';font-weight:200 800;src:url(${fonts}sono-latin-wght-normal.woff2)}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#f2f7f6;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='64'%3E%3Cpath d='M0 1H120M0 33H120M60 1V33M0 33V65M120 33V65' fill='none' stroke='%23cfdddc' stroke-width='2'/%3E%3C/svg%3E");position:relative;font-family:'Nunito Sans'}
.frame{position:absolute;inset:34px;border-radius:44px;padding:16px;background:linear-gradient(135deg,#f7fafb,#aebcc4 40%,#f7fafb 65%,#dfe8ec);box-shadow:0 0 0 4px #14303d,0 24px 40px -16px rgba(20,48,61,.35)}
.glass{position:relative;width:100%;height:100%;border-radius:30px;overflow:hidden;background:linear-gradient(160deg,#eef8fa,#cde9ef);box-shadow:inset 0 0 0 4px #14303d}
.scene{position:absolute;right:-30px;bottom:-30px}
.fog{position:absolute;inset:0;background:linear-gradient(100deg,rgba(231,244,246,.96) 0,rgba(231,244,246,.92) 52%,rgba(231,244,246,0) 74%)}
h1{position:absolute;left:64px;top:110px;margin:0;font:400 104px/1 'Finger Paint';color:#14303d}
p{position:absolute;left:68px;top:240px;width:560px;margin:0;font:700 31px/1.35 'Nunito Sans';color:#3f5963}
.pill{position:absolute;left:68px;top:400px;padding:12px 26px;border-radius:999px;background:#ffcb2b;border:4px solid #14303d;box-shadow:0 6px 0 #14303d;font:700 26px 'Sono';color:#14303d}
</style><div class="frame"><div class="glass"><div class="scene">${sceneSvg}</div><div class="fog"></div>
<h1>doodleduo</h1><p>Draw together on one endless whiteboard. Peer to peer, no account.</p><div class="pill">six words to join</div></div></div>`;
const browser = await chromium.launch({ executablePath: process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = path.join(os.tmpdir(), 'doodleduo-og.html');
writeFileSync(tmp, html);
await page.goto(pathToFileURL(tmp).href);
await page.evaluate(() => document.fonts.ready);
writeFileSync(path.join(root, 'docs/og.png'), await page.screenshot({ type: 'png' }));
await browser.close();
console.log('docs/og.png written');
