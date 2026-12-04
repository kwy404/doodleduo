// Copied from src/ by scripts/sync-core.mjs. Edit the file in src/ instead.
// Connecting two devices with nothing but a secret, in one step. The invite words (or, for a
// remembered partner, a long secret) are the only thing that has to match: the offer and the reply
// are sealed with a key made from them, so a device that does not know the secret can neither ask
// for the offer nor answer it. There is no confirmation: nobody types words back and nobody has to
// approve, the link is let in as soon as it opens.
//
//   host  = the CodeCreator side: makes an offer for the first knock and applies the reply
//   guest = the CodeJoiner side: answers the offer it was sent
//
// Remembered partners reconnect by themselves with resumePartner: the partner secret (twelve random
// words, 132 bits, handed over inside the first encrypted link) takes the place of the invite
// words, and the side with the smaller id plays the host so the two never both wait.

import { CodeCreator, CodeJoiner } from './pairing.js';
import { invitePayload, packCode, readInvite, readReply, replyPayload, unpackCode } from './invite.js';
import { randomBytes, randomId } from './bytes.js';
import { wordsFromBytes } from './words.js';

export const PARTNER_WORDS = 12;
export const RESUME_KNOCK_MS = 5000;
export const RESUME_LIFETIME_MS = 12 * 60 * 60 * 1000;
export const RESUME_RETRY_MS = 30000;

/** A new long secret for a partner: twelve random words. */
export const newPartnerWords = () => wordsFromBytes(randomBytes(Math.ceil((PARTNER_WORDS * 11) / 8)), PARTNER_WORDS);

/** Makes an offer for the guest: the packed invite and a nonce. */
export async function makeOffer(mesh, nonce = randomId(12)) {
  const { inviteId, sdp } = await mesh.createInvite();
  const invite = await packCode(invitePayload({ inviteId, board: mesh.board, host: { id: mesh.self.id, name: mesh.self.name, avatar: '' }, sdp }));
  return { invite, nonce };
}

/**
 * Host side: apply the guest's reply and open the link straight away. Emits 'peer' with the
 * guest's profile when a reply is accepted and 'failed' with the error when it is not.
 * expect: only accept this peer id.
 */
export function hostAnswers(creator, mesh, { expect = null } = {}) {
  creator.on('answer', async (msg) => {
    try {
      const reply = readReply(await unpackCode(String(msg.reply || '')));
      if (expect && reply.peer.id !== expect) throw new Error('This reply is from another device.');
      creator.emit('peer', reply.peer);
      await mesh.acceptReply(reply);
    } catch (err) {
      creator.emit('failed', err);
    }
  });
}

/**
 * Guest side: answer the offer straight away. getMesh() returns the mesh to join with, prepare(invite)
 * may switch to the board of the invite first. Emits 'peer' with the host's profile and 'failed'.
 */
export function guestOffers(joiner, getMesh, { expect = null, boardId = null, prepare = null } = {}) {
  joiner.on('offer', async (msg) => {
    try {
      const invite = readInvite(await unpackCode(String(msg.invite || '')));
      if (expect && invite.host.id !== expect) throw new Error('This invite is from another device.');
      if (boardId && invite.board.id !== boardId) throw new Error('This invite is for another board.');
      joiner.emit('peer', invite.host, invite);
      if (prepare) await prepare(invite);
      const reply = await getMesh().acceptInvite(invite);
      joiner.sendAnswer({ reply: await packCode(replyPayload(reply)) });
    } catch (err) {
      joiner.emit('failed', err);
    }
  });
}

/**
 * Reconnect to a remembered partner without a new invite. partner is { peerId, words }; self is the
 * local peer id; getMesh(host) returns the mesh of the open board. Returns { stop, side, role }.
 * Events: 'peer' when the two devices exchanged their answers (the link opens next).
 */
export function resumePartner({ partner, selfId, getMesh, boardId, options = {} }) {
  const host = selfId < partner.peerId;
  const base = { knockEvery: RESUME_KNOCK_MS, ...options };
  let side;
  if (host) {
    const mesh = getMesh(true);
    side = new CodeCreator(() => makeOffer(mesh), { ...base, lifetime: RESUME_LIFETIME_MS, rotateAfter: RESUME_RETRY_MS });
    hostAnswers(side, mesh, { expect: partner.peerId });
    side.start([...partner.words]).catch((err) => side.emit('failed', err));
  } else {
    side = new CodeJoiner({ ...base, joinTimeout: RESUME_LIFETIME_MS, retryAfter: RESUME_RETRY_MS });
    guestOffers(side, () => getMesh(false), { expect: partner.peerId, boardId });
    side.start([...partner.words]).catch((err) => side.emit('failed', err));
  }
  return { side, role: host ? 'host' : 'guest', stop: () => side.stop() };
}
