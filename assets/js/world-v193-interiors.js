/* JHIOS world v193 — Lazy-loaded architectural interiors (dilation/dilution: built only on enter, disposed on exit).
   Venues: Great Yarmouth Minster, Arc Cinema (live 3D VideoTexture screening + cinema-programme.json + local file screening),
   Hippodrome Circus, and Seafront Arcades (Wellington Pier, Marine Parade, Pleasure Beach).
   Kill switch: IE_V193_INTERIORS=false. */
export function initV193Interiors({ T, S, warp, fx, P, LITE }) {
  const info = { ready: false, inside: null, venues: [], built: 0, disposed: 0 };
  window.__ieInteriors = info;
  if (window.IE_V193_INTERIORS === false) { info.off = true; return { info, update() {} }; }

  const FY = -260;
  const OX = -3400, OZ = -4400;
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const player = () => P || (window.__world && window.__world.player);

  const venues = [
    { key: 'minster',    label: 'ENTER GREAT YARMOUTH MINSTER', e: -668, n: 868,  w: 22, d: 44, h: 14, spawnZ: 18,  build: buildMinster },
    { key: 'cinema',     label: 'ENTER ARC CINEMA',             e: 56,   n: 645,  w: 18, d: 24, h: 8.5, spawnZ: 9.5, build: buildCinema },
    { key: 'hippodrome', label: 'ENTER HIPPODROME CIRCUS',      e: -148, n: -58,  w: 26, d: 26, h: 13, spawnZ: 10.5, build: buildHippodrome },
    { key: 'arcade-w',   label: 'ENTER WELLINGTON ARCADE',      e: 140,  n: -612, w: 22, d: 26, h: 5.2, spawnZ: 10.5, build: (ctx) => buildArcade(ctx, 'WELLINGTON PIER ARCADE') },
    { key: 'arcade-m',   label: 'ENTER MARINE PARADE ARCADE',   e: 106,  n: 515,  w: 22, d: 26, h: 5.2, spawnZ: 10.5, build: (ctx) => buildArcade(ctx, 'MARINE PARADE ARCADE') },
    { key: 'arcade-p',   label: 'ENTER PLEASURE BEACH ARCADE',  e: -45,  n: -990, w: 22, d: 26, h: 5.2, spawnZ: 10.5, build: (ctx) => buildArcade(ctx, 'PLEASURE BEACH ARCADE') },
  ];
  for (const v of venues) {
    const [x, z] = W(v.e, v.n);
    v.x0 = x; v.z0 = z;
  }
  info.venues = venues.map(v => v.key);

  /* Reusable helper so other enterable buildings can register cheaply */
  info.registerVenue = (spec) => {
    const [x, z] = W(spec.e, spec.n);
    const v = Object.assign({ w: 16, d: 18, h: 5, spawnZ: 7, build: buildGenericRoom }, spec, { x0: x, z0: z });
    venues.push(v); info.venues.push(v.key);
  };

  let active = null; // { venue, grp, cleanup, anim }
  let busy = false;
  let nearVenue = null;

  (window.__groundParts = window.__groundParts || []).unshift((x, z) => active ? FY : null);

  /* Prompt button */
  const bar = document.createElement('div');
  bar.id = 'v193int-bar';
  bar.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:144;display:none;gap:8px;align-items:center';
  const btn = document.createElement('button'); btn.type = 'button';
  btn.style.cssText = 'padding:12px 20px;font:bold 14px ui-monospace,Arial,sans-serif;background:#0a0f18ee;color:#ffe9a8;border:2px solid #f2c14e;border-radius:8px;cursor:pointer';
  bar.appendChild(btn); document.body.appendChild(bar);

  /* Cinema programme overlay (shown only inside Arc Cinema) */
  const cinUI = document.createElement('div');
  cinUI.id = 'v193cinema-ui';
  cinUI.style.cssText = 'position:fixed;right:12px;top:calc(5.2rem + env(safe-area-inset-top));z-index:146;display:none;width:270px;max-width:86vw;padding:12px;background:rgba(10,12,20,.92);color:#eef2ff;border:1px solid #f2c14e;border-radius:10px;font:12px ui-monospace,Menlo,monospace';
  document.body.appendChild(cinUI);

  function disposeGroup(grp) {
    grp.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (m.map) m.map.dispose();
          m.dispose();
        }
      }
    });
  }

  function makeHelpers(grp) {
    const BX = new T.BoxGeometry(1, 1, 1);
    const CYL = new T.CylinderGeometry(1, 1, 1, 12);
    const matCache = new Map();
    const M = (c, opts = {}) => {
      const k = c + JSON.stringify(opts);
      if (!matCache.has(k)) matCache.set(k, new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, opts)));
      return matCache.get(k);
    };
    const box = (c, w, h, d, x, y, z, ry = 0, opts) => {
      const m = new T.Mesh(BX, M(c, opts));
      m.scale.set(w, h, d); m.position.set(x, y, z); if (ry) m.rotation.y = ry;
      grp.add(m); return m;
    };
    const cyl = (c, r, h, x, y, z, opts) => {
      const m = new T.Mesh(CYL, M(c, opts));
      m.scale.set(r, h, r); m.position.set(x, y, z);
      grp.add(m); return m;
    };
    const canvasPanel = (cw, ch, w, h, x, y, z, ry, draw) => {
      const c = document.createElement('canvas'); c.width = cw; c.height = ch;
      draw(c.getContext('2d'), cw, ch);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, fog: false, side: T.DoubleSide }));
      m.position.set(x, y, z); m.rotation.y = ry; grp.add(m); return { mesh: m, tex, canvas: c };
    };
    const shell = (w, d, h, floorC, wallC, ceilC) => {
      box(floorC, w, 0.2, d, 0, -0.1, 0);
      box(ceilC, w, 0.2, d, 0, h + 0.1, 0);
      box(wallC, w, h, 0.3, 0, h / 2, -d / 2);
      box(wallC, w, h, 0.3, 0, h / 2, d / 2);
      box(wallC, 0.3, h, d, -w / 2, h / 2, 0);
      box(wallC, 0.3, h, d, w / 2, h / 2, 0);
    };
    return { BX, CYL, M, box, cyl, canvasPanel, shell };
  }

  /* ---------------- 1. GREAT YARMOUTH MINSTER (St Nicholas) ---------------- */
  function buildMinster({ grp, h: H }) {
    const { BX, M, box, cyl, canvasPanel, shell } = makeHelpers(grp);
    shell(22, 44, 14, 0x3b3834, 0x9e978b, 0x423328);
    // Central crimson nave runner & stone aisle flags
    box(0x7c1f28, 3.2, 0.03, 38, 0, 0.02, 1);
    // Raised chancel & altar dais at north end (z = -20..-14)
    box(0x7e786e, 14, 0.65, 7, 0, 0.32, -17.5);
    box(0x8e887d, 10, 0.35, 4.5, 0, 0.82, -18.5);
    // High Altar, embroidered frontal & golden cross + candlesticks
    box(0x523420, 4.2, 1.1, 1.2, 0, 1.55, -19.2);
    box(0x8b1e28, 4.0, 0.9, 0.08, 0, 1.5, -18.58);
    box(0xf2c14e, 0.14, 1.4, 0.14, 0, 2.75, -19.3);
    box(0xf2c14e, 0.72, 0.14, 0.14, 0, 3.05, -19.3);
    for (const cx of [-1.4, 1.4]) {
      cyl(0xd8aa3c, 0.07, 0.65, cx, 2.4, -19.1);
      box(0xfff1b8, 0.08, 0.18, 0.08, cx, 2.82, -19.1);
    }
    // Twin rows of Gothic arcade piers, capitals & roof trusses
    for (let i = 0; i < 7; i++) {
      const z = -12 + i * 4.8;
      for (const sx of [-5.2, 5.2]) {
        cyl(0x847e74, 0.48, 9.6, sx, 4.8, z);
        box(0xa69f92, 1.35, 0.4, 1.35, sx, 9.7, z);
        box(0xa69f92, 1.3, 0.35, 1.3, sx, 0.18, z);
      }
      // Timber hammerbeam roof truss
      box(0x3a2618, 21.4, 0.45, 0.45, 0, 12.2, z);
      box(0x3a2618, 0.4, 2.2, 0.4, -5.2, 11.1, z);
      box(0x3a2618, 0.4, 2.2, 0.4, 5.2, 11.1, z);
    }
    // Instanced oak nave pews (22 pews)
    const pewCount = 22;
    const pewSeat = new T.InstancedMesh(BX, M(0x5a3a22), pewCount);
    const pewBack = new T.InstancedMesh(BX, M(0x4b2f1b), pewCount);
    const dm = new T.Object3D();
    let pi = 0;
    for (let r = 0; r < 11; r++) {
      const pz = -10.5 + r * 2.45;
      for (const sx of [-7.6, 7.6]) {
        dm.position.set(sx, 0.46, pz); dm.scale.set(4.2, 0.10, 0.48); dm.updateMatrix(); pewSeat.setMatrixAt(pi, dm.matrix);
        dm.position.set(sx, 0.86, pz + 0.22); dm.scale.set(4.2, 0.72, 0.08); dm.updateMatrix(); pewBack.setMatrixAt(pi, dm.matrix);
        pi++;
      }
    }
    grp.add(pewSeat); grp.add(pewBack);
    // Great East Stained-Glass Window behind the altar (z = -21.8)
    canvasPanel(512, 512, 6.4, 7.2, 0, 7.2, -21.8, 0, (k, w, h) => {
      k.fillStyle = '#141824'; k.fillRect(0, 0, w, h);
      const cols = ['#d93b3b', '#3b7dd9', '#e8b93c', '#2fa36b', '#8e44ad', '#f4f0e4'];
      for (let i = 0; i < 6; i++) {
        k.fillStyle = cols[i];
        k.beginPath(); k.moveTo(w / 2, h * 0.34);
        k.arc(w / 2, h * 0.34, w * 0.34, i * Math.PI / 3, (i + 1) * Math.PI / 3);
        k.closePath(); k.fill();
      }
      for (let c = 0; c < 5; c++) {
        k.fillStyle = cols[(c + 1) % cols.length];
        k.fillRect(w * (0.12 + c * 0.16), h * 0.54, w * 0.12, h * 0.40);
      }
      k.strokeStyle = '#111418'; k.lineWidth = 8; k.strokeRect(4, 4, w - 8, h - 8);
    });
    // Stained-glass lancets along east & west walls
    for (let i = 0; i < 4; i++) {
      const wz = -10 + i * 7.5;
      for (const [wx, ry] of [[-10.8, Math.PI / 2], [10.8, -Math.PI / 2]]) {
        canvasPanel(128, 256, 1.8, 4.2, wx, 6.2, wz, ry, (k, w, h) => {
          const g = k.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#f2c14e'); g.addColorStop(0.4, '#3a7cd6'); g.addColorStop(0.8, '#c83a48'); g.addColorStop(1, '#263850');
          k.fillStyle = g; k.fillRect(0, 0, w, h);
          k.strokeStyle = '#141418'; k.lineWidth = 8; k.strokeRect(4, 4, w - 8, h - 8);
        });
      }
    }
    // Organ pipes on north-east chancel wall
    for (let i = 0; i < 9; i++) {
      const ph = 3.2 + Math.sin(i / 8 * Math.PI) * 2.8;
      cyl(0xd4b668, 0.14, ph, 7.6, 4.2 + ph * 0.5, -18.5 + i * 0.36);
    }
    return {};
  }

  /* ---------------- 2. ARC CINEMA (with real VideoTexture short-film & mini-episode player) ---------------- */
  function buildCinema({ grp }) {
    const { BX, M, box, canvasPanel, shell } = makeHelpers(grp);
    shell(18, 24, 8.5, 0x1e1116, 0x22161e, 0x110c12);
    // Crimson central & side carpet aisles + amber floor strip lights
    box(0x6e1824, 2.2, 0.03, 20, 0, 0.02, 1.5);
    box(0xf2b84b, 0.08, 0.03, 18, -1.15, 0.03, 1.5);
    box(0xf2b84b, 0.08, 0.03, 18, 1.15, 0.03, 1.5);
    // Art Deco brass wall sconces
    for (let i = 0; i < 4; i++) {
      const sz = -6 + i * 4.6;
      for (const sx of [-8.8, 8.8]) {
        box(0xb8923a, 0.16, 0.85, 0.24, sx, 4.2, sz);
        box(0xffe4a0, 0.12, 0.55, 0.18, sx > 0 ? sx - 0.08 : sx + 0.08, 4.2, sz);
      }
    }
    // Proscenium stage, crimson velvet curtains & 11 m x 5.2 m screen frame
    box(0x2c1a1e, 16, 0.85, 3.2, 0, 0.42, -10.2);
    box(0x7c1420, 2.4, 7.6, 0.5, -7.2, 4.2, -11.4);
    box(0x7c1420, 2.4, 7.6, 0.5, 7.2, 4.2, -11.4);
    box(0x0a0c10, 11.4, 5.6, 0.2, 0, 4.3, -11.65);

    // Default standby canvas on the cinema screen (swaps to live THREE.VideoTexture when a film plays!)
    const stand = canvasPanel(1024, 512, 11.0, 5.2, 0, 4.3, -11.5, 0, (k, w, h) => {
      const g = k.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.6);
      g.addColorStop(0, '#1e2842'); g.addColorStop(1, '#080b12');
      k.fillStyle = g; k.fillRect(0, 0, w, h);
      k.strokeStyle = '#f2c14e'; k.lineWidth = 8; k.strokeRect(14, 14, w - 28, h - 28);
      k.fillStyle = '#f2c14e'; k.font = 'bold 58px Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
      k.fillText('ARC CINEMA · SCREEN 1', w / 2, h * 0.34);
      k.fillStyle = '#dfe8ff'; k.font = '28px ui-monospace, monospace';
      k.fillText('SHORT FILMS & MINI-EPISODES READY', w / 2, h * 0.52);
      k.fillStyle = '#9bb0d4'; k.font = '22px ui-monospace, monospace';
      k.fillText('Pick a title in the Programme panel or load a local MP4/WebM', w / 2, h * 0.68);
    });

    // Raked rows of instanced red velvet cinema seats (7 rows x 10 seats = 70 seats!)
    const rows = 7, perSide = 5, totalSeats = rows * perSide * 2;
    const seatBase = new T.InstancedMesh(BX, M(0x8c1926), totalSeats);
    const seatBack = new T.InstancedMesh(BX, M(0xa62030), totalSeats);
    const dm = new T.Object3D();
    let si = 0;
    for (let r = 0; r < rows; r++) {
      const rz = -3.8 + r * 1.85;
      const ry = r * 0.32;
      /* Keep central aisle (x -1.4..+1.4) flat so viewer has a clear sightline to the cinema screen */
      box(0x24161d, 6.8, ry + 0.25, 1.8, -5.0, (ry + 0.25) * 0.5 - 0.1, rz);
      box(0x24161d, 6.8, ry + 0.25, 1.8,  5.0, (ry + 0.25) * 0.5 - 0.1, rz);
      for (const side of [-1, 1]) {
        for (let c = 0; c < perSide; c++) {
          const sx = side * (2.0 + c * 1.15);
          dm.position.set(sx, ry + 0.48, rz); dm.scale.set(0.86, 0.14, 0.64); dm.updateMatrix(); seatBase.setMatrixAt(si, dm.matrix);
          dm.position.set(sx, ry + 0.96, rz + 0.28); dm.scale.set(0.86, 0.88, 0.14); dm.updateMatrix(); seatBack.setMatrixAt(si, dm.matrix);
          si++;
        }
      }
    }
    grp.add(seatBase); grp.add(seatBack);

    // Wire up VideoTexture screening UI
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.playsInline = true;
    video.loop = false;
    let vidTex = null;
    let objUrl = null;

    function playSrc(src, title) {
      if (vidTex) { vidTex.dispose(); vidTex = null; }
      video.src = src;
      video.load();
      vidTex = new T.VideoTexture(video);
      vidTex.colorSpace = T.SRGBColorSpace;
      stand.mesh.material.map = vidTex;
      stand.mesh.material.needsUpdate = true;
      video.play().catch(() => {});
      const st = cinUI.querySelector('#v193cin-now');
      if (st) st.textContent = 'Now screening: ' + title;
    }

    function renderProgramme(items) {
      const listHtml = items.length
        ? items.map((it, i) => '<button type="button" data-idx="' + i + '" style="display:block;width:100%;text-align:left;margin:4px 0;padding:7px 8px;background:#162038;color:#eef2ff;border:1px solid #355080;border-radius:6px;cursor:pointer">▶ ' + it.title + (it.duration ? ' (' + it.duration + ')' : '') + '</button>').join('')
        : '<div style="color:#9bb0d4;margin:6px 0;line-height:1.4">No published films in <b>cinema-programme.json</b> yet. Add MP4/WebM entries there, or load a local video file below to screen it now.</div>';
      cinUI.innerHTML =
        '<div style="color:#f2c14e;font-weight:700;letter-spacing:.08em;margin-bottom:6px">🎬 ARC CINEMA PROGRAMME</div>' +
        '<div id="v193cin-now" style="color:#7de2ff;margin-bottom:6px">Screen ready</div>' +
        listHtml +
        '<div style="display:flex;gap:6px;margin-top:8px">' +
        '<button type="button" id="v193cin-pp" style="flex:1;padding:6px;background:#1b263c;color:#fff;border:1px solid #4c6ea8;border-radius:6px;cursor:pointer">Play / Pause</button>' +
        '<button type="button" id="v193cin-mute" style="flex:1;padding:6px;background:#1b263c;color:#fff;border:1px solid #4c6ea8;border-radius:6px;cursor:pointer">Mute</button>' +
        '</div>' +
        '<label style="display:block;margin-top:8px;padding:7px;text-align:center;background:#2a1b14;color:#ffd666;border:1px dashed #f2c14e;border-radius:6px;cursor:pointer">📂 Load local film / episode<input type="file" id="v193cin-file" accept="video/*" style="display:none"></label>';
      cinUI.querySelectorAll('[data-idx]').forEach((b) => {
        b.onclick = () => { const it = items[+b.dataset.idx]; if (it && it.src) playSrc(it.src, it.title); };
      });
      const pp = cinUI.querySelector('#v193cin-pp');
      if (pp) pp.onclick = () => { if (video.src) { if (video.paused) video.play().catch(() => {}); else video.pause(); } };
      const mt = cinUI.querySelector('#v193cin-mute');
      if (mt) mt.onclick = () => { video.muted = !video.muted; mt.textContent = video.muted ? 'Unmute' : 'Mute'; };
      const fi = cinUI.querySelector('#v193cin-file');
      if (fi) fi.onchange = () => {
        const file = fi.files && fi.files[0];
        if (!file) return;
        if (objUrl) URL.revokeObjectURL(objUrl);
        objUrl = URL.createObjectURL(file);
        playSrc(objUrl, file.name);
      };
    }

    cinUI.style.display = 'block';
    const override = Array.isArray(window.IE_CINEMA_PROGRAMME) ? window.IE_CINEMA_PROGRAMME : null;
    if (override) {
      renderProgramme(override);
    } else {
      renderProgramme([]);
      fetch(new URL('../data/cinema-programme.json?v=193', import.meta.url))
        .then(r => r.json())
        .then(d => { if (active && active.venue.key === 'cinema') renderProgramme(Array.isArray(d.items) ? d.items : []); })
        .catch(() => {});
    }

    return {
      cleanup() {
        cinUI.style.display = 'none';
        try { video.pause(); video.removeAttribute('src'); video.load(); } catch (_) {}
        if (vidTex) { vidTex.dispose(); vidTex = null; }
        if (objUrl) { URL.revokeObjectURL(objUrl); objUrl = null; }
      }
    };
  }

  /* ---------------- 3. THE HIPPODROME CIRCUS (1903 Victorian Arena) ---------------- */
  function buildHippodrome({ grp }) {
    const { BX, M, box, cyl, canvasPanel, shell } = makeHelpers(grp);
    shell(26, 26, 13, 0x26171a, 0x5c1a24, 0x1a1218);
    // Iconic central circular circus ring (r = 6.0 m) + red & gold ring kerb
    cyl(0xd4b678, 5.8, 0.14, 0, 0.07, 0);
    const kerb = new T.Mesh(new T.TorusGeometry(6.05, 0.28, 8, 36), M(0xb81c28));
    kerb.rotation.x = Math.PI / 2; kerb.position.set(0, 0.32, 0); grp.add(kerb);
    const goldRim = new T.Mesh(new T.TorusGeometry(6.05, 0.08, 6, 36), M(0xf2c14e));
    goldRim.rotation.x = Math.PI / 2; goldRim.position.set(0, 0.62, 0); grp.add(goldRim);
    // Tiered circular Victorian seating & upper balcony around the arena
    const segs = 24;
    const seatMesh = new T.InstancedMesh(BX, M(0x9e1a28), segs * 3);
    const dm = new T.Object3D();
    let idx = 0;
    for (let t = 0; t < 3; t++) {
      const r = 7.8 + t * 1.55, y = 0.6 + t * 0.75;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        dm.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        dm.rotation.set(0, -a + Math.PI / 2, 0);
        dm.scale.set(1.65, 0.7, 1.0);
        dm.updateMatrix(); seatMesh.setMatrixAt(idx++, dm.matrix);
      }
    }
    grp.add(seatMesh);
    // Upper balcony ring with gold balustrade + Victorian columns
    const balc = new T.Mesh(new T.TorusGeometry(10.8, 0.55, 8, 32), M(0x7c1824));
    balc.rotation.x = Math.PI / 2; balc.position.set(0, 6.2, 0); grp.add(balc);
    const balcTrim = new T.Mesh(new T.TorusGeometry(10.4, 0.10, 6, 32), M(0xf2c14e));
    balcTrim.rotation.x = Math.PI / 2; balcTrim.position.set(0, 6.75, 0); grp.add(balcTrim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      cyl(0xd8b24c, 0.22, 12.2, Math.cos(a) * 11.4, 6.1, Math.sin(a) * 11.4);
    }
    // Overhead circus rigging dome & spotlight ring
    const rig = new T.Mesh(new T.TorusGeometry(5.5, 0.14, 8, 28), M(0x3a404a));
    rig.rotation.x = Math.PI / 2; rig.position.set(0, 11.2, 0); grp.add(rig);
    const beam = new T.Mesh(new T.ConeGeometry(4.5, 11, 18, 1, true), new T.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.08, side: T.DoubleSide, depthWrite: false, fog: false }));
    beam.position.set(0, 5.7, 0); grp.add(beam);
    // Ornate proscenium banner on north wall
    canvasPanel(768, 256, 9.0, 2.8, 0, 8.6, -12.8, 0, (k, w, h) => {
      k.fillStyle = '#3c0d14'; k.fillRect(0, 0, w, h);
      k.strokeStyle = '#f2c14e'; k.lineWidth = 10; k.strokeRect(8, 8, w - 16, h - 16);
      k.fillStyle = '#f2c14e'; k.font = 'bold 64px Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
      k.fillText('THE HIPPODROME CIRCUS', w / 2, h * 0.42);
      k.fillStyle = '#ffe9b8'; k.font = 'italic 30px Georgia, serif';
      k.fillText('GREAT YARMOUTH · EST. 1903', w / 2, h * 0.74);
    });
    return {};
  }

  /* ---------------- 4. SEAFRONT ARCADES (2p pushers, claw machines, retro & racing cabs, prize desk) ---------------- */
  function buildArcade({ grp }, title) {
    const { BX, M, box, canvasPanel, shell } = makeHelpers(grp);
    shell(22, 26, 5.2, 0x181428, 0x1d1834, 0x0e0c1c);
    // Neon ceiling light strips
    for (const cx of [-6.5, 0, 6.5]) box(cx === 0 ? 0x35e6ff : 0xff4fb8, 0.22, 0.08, 22, cx, 5.05, 0);
    // Central island of 2p Coin Pushers (glowing gold coin decks & glass tops)
    for (let i = 0; i < 4; i++) {
      const pz = -5.5 + i * 3.4;
      box(0x2c2246, 2.8, 1.05, 2.2, 0, 0.52, pz);
      box(0xf2c14e, 2.5, 0.14, 1.9, 0, 1.12, pz);
      box(0x7be0ff, 2.6, 1.1, 2.0, 0, 1.72, pz, 0, { transparent: true, opacity: 0.22 });
      box(0xffb15a, 2.85, 0.25, 2.25, 0, 2.38, pz);
    }
    // Left wall: row of 8 upright retro arcade cabinets (instanced bodies + glowing screens!)
    const cabCols = [0xe83b4a, 0x35a8ff, 0x3dff9a, 0xffb15a];
    for (let i = 0; i < 8; i++) {
      const cz = -8.5 + i * 2.2;
      box(0x141824, 0.85, 1.95, 0.82, -10.2, 0.98, cz);
      box(cabCols[i % cabCols.length], 0.06, 0.62, 0.66, -9.75, 1.38, cz);
      box(0xffe066, 0.06, 0.22, 0.72, -9.75, 1.82, cz);
    }
    // Right wall: 6 glazed Claw Grabber machines
    for (let i = 0; i < 6; i++) {
      const cz = -7.5 + i * 2.8;
      box(0xc8245c, 1.05, 0.95, 1.05, 10.1, 0.48, cz);
      box(0x9ce2ff, 1.0, 1.15, 1.0, 10.1, 1.52, cz, 0, { transparent: true, opacity: 0.24 });
      box(0xffd166, 1.08, 0.22, 1.08, 10.1, 2.2, cz);
    }
    // North back wall: Prize Redemption Counter & glowing arcade fascia
    box(0x281e3e, 12, 1.15, 1.4, 0, 0.58, -11.4);
    box(0x35e6ff, 12.1, 0.08, 1.5, 0, 1.18, -11.4);
    canvasPanel(768, 192, 10, 1.8, 0, 3.6, -12.8, 0, (k, w, h) => {
      k.fillStyle = '#0e0b22'; k.fillRect(0, 0, w, h);
      k.strokeStyle = '#ff4fb8'; k.lineWidth = 8; k.strokeRect(6, 6, w - 12, h - 12);
      k.fillStyle = '#35e6ff'; k.font = 'bold 50px ui-monospace, Arial, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
      k.fillText(title, w / 2, h * 0.40);
      k.fillStyle = '#ffd166'; k.font = 'bold 26px ui-monospace, Arial, sans-serif';
      k.fillText('2P PUSHERS · CLAW MACHINES · RETRO CABS · PRIZES', w / 2, h * 0.74);
    });
    return {};
  }

  function buildGenericRoom({ grp, venue }) {
    const { shell } = makeHelpers(grp);
    shell(venue.w, venue.d, venue.h, 0x2c2824, 0x8b8274, 0x22201e);
    return {};
  }

  function enter(v) {
    const p = player(); if (!p || active || busy) return;
    busy = true; bar.style.display = 'none';
    const grp = new T.Group();
    grp.name = 'v193-interior-' + v.key;
    grp.position.set(OX, FY, OZ);
    const res = v.build({ grp, venue: v, T, LITE }) || {};
    S.add(grp);
    info.built++;
    const sd = S.getObjectByName && S.getObjectByName('v188-hdri-sky');
    if (sd) sd.visible = false;
    active = { venue: v, grp, cleanup: res.cleanup || null };
    window.__ieInside = true;
    info.inside = v.key;
    p.pos.set(OX, FY + 1.7, OZ + v.spawnZ);
    p.yaw = 0; p.pitch = 0.04;
    if (fx) fx.cullT = 0;
    busy = false;
  }

  function exit() {
    const p = player(); if (!active || busy || !p) return;
    busy = true;
    const { venue: v, grp, cleanup } = active;
    if (cleanup) { try { cleanup(); } catch (_) {} }
    S.remove(grp);
    disposeGroup(grp);
    info.disposed++;
    const sd = S.getObjectByName && S.getObjectByName('v188-hdri-sky');
    if (sd) sd.visible = true;
    active = null;
    window.__ieInside = false;
    info.inside = null;
    p.pos.set(v.x0, 1.7 + gAt(v.x0, v.z0), v.z0 + 3.2);
    p.yaw = 0; p.pitch = 0.04;
    if (fx) fx.cullT = 0;
    bar.style.display = 'none';
    busy = false;
  }

  btn.onclick = () => { if (active) exit(); else if (nearVenue) enter(nearVenue); };
  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const a = document.activeElement; if (a && /INPUT|TEXTAREA|BUTTON/.test(a.tagName)) return;
    if (e.code !== 'KeyF' && e.code !== 'Enter') return;
    if (active) { e.preventDefault(); exit(); }
    else if (nearVenue && !window.__ieInside && !(window.__jhiosOffice && window.__jhiosOffice.inside)) { e.preventDefault(); enter(nearVenue); }
  });

  const prevClear = fx.clearRoomState;
  fx.clearRoomState = () => {
    const a = active ? (exit(), true) : false;
    const b = prevClear ? prevClear() : false;
    return a || b;
  };

  info.enter = (key) => { const v = venues.find(x => x.key === key); if (v) enter(v); };
  info.exit = exit;
  info.ready = true;

  function update() {
    const p = player(); if (!p) return;
    if (active) {
      const v = active.venue;
      const hx = v.w * 0.5 - 0.8, hz = v.d * 0.5 - 0.8;
      p.pos.x = Math.max(OX - hx, Math.min(OX + hx, p.pos.x));
      p.pos.z = Math.max(OZ - hz, Math.min(OZ + hz, p.pos.z));
      if (p.pos.y < FY + 1) p.pos.y = FY + 1.7;
      if (p.pos.z > OZ + v.spawnZ - 2.2) {
        btn.textContent = 'EXIT ' + v.key.toUpperCase() + '  (F)';
        bar.style.display = 'flex';
      } else {
        bar.style.display = 'none';
      }
      return;
    }
    if (window.__ieInside || (window.__jhiosOffice && window.__jhiosOffice.inside)) { bar.style.display = 'none'; nearVenue = null; return; }
    nearVenue = null;
    for (const v of venues) {
      if (Math.hypot(p.pos.x - v.x0, p.pos.z - v.z0) < 5.0 && p.pos.y < 8) { nearVenue = v; break; }
    }
    if (nearVenue) { btn.textContent = nearVenue.label + '  (F)'; bar.style.display = 'flex'; }
    else bar.style.display = 'none';
  }

  return { info, update, enter, exit };
}
