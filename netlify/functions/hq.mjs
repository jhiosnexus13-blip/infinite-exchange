/* HQ comms: private per-user channels between a person's paired devices and their own bots.
   POST /api/hq  JSON { action, ... }
   Device actions (header X-HQ-Device: <device token kept in the browser>):
     pair            -> { code, approved, channel }  pairing code for this device on its channel (default: Joe's channel "joe")
     create_channel  -> { channel, adminKey, approved:true }  new private channel owned by this device; adminKey is shown ONCE
     status          -> { approved, channel }
     send {to, text} -> stores on the device's channel and forwards {id, to, text, origin, channel} to THAT channel's webhook,
                        signed  X-HQ-Signature: t=<unix s>,v1=<hex HMAC-SHA256(secret, "t.body")>
     poll {since}    -> { replies: [...] } replies on this device's channel addressed to this device
   Admin actions (header X-HQ-Admin: <channel admin key>; only SHA-256 hashes are stored):
     config {url, secret} | approve {code} | reply {id, from, text} | pending
     The admin key selects the channel; an admin can only act on its own channel.
   Webhook URLs must start with https://api2.cursor.sh/automations/webhook/
   Only hashes of device tokens and admin keys are stored. Store "jhios-hq" (production) / "jhios-hq-test" (previews, branch deploys, netlify dev). */
import { getStore } from '@netlify/blobs';

const JOE_ADMIN_SHA256 = '69806a07904e232b4a95028d1272a482eb8baf420c6899e9883be57b9d20dc21';
const HOOK_PREFIX = 'https://api2.cursor.sh/automations/webhook/';
const RATE_MS = 3000, MAX_TEXT = 500;
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
function safeEq(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => CODE_ABC[b % CODE_ABC.length]).join('');
const newId = () => Date.now().toString(36) + '-' + rand(4);

export function hqStore() { return getStore({ name: process.env.CONTEXT === 'production' ? 'jhios-hq' : 'jhios-hq-test', consistency: 'strong' }); }

async function channelByAdmin(store, key) {
  const h = await sha256(key);
  if (safeEq(h, JOE_ADMIN_SHA256)) return 'joe';
  const ch = await store.get('adm/' + h);
  return ch && /^u[a-f0-9]{12}$/.test(ch) ? ch : null;
}

