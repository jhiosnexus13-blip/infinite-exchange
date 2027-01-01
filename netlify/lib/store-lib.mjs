/* v199: Blobs store. Memory is only for local `netlify dev` / unset CONTEXT.
   Production, deploy-preview and branch-deploy must use Blobs or fail visibly (503).
   Preview uses a -test suffix so it can never write the live store. */
import { getStore } from '@netlify/blobs';

const ctx = () => (process.env.CONTEXT === 'production' ? '' : '-test');
export const blobName = base => base + ctx();
export const memoryAllowed = () => {
  const c = process.env.CONTEXT;
  return !c || c === 'dev';
};
const missing = e => /MissingBlobsEnvironment|environment has not been configured/i.test(String(e && (e.name || '') + (e.message || e)));
const mem = new Map();
function memStore(name) {
  const m = mem.get(name) || mem.set(name, new Map()).get(name);
  return {
    local: true,
    async get(k, o) { const v = m.get(k); return v == null ? null : (o && o.type === 'json' ? JSON.parse(v) : v); },
    async setJSON(k, v) { m.set(k, JSON.stringify(v)); return { modified: true }; },
    async set(k, v) { m.set(k, String(v)); return { modified: true }; },
    async delete(k) { m.delete(k); },
    async list({ prefix = '' } = {}) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; }
  };
}
const unavailable = () => new Response(JSON.stringify({ error: 'storage unavailable', retry: true }), {
  status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
export function openStore(base) {
  const name = blobName(base);
  try { return getStore({ name, consistency: 'strong' }); }
  catch (e) { if (memoryAllowed()) return memStore(name); return null; }
}
export function store(base) {
  const s = openStore(base);
  if (!s) throw new Error('MissingBlobsEnvironment');
  return s;
}
export async function withStore(base, f) {
  let s = openStore(base);
  if (!s) return unavailable();
  try { return await f(s); }
  catch (e) {
    if (memoryAllowed() && missing(e)) return f(memStore(blobName(base)));
    if (missing(e)) return unavailable();
    throw e;
  }
}
export const hashId = sid => { let a = 2166136261; for (const c of String(sid)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return ((a >>> 0) % 2176782336).toString(36).padStart(6, '0'); };
export async function rate(s, key, ms, now) { const last = await s.get('r/' + key, { type: 'json' }).catch(() => null); if (last && now - last.t < ms) return false; await s.setJSON('r/' + key, { t: now }); return true; }
