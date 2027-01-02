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

test('signup response does not reveal an already-saved address and leaves legacy rows', async () => {
  const { saveMember, memberKey } = await import('../netlify/functions/members.mjs?privacy');
  const s = fakeStore();
  const first = await saveMember(s, 'person@example.com', 'Ada', '');
  const second = await saveMember(s, 'person@example.com', 'Changed', 'nope');
  assert.deepEqual(first, { ok: true });
  assert.deepEqual(second, { ok: true });
  assert.equal(JSON.stringify(first), JSON.stringify(second));
  const row = await s.get(memberKey('person@example.com'), { type: 'json' });
  assert.equal(row.name, 'Ada');
  assert.equal(row.email, 'person@example.com');
  await s.setJSON('m/legacy-random', { id: 'legacy-random', email: 'old@example.com', t: 1 });
  await saveMember(s, 'person@example.com', 'Ada', '');
  assert.equal((await s.get('m/legacy-random', { type: 'json' })).email, 'old@example.com');
  const src = await import('node:fs').then(fs => fs.readFileSync(new URL('../netlify/functions/members.mjs', import.meta.url), 'utf8'));
  assert.doesNotMatch(src, /already:\s*true/);
});


test('a failed marker write does not count the same visit twice after the pending window', async () => {
  const { countVisitor } = await import('../netlify/functions/visitors.mjs?count');
  const s = fakeStore();
  const real = s.setJSON.bind(s);
  let failMarker = true;
  s.setJSON = async (k, val, opts) => {
    if (failMarker && String(k).startsWith('v/') && val && val.state === 'credited') throw new Error('marker write failed');
    return real(k, val, opts);
  };
  const vid = 'abc123abc123';
  const first = await countVisitor(s, vid, 1000);
  assert.equal(first.status, 'busy');
  assert.equal(first.total, 1);
  const retry = await countVisitor(s, vid, 1000 + 16000);
  assert.equal(retry.status, 'busy');
  assert.equal(retry.total, 1);
  failMarker = false;
  const done = await countVisitor(s, vid, 1000 + 17000);
  assert.equal(done.status, 'credited');
  assert.equal(done.total, 1);
  const again = await countVisitor(s, vid, 1000 + 18000);
  assert.equal(again.status, 'credited');
  assert.equal(again.total, 1);
});

test('an unresolved receipt survives a long outage and later visitors', async () => {
  const { countVisitor } = await import('../netlify/functions/visitors.mjs?outage');
  const s = fakeStore();
  const real = s.setJSON.bind(s);
  const vid = 'outagevid0001';
  const fail = new Set([vid]);
  s.setJSON = async (k, val, opts) => {
    if (fail.has(String(k).slice(2)) && val && val.state === 'credited') throw new Error('marker write failed');
    return real(k, val, opts);
  };
  const first = await countVisitor(s, vid, 1000);
  assert.equal(first.status, 'busy');
  assert.equal(first.total, 1);
  for (let i = 0; i < 64; i++) {
    const id = `v${i.toString(36).padStart(11, '0')}`;
    const row = await countVisitor(s, id, 2000 + i);
    assert.equal(row.status, 'counted');
  }
  const mid = await s.get('total', { type: 'json' });
  assert.equal(mid.n, 65);
  assert.ok(mid.open.includes(vid));
  const retry = await countVisitor(s, vid, 1000 + 86400000);
  assert.equal(retry.status, 'busy');
  assert.equal(retry.total, 65);
  fail.delete(vid);
  const done = await countVisitor(s, vid, 1000 + 86400000 + 1000);
  assert.equal(done.status, 'credited');
  assert.equal(done.total, 65);
  const after = await s.get('total', { type: 'json' });
  assert.equal(after.n, 65);
  assert.equal(after.open.includes(vid), false);
});

test('concurrent retries and a stale lease do not count a receipt twice', async () => {
  const { countVisitor } = await import('../netlify/functions/visitors.mjs?race');
  const s = fakeStore();
  const real = s.setJSON.bind(s);
  const vid = 'racevid000001';
  let fail = true;
  s.setJSON = async (k, val, opts) => {
    if (fail && String(k) === 'v/' + vid && val && val.state === 'credited') throw new Error('marker write failed');
    return real(k, val, opts);
  };
  assert.equal((await countVisitor(s, vid, 1000)).total, 1);
  fail = false;
  const [a, b] = await Promise.all([
    countVisitor(s, vid, 1000 + 60000),
    countVisitor(s, vid, 1000 + 60000)
  ]);
  assert.equal(a.total, 1);
  assert.equal(b.total, 1);
  assert.equal((await s.get('total', { type: 'json' })).n, 1);

  const lease = fakeStore();
  const other = 'leasevid00001';
  await lease.setJSON('total', { n: 1, seen: [], open: [other] });
  await lease.setJSON('v/' + other, { state: 'pending', t: 1000 });
  const [c, d] = await Promise.all([
    countVisitor(lease, other, 1000 + 120000),
    countVisitor(lease, other, 1000 + 120000)
  ]);
  assert.equal(c.total, 1);
  assert.equal(d.total, 1);
  assert.equal((await lease.get('total', { type: 'json' })).n, 1);
  assert.equal((await lease.get('v/' + other, { type: 'json' })).state, 'credited');
});

test('a legacy numeric marker is already counted and is not rewritten', async () => {
  const { countVisitor, claimVisitor } = await import('../netlify/functions/visitors.mjs?legacy');
  const s = fakeStore();
  const vid = 'legacyvid0001';
  await s.setJSON('v/' + vid, 1);
  await s.setJSON('total', { n: 7 });
  assert.equal(await claimVisitor(s, vid, 5000), 'credited');
  const row = await countVisitor(s, vid, 5000);
  assert.equal(row.status, 'credited');
  assert.equal(row.total, 7);
  assert.equal(await s.get('v/' + vid, { type: 'json' }), 1);
  const again = await countVisitor(s, vid, 5000 + 100000);
  assert.equal(again.total, 7);
  assert.equal(await s.get('total', { type: 'json' }).then(t => t.n), 7);
});

test('a paused claim does not count again after a stale takeover', async () => {
  const { countVisitor } = await import('../netlify/functions/visitors.mjs?pause');
  const s = fakeStore();
  const vid = 'pausevid00001';
  await s.setJSON('total', { n: 66, seen: [], open: [] });
  const real = s.setJSON.bind(s);
  let handed = false;
  s.setJSON = async (k, val, opts) => {
    const r = await real(k, val, opts);
    if (!handed && String(k) === 'v/' + vid && val && val.state === 'pending') {
      handed = true;
      const take = await countVisitor(s, vid, 1000 + 16000);
      assert.equal(take.status, 'counted');
      assert.equal(take.total, 67);
    }
    return r;
  };
  const original = await countVisitor(s, vid, 1000);
  assert.notEqual(original.status, 'counted');
  assert.equal(original.total, 67);
  assert.equal((await s.get('total', { type: 'json' })).n, 67);
  assert.equal((await s.get('v/' + vid, { type: 'json' })).state, 'credited');
});