export async function handleHQ(req, store) {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const raw = await req.text(); if (raw.length > 4000) return json({ error: 'too large' }, 413);
  let b; try { b = JSON.parse(raw || '{}'); } catch { return json({ error: 'bad json' }, 400); }
  const action = String(b.action || '');

  if (['config', 'approve', 'reply', 'pending'].includes(action)) {
    const adminHdr = req.headers.get('x-hq-admin');
    const ch = adminHdr ? await channelByAdmin(store, adminHdr) : null;
    if (!ch) return json({ error: 'unauthorised' }, 401);
    const P = 'c/' + ch + '/';
    if (action === 'config') {
      const url = String(b.url || '').trim(), secret = String(b.secret || '');
      if (!url.startsWith(HOOK_PREFIX) || url.length > 500) return json({ error: 'webhook url must start with ' + HOOK_PREFIX }, 400);
      if (secret.length < 16) return json({ error: 'secret must be 16+ chars' }, 400);
      await store.setJSON(P + 'config', { url, secret, t: Date.now() });
      return json({ ok: true, channel: ch });
    }
    if (action === 'approve') {
      const code = String(b.code || '').trim().toUpperCase();
      const dh = await store.get(P + 'code/' + code);
      if (!dh) return json({ error: 'unknown code' }, 404);
      const dev = await store.get('dev/' + dh, { type: 'json' });
      if (!dev || dev.channel !== ch) return json({ error: 'unknown code' }, 404);
      dev.approved = true; dev.approvedAt = Date.now();
      await store.setJSON('dev/' + dh, dev); await store.delete(P + 'code/' + code);
      return json({ ok: true, channel: ch });
    }
    if (action === 'reply') {
      const id = clean(b.id, 60), from = clean(b.from, 40) || 'Bot', text = clean(b.text, MAX_TEXT);
      if (!id || !text) return json({ error: 'need id and text' }, 400);
      const msg = await store.get(P + 'msg/' + id, { type: 'json' });
      if (!msg) return json({ error: 'unknown message id' }, 404);
      const t = Date.now();
      await store.setJSON(P + 'reply/' + msg.dev + '/' + String(t).padStart(15, '0') + '-' + newId(), { id, from, text, t, to: msg.to });
      msg.replied = true; await store.setJSON(P + 'msg/' + id, msg);
      return json({ ok: true });
    }
    const { blobs } = await store.list({ prefix: P + 'msg/' });
    const out = [];
    for (const { key } of blobs.slice(-200)) { const m = await store.get(key, { type: 'json' }); if (m && !m.replied) out.push({ id: m.id, to: m.to, text: m.text, t: m.t, forwarded: !!m.forwarded }); }
    out.sort((a, c) => a.t - c.t);
    return json({ channel: ch, pending: out });
  }

  /* device actions */
  const tok = req.headers.get('x-hq-device') || '';
  if (!/^[A-Za-z0-9_-]{24,128}$/.test(tok)) return json({ error: 'no device' }, 401);
  const dh = await sha256(tok);
  let dev = await store.get('dev/' + dh, { type: 'json' });

  if (action === 'create_channel') {
    if (dev && (dev.approved || dev.channel !== 'joe')) return json({ error: 'device already belongs to a channel' }, 409);
    if (dev && dev.code) await store.delete('c/joe/code/' + dev.code); /* leave Joe's pending list */
    const now = Date.now();
    const lastC = +(await store.get('crate/' + dh.slice(0, 8))) || 0;
    if (now - lastC < 10000) return json({ error: 'slow down' }, 429);
    await store.set('crate/' + dh.slice(0, 8), String(now));
    const ch = 'u' + rand(6), adminKey = 'hqk_' + rand(24);
    await store.set('adm/' + (await sha256(adminKey)), ch);
    await store.setJSON('chan/' + ch, { t: now });
    dev = { channel: ch, approved: true, owner: true, t: now };
    await store.setJSON('dev/' + dh, dev);
    return json({ channel: ch, adminKey, approved: true });
  }

  if (action === 'pair') {
    if (!dev) {
      const code = newCode();
      dev = { channel: 'joe', approved: false, code, t: Date.now() };
      await store.setJSON('dev/' + dh, dev); await store.set('c/joe/code/' + code, dh);
    }
    return json({ approved: !!dev.approved, channel: dev.channel, code: dev.approved ? undefined : dev.code });
  }
  if (action === 'status') return json({ approved: !!(dev && dev.approved), channel: dev ? dev.channel : null });
  if (!dev || !dev.approved) return json({ error: 'device not paired' }, 403);
  const ch = dev.channel, P = 'c/' + ch + '/';

  if (action === 'send') {
    const to = clean(b.to, 40) || 'all', text = clean(b.text, MAX_TEXT);
    if (!text) return json({ error: 'empty' }, 400);
    const now = Date.now();
    const last = +(await store.get(P + 'rate/' + dh)) || 0;
    if (now - last < RATE_MS) return json({ error: 'slow down' }, 429);
    await store.set(P + 'rate/' + dh, String(now));
    const id = newId();
    const origin = new URL(req.url).origin;
    const msg = { id, to, text, origin, t: now, dev: dh, replied: false, forwarded: false };
    await store.setJSON(P + 'msg/' + id, msg);
    const cfg = await store.get(P + 'config', { type: 'json' });
    if (!cfg || !cfg.url || !cfg.secret) return json({ ok: true, id, connected: false, note: "The bot link isn't connected yet." });
    const body = JSON.stringify({ id, to, text, origin, channel: ch });
    const ts = Math.floor(now / 1000);
    const sig = await hmac(cfg.secret, ts + '.' + body);
    let forwarded = false, status = 0;
    try {
      const r = await fetch(cfg.url, { method: 'POST', headers: { 'content-type': 'application/json', 'X-HQ-Signature': 't=' + ts + ',v1=' + sig }, body });
      status = r.status; forwarded = r.ok;
    } catch (_) { forwarded = false; }
    msg.forwarded = forwarded; await store.setJSON(P + 'msg/' + id, msg);
    return json({ ok: true, id, connected: true, forwarded, status });
  }
  if (action === 'poll') {
    const since = +b.since || 0;
    const { blobs } = await store.list({ prefix: P + 'reply/' + dh + '/' });
    const out = [];
    for (const { key } of blobs.slice(-100)) {
      const kt = +key.split('/')[4].split('-')[0];
      if (kt <= since) continue;
      const r = await store.get(key, { type: 'json' }); if (r) out.push({ k: kt, id: r.id, from: r.from, text: r.text, t: r.t });
    }
    out.sort((a, c) => a.k - c.k);
    return json({ replies: out, now: Date.now() });
  }
  return json({ error: 'unknown action' }, 400);
}

export default async (req) => {
  try { return await handleHQ(req, hqStore()); }
  catch (e) { return json({ error: 'server error' }, 500); }
};
export const config = { path: '/api/hq' };
