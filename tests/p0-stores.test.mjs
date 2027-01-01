import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const saved = process.env.CONTEXT;

test('preview and production use different blob names', async () => {
  process.env.CONTEXT = 'deploy-preview';
  const { blobName, memoryAllowed } = await import('../netlify/lib/store-lib.mjs?preview');
  assert.equal(blobName('jhios-listeners'), 'jhios-listeners-test');
  assert.equal(blobName('jhios-presence'), 'jhios-presence-test');
  assert.equal(memoryAllowed(), false);
  process.env.CONTEXT = 'production';
  const prod = await import('../netlify/lib/store-lib.mjs?prod');
  assert.equal(prod.blobName('jhios-listeners'), 'jhios-listeners');
  assert.equal(prod.memoryAllowed(), false);
  process.env.CONTEXT = 'dev';
  const dev = await import('../netlify/lib/store-lib.mjs?dev');
  assert.equal(dev.memoryAllowed(), true);
  process.env.CONTEXT = saved;
});

test('member key is one stable row per normalized email', async () => {
  const { memberKey } = await import('../netlify/functions/members.mjs');
  const a = memberKey('  Person@Example.com ');
  const b = memberKey('person@example.com');
  assert.equal(a, b);
  assert.equal(a, 'm/' + createHash('sha256').update('person@example.com').digest('hex').slice(0, 24));
  assert.notEqual(memberKey('other@example.com'), a);
});

function fakeStore() {
  const m = new Map(); let n = 1;
  return {
    async get(k, o) { const v = m.get(k); return v == null ? null : (o && o.type === 'json' ? JSON.parse(v.d) : v.d); },
    async getWithMetadata(k, o) { const v = m.get(k); if (!v) return null; return { data: o && o.type === 'json' ? JSON.parse(v.d) : v.d, etag: v.e }; },
    async setJSON(k, val, opts) {
      const cur = m.get(k);
      if (opts && opts.onlyIfNew && cur) return { modified: false };
      if (opts && opts.onlyIfMatch && (!cur || cur.e !== opts.onlyIfMatch)) return { modified: false };
      const e = 'e' + (n++);
      m.set(k, { d: JSON.stringify(val), e });
      return { modified: true, etag: e };
    },
    async set(k, val, opts) { return this.setJSON(k, val, opts); }
  };
}

test('visitor claim credits once and a failed increment stays recoverable', async () => {
  const { claimVisitor } = await import('../netlify/functions/visitors.mjs');
  const s = fakeStore();
  assert.equal(await claimVisitor(s, 'abc123abc123', 1000), 'mine');
  assert.equal(await claimVisitor(s, 'abc123abc123', 2000), 'busy');
  await s.setJSON('v/abc123abc123', { state: 'credited', t: 1000 });
  assert.equal(await claimVisitor(s, 'abc123abc123', 3000), 'credited');
  const stale = fakeStore();
  await stale.setJSON('v/zzz123zzz123', { state: 'pending', t: 1000 });
  assert.equal(await claimVisitor(stale, 'zzz123zzz123', 1000 + 20000), 'mine');
  assert.equal(await claimVisitor(stale, 'zzz123zzz123', 1000 + 20000), 'busy');
});

test('voice read window matches the four-hour chat window', async () => {
  const { TTL_MS } = await import('../netlify/lib/chat-lib.mjs');
  const src = await import('node:fs').then(fs => fs.readFileSync(new URL('../netlify/functions/voice.mjs', import.meta.url), 'utf8'));
  assert.equal(TTL_MS, 4 * 60 * 60 * 1000);
  assert.match(src, /TTL_MS/);
  assert.doesNotMatch(src, /31 \* 60/);
});

test('signup client only stores success after a confirmed ok', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../assets/js/world-welcome.js', import.meta.url), 'utf8');
  assert.match(src, /body\.ok !== true/);
  assert.doesNotMatch(src, /fails < 2/);
  assert.match(src, /Skip, enter without email/);
});
