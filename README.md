<p align="center"><a href="https://github.com/sponsors/kwy404"><img src="https://img.shields.io/badge/Sponsor-kwy404-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Sponsor kwy404 on GitHub"></a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="assets/banner.svg">
    <img src="assets/banner-dark.svg" width="100%" alt="doodleduo: Mabel and Otto, two rubber ducks in a bathtub behind a steamed up mirror">
  </picture>
</p>

<h1 align="center">doodleduo</h1>

<p align="center">An infinite whiteboard you draw on together with friends at the same time, peer to peer in the browser.<br>
<a href="https://kwy404.github.io/doodleduo/">Website</a> &middot; <a href="https://kwy404.github.io/doodleduo/app/">Open the app</a> &middot; Also in: <a href="i18n/README.pt-BR.md">Português</a> &middot; <a href="i18n/README.es.md">Español</a> &middot; <a href="i18n/README.ja.md">日本語</a></p>

Press **Invite friends** and share six words, a QR code or a link (all three carry the same words). Your friend pastes, scans or opens it and you are both on the same endless board right away: no code to type back, nothing to approve. Then draw while you talk: chat with replies and reactions, a voice call with strong noise suppression, camera bubbles next to each cursor and screen sharing. Up to 5 people, no account and no server of ours in the middle. Boards are saved in your browser.

## What you get

- Smooth, pressure aware pen, a highlighter, an eraser, shapes, arrows and text.
- Sticky notes and pictures: paste or drop one and it is compressed and sent to everyone.
- Live cursors with a color and a name on every screen.
- Select, move, resize and duplicate, with undo and redo per person.
- Edits that merge: a CRDT keeps every copy of the board identical.
- Boards you keep in IndexedDB, exported as PNG, SVG or a board file.
- Chat with replies and reactions, saved with the board.
- Voice with strong noise suppression, camera bubbles and screen sharing.
- Pan and pinch zoom on phones, and an installable app that opens offline.
- Four languages in the app and on the site: English, Portuguese, Spanish and Japanese.

## Pairing in one step

1. The inviter gets six words (66 random bits from the BIP39 English list), a QR code and an invite link with a Copy button. All three carry the same words and work once, for ten minutes. The link looks like `.../app/#join=word-word-word-word-word-word`: the words sit in the hash, which the browser never sends to any server. Opening it joins at once and the app clears the words from the address bar. Pasting the phrase or the link into any word box spreads it one word per box.
2. Both devices derive a topic and an AES-GCM key from the words (PBKDF2, then HKDF) and meet on several public MQTT brokers at once. The brokers only see a random topic and ciphertext. The WebRTC offer and answer travel sealed with that key.
3. The words are the proof. Only a device that knows them can read the sealed offer or seal an answer, so a stranger on the relay cannot join. There is no step after that: the friend does not type words back and the host does not approve anything. Both sides connect as soon as the answer arrives.

Anyone already on a board can invite the next person. The mesh introduces newcomers to everyone, and forwards through a relay member when two people cannot reach each other directly.

### Friends you drew with come back on their own

When you finish pairing, each side keeps a long random secret (132 bits) in its own browser, handed over inside the encrypted link. Next time you open the same board, remembered friends find each other and reconnect without a new invite, and the boards merge. To stop that, forget a friend in the settings.

## Talk while you draw

Everyone on the board can join the call. Mute, turn the camera off, share a screen, and pick the microphone, camera and speaker in the settings (the change applies during the call). Strong noise suppression runs the browser filters plus our own DSP AudioWorklet; the mic test lets you hear yourself after it.

## Why everyone sees the same board

Each element is a map of fields, and each field is a last writer wins register stamped with a Lamport time and the replica id. Deleting is a field too, so undo is just a newer write. Pen strokes are ordered point lists that only their author appends to, so chunks can arrive late or twice and still line up. A late joiner merges the full state in small parts and asks for the pictures it lacks; pictures are named by their SHA-256 and checked on arrival. The unit tests run thousands of random concurrent edits across three replicas over a lossy, reordering network and require identical results.

## In your language

The app and the site come in English, Portuguese, Spanish and Japanese. The language is picked from your browser and can be changed in the settings (app) or the language menu (site). The settings use custom, keyboard friendly controls instead of the browser defaults.

## Honest limits

- Drawing together needs at least one person who has the board to keep it open. There is no server that stores boards.
- Pairing depends on public MQTT brokers that are not ours. If none answers, pairing fails with a clear message.
- Some networks block direct connections. The app tests at start whether the public STUN servers answer. No TURN server is built in; you can add your own in the settings.
- Boards live in your browser storage. Clearing site data deletes them, so export a board file to keep a copy.
- Anyone who has the words during their ten minutes can join, so share them only with the person you mean.
- Calls are a full mesh: with five people each device sends its voice and camera four times, which needs a decent upload.

## Development

```bash
npm install
npm test          # unit tests: CRDT, pairing, mesh, QR, languages
npm run lint      # ESLint
npm run rules     # house rules: no emoji, no long dashes, no product names
npm run site:build   # build the site in four languages
npm run check:i18n   # all languages, SEO tags, READMEs, SVGs
npm run e2e       # browsers join by link, words and QR code, then draw, chat and call
```

The site and the app are plain static files in `docs/` with relative paths. Shared modules live in `src/` and are copied to `docs/app/core/` with `npm run core`. The site is built by `site/build.mjs` from `site/i18n/*.json`. Styles use [Monsoon](https://kwy404.github.io/monsoon/) and the interface is declared with [Voodoo.js](https://kwy404.github.io/Voodoo.js/).

## License

[MIT](LICENSE), made by [Alexandre Kohler](https://github.com/kwy404).
