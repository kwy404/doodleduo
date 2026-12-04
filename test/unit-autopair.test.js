import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fakeBroker } from './fake-broker.js';
import { FakeHub } from './fake-transport.js';
import { Mesh } from '../src/mesh.js';
import { CodeCreator, CodeJoiner } from '../src/pairing.js';
import { PARTNER_WORDS, guestOffers, hostAnswers, makeOffer, newPartnerWords, resumePartner } from '../src/autopair.js';
import { DICT } from '../docs/app/js/i18n.js';

const BOARD = { id: 'den0000000000001', name: 'Test board' };
const opts = (WebSocket) => ({ brokers: ['wss://a', 'wss://b'], WebSocket, iterations: 1000, knockEvery: 20, timeout: 200 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error('timed out');
    await wait(10);
  }
};
const mesh = (hub, id, host = false) => new Mesh({ self: { id, name: id.toUpperCase(), avatar: '' }, board: BOARD, transport: hub.transport(id), host, introTimeout: 200 });

describe('one step pairing: the words are the only proof', () => {
  it('connects the friend right away, with nothing typed back and nobody holding the link', async () => {
    const WS = fakeBroker();
    const hub = new FakeHub();
    const host = mesh(hub, 'host', true);
    const guest = mesh(hub, 'guest');
    const held = [];
    host.on('held', (h) => held.push(h));
    const creator = new CodeCreator(makeOffer(host), opts(WS));
    hostAnswers(creator, host);
    const words = await creator.start();
    const joiner = new CodeJoiner(opts(WS));
    guestOffers(joiner, () => guest);
    await joiner.start([...words]);
    await until(() => host.links.has('guest') && guest.links.has('host'));
    expect(held).toEqual([]);
    expect(host.held.size).toBe(0);
    await until(() => guest.members.get('host')?.online);
    expect(host.onlineCount()).toBe(2);
    for (const s of [creator, joiner]) s.stop();
  });

  it('does not let in a stranger who does not know the words', async () => {
    const WS = fakeBroker();
    const hub = new FakeHub();
    const host = mesh(hub, 'host', true);
    const stranger = mesh(hub, 'stranger');
    const creator = new CodeCreator(makeOffer(host), opts(WS));
    hostAnswers(creator, host);
    const words = await creator.start();
    const wrong = newPartnerWords().slice(0, 6);
    expect(wrong.join(' ')).not.toBe(words.join(' '));
    const joiner = new CodeJoiner({ ...opts(WS), joinTimeout: 300 });
    let offered = false;
    joiner.on('offer', () => (offered = true));
    guestOffers(joiner, () => stranger);
    await joiner.start(wrong);
    await wait(500);
    expect(offered).toBe(false);
    expect(host.links.size).toBe(0);
    expect(stranger.links.size).toBe(0);
    for (const s of [creator, joiner]) s.stop();
  });
});

describe('remembered partners reconnect by themselves', () => {
  it('makes a long secret of twelve words', () => {
    const a = newPartnerWords();
    expect(a).toHaveLength(PARTNER_WORDS);
    expect(newPartnerWords()).not.toEqual(a);
  });

  it('finds the partner again after the link dropped, with no new invite and no typing', async () => {
    const WS = fakeBroker();
    const hub = new FakeHub();
    const ana = mesh(hub, 'ana', true);
    const bia = mesh(hub, 'bia');
    const words = newPartnerWords();
    // Both devices hold the secret from an earlier pairing; neither has any link now.
    const options = opts(WS);
    const runs = [
      resumePartner({ partner: { peerId: 'bia', words }, selfId: 'ana', getMesh: () => ana, boardId: BOARD.id, options }),
      resumePartner({ partner: { peerId: 'ana', words }, selfId: 'bia', getMesh: () => bia, boardId: BOARD.id, options }),
    ];
    expect(runs.map((r) => r.role).sort()).toEqual(['guest', 'host']);
    await until(() => ana.links.has('bia') && bia.links.has('ana'));
    for (const r of runs) r.stop();
  });

  it('does not connect a device that is not the remembered partner', async () => {
    const WS = fakeBroker();
    const hub = new FakeHub();
    const ana = mesh(hub, 'ana', true);
    const mallory = mesh(hub, 'mallory');
    const words = newPartnerWords();
    const options = opts(WS);
    const a = resumePartner({ partner: { peerId: 'bia', words }, selfId: 'ana', getMesh: () => ana, boardId: BOARD.id, options });
    // Someone who somehow has the secret but is not Bia is not accepted.
    const b = resumePartner({ partner: { peerId: 'ana', words }, selfId: 'mallory', getMesh: () => mallory, boardId: BOARD.id, options });
    await wait(600);
    expect(ana.links.size).toBe(0);
    for (const r of [a, b]) r.stop();
  });
});

describe('the two step flow is gone', () => {
  const read = (f) => readFileSync(f, 'utf8');
  it('has no confirmation step in the session', () => {
    const session = read('docs/app/js/session.js');
    expect(session).not.toMatch(/hold: true/);
    expect(session).not.toMatch(/\bconfirm\(/);
    expect(session).not.toMatch(/stage = 'confirm'|stage = 'show'/);
    expect(session).not.toMatch(/confirmWords|_confirmFor|_onHeld/);
  });

  it('has no confirmation screen and no words to read back in the app', () => {
    const html = read('docs/app/index.html');
    expect(html).not.toMatch(/confirm-words|show-words|confirm-btn|confirmTyped/);
    expect(html).not.toMatch(/S\.pair\.stage === '(confirm|show)'/);
  });

  it('has no confirmation texts in any language', () => {
    for (const lang of Object.keys(DICT)) {
      const keys = Object.keys(DICT[lang]).filter((k) => /^(confirm|show)\./.test(k) || k === 'fail.words');
      expect(keys, lang).toEqual([]);
    }
  });
});
