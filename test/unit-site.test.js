import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANGS, TITLES } from '../docs/app/js/i18n.js';

const site = (l) => JSON.parse(readFileSync(new URL(`../site/i18n/${l}.json`, import.meta.url), 'utf8'));
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));

describe('the site in four languages', () => {
  it('has the same keys in every language', () => {
    const en = keys(site('en')).sort();
    for (const l of ['pt', 'es', 'ja']) expect(keys(site(l)).sort()).toEqual(en);
  });
  it('describes the pairing without a confirmation step', () => {
    for (const l of ['en', 'pt', 'es', 'ja']) {
      const s = site(l);
      expect(s.words.confirmTitle.length).toBeGreaterThan(10);
      expect(JSON.stringify(s)).not.toMatch(/fingerprint|DTLS/i);
    }
  });
  it('translates the app tab title for every app language', () => {
    for (const { code } of LANGS) expect(TITLES[code]).toBeTruthy();
  });
});
