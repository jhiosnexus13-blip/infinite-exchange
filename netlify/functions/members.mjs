/* Member signups for the 3D world.
   POST /api/members { name?, message?, email } -> { ok: true }
   Stores in Blobs. Does not email on every signup (avoids flooding).
   GET /api/members (with a simple key later) can list them.
*/
import { createHash } from 'node:crypto';
import { openStore } from '../lib/store-lib.mjs';

const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const memberKey = email => 'm/' + createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex').slice(0, 24);
const storeFor = () => openStore('jhios-members');

export default async (req) => {
  const store = storeFor();
  if (!store) return json({ error: 'storage unavailable', retry: true }, 503);
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const url = new URL(req.url), origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== url.host) return json({ error: 'forbidden' }, 403);
  const raw = await req.text(); if (raw.length > 800) return json({ error: 'too large' }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: 'bad json' }, 400); }
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'bad email' }, 400);
  const name = String(b.name || '').trim().slice(0, 60);
  const message = String(b.message || '').trim().slice(0, 200);
  await saveMember(store, email, name, message);
  return json({ ok: true });
};

export const config = { path: ['/api/members'] };

export async function saveMember(store, email, name, message) {
  const key = memberKey(email);
  // Same outcome whether the address is new or already saved. No flag that reveals a known address.
  // An existing hashed row is left as it is. Older random-id rows are not listed or deleted.
  const existing = await store.get(key, { type: 'json' });
  if (!existing) await store.setJSON(key, { id: key.slice(2), email, name, message, t: Date.now() });
  return { ok: true };
}
