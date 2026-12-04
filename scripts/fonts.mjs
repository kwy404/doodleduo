// Self hosts the site fonts: copies the woff2 files from the @fontsource packages into
// docs/fonts and writes docs/fonts/fonts.css. Hachi Maru Pop and M PLUS Rounded 1c (Japanese)
// are split by unicode-range into many files; only the ones holding characters used by the
// Japanese pages are kept.
// Usage: node scripts/fonts.mjs   (run again when the Japanese text changes)
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'docs/fonts');
const pkg = (name) => join(root, 'node_modules', name);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const LATIN_EXT =
  'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';

const faces = [];
function face({ family, file, from, weight, range }) {
  if (!existsSync(join(from, file))) return;
  copyFileSync(join(from, file), join(out, file));
  faces.push(`@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(${file}) format('woff2');unicode-range:${range}}`);
}
for (const [sub, range] of [['latin', LATIN], ['latin-ext', LATIN_EXT]]) {
  face({ family: 'Finger Paint', file: `finger-paint-${sub}-400-normal.woff2`, from: pkg('@fontsource/finger-paint/files'), weight: 400, range });
  face({ family: 'Nunito Sans', file: `nunito-sans-${sub}-wght-normal.woff2`, from: pkg('@fontsource-variable/nunito-sans/files'), weight: '200 1000', range });
  face({ family: 'Sono', file: `sono-${sub}-wght-normal.woff2`, from: pkg('@fontsource-variable/sono/files'), weight: '200 800', range });
}

// Characters on the Japanese pages.
const used = new Set([...readFileSync(join(root, 'site/i18n/ja.json'), 'utf8')].map((ch) => ch.codePointAt(0)));
const inRange = (range) =>
  range.split(',').some((part) => {
    const [a, b] = part.trim().replace(/^U\+/i, '').split('-');
    const lo = parseInt(a, 16);
    const hi = b ? parseInt(b, 16) : lo;
    for (const cp of used) if (cp >= lo && cp <= hi) return true;
    return false;
  });
let kept = 0;
for (const [dir, family, weights] of [
  ['hachi-maru-pop', 'Hachi Maru Pop', [400]],
  ['m-plus-rounded-1c', 'M PLUS Rounded 1c', [400, 700, 800]],
]) {
  for (const weight of weights) {
    const css = readFileSync(pkg(`@fontsource/${dir}/${weight}.css`), 'utf8');
    for (const block of css.match(/@font-face\s*{[^}]+}/g)) {
      const range = /unicode-range:\s*([^;]+);/.exec(block)?.[1];
      const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(block)?.[1];
      if (!range || !file || !inRange(range)) continue;
      face({ family, file, from: pkg(`@fontsource/${dir}/files`), weight, range });
      kept++;
    }
  }
}
writeFileSync(join(out, 'fonts.css'), `/* Self hosted from the @fontsource packages by scripts/fonts.mjs (SIL Open Font License). */\n${faces.join('\n')}\n`);
console.log(`docs/fonts: ${readdirSync(out).length - 1} files, ${kept} Japanese subsets`);
