import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../assets/js/world-chat.js', import.meta.url), 'utf8')
  .replace('export function initChat', 'function initChat');

function boot(opts = {}) {
  const stops = [];
  const uploads = [];
  const track = { readyState: 'live', stop() { this.readyState = 'ended'; stops.push(1); } };
  const stream = { getTracks: () => [track] };
  let grant = null;
  const listeners = {};
  const on = (type, fn) => { (listeners[type] ||= []).push(fn); };
  const node = () => ({
    listeners: {}, hidden: false, className: '', textContent: '', children: [], style: {}, type: '',
    setAttribute() {}, removeAttribute() {}, getAttribute() { return ''; },
    appendChild(c) { this.children.push(c); return c; },
    append(...cs) { cs.forEach(c => this.appendChild(c)); },
    replaceChildren(...cs) { this.children = [...cs]; },
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
    setPointerCapture() {},
    classList: { toggle() {}, add() {}, remove() {} },
    focus() {}, blur() {}
  });
  const document = {
    head: node(), body: Object.assign(node(), { classList: { contains() { return false; }, toggle() {}, add() {}, remove() {} } }), hidden: false,
    createElement: () => node(),
    createTextNode: t => ({ textContent: t }),
    addEventListener: on
  };
  let lastMR = null;
  class MediaRecorder {
    constructor() {
      if (opts.constructThrows) throw new Error('construct');
      this.state = 'inactive';
      this.mimeType = 'audio/webm';
      lastMR = this;
    }
    start() { if (opts.startThrows) throw new Error('start'); this.state = 'recording'; }
    stop() {
      this.state = 'inactive';
      this.ondataavailable && this.ondataavailable({ data: { size: 0 } });
      this.onstop && this.onstop();
    }
    static isTypeSupported() { return true; }
  }
  const ids = [];
  const timeouts = [];
  const context = {
    document, MediaRecorder, performance, Blob, console, Array, Object, Promise, Math, Date,
    Uint8Array, encodeURIComponent, clearTimeout,
    setTimeout(fn, ms) { const id = setTimeout(fn, ms); timeouts.push(id); return id; },
    setInterval(fn, ms) { const id = setInterval(fn, ms); ids.push(id); return id; },
    clearInterval,
    matchMedia: () => ({ matches: false }),
    addEventListener: on,
    fetch: async (url) => { uploads.push(String(url)); return { ok: false, status: 503, json: async () => ({}) }; },
    navigator: { mediaDevices: { getUserMedia: opts.delayGrant ? () => new Promise(r => { grant = r; }) : async () => stream } },
    crypto: { getRandomValues: a => a },
    window: { MediaRecorder, __pttPad: false }
  };
  context.globalThis = context;
  context.window.addEventListener = on;
  vm.createContext(context);
  vm.runInContext(src + '\nthis.__initChat = initChat;', context);
  const api = context.__initChat({ fx: { presence: { sid: 'synthtestsid1' } } });
  const talk = document.body.children[0].children[1];
  const fire = (type) => talk.listeners[type][0]({ preventDefault() {}, stopPropagation() {}, pointerId: 1 });
  return {
    api, fire, stops, uploads, get mr() { return lastMR; },
    grant: s => grant(s || stream),
    done() { ids.forEach(clearInterval); timeouts.forEach(clearTimeout); }
  };
}

test('recorder constructor throw releases the microphone', async () => {
  const h = boot({ constructThrows: true });
  await h.api.start();
  assert.equal(h.stops.length, 1);
  assert.equal(h.api.info.rec, 'idle');
  assert.equal(h.uploads.filter(u => u.includes('/api/voice')).length, 0);
  h.done();
});

test('recorder.start throw releases the microphone', async () => {
  const h = boot({ startThrows: true });
  await h.api.start();
  assert.equal(h.stops.length, 1);
  assert.equal(h.api.info.rec, 'idle');
  assert.equal(h.uploads.filter(u => u.includes('/api/voice')).length, 0);
  h.done();
});

test('runtime recorder error releases the microphone and does not upload', async () => {
  const h = boot();
  await h.api.start();
  assert.equal(h.api.info.rec, 'rec');
  h.mr.onerror();
  assert.equal(h.stops.length, 1);
  assert.equal(h.uploads.filter(u => u.includes('/api/voice')).length, 0);
  h.done();
});

test('cancel while recording releases the microphone and does not upload', async () => {
  const h = boot();
  await h.api.start();
  h.fire('pointercancel');
  assert.equal(h.stops.length, 1);
  assert.equal(h.uploads.filter(u => u.includes('/api/voice')).length, 0);
  assert.match(h.api.info.note, /cancelled/i);
  h.done();
});

test('cancel while the browser is asking releases the stream when permission arrives', async () => {
  const h = boot({ delayGrant: true });
  const pending = h.api.start();
  h.fire('pointercancel');
  const late = { getTracks: () => [{ readyState: 'live', stop() { h.stops.push(1); } }] };
  h.grant(late);
  await pending;
  assert.equal(h.stops.length, 1);
  assert.equal(h.api.info.rec, 'idle');
  assert.equal(h.uploads.filter(u => u.includes('/api/voice')).length, 0);
  h.done();
});
