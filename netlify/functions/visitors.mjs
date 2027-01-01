/* All-time visitor counter for the 3D world (/world).
   GET  /api/visitors           -> { total }
   POST /api/visitors { vid }   -> { total, counted }   (called once per browser, on its first visit)
   Privacy: vid is a random id the page keeps in localStorage (separate from the per-tab presence id). It is only used
   to avoid double counting; nothing else is stored: no IP, user agent, cookie or location.
   Deploy context: only production counts. Deploy previews / branch deploys / netlify dev write to a separate test store.
   Starts at 0 (no seed). Increments use conditional writes (ETag) with retry, so concurrent visits are not lost. */
import { openStore } from '../lib/store-lib.mjs';

const json = (b, s = 200, cc = 'no-store') => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cc } });

const storeFor = () => openStore('jhios-visitors');

async function readTotal(store) {
  const r = await store.getWithMetadata('total', { type: 'json' });
  return r ? { n: Number(r.data && r.data.n) || 0, etag: r.etag } : { n: 0, etag: null };
}

const STALE_MS = 15000;
export async function claimVisitor(store, vid, now = Date.now()) {
  const key = 'v/' + vid;
  const cur = await store.getWithMetadata(key, { type: 'json' });
  if (cur && cur.data && cur.data.state === 'credited') return 'credited';
  if (!cur) {
    const r = await store.setJSON(key, { state: 'pending', t: now }, { onlyIfNew: true });
    return r && r.modified ? 'mine' : 'busy';
  }
  if (cur.data && cur.data.state === 'pending' && now - (cur.data.t || 0) > STALE_MS) {
    const r = await store.setJSON(key, { state: 'pending', t: now }, { onlyIfMatch: cur.etag });
    return r && r.modified ? 'mine' : 'busy';
  }
  return 'busy';
}

export default async (req) => {
  const store = storeFor();
  if (!store) return json({ error: 'storage unavailable', retry: true }, 503);
  if (req.method === 'GET') return json({ total: (await readTotal(store)).n }, 200, 'public, max-age=30');
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const url = new URL(req.url), origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== url.host) return json({ error: 'forbidden' }, 403);
  const raw = await req.text(); if (raw.length > 120) return json({ error: 'too large' }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: 'bad json' }, 400); }
  const vid = String(b.vid || ''); if (!/^[a-z0-9]{12,32}$/.test(vid)) return json({ error: 'bad vid' }, 400);

  const claim = await claimVisitor(store, vid);
  if (claim === 'credited') return json({ total: (await readTotal(store)).n, counted: false });
  if (claim !== 'mine') return json({ total: (await readTotal(store)).n, counted: false, reason: 'busy' }, 202);

  for (let i = 0; i < 8; i++) {
    const { n, etag } = await readTotal(store);
    const r = await store.setJSON('total', { n: n + 1 }, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (r.modified) {
      await store.setJSON('v/' + vid, { state: 'credited', t: Date.now() });
      return json({ total: n + 1, counted: true });
    }
    await new Promise(res => setTimeout(res, 20 + Math.random() * 60 * (i + 1)));
  }
  return json({ total: (await readTotal(store)).n, counted: false, reason: 'busy' }, 202);
};

export const config = { path: ['/api/visitors'] };
