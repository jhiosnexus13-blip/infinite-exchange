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
  const seen = r && r.data && Array.isArray(r.data.seen) ? r.data.seen.filter(v => typeof v === 'string') : [];
  return r ? { n: Number(r.data && r.data.n) || 0, etag: r.etag, seen } : { n: 0, etag: null, seen: [] };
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

  const result = await countVisitor(store, vid);
  if (result.status === 'counted') return json({ total: result.total, counted: true });
  if (result.status === 'busy') return json({ total: result.total, counted: false, reason: 'busy' }, 202);
  return json({ total: result.total, counted: false });
};

const SEEN_CAP = 64;
export async function countVisitor(store, vid, now = Date.now()) {
  const key = 'v/' + vid;
  const cur = await store.getWithMetadata(key, { type: 'json' });
  if (cur && cur.data && cur.data.state === 'credited') return { status: 'credited', total: (await readTotal(store)).n };

  // The visit id is written into the total in the same conditional write as the increment.
  // A later retry, including after the pending marker goes stale, sees it and does not count again.
  const prior = await readTotal(store);
  if (prior.seen.includes(vid)) return finishMarker(store, key, now, prior.n);

  const claim = await claimVisitor(store, vid, now);
  if (claim === 'credited') return { status: 'credited', total: (await readTotal(store)).n };
  if (claim !== 'mine') return { status: 'busy', total: (await readTotal(store)).n };

  for (let i = 0; i < 8; i++) {
    const { n, etag, seen } = await readTotal(store);
    if (seen.includes(vid)) return finishMarker(store, key, now, n);
    const nextSeen = seen.concat(vid).slice(-SEEN_CAP);
    const r = await store.setJSON('total', { n: n + 1, seen: nextSeen }, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (r && r.modified) return finishMarker(store, key, now, n + 1, true);
    await new Promise(res => setTimeout(res, 20 + Math.random() * 60 * (i + 1)));
  }
  return { status: 'busy', total: (await readTotal(store)).n };
}

async function finishMarker(store, key, now, total, justCounted) {
  let wrote = false;
  try {
    const c = await store.setJSON(key, { state: 'credited', t: now });
    wrote = !!(c && c.modified !== false);
  } catch (_) { wrote = false; }
  // Marker failure must not look like success: the client retries, and the total already records this visit.
  if (!wrote) return { status: 'busy', total };
  return { status: justCounted ? 'counted' : 'credited', total };
}

export const config = { path: ['/api/visitors'] };
