/* JHIOS Arcade sound: original effects synthesised with Web Audio. No audio files.
   Nothing starts until a user gesture. The on/off choice is remembered in this browser. */
const KEY = "jhios.arcade.sound";
type Win = Window & { webkitAudioContext?: typeof AudioContext };

let on = true;
try { on = localStorage.getItem(KEY) !== "off"; } catch { /* storage blocked */ }

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let amb: { stop: () => void } | null = null;
let closed = false;
const listeners = new Set<(on: boolean) => void>();

function noise(c: AudioContext) {
  if (noiseBuf) return noiseBuf;
  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

function ensure(): AudioContext | null {
  if (closed || !on) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as Win).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  startAmbience();
  return ctx;
}

function tone(o: { f: number; to?: number; t?: number; d: number; type?: OscillatorType; g?: number }) {
  const c = ensure();
  if (!c || !master) return;
  const t0 = c.currentTime + (o.t ?? 0);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(o.f, t0);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + o.d);
  const g = o.g ?? 0.18;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(g, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + o.d + 0.02);
}

function hiss(o: { f: number; d: number; t?: number; g?: number; type?: BiquadFilterType; q?: number }) {
  const c = ensure();
  if (!c || !master) return;
  const t0 = c.currentTime + (o.t ?? 0);
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const filt = c.createBiquadFilter();
  filt.type = o.type ?? "bandpass";
  filt.frequency.value = o.f;
  filt.Q.value = o.q ?? 1.2;
  const gain = c.createGain();
  const g = o.g ?? 0.2;
  gain.gain.setValueAtTime(g, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
  src.connect(filt).connect(gain).connect(master);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + o.d + 0.02);
}

function startAmbience() {
  if (amb || !ctx || !master || !on) return;
  const c = ctx;
  const bus = c.createGain();
  bus.gain.value = 0.0001;
  bus.gain.exponentialRampToValueAtTime(0.035, c.currentTime + 1.5);
  bus.connect(master);
  const nodes: AudioScheduledSourceNode[] = [];
  // Soft low pad: two detuned triangles through a gentle low-pass.
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 520;
  lp.connect(bus);
  for (const [f, det] of [[110, -4], [164.81, 3], [220, 0]] as const) {
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    o.detune.value = det;
    const g = c.createGain();
    g.gain.value = f === 110 ? 0.5 : 0.22;
    o.connect(g).connect(lp);
    o.start();
    nodes.push(o);
  }
  // Slow swell so it breathes like a quiet arcade room.
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoG = c.createGain();
  lfoG.gain.value = 0.012;
  lfo.connect(lfoG).connect(bus.gain);
  lfo.start();
  nodes.push(lfo);
  // Faint room hush.
  const hush = c.createBufferSource();
  hush.buffer = noise(c);
  hush.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "bandpass";
  hp.frequency.value = 900;
  hp.Q.value = 0.5;
  const hg = c.createGain();
  hg.gain.value = 0.08;
  hush.connect(hp).connect(hg).connect(bus);
  hush.start();
  nodes.push(hush);
  amb = {
    stop: () => {
      try {
        bus.gain.cancelScheduledValues(c.currentTime);
        bus.gain.setTargetAtTime(0.0001, c.currentTime, 0.05);
      } catch { /* closed */ }
      for (const n of nodes) { try { n.stop(c.currentTime + 0.25); } catch { /* already stopped */ } }
      setTimeout(() => { try { bus.disconnect(); } catch { /* gone */ } }, 400);
    },
  };
}

function stopAmbience() {
  if (amb) { amb.stop(); amb = null; }
}

export const sfx = {
  tap() { tone({ f: 660, to: 880, d: 0.06, type: "square", g: 0.06 }); },
  start() { tone({ f: 440, d: 0.08, type: "square", g: 0.08 }); tone({ f: 660, t: 0.08, d: 0.12, type: "square", g: 0.08 }); },
  coin() { tone({ f: 1320, d: 0.07, type: "square", g: 0.07 }); tone({ f: 1760, t: 0.06, d: 0.16, type: "square", g: 0.07 }); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone({ f, t: i * 0.09, d: 0.22, type: "triangle", g: 0.16 })); },
  lose() { tone({ f: 330, d: 0.18, type: "sawtooth", g: 0.07 }); tone({ f: 247, t: 0.17, d: 0.2, type: "sawtooth", g: 0.07 }); tone({ f: 165, t: 0.36, d: 0.4, type: "sawtooth", g: 0.07 }); },
  tick() { hiss({ f: 3200, d: 0.025, g: 0.16, q: 3 }); tone({ f: 2100, d: 0.02, type: "square", g: 0.03 }); },
  wheelStop() { tone({ f: 880, d: 0.18, type: "triangle", g: 0.12 }); },
  hoof() { hiss({ f: 180 + Math.random() * 60, d: 0.06, g: 0.22, type: "lowpass" }); tone({ f: 120, to: 70, d: 0.05, type: "sine", g: 0.1 }); },
  off() { tone({ f: 520, d: 0.25, type: "square", g: 0.08 }); tone({ f: 780, t: 0.02, d: 0.25, type: "square", g: 0.05 }); },
  finish() { tone({ f: 988, d: 0.5, type: "triangle", g: 0.14 }); tone({ f: 1319, t: 0.05, d: 0.5, type: "triangle", g: 0.1 }); },
  jump() { tone({ f: 300, to: 760, d: 0.14, type: "square", g: 0.07 }); },
};

export function soundIsOn() { return on; }

export function setSound(next: boolean) {
  on = next;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* storage blocked */ }
  if (!on) {
    stopAmbience();
    if (ctx && ctx.state === "running") void ctx.suspend();
  } else if (!closed) {
    ensure();
    sfx.tap();
  }
  for (const l of listeners) l(on);
}

/** Listen for on/off changes. Returns a function that removes this listener again. */
export function onSoundChange(l: (on: boolean) => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** First gesture anywhere in the arcade unlocks audio (autoplay rules). */
export function armSound() {
  const unlock = () => { if (on && !closed) ensure(); };
  for (const ev of ["pointerdown", "keydown", "touchend"]) addEventListener(ev, unlock, { capture: true, passive: true });
  const leave = () => shutdownSound();
  addEventListener("pagehide", leave);
  addEventListener("beforeunload", leave);
  document.addEventListener("visibilitychange", () => {
    if (!ctx || closed) return;
    if (document.hidden) { stopAmbience(); if (ctx.state === "running") void ctx.suspend(); }
    else if (on && ctx.state === "suspended") { void ctx.resume(); startAmbience(); }
  });
}

/** Leaving the arcade or going back to the world: stop everything and release the audio device. */
export function shutdownSound() {
  stopAmbience();
  const c = ctx;
  ctx = null;
  master = null;
  noiseBuf = null;
  if (c) { try { void c.close(); } catch { /* already closed */ } }
}
