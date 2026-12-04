import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DICT, LANGS, t, bindStore, pickLang, tagOf } from '../docs/app/js/i18n.js';

const used = (text) => [...text.matchAll(/\bt\('([a-zA-Z0-9.-]+)'/g)].map((m) => m[1]);

describe('app languages', () => {
  it('has every English text in Portuguese, Spanish and Japanese too', () => {
    for (const lang of ['pt', 'es', 'ja']) expect(Object.keys(DICT[lang]).sort(), lang).toEqual(Object.keys(DICT.en).sort());
  });

  it('keeps the placeholders of every text in every language', () => {
    const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    for (const lang of ['pt', 'es', 'ja']) for (const key of Object.keys(DICT.en)) expect(holes(DICT[lang][key]), `${lang} ${key}`).toBe(holes(DICT.en[key]));
  });

  it('has no empty text, no en or em dash and no text left in English', () => {
    for (const lang of ['pt', 'es', 'ja']) {
      for (const [key, text] of Object.entries(DICT[lang])) {
        expect(text.trim(), `${lang} ${key}`).not.toBe('');
        expect(new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']').test(text), `${lang} ${key} has a dash`).toBe(false);
      }
    }
    const same = Object.keys(DICT.en).filter((k) => DICT.ja[k] === DICT.en[k] && /[a-z]{4}/i.test(DICT.en[k]));
    expect(same).toEqual([]);
  });

  it('lists the four languages with their tags and picks one from a browser language', () => {
    expect(LANGS.map((l) => l.code)).toEqual(['en', 'pt', 'es', 'ja']);
    expect(tagOf('pt')).toBe('pt-BR');
    expect(tagOf('xx')).toBe('en');
    expect(pickLang('pt-PT')).toBe('pt');
    expect(pickLang('es-MX')).toBe('es');
    expect(pickLang('ja-JP')).toBe('ja');
    expect(pickLang('de-DE')).toBe('en');
    expect(pickLang('')).toBe('en');
  });

  it('defines every key the app uses', () => {
    const files = ['docs/app/index.html', 'docs/app/js/main.js', 'docs/app/js/words-ui.js', 'docs/app/js/controls.js'];
    const keys = new Set(files.flatMap((f) => used(readFileSync(f, 'utf8'))));
    for (const reason of ['relays', 'nobody', 'expired', 'words', 'refused', 'damaged', 'timeout', 'no-stun', 'blocked', 'strict-nat', 'offline']) keys.add(`fail.${reason}`);
    const missing = [...keys].filter((k) => !(k in DICT.en) && !k.endsWith('.'));
    expect(missing).toEqual([]);
  });

  it('fills in values and follows the store language', () => {
    const store = { lang: 'en' };
    bindStore(store);
    expect(t('people.live', { n: 3 })).toBe('3 drawing');
    store.lang = 'pt';
    expect(t('people.live', { n: 3 })).toBe('3 desenhando');
    store.lang = 'es';
    expect(t('people.live', { n: 3 })).toBe('3 dibujando');
    store.lang = 'ja';
    expect(t('people.live', { n: 3 })).toBe('3人が描いています');
    expect(t('nope')).toBe('');
  });
});
