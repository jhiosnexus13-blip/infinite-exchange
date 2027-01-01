/* v195 (1Bot V2): message-in-a-bottle fishing by the Evans'tree, Bure Park ornamental lake. Preview only.
   Kill switch: window.IE_V195_FISHING = false (or ?fishing=0).
   Spot: grass bank on the south shore of lake polygon 142 in /assets/data/v188-water-harbour.json, straight north of the
   Evans'tree (e -784, n 2844.5). The water edge there is n ≈ 2856.4, so the rod stand sits at e -784, n 2854.6.
   The tree, bench and plaque are not touched. All props are procedural; no external assets.
   Jump straight there: /world?at=evanstree */
export function initV195Fishing({ T, S, CAM, P, warp, fx }) {
  const info = { built: false, active: false, state: 'idle', caught: 0, total: 0, errs: [] };
  window.__ieFishing = info;
  if (window.IE_V195_FISHING === false || /[?&]fishing=0/.test(location.search)) { info.off = true; return { info, update() {} }; }

  const SPOT = { e: -784, n: 2854.6 };
  const TREE = { e: -784, n: 2844.5 };
  const KEY = 'ie-v195-bottles';
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (_) {} } return 0; };
  const player = () => P || (window.__world && window.__world.player);
  const safe = (name, fn) => { try { return fn(); } catch (e) { info.errs.push(name + ': ' + (e && e.message || e)); } };

  const MESSAGES = [
    "Set your intention before you begin, and let it guide every step.",
    "What you hold in mind with kindness has a way of finding its shape.",
    "Speak to yourself the way you would speak to someone you love.",
    "You are allowed to start again, as many times as you need.",
    "Small steps still carry you forward. Keep going.",
    "Believe in the quiet work you do when nobody is watching.",
    "Where everything comes to mind, let the good thoughts stay a while.",
    "Your voice carries further than you think. Use it gently.",
    "Like water, you can be calm and still move mountains.",
    "Every song begins with one brave note.",
    "Rest is part of the rhythm, not a break from it.",
    "Growth is rarely loud. Trust the slow change.",
    "You have already survived every hard day so far.",
    "Choose one kind thought today and let it lead.",
    "The way you talk to yourself becomes the way you see the world.",
    "Hold your intention lightly, but hold it.",
    "Music remembers what words forget. Let it lift you.",
    "You do not have to be finished to be worthy.",
    "Breathe. The next note is yours to play.",
    "Courage is often just trying once more.",
    "Be patient with yourself. Seeds do not rush.",
    "Your story is still being written, and you hold the pen.",
    "Let go of what you cannot carry, and keep what helps you grow.",
    "Kindness to yourself is not selfish. It is where strength begins.",
    "Listen closely. Even still water has something to say.",
    "You can stop when you choose, and begin again when you are ready.",
    "Progress is progress, however small it looks today.",
    "Believe that good things can come from honest effort.",
    "Let your intentions be clear, and your heart be gentle.",
    "The melody of your life is yours to shape.",
    "Storms pass. You are steadier than the weather.",
    "Notice how far you have come before you measure how far is left.",
    "A hopeful thought is a good place to begin.",
    "You are more capable than your doubts would have you believe.",
    "Make room for joy. It belongs in your day too.",
    "Every ending leaves space for a new beginning.",
    "Sound carries intention. Let yours be kind.",
    "Trust yourself to find the way, one step at a time.",
    "You deserve the same patience you give to others.",
    "Keep believing. The best parts are still ahead."
  ];
  info.total = MESSAGES.length;

  let caught = [];
  try { const s = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(s)) caught = s.filter(i => Number.isInteger(i) && i >= 0 && i < MESSAGES.length); } catch (_) {}
  const saveCaught = () => { try { localStorage.setItem(KEY, JSON.stringify(caught)); } catch (_) {} };
  info.caught = caught.length;

  /* ---------------- lake polygon (loaded only when the player comes near) ---------------- */
  let lake = null, lakeLoading = false;
  function loadLake() {
    if (lake || lakeLoading) return;
    lakeLoading = true;
    fetch('/assets/data/v188-water-harbour.json?v=188f').then(r => r.json()).then(D => {
      let best = null;
      for (const wp of (D.waterPolys || [])) {
        const pts = wp.pts || []; let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        for (let i = 0; i < pts.length; i += 2) { a = Math.min(a, pts[i]); b = Math.max(b, pts[i]); c = Math.min(c, pts[i + 1]); d = Math.max(d, pts[i + 1]); }
        if (SPOT.e > a && SPOT.e < b && TREE.n > c && TREE.n < d && (b - a) < 400) { best = pts; break; }
      }
      if (!best) { info.errs.push('lake polygon not found'); return; }
      const P2 = []; for (let i = 0; i < best.length; i += 2) P2.push([best[i], best[i + 1]]);
      lake = P2; info.lakePts = P2.length;
      if (built) placeBottles();
    }).catch(e => { info.errs.push('lake: ' + e); lakeLoading = false; });
  }
  function inLake(e, n) {
    if (!lake) return false; let c = false; const P2 = lake;
    for (let i = 0, j = P2.length - 1; i < P2.length; j = i++) { const [xi, yi] = P2[i], [xj, yj] = P2[j]; if (((yi > n) !== (yj > n)) && (e < (xj - xi) * (n - yi) / (yj - yi) + xi)) c = !c; }
    return c;
  }

  /* ---------------- build ---------------- */
  let built = false, grp = null, gy = 0, waterY = 0;
  const spotXZ = W(SPOT.e, SPOT.n);
  let rod = null, rodTip = null, line = null, floatB = null, heldBottle = null;
  const bottles = [];
  const tipWorld = new T.Vector3();

  function build() {
    built = true;
    grp = new T.Group(); grp.name = 'v195-fishing';
    gy = gAt(spotXZ[0], spotXZ[1]);
    grp.position.set(spotXZ[0], gy, spotXZ[1]);
    S.add(grp);
    const wood = new T.MeshStandardMaterial({ color: 0x7a5632, roughness: 0.85 });
    const dark = new T.MeshStandardMaterial({ color: 0x3b2a1a, roughness: 0.9 });
    // rod stand: two short forked stakes
    for (const zz of [-0.55, 0.45]) {
      const st = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.7, 6), dark); st.position.set(0, 0.35, zz); grp.add(st);
      const fk = new T.Mesh(new T.BoxGeometry(0.12, 0.05, 0.05), dark); fk.position.set(0, 0.68, zz); grp.add(fk);
    }
    // rod lying on the stand, tip pointing north (-z) over the water
    rod = new T.Group(); rod.name = 'v195-rod';
    const shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.026, 2.6, 6), wood); shaft.rotation.x = Math.PI / 2 - 0.28; shaft.position.set(0, 0.72 + 0.36, -0.1); rod.add(shaft);
    const grip = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.4, 6), dark); grip.rotation.x = Math.PI / 2 - 0.28; grip.position.set(0, 0.72 + 0.06, 1.0); rod.add(grip);
    const reel = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.05, 10), new T.MeshStandardMaterial({ color: 0x8a8f94, metalness: 0.6, roughness: 0.35 })); reel.rotation.z = Math.PI / 2; reel.position.set(0.04, 0.72, 0.8); rod.add(reel);
    rodTip = new T.Object3D(); rodTip.position.set(0, 0.72 + 0.72, -1.32); rod.add(rodTip);
    grp.add(rod);
    // small tackle box and bucket on the grass
    const box = new T.Mesh(new T.BoxGeometry(0.42, 0.22, 0.24), new T.MeshStandardMaterial({ color: 0x2f5d50, roughness: 0.7 })); box.position.set(0.75, 0.11, 0.5); grp.add(box);
    const bucket = new T.Mesh(new T.CylinderGeometry(0.17, 0.14, 0.3, 10), new T.MeshStandardMaterial({ color: 0x4d6a86, roughness: 0.6 })); bucket.position.set(-0.7, 0.15, 0.55); grp.add(bucket);

    // line + float (hidden until cast)
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
    line = new T.Line(lg, new T.LineBasicMaterial({ color: 0xf2f2e6, transparent: true, opacity: 0.85 })); line.frustumCulled = false; line.visible = false; S.add(line);
    floatB = new T.Group(); floatB.name = 'v195-float';
    const fb = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.5 })); floatB.add(fb);
    const ft = new T.Mesh(new T.SphereGeometry(0.071, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xd8352a, roughness: 0.5 })); floatB.add(ft);
    floatB.visible = false; S.add(floatB);
    heldBottle = makeBottle(); heldBottle.visible = false; S.add(heldBottle);

    // water surface height: same rule as the v188 water builder, max(ground + 0.08, -0.04)
    const [wx, wz] = W(SPOT.e, SPOT.n + 6);
    waterY = Math.max(gAt(wx, wz) + 0.08, -0.04);
    info.waterY = +waterY.toFixed(2); info.groundY = +gy.toFixed(2);
    loadLake();
    buildUI();
    info.built = true;
  }

  function makeBottle() {
    const b = new T.Group();
    const glass = new T.MeshPhysicalMaterial({ color: 0x4fb39a, transparent: true, opacity: 0.85, roughness: 0.08, metalness: 0, transmission: 0, depthWrite: false });
    const body = new T.Mesh(new T.CylinderGeometry(0.075, 0.08, 0.26, 10), glass); body.rotation.z = Math.PI / 2; b.add(body);
    const neck = new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.1, 8), glass); neck.rotation.z = Math.PI / 2; neck.position.x = 0.17; b.add(neck);
    const cork = new T.Mesh(new T.CylinderGeometry(0.028, 0.026, 0.06, 8), new T.MeshStandardMaterial({ color: 0xc9a36a, roughness: 0.9 })); cork.rotation.z = Math.PI / 2; cork.position.x = 0.24; b.add(cork);
    b.scale.setScalar(1.8);
    const note = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.16, 8), new T.MeshStandardMaterial({ color: 0xf3e7c8, roughness: 0.9 })); note.rotation.z = Math.PI / 2; b.add(note);
    return b;
  }

  function placeBottles() {
    if (!grp || !lake || bottles.length) return;
    const spots = [];
    for (let n = SPOT.n + 4; n <= SPOT.n + 22; n += 1.5) for (let e = SPOT.e - 14; e <= SPOT.e + 14; e += 1.5) {
      if (inLake(e, n) && inLake(e + 1.2, n) && inLake(e - 1.2, n) && inLake(e, n + 1.2) && inLake(e, n - 1.2)) spots.push([e, n]);
    }
    // spread them out: pick 6 spaced candidates
    spots.sort((a, b) => Math.hypot(a[0] - SPOT.e, a[1] - SPOT.n) - Math.hypot(b[0] - SPOT.e, b[1] - SPOT.n));
    const chosen = [];
    for (const s of spots) { if (chosen.every(c => Math.hypot(c[0] - s[0], c[1] - s[1]) > 3.2)) chosen.push(s); if (chosen.length >= 6) break; }
    chosen.forEach((s, i) => {
      const b = makeBottle(); const [x, z] = W(s[0], s[1]);
      b.position.set(x, waterY + 0.02, z); b.userData = { e: s[0], n: s[1], x0: x, z0: z, ph: i * 1.7, gone: 0 };
      S.add(b); bottles.push(b);
    });
    info.bottles = bottles.length;
  }

  /* ---------------- UI ---------------- */
  let prompt = null, hud = null, card = null, coll = null, statusEl = null, actBtn = null, meter = null, meterFill = null, meterZone = null;
  const BTN = 'min-height:46px;min-width:46px;padding:10px 16px;border-radius:10px;border:1px solid #b59a63;background:#06140cee;color:#f3e6c4;font:600 15px/1.3 Georgia,serif;cursor:pointer;touch-action:manipulation';
  const hint = (a) => { const I = window.__ieInput; return I && I.hint ? I.hint(a) : 'F'; };
  const isTouch = () => { const I = window.__ieInput; return I ? I.kind === 'touch' : document.body.classList.contains('touch'); };

  function buildUI() {
    if (!document.getElementById('v195-css')) {
      const st = document.createElement('style'); st.id = 'v195-css';
      st.textContent = '#v195-card,#v195-coll{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:160;width:min(92vw,460px);max-height:min(78vh,640px);display:flex;flex-direction:column;background:#0a1a12f4;border:1px solid #b59a63;border-radius:14px;color:#f3e6c4;font:16px/1.5 Georgia,serif;box-shadow:0 10px 40px #000a}'
        + '#v195-card[hidden],#v195-coll[hidden]{display:none}'
        + '.v195-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-bottom:1px solid #b59a6355}'
        + '.v195-body{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px 16px;flex:1 1 auto;min-height:0}'
        + '.v195-foot{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:10px 12px;border-top:1px solid #b59a6355}'
        + '.v195-x{min-width:44px;min-height:44px;border-radius:10px;border:1px solid #b59a63;background:#06140c;color:#f3e6c4;font:700 18px Georgia,serif;cursor:pointer}'
        + '#v195-card .v195-scroll{background:linear-gradient(#f6ecd2,#efe0bb);color:#3a2c17;border-radius:6px;padding:22px 18px;box-shadow:inset 0 0 0 2px #c9a36a, inset 0 0 18px #b08a4a55;font:italic 20px/1.5 Georgia,serif;text-align:center}'
        + '#v195-coll ol{margin:0;padding-left:26px}#v195-coll li{margin:0 0 10px}'
        + '#v195-hud{position:fixed;left:50%;bottom:calc(24% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:82;display:none;flex-direction:column;align-items:center;gap:6px;width:min(94vw,420px);pointer-events:none}'
        + '#v195-hud>*{pointer-events:auto}'
        + '#v195-hud .v195-status{background:#06140cdd;border:1px solid #b59a6355;border-radius:10px;color:#f3e6c4;font:600 15px/1.3 Georgia,serif;padding:6px 12px;text-align:center}'
        + '#v195-hud .v195-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}'
        + '#v195-meter{width:min(80vw,300px);height:16px;border-radius:8px;background:#06140cdd;border:1px solid #b59a63;position:relative;overflow:hidden;display:none}'
        + '#v195-meter i{position:absolute;left:0;top:0;bottom:0;background:#7fc8a9}'
        + '#v195-meter u{position:absolute;top:0;bottom:0;background:#ffe14a55;border-left:2px solid #ffe14a;border-right:2px solid #ffe14a}'
        + '#v195-prompt{position:fixed;left:50%;bottom:calc(31% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:81;display:none;' + BTN + '}';
      document.head.appendChild(st);
    }
    prompt = document.createElement('button'); prompt.type = 'button'; prompt.id = 'v195-prompt';
    prompt.addEventListener('click', e => { e.stopPropagation(); startFishing(); });
    prompt.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(prompt);

    hud = document.createElement('div'); hud.id = 'v195-hud';
    statusEl = document.createElement('div'); statusEl.className = 'v195-status'; hud.appendChild(statusEl);
    meter = document.createElement('div'); meter.id = 'v195-meter';
    meterZone = document.createElement('u'); meterFill = document.createElement('i'); meter.appendChild(meterZone); meter.appendChild(meterFill); hud.appendChild(meter);
    const row = document.createElement('div'); row.className = 'v195-row';
    actBtn = document.createElement('button'); actBtn.type = 'button'; actBtn.style.cssText = BTN; row.appendChild(actBtn);
    const cb = document.createElement('button'); cb.type = 'button'; cb.style.cssText = BTN; cb.id = 'v195-collbtn'; cb.onclick = () => openCollection(); row.appendChild(cb);
    const lb = document.createElement('button'); lb.type = 'button'; lb.style.cssText = BTN; lb.textContent = 'Leave'; lb.onclick = () => stopFishing(); row.appendChild(lb);
    hud.appendChild(row);
    hud.addEventListener('pointerdown', e => e.stopPropagation());
    // main action: press = cast / strike; hold = reel
    const down = e => { e.preventDefault(); e.stopPropagation(); holdOn(); };
    const up = e => { e.stopPropagation(); holdOff(); };
    actBtn.addEventListener('pointerdown', down); actBtn.addEventListener('pointerup', up); actBtn.addEventListener('pointercancel', up); actBtn.addEventListener('pointerleave', up);
    document.body.appendChild(hud);

    card = document.createElement('div'); card.id = 'v195-card'; card.hidden = true; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Message in a bottle');
    card.innerHTML = '<div class="v195-head"><strong>A message in a bottle</strong><button type="button" class="v195-x" aria-label="Close">✕</button></div><div class="v195-body"><div class="v195-scroll"></div><p class="v195-count" style="text-align:center;margin:12px 0 0;font-size:14px"></p></div><div class="v195-foot"></div>';
    const f1 = document.createElement('button'); f1.type = 'button'; f1.style.cssText = BTN; f1.textContent = 'Fish again'; f1.onclick = () => { closeCard(); };
    const f2 = document.createElement('button'); f2.type = 'button'; f2.style.cssText = BTN; f2.textContent = 'My bottles'; f2.onclick = () => { closeCard(); openCollection(); };
    const f3 = document.createElement('button'); f3.type = 'button'; f3.style.cssText = BTN; f3.textContent = 'Close'; f3.onclick = () => closeCard();
    card.querySelector('.v195-foot').append(f1, f2, f3);
    card.querySelector('.v195-x').onclick = () => closeCard();
    card.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(card);

    coll = document.createElement('div'); coll.id = 'v195-coll'; coll.hidden = true; coll.setAttribute('role', 'dialog'); coll.setAttribute('aria-label', 'Bottle collection');
    coll.innerHTML = '<div class="v195-head"><strong class="v195-colltitle">My bottles</strong><button type="button" class="v195-x" aria-label="Close">✕</button></div><div class="v195-body"><ol></ol></div><div class="v195-foot"></div>';
    const c1 = document.createElement('button'); c1.type = 'button'; c1.style.cssText = BTN; c1.textContent = 'Close'; c1.onclick = () => closeCollection();
    coll.querySelector('.v195-foot').append(c1);
    coll.querySelector('.v195-x').onclick = () => closeCollection();
    coll.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(coll);
    addEventListener('ie-input-change', () => refreshLabels());
  }

  function refreshLabels() {
    if (prompt) prompt.textContent = 'Go fishing (' + (isTouch() ? 'tap' : hint('interact')) + ')';
    if (!actBtn) return;
    const h = isTouch() ? '' : ' (' + hint('interact') + ')';
    const s = info.state;
    actBtn.textContent = s === 'ready' ? 'Cast' + h : s === 'waiting' || s === 'casting' ? 'Wait…' : s === 'bite' ? 'Strike!' + h : s === 'reeling' ? 'Hold to reel' + h : 'Cast' + h;
    const cb = document.getElementById('v195-collbtn'); if (cb) cb.textContent = 'Bottles ' + caught.length + '/' + MESSAGES.length;
  }
  function setStatus(t) { if (statusEl) statusEl.textContent = t; info.status = t; }

  /* ---------------- sound (respects the world's sound settings) ---------------- */
  let ac = null;
  function soundGain() {
    try {
      if (localStorage.getItem('jx_mute') === '1') return 0;
      const v = localStorage.getItem('jx_vol'); if (v !== null && +v === 0) return 0;
      const a = localStorage.getItem('ie_amb_on'); if (a === '0' || a === 'false') return 0;
      return 0.18 * (v !== null && !isNaN(+v) ? Math.max(0, Math.min(100, +v)) / 100 : 1);
    } catch (_) { return 0.15; }
  }
  function snd(kind) {
    const g0 = soundGain(); if (g0 <= 0) return;
    safe('sound', () => {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = ac || window.__jxAC || (window.__jxAC = new AC()); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime;
      if (kind === 'splash') {
        const len = Math.floor(ac.sampleRate * 0.35), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = ac.createBufferSource(); src.buffer = buf;
        const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.3);
        const g = ac.createGain(); g.gain.value = g0; src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t);
      } else if (kind === 'click') {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 1400;
        g.gain.setValueAtTime(g0 * 0.35, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.05);
      } else if (kind === 'bite') {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(660, t); o.frequency.exponentialRampToValueAtTime(990, t + 0.18);
        g.gain.setValueAtTime(g0 * 0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.32);
      } else if (kind === 'catch') {
        [523, 659, 784].forEach((fr, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = fr;
          const s = t + i * 0.12; g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(g0 * 0.6, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.5);
          o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + 0.55); });
      }
    });
  }

  /* ---------------- game state ---------------- */
  let state = 'idle', stT = 0, biteAt = 0, biteWin = 0, progress = 0, holding = false, target = null, castFrom = new T.Vector3(), castT = 0, clickT = 0, hooked = null;
  const setState = (s) => { state = s; info.state = s; stT = 0; refreshLabels(); };
  const near = () => { const p = player(); return !!p && Math.hypot(p.pos.x - spotXZ[0], p.pos.z - spotXZ[1]) < 5.5; };

  function startFishing() {
    if (!built || info.active) return;
    info.active = true; setState('ready');
    hud.style.display = 'flex'; prompt.style.display = 'none';
    setStatus('Ready. Cast your line into the pond.');
    // face the water (north)
    const p = player(); if (p) { p.yaw = 0; p.pitch = -0.18; }
  }
  function stopFishing() {
    if (!info.active) return;
    info.active = false; setState('idle'); holding = false; padHeld = false;
    if (hud) hud.style.display = 'none';
    if (line) line.visible = false; if (floatB) floatB.visible = false;
    if (heldBottle) heldBottle.visible = false;
    if (hooked && (!card || card.hidden)) { hooked.visible = true; hooked = null; }
    if (meter) meter.style.display = 'none';
    closeCard(); closeCollection();
  }
  function pickTarget() {
    // a point on the water in front of the spot, preferring a floating bottle
    let best = null;
    for (const b of bottles) { if (b.userData.gone > 0) continue; const d = Math.hypot(b.position.x - spotXZ[0], b.position.z - spotXZ[1]); if (!best || d < best.d) best = { b, d }; }
    if (best && best.d < 24) return { x: best.b.position.x, z: best.b.position.z, b: best.b };
    for (let n = SPOT.n + 5; n < SPOT.n + 20; n += 1) if (inLake(SPOT.e, n)) { const [x, z] = W(SPOT.e, n + 2); return { x, z, b: null }; }
    const [x, z] = W(SPOT.e, SPOT.n + 6); return { x, z, b: null };
  }
  function cast() {
    if (state !== 'ready') return;
    target = pickTarget(); hooked = null;
    rodTip.getWorldPosition(castFrom);
    castT = 0; setState('casting');
    line.visible = true; floatB.visible = true;
    setStatus('Casting…');
  }
  function strike() {
    if (state !== 'bite') return;
    progress = 0.25; setState('reeling'); meter.style.display = 'block';
    setStatus('Hooked! Hold to reel it in.');
  }
  function press() { // one action: cast / strike
    if (!info.active) { if (near()) startFishing(); return; }
    if (!card.hidden || !coll.hidden) return;
    if (state === 'ready') cast();
    else if (state === 'bite') strike();
  }
  function holdOn() { if (holding || panelOpen()) return; holding = true; press(); }
  function holdOff() { holding = false; }

  function pickMessage() {
    const un = []; for (let i = 0; i < MESSAGES.length; i++) if (!caught.includes(i)) un.push(i);
    const pool = un.length ? un : MESSAGES.map((_, i) => i);
    const i = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !caught.includes(i);
    if (isNew) { caught.push(i); saveCaught(); }
    info.caught = caught.length;
    return { i, isNew };
  }
  function landed() {
    if (state !== 'reeling' || panelOpen()) return;
    holding = false; padHeld = false;
    const m = pickMessage();
    snd('catch');
    setState('caught'); meter.style.display = 'none';
    line.visible = false; floatB.visible = false;
    if (hooked) { hooked.visible = false; }
    heldBottle.visible = true;
    rodTip.getWorldPosition(tipWorld); heldBottle.position.copy(tipWorld); heldBottle.position.y -= 0.4;
    card.querySelector('.v195-scroll').textContent = MESSAGES[m.i];
    card.querySelector('.v195-count').textContent = (m.isNew ? 'New bottle! ' : 'You already had this one. ') + 'Collection: ' + caught.length + ' / ' + MESSAGES.length;
    card.hidden = false;
    info.lastMessage = MESSAGES[m.i];
    setStatus('You caught a bottle!');
  }
  function closeCard() {
    if (!card || card.hidden) return;
    card.hidden = true;
    if (heldBottle) heldBottle.visible = false;
    if (hooked) { hooked.userData.gone = 25; hooked.visible = false; hooked = null; }
    if (info.active) { setState('ready'); setStatus('Ready. Cast your line again.'); }
  }
  function openCollection() {
    if (!coll) return;
    if (card && !card.hidden) closeCard();
    holding = false; padHeld = false;
    const ol = coll.querySelector('ol'); ol.innerHTML = '';
    if (!caught.length) { const li = document.createElement('li'); li.textContent = 'No bottles yet. Cast a line and see what drifts your way.'; li.style.listStyle = 'none'; ol.appendChild(li); }
    for (const i of caught) { const li = document.createElement('li'); li.value = i + 1; li.textContent = MESSAGES[i]; ol.appendChild(li); }
    coll.querySelector('.v195-colltitle').textContent = 'My bottles · ' + caught.length + ' / ' + MESSAGES.length;
    coll.hidden = false;
  }
  function closeCollection() { if (coll) coll.hidden = true; holding = false; padHeld = false; }
  info.start = startFishing; info.stop = stopFishing; info.press = press;
  info.debug = () => ({ state, active: info.active, caught: caught.length, bottles: bottles.map(b => [+b.position.x.toFixed(1), +b.position.y.toFixed(2), +b.position.z.toFixed(1), b.visible]) });

  /* ---------------- input: keyboard, controller (via __ieInput vehicle hook), touch buttons ---------------- */
  const typing = () => { const a = document.activeElement; return a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable); };
  const panelOpen = () => (card && !card.hidden) || (coll && !coll.hidden);
  addEventListener('keydown', e => {
    if (typing() || e.repeat) return;
    if (e.code === 'Space' && e.target?.tagName === 'BUTTON' && e.target !== actBtn) return;
    if (e.code === 'Escape') {
      if (card && !card.hidden) { closeCard(); e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (coll && !coll.hidden) { closeCollection(); e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (info.active) { stopFishing(); e.preventDefault(); }
      return;
    }
    if (e.code === 'KeyF' || (e.code === 'Space' && info.active)) {
      if (panelOpen()) { if (e.code === 'Space') e.preventDefault(); return; }
      if (info.active) { holdOn(); e.preventDefault(); if (e.code === 'Space') e.stopImmediatePropagation(); }
      else if (built && near() && e.code === 'KeyF' && !window.__ieInside) { startFishing(); e.preventDefault(); }
    }
  }, true);
  addEventListener('keyup', e => { if (e.code === 'KeyF' || e.code === 'Space') holdOff(); }, true);
  addEventListener('blur', () => { holding = false; padHeld = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { holding = false; padHeld = false; } });

  // controller: the universal layer routes A (interact) and B (back) to registered vehicles
  let padHeld = false;
  const hook = {
    isActive: () => info.active || panelOpen(),
    isNear: () => built && !info.active && near(),
    interact: () => { if (panelOpen()) return true; if (info.active) { if (!padHeld) { holdOn(); padHeld = true; } return true; } if (built && near()) { startFishing(); return true; } return false; },
    exit: () => { if (card && !card.hidden) { closeCard(); return true; } if (coll && !coll.hidden) { closeCollection(); return true; } if (info.active) { stopFishing(); return true; } return false; }
  };
  const reg = () => { const I = window.__ieInput; if (I && I.registerVehicle) { I.registerVehicle('v195fishing', hook); return true; } return false; };
  if (!reg()) { (window.__iePendingVehicles = window.__iePendingVehicles || []).push(['v195fishing', hook]); }
  function pollPad() {
    if (!padHeld) return;
    let any = false;
    try { for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) { if (gp && gp.buttons && ((gp.buttons[0] && gp.buttons[0].pressed) || (gp.buttons[2] && gp.buttons[2].pressed))) any = true; } } catch (_) {}
    if (any) holding = true; else { padHeld = false; holding = false; }
  }

  /* ---------------- jump link ---------------- */
  let jumped = false, jumpT = 0;
  function tryJump(dt) {
    if (jumped || !/[?&]at=evanstree\b/.test(location.search)) { jumped = true; return; }
    jumpT += dt; if (jumpT < 1.5 || !window.__worldReady) return;
    const p = player(); if (!p) return;
    jumped = true;
    const [x, z] = W(SPOT.e, SPOT.n - 2.2);
    p.pos.set(x, gAt(x, z) + 1.7, z); p.yaw = 0; p.pitch = -0.15;
    const sk = document.querySelector('.wwel .wskip, .wwel .wenter'); if (sk) sk.click(); else { document.querySelectorAll('.wwel').forEach(e => { e.hidden = true; }); window.__welcomeOpen = false; }
  }

  /* ---------------- update ---------------- */
  let clock = 0;
  function update(t, dt) {
    dt = Math.min(dt || 0.016, 0.1); clock += dt;
    safe('jump', () => tryJump(dt));
    const p = player(); if (!p || !p.pos) return;
    const d = Math.hypot(p.pos.x - spotXZ[0], p.pos.z - spotXZ[1]);
    if (!built) { if (d < 220) safe('build', build); return; }
    const vis = d < 260; grp.visible = vis;
    if (!vis) { if (info.active) stopFishing(); for (const b of bottles) b.visible = false; if (prompt) { prompt.style.display = 'none'; prompt.dataset.k = ''; } return; }
    if (!bottles.length && lake) placeBottles();

    // bottles drift and bob on the water
    for (const b of bottles) {
      const u = b.userData;
      if (state === 'caught' && b === hooked) { b.visible = false; continue; }
      if (u.gone > 0) { u.gone -= dt; b.visible = false; continue; }
      b.visible = true;
      b.position.x = u.x0 + Math.sin(clock * 0.11 + u.ph) * 1.6;
      b.position.z = u.z0 + Math.cos(clock * 0.09 + u.ph * 1.3) * 1.2;
      b.position.y = waterY + 0.015 + Math.sin(clock * 1.6 + u.ph) * 0.025;
      b.rotation.y = u.ph + Math.sin(clock * 0.2 + u.ph) * 0.6;
      b.rotation.x = Math.sin(clock * 1.3 + u.ph) * 0.08;
    }

    if (prompt) {
      const show = !info.active && d < 5.5 && !window.__mapOpen && !panelOpen();
      prompt.style.display = show ? 'block' : 'none';
      if (show && !prompt.dataset.k) { refreshLabels(); prompt.dataset.k = '1'; }
      if (!show) prompt.dataset.k = '';
    }
    if (info.active && d > 9) stopFishing();
    if (!info.active) return;
    if (panelOpen()) { holding = false; padHeld = false; if (heldBottle && heldBottle.visible) heldBottle.rotation.y += dt * 0.8; return; }
    stT += dt;
    pollPad();

    rodTip.getWorldPosition(tipWorld);
    if (state === 'casting') {
      castT += dt / 0.7;
      const k = Math.min(1, castT);
      floatB.position.set(castFrom.x + (target.x - castFrom.x) * k, castFrom.y + (waterY + 0.03 - castFrom.y) * k + Math.sin(k * Math.PI) * 2.2, castFrom.z + (target.z - castFrom.z) * k);
      if (k >= 1) { snd('splash'); biteAt = 2.0 + Math.random() * 3.5; setState('waiting'); setStatus('Waiting for a bite… watch the float.'); }
    } else if (state === 'waiting') {
      if (target.b && target.b.visible) { target.x = target.b.position.x; target.z = target.b.position.z; }
      floatB.position.set(target.x, waterY + 0.03 + Math.sin(clock * 2) * 0.02, target.z);
      if (stT >= biteAt) { biteWin = 3.2; setState('bite'); snd('bite'); setStatus('A bite! Strike now' + (isTouch() ? ' (tap Strike)' : ' (' + hint('interact') + ')') + '.'); }
    } else if (state === 'bite') {
      floatB.position.set(target.x, waterY - 0.05 + Math.sin(clock * 14) * 0.04, target.z);
      if (stT > biteWin) { setState('waiting'); biteAt = 2.0 + Math.random() * 3.0; setStatus('It got away. Wait for the next bite…'); }
    } else if (state === 'reeling') {
      if (holding) { progress += dt * 0.42; clickT += dt; if (clickT > 0.11) { clickT = 0; snd('click'); } }
      else progress -= dt * 0.12;
      progress = Math.max(0, Math.min(1, progress));
      const k = progress;
      floatB.position.set(target.x + (spotXZ[0] - target.x) * k * 0.85, waterY + 0.03, target.z + (spotXZ[1] + 1.2 - target.z) * k * 0.85);
      meterFill.style.width = (k * 100).toFixed(1) + '%';
      meterZone.style.left = '85%'; meterZone.style.width = '15%';
      if (!hooked && target.b) hooked = target.b;
      if (hooked) { hooked.position.set(floatB.position.x + 0.25, waterY + 0.02, floatB.position.z + 0.1); }
      if (progress >= 1) landed();
      else if (progress <= 0 && stT > 1.5) { setState('waiting'); biteAt = 2 + Math.random() * 3; if (hooked) hooked = null; meter.style.display = 'none'; setStatus('It slipped off. Wait for another bite…'); }
    } else if (state === 'ready' || state === 'caught') {
      if (state === 'ready') { line.visible = false; floatB.visible = false; }
    }

    if (line.visible) {
      const a = line.geometry.attributes.position;
      a.setXYZ(0, tipWorld.x, tipWorld.y, tipWorld.z); a.setXYZ(1, floatB.position.x, floatB.position.y + 0.06, floatB.position.z); a.needsUpdate = true;
    }
    if (heldBottle && heldBottle.visible) heldBottle.rotation.y += dt * 0.8;
  }

  return { info, update };
}
