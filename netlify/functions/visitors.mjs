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
  const data = r && r.data || {};
  const seen = Array.isArray(data.seen) ? data.seen.filter(v => typeof v === 'string') : [];
  const open = Array.isArray(data.open) ? data.open.filter(v => typeof v === 'string') : [];
  return r ? { n: Number(data.n) || 0, etag: r.etag, seen, open } : { n: 0, etag: null, seen: [], open: [] };
}

const hasReceipt = (tot, vid) => tot.open.includes(vid) || tot.seen.includes(vid);
// Old builds stored the marker as the string "1" (JSON number 1). That already counted. Do not rewrite it.
const legacyMarked = data => typeof data === 'number' || data === '1';
const marked = data => legacyMarked(data) || !!(data && data.state === 'credited');

const STALE_MS = 15000;
export async function claimVisitor(store, vid, now = Date.now()) {
  const key = 'v/' + vid;
  const cur = await store.getWithMetadata(key, { type: 'json' });
  if (cur && marked(cur.data)) return 'credited';
  if (!cur) {
    const r = await store.setJSON(key, { state: 'pending', t: now }, { onlyIfNew: true });
    return r && r.modified ? 'mine' : 'busy';
  }
  if (cur.data && cur.data.state === 'pending' && now - (cur.data.t || 0) > STALE_MS) {
    const tot = await readTotal(store);
    if (hasReceipt(tot, vid)) return 'busy';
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

export async function countVisitor(store, vid, now = Date.now()) {
  const key = 'v/' + vid;
  const cur = await store.getWithMetadata(key, { type: 'json' });
  if (cur && marked(cur.data)) return finishCredited(store, vid);

  // A receipt lives in total.open until the credited marker is confirmed. It is not capped,
  // so later visitors cannot push an unresolved visit out. total.seen is the older capped list
  // and is copied through unchanged; nothing is deleted or backfilled.
  const prior = await readTotal(store);
  if (hasReceipt(prior, vid)) return finishMarker(store, key, now, prior.n);

  const claim = await claimVisitor(store, vid, now);
  if (claim === 'credited') return finishCredited(store, vid);
  if (claim !== 'mine') {
    const tot = await readTotal(store);
    if (hasReceipt(tot, vid)) return finishMarker(store, key, now, tot.n);
    const late = await store.getWithMetadata(key, { type: 'json' });
    if (late && marked(late.data)) return finishCredited(store, vid);
    return { status: 'busy', total: tot.n };
  }

  // A takeover may have finished and cleared the receipt while this claim was paused.
  // Recheck the marker after every fresh total read, before any conditional increment.
  for (let i = 0; i < 8; i++) {
    const tot = await readTotal(store);
    const mark = await store.getWithMetadata(key, { type: 'json' });
    if (mark && marked(mark.data)) return finishCredited(store, vid);
    if (hasReceipt(tot, vid)) return finishMarker(store, key, now, tot.n);
    const open = tot.open.concat(vid);
    const r = await store.setJSON('total', { n: tot.n + 1, seen: tot.seen, open }, tot.etag ? { onlyIfMatch: tot.etag } : { onlyIfNew: true });
    if (r && r.modified) return finishMarker(store, key, now, tot.n + 1, true);
    await new Promise(res => setTimeout(res, 20 + Math.random() * 60 * (i + 1)));
  }
  return { status: 'busy', total: (await readTotal(store)).n };
}

async function finishCredited(store, vid) {
  await releaseReceipt(store, vid);
  return { status: 'credited', total: (await readTotal(store)).n };
}

async function finishMarker(store, key, now, total, justCounted) {
  const cur = await store.getWithMetadata(key, { type: 'json' });
  if (cur && legacyMarked(cur.data)) return { status: 'credited', total };
  let wrote = false;
  try {
    const c = await store.setJSON(key, { state: 'credited', t: now });
    wrote = !!(c && c.modified !== false);
  } catch (_) { wrote = false; }
  // Marker failure must not look like success. The receipt stays, so a retry does not count again.
  if (!wrote) return { status: 'busy', total };
  await releaseReceipt(store, key.slice(2));
  return { status: justCounted ? 'counted' : 'credited', total };
}

async function releaseReceipt(store, vid) {
  for (let i = 0; i < 8; i++) {
    const tot = await readTotal(store);
    if (!tot.open.includes(vid)) return;
    const open = tot.open.filter(v => v !== vid);
    const r = await store.setJSON('total', { n: tot.n, seen: tot.seen, open }, tot.etag ? { onlyIfMatch: tot.etag } : { onlyIfNew: true });
    if (r && r.modified) return;
  }
}

export const config = { path: ['/api/visitors'] };
