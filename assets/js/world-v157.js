/* v157: North Denes airfield (Caister Road) + a light aircraft and a helicopter you can fly.  Kill switch IE_V157=false.
   References (references/areas/north-denes-airfield.md): OSM runway 09/27 way 36365401 (grass), runway 18/36 way 36365285 (grass),
   taxiways 207470424 / 207470426 (grass) and 207470427 / 207470430 (concrete), apron 200291793, helipads 200291206 / 200291207 / 200291794,
   heliport node 2177236442 (EGSD, disused).  Cross-checked on Esri World Imagery z18: the 09/27 mown strip is about 30 m wide, the concrete
   taxiway from the apron about 6 m, white threshold marks at both strip ends, yellow helipad rings on the apron.  Hangars/terminal are the
   existing OSM buildings (not touched).
   Interact (F / tap) near an aircraft: FREE FLIGHT (W/S speed, A/D turn, R/F or arrow up/down climb; touch pad) or AIR TOUR (auto loop:
   racecourse, Newtown, seafront, Britannia + Wellington piers, river Yare at Haven Bridge, Market Place, Minster, back).  Exit / end of tour:
   the aircraft flies itself back, lands and you are set down beside it.  Never below 50 m above ground in flight (Nelson's Monument is ~44 m,
   the tallest thing in town); soft ceiling 400 m; map edges steer you back. */
export function initV157({ T, S, CAM, warp, fx, LITE }) {
  const info = { built: [], errs: [], state: 'parked' }; fx.v157Info = info; window.__fx157 = info;
  if (window.IE_V157 === false) { info.off = true; return { info, update() {} }; }
  const run = (k, f) => { try { f(); info.built.push(k); } catch (e) { console.warn('v157 ' + k, e); info.errs.push(k + ': ' + e); } };
  const grp = new T.Group(); grp.name = 'v157-airfield'; S.add(grp);
  const P = () => window.__world && window.__world.player;
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  // Ground and rendered terrain share the same triangle sampler. Reproject small airfield surfaces exactly where available.
  const drape=(g,lift)=>{const out=fx.earth?.conformSurface?.(g,lift);if(out){g.dispose();return out;}const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gAt(p.getX(i),p.getZ(i))+lift);g.computeVertexNormals();return g;};
  const canvasTex = (draw, w = 256, h = 256, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.repeat.set(rx, ry); return t; };
  const surf = map => new T.MeshBasicMaterial({ map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mown = canvasTex((k, w, h) => { for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? '#6f9a48' : '#5f8a3e'; k.fillRect(0, i * h / 8, w, h / 8); }
    for (let i = 0; i < 2500; i++) { k.fillStyle = `rgba(${40 + Math.random() * 60},${70 + Math.random() * 60},30,0.25)`; k.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  const concrete = canvasTex((k, w, h) => { k.fillStyle = '#a9a8a2'; k.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = 140 + Math.random() * 50 | 0; k.fillStyle = `rgba(${v},${v},${v - 4},0.35)`; k.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    k.strokeStyle = 'rgba(70,70,66,0.55)'; k.lineWidth = 2; k.strokeRect(1, 1, w - 2, h - 2); });
  const MOWN = surf(mown), CONC = surf(concrete), WHITE = new T.MeshBasicMaterial({ color: 0xf4f4ee, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    YEL = new T.MeshBasicMaterial({ color: 0xf2c230, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  /* ribbon along an OSM centreline (map e/n), width wd, texture tiled every tile m along; follows the terrain in 8 m steps */
  function ribbon(pts, wd, mat, tile, lift = 0.07) {
    const S2 = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / 8));
      for (let j = 0; j < k; j++) S2.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } S2.push(pts[pts.length - 1]);
    const pos = [], uv = [], idx = []; let s = 0;
    S2.forEach((p, i) => { const q = S2[Math.min(i + 1, S2.length - 1)], o = S2[Math.max(i - 1, 0)]; const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * wd / 2, ny = dx / L * wd / 2;
      if (i) s += Math.hypot(p[0] - S2[i - 1][0], p[1] - S2[i - 1][1]);
      for (const sg of [1, -1]) { const [x, z] = W(p[0] + nx * sg, p[1] + ny * sg); pos.push(x, gAt(x, z) + lift, z); uv.push(...(mat===CONC?[x/tile,z/tile]:[sg > 0 ? 0 : wd / tile, s / tile])); }
      if (i) { const b = i * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.Mesh(drape(g,lift), mat); m.material.side = T.DoubleSide; grp.add(m); return m; }
  function poly(pts, mat, tile, lift = .09) { const sh=new T.Shape(pts.map(([e,n])=>{const [x,z]=W(e,n);return new T.Vector2(x,z);}));const g=new T.ShapeGeometry(sh);g.rotateX(Math.PI/2);
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/tile,p.getZ(i)/tile);
    const m=new T.Mesh(drape(g,lift),mat);m.material.side=T.DoubleSide;grp.add(m);return m;
  }
  function mark(x,z,w,d,ry=0,mat=WHITE,lift=.125){const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);g.rotateY(ry);g.translate(x,0,z);const m=new T.Mesh(drape(g,lift),mat);m.material.side=T.DoubleSide;grp.add(m);return m;}
  const box = (mat, x, y, z, w, h, d, ry = 0, par = grp) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };

  /* ---- OSM geometry (e/n metres from 52.6035N 1.7365E) ---- */
  const RW0927 = [[-660.2, 3425.5], [-733.1, 3429.2], [-804.6, 3433.4], [-1028.8, 3446.3], [-1181.0, 3455.1]];
  const RW1836 = [[-792.2, 3718.1], [-733.1, 3429.2], [-722.0, 3366.3]];
  const TW_G = [[[-993.5, 3597.2], [-992.8, 3590.7], [-1028.8, 3446.3]], [[-899.2, 3622.9], [-888.2, 3599.7], [-804.6, 3433.4]]];
  const TW_C = [[[-827.8, 3690.9], [-874.1, 3704.4], [-906.8, 3693.1]], [[-819.7, 3652.6], [-827.8, 3690.9], [-830.2, 3702.2], [-831.9, 3759.4]]];
  const APRON = [[-998.2, 3595.7], [-1015.1, 3621.7], [-1012.5, 3619.8], [-1010.3, 3619.0], [-1007.0, 3618.8], [-1003.7, 3619.8], [-1000.3, 3622.8], [-998.6, 3627.2], [-998.9, 3630.5], [-1000.5, 3633.8], [-1002.0, 3635.3], [-998.6, 3636.4], [-998.4, 3632.4], [-996.6, 3629.4], [-994.4, 3627.7], [-992.6, 3627.1], [-991.0, 3626.9], [-989.4, 3627.0], [-987.0, 3627.8], [-985.4, 3628.9], [-984.2, 3630.3], [-983.2, 3632.0], [-982.8, 3634.1], [-983.0, 3636.8], [-984.3, 3639.6], [-985.5, 3640.8], [-974.7, 3644.5], [-980.5, 3661.9], [-983.5, 3670.4], [-958.8, 3678.5], [-950.1, 3654.6], [-924.2, 3664.0], [-932.3, 3687.9], [-908.0, 3696.4], [-906.8, 3693.1], [-900.4, 3675.9], [-894.0, 3674.2], [-871.5, 3681.2], [-867.9, 3670.0], [-910.1, 3655.6], [-903.1, 3633.4], [-905.4, 3633.8], [-908.4, 3632.8], [-910.2, 3631.2], [-910.9, 3630.2], [-911.6, 3627.9], [-911.5, 3625.4], [-910.6, 3623.2], [-993.5, 3597.2]];
  const PADS = [[-904.75, 3626.95, 6.8], [-1008.05, 3628.1, 9.3], [-990.7, 3634.75, 7.8]]; /* centre + radius from the three OSM helipad rings */
  const built = { surf: false };
  function buildSurfaces() {
    run('runway-0927', () => { ribbon(RW0927, 30, MOWN, 12);
      for (const [a, b] of [[RW0927[0], RW0927[1]], [RW0927[4], RW0927[3]]]) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        for (let i = -3; i <= 3; i++) { if (!i) continue; const e = a[0] + ux * 6 - uy * i * 3.6, n = a[1] + uy * 6 + ux * i * 3.6, [x, z] = W(e, n); mark(x,z,1.2,9,-Math.atan2(uy,ux)+Math.PI/2,WHITE,.125); } } });
    run('runway-1836', () => ribbon(RW1836, 25, MOWN, 12, 0.05));
    run('taxiways', () => { ribbon(TW_G[0],10,MOWN,12,.06); /* the east taxiway is concrete; the infield supplies its grass shoulders */ for (const t of TW_C) ribbon(t, 6, CONC, 6, 0.09);
      ribbon([[-899.2, 3622.9], [-888.2, 3599.7], [-804.6, 3433.4]], 6, CONC, 6, 0.09); /* satellite: a concrete strip runs down this one */ });
    run('apron', () => poly(APRON, CONC, 6, .09));
    run('helipads', () => {for(const [e,n,r] of PADS){const [x,z]=W(e,n),g=new T.RingGeometry(r*.82,r*.9,48);g.rotateX(-Math.PI/2);g.translate(x,0,z);grp.add(new T.Mesh(drape(g,.13),YEL));
      const d=r*.42;mark(x-d*.45,z,d*.18,d,0,WHITE,.135);mark(x+d*.45,z,d*.18,d,0,WHITE,.135);mark(x,z,d*.9,d*.16,0,WHITE,.135);}});
    built.surf = true;
  }

  /* ---- procedural aircraft (no external assets); nose points to local -Z, like the camera at yaw 0 ---- */
  const C = h => new T.MeshLambertMaterial({ color: h }); const BASIC = h => new T.MeshBasicMaterial({ color: h });
  const lit = !!(S.children.find(o => o.isLight) || true);
  const M = BASIC; /* world is mostly unlit MeshBasic: Lambert came out black */
  function makePlane() { /* ~Cessna 172 proportions: 8.3 m long, 11 m span, 2.7 m high */
    const g = new T.Group(), wht = M(0xf4f4f2), red = M(0xb3262a), dark = M(0x23303a), grey = M(0x555555);
    const fus = new T.Mesh(new T.CylinderGeometry(0.62, 0.32, 6.4, 12), wht); fus.rotation.x = Math.PI / 2; fus.position.set(0, 1.25, 0.6); g.add(fus);
    const nose = new T.Mesh(new T.CylinderGeometry(0.42, 0.62, 1.2, 12), wht); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.25, -3.2); g.add(nose);
    box(dark, 0, 1.75, -1.6, 1.05, 0.55, 1.6, 0, g); box(wht, 0, 2.05, -1.0, 11.0, 0.13, 1.5, 0, g); box(red, 0, 1.22, 0.6, 1.26, 0.12, 6.0, 0, g);
    box(wht, 0, 1.55, 3.7, 3.4, 0.08, 0.9, 0, g); box(wht, 0, 2.15, 3.85, 0.1, 1.5, 1.0, 0, g); box(red, 0, 2.7, 3.95, 0.12, 0.4, 0.8, 0, g);
    for (const s of [-1, 1]) { box(grey, s * 0.55, 1.45, -1.0, 0.07, 0.9, 0.07, 0, g).rotation.z = s * 0.5; }
    for (const [x, z] of [[0, -2.9], [-1.25, -0.4], [1.25, -0.4]]) { const w = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.16, 12), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.28, z); g.add(w); box(grey, x * 0.85, 0.65, z, 0.06, 0.75, 0.06, 0, g); }
    const prop = box(dark, 0, 1.25, -3.85, 1.9, 0.14, 0.05, 0, g); g.userData.spin = [[prop, 'z', 40]]; g.userData.kind = 'plane'; return g; }
  function makeHeli() { /* ~light helicopter: 8.9 m fuselage incl. tail, 10 m rotor */
    const g = new T.Group(), body = M(0x2c5596), wht = M(0xe9e9e6), dark = M(0x26303a), grey = M(0x9a9a9a);
    const cab = new T.Mesh(new T.SphereGeometry(1, 16, 12), body); cab.scale.set(1.05, 1.0, 1.7); cab.position.set(0, 1.55, -0.6); g.add(cab);
    const glass = new T.Mesh(new T.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), dark); glass.scale.set(0.95, 0.85, 1.25); glass.rotation.x = -Math.PI / 2.6; glass.position.set(0, 1.75, -1.35); g.add(glass);
    const boom = new T.Mesh(new T.CylinderGeometry(0.14, 0.3, 5.0, 10), body); boom.rotation.x = Math.PI / 2; boom.position.set(0, 1.85, 3.2); g.add(boom);
    box(wht, 0, 2.35, 5.6, 0.08, 1.1, 0.7, 0, g); box(wht, 0, 1.9, 5.0, 1.6, 0.06, 0.4, 0, g);
    for (const s of [-1, 1]) { box(grey, s * 0.95, 0.1, -0.5, 0.08, 0.08, 3.2, 0, g); box(grey, s * 0.85, 0.5, -1.3, 0.06, 0.8, 0.06, 0, g); box(grey, s * 0.85, 0.5, 0.4, 0.06, 0.8, 0.06, 0, g); }
    box(grey, 0, 2.75, -0.5, 0.18, 0.5, 0.18, 0, g); const rot = new T.Group(); rot.position.set(0, 3.02, -0.5); g.add(rot); box(dark, 0, 0, 0, 10.0, 0.05, 0.28, 0, rot); box(dark, 0, 0, 0, 0.28, 0.05, 10.0, 0, rot);
    const tr = new T.Group(); tr.position.set(0.18, 2.4, 5.75); g.add(tr); box(dark, 0, 0, 0, 0.04, 1.4, 0.16, 0, tr);
    g.userData.spin = [[rot, 'y', 30], [tr, 'x', 50]]; g.userData.kind = 'heli'; return g; }
  const PARK = { plane: { e: -955, n: 3632, yaw: Math.atan2(21,-16) }, heli: { e: PADS[0][0], n: PADS[0][1], yaw: Math.PI } };
  const craft = {};
  run('aircraft', () => { craft.plane = makePlane(); craft.heli = makeHeli(); for (const k of ['plane', 'heli']) { craft[k].name = 'v157-' + k; grp.add(craft[k]); } });
  function parkAll() { for (const k of ['plane', 'heli']) { const c = craft[k]; if (!c) continue; const [x, z] = W(PARK[k].e, PARK[k].n); c.position.set(x, gAt(x, z) + 0.1, z); c.rotation.set(0, PARK[k].yaw, 0); } }

  /* ---- flight paths ---- */
  const V3 = (e, n, a) => { const [x, z] = W(e, n); return new T.Vector3(x, a, z); }; /* a = height above ground, resolved per frame */
  const TOUR = [[-1180, 3560, 70], [-1050, 3740, 110], [-500, 3760, 120], [-130, 3593, 120], [-90, 3000, 120], [-108, 2417, 110], [150, 1700, 120], [207, 600, 110], [190, 0, 110], [82, -471, 110],
    [-450, -350, 120], [-947, 0, 110], [-947, 332, 100], [-642, 619, 105], [-656, 851, 105], [-600, 1700, 120], [-380, 2900, 120], [-250, 3380, 100]];
  // Use the existing western grass taxiway TW_G[0], not the path through the occupied eastern helipad.
  // Simulation pacing only: quicker taxi and a continuous eastbound runway roll/climb, no real flight instruction.
  const TAXI_WEST=[[-955,3632,0],[-976,3616,0],[-993.5,3597.2,0],[-992.8,3590.7,0],[-1010,3520,0],[-1025,3460,0],[-1028.8,3446.3,0],[-1017,3445.6,0]];
  const RUN_CLIMB=[[-1017,3445.6,0],[-970,3442.9,0],[-940,3441.2,2],[-870,3437.2,12],[-800,3433.1,35],[-730,3429,57]];
  const legs = {
    plane: {
      takeoff:[{v0:11,v:22,ramp:30,pts:TAXI_WEST},{v0:20,v:42,ramp:85,pts:RUN_CLIMB}],
      land:[{v:42,pts:[['@'],[-350,3405,80],[-560,3418,30],[-690,3426,4],[-760,3430,0]]},
        {v:22,pts:[[-760,3430,0],[-900,3439,0],[-1017,3445.6,0]]},{v:14,pts:TAXI_WEST.slice().reverse()}],
      tourV:45 },
    heli: {
      takeoff: [{ v: 5, pts: [[PADS[0][0], PADS[0][1], 0], [PADS[0][0], PADS[0][1], 25]] }, { v: 18, pts: [[PADS[0][0], PADS[0][1], 25], [-980, 3600, 50], [-1180, 3560, 70]] }],
      land: [{ v: 32, pts: [['@'], [-750, 3560, 80]] }, { v: 18, pts: [[-750, 3560, 80], [PADS[0][0] + 20, PADS[0][1], 25], [PADS[0][0], PADS[0][1], 14]] }, { v: 4, pts: [[PADS[0][0], PADS[0][1], 14], [PADS[0][0], PADS[0][1], 0]] }],
      tourV: 35 } };
  const st = { mode: 'parked', k: null, q: [], leg: null, s: 0, yaw: 0, spd: 0, vy: 0, x: 0, y: 0, z: 0, keys: {}, done: null, t: 0 };
  info.st = st;
  function curveOf(leg) { const pts = leg.pts.map(p => p[0] === '@' ? new T.Vector3(st.x, st.y - gAt(st.x, st.z), st.z) : V3(p[0], p[1], p[2]));
    const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); return { c, L: Math.max(1e-6,c.getLength()), v: leg.v, v0:leg.v0, ramp:leg.ramp, low: pts.some(p => p.y < 30) }; }
  function queue(list, done) { st.q = list.slice(); st.leg = null; st.s = 0; st.done = done; st.mode = 'auto'; }
  function nextLeg() { const l = st.q.shift(); if (!l) { st.leg = null; const d = st.done; st.done = null; d && d(); return false; } st.leg = curveOf(l); st.s = 0; return true; }
  const FLOOR = 50, CEIL = 400;
  function land() { const L = legs[st.k]; if (!L) return; queue(L.land, () => { st.mode = 'parked'; info.state = 'parked'; putDown(); hud(false); }); info.state = 'landing'; nextLeg(); }
  function putDown() { const p = P(); const pk = PARK[st.k]; const [x, z] = W(pk.e, pk.n - (st.k === 'heli' ? 9 : 8)); window.__trainRiding = false; p.pos.set(x, 1.7 + gAt(x, z), z); p.pitch = 0; p.yaw = st.k === 'heli' ? 0 : 0; parkOne(st.k); st.k = null; }
  function parkOne(k) { const c = craft[k], [x, z] = W(PARK[k].e, PARK[k].n); c.position.set(x, gAt(x, z) + 0.1, z); c.rotation.set(0, PARK[k].yaw, 0); }
  function start(k, how) { if(st.mode!=='parked'||!craft[k])return;st.k=k;st.keys={};st.bank=0;st.spd=0;const c=craft[k]; st.x = c.position.x; st.y = c.position.y; st.z = c.position.z; st.yaw = PARK[k].yaw; hud(true, how);
    const L = legs[k]; info.state = 'takeoff';
    queue(L.takeoff,()=>{if(how==='tour'){info.state='tour';const first=V3(...TOUR[0]);const near=Math.hypot(st.x-first.x,st.z-first.z)<1;queue([{v:L.tourV,pts:near?TOUR:[['@'],...TOUR]}],land);nextLeg();}else{info.state='free';st.mode='free';st.spd=k==='heli'?25:Math.max(25,st.spd);st.vy=0;}});nextLeg();}
  info.start = start; info.land = () => st.k && land();
  const h157 = {
    isActive: () => st.mode !== 'parked',
    isNear: () => !!(st.mode === 'parked' && near && ui.style.display === 'block'),
    exit: () => { if (st.mode === 'parked') return false; if (info.state !== 'landing') land(); return true; },
    interact: () => { if (st.mode === 'parked' && near && ui.style.display === 'block') { if (!menu) openMenu(); return true; } return false; }
  };
  (window.__iePendingVehicles = window.__iePendingVehicles || []).push(['v157', h157]);
  if (window.__ieInput && window.__ieInput.registerVehicle) window.__ieInput.registerVehicle('v157', h157);

  /* ---- UI: prompt, menu, flight pad ---- */
  const css = 'position:fixed;z-index:60;font:600 14px system-ui,sans-serif;color:#eafff5;background:rgba(6,20,18,.82);border:1px solid #2fe6b0;border-radius:12px;';
  const ui = document.createElement('div'); ui.style.cssText = css + 'left:50%;top:70px;transform:translateX(-50%);padding:8px 12px;display:none;text-align:center'; document.body.appendChild(ui);
  const pad = document.createElement('div'); pad.style.cssText = 'position:fixed;z-index:60;right:12px;bottom:90px;display:none;grid-template-columns:repeat(3,54px);gap:6px'; document.body.appendChild(pad);
  const B = (t, f, s = '') => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'min-height:44px;padding:6px 10px;margin:3px;border-radius:10px;border:1px solid #2fe6b0;background:#0b2a24;color:#eafff5;font:700 14px system-ui;' + s; b.onclick = e => { e.stopPropagation(); f(); }; return b; };
  const hold = (t, key) => { const b = B(t, () => {}); const on = e => { e.preventDefault(); st.keys[key] = 1; }, off = () => { st.keys[key] = 0; };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); return b; };
  [['', ''], ['▲ climb', 'up'], ['', ''], ['◀', 'left'], ['+ speed', 'fast'], ['▶', 'right'], ['', ''], ['▼ lower', 'down'], ['− speed', 'slow']].forEach(([t, k]) => pad.appendChild(t ? hold(t, k) : document.createElement('span')));
  let near = null, menu = false;
  function showPrompt(k) { menu = false; ui.innerHTML = ''; ui.append(B(k === 'heli' ? '🚁 Helicopter: F / tap to fly' : '✈ Light aircraft: F / tap to fly', openMenu)); ui.style.display = 'block'; }
  function openMenu() { if (!near) return; menu = true; ui.innerHTML = '<div style="margin-bottom:4px">' + (near === 'heli' ? 'Helicopter' : 'Light aircraft') + '</div>'; const k = near;
    ui.append(B('FREE FLIGHT', () => { ui.style.display = 'none'; start(k, 'free'); }), B('AIR TOUR', () => { ui.style.display = 'none'; start(k, 'tour'); }), B('Cancel', () => showPrompt(k))); }
  function hud(on, how) { pad.style.display = on && how === 'free' ? 'grid' : 'none'; ui.innerHTML = ''; if (on) { ui.append(B(how === 'tour' ? 'Air tour: tap to land early' : 'Land & exit (Esc)', () => { if (st.mode !== 'parked' && info.state !== 'landing') land(); })); ui.style.display = 'block'; } else ui.style.display = 'none'; }
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA/.test(a.tagName); };
  const KM = { KeyW: 'fast', KeyS: 'slow', KeyA: 'left', KeyD: 'right', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyR: 'up', KeyF: 'down' };
  addEventListener('keydown', e => { if (typing()) return;
    if (st.mode === 'free' && KM[e.code]) { st.keys[KM[e.code]] = 1; return; }
    if (st.mode !== 'parked' && e.code === 'Escape' && info.state !== 'landing') { land(); return; }
    if (st.mode === 'parked' && near && e.code === 'KeyF' && ui.style.display === 'block') { e.preventDefault(); e.stopImmediatePropagation(); if (!menu) openMenu(); } }, true);
  addEventListener('keyup', e => { if (KM[e.code]) st.keys[KM[e.code]] = 0; });

  /* v188f: steering inputs. Touch sticks: read the knob offset (left = negative). Mouse / touch drag on the canvas: horizontal drag steers while held. */
  const stickX = (id) => { const el = document.getElementById(id); const k = el && el.querySelector('.knob'); const m = k && /translate\(([-\d.]+)px/.exec(k.style.transform || ''); return m ? Math.max(-1, Math.min(1, parseFloat(m[1]) / 34)) : 0; };
  let dragSteer = 0, dragSeen = 0;
  addEventListener('pointermove', (e) => {
    if (st.mode !== 'free' || !e.target || e.target.tagName !== 'CANVAS') return;
    if (e.pointerType === 'mouse' && !(e.buttons & 1) && !document.pointerLockElement) return;
    const dx = e.movementX || 0; if (!dx) return;
    dragSteer = Math.max(-1, Math.min(1, dragSteer + dx / 90)); dragSeen = performance.now();
  }, true);
  addEventListener('pointerup', () => { dragSteer = 0; }, true);
  function flightSteer(K) {
    let s = (K.right ? 1 : 0) - (K.left ? 1 : 0);
    if (!s && window.__ieFlyPad && Math.abs(window.__ieFlyPad.steer || 0) > 0.12) s = window.__ieFlyPad.steer;
    if (!s) { const lx = stickX('stickL'), rx = stickX('stickR'); s = Math.abs(lx) > 0.12 ? lx : (Math.abs(rx) > 0.12 ? rx : 0); }
    if (!s && dragSteer) { if (performance.now() - dragSeen > 220) dragSteer *= 0.8; if (Math.abs(dragSteer) < 0.02) dragSteer = 0; s = dragSteer; }
    return Math.max(-1, Math.min(1, s));
  }
  info.steer = () => flightSteer(st.keys);

  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  function placeCraft(dt, t) { const c = craft[st.k]; if (!c) return; c.position.set(st.x, st.y, st.z); const pitch = Math.max(-0.35, Math.min(0.35, (st.vy || 0) / Math.max(10, st.spd || 10)));
    c.rotation.set(0, st.yaw, 0, 'YXZ'); c.rotation.x = st.k === 'plane' ? pitch : -Math.min(0.15, (st.spd || 0) / 300); c.rotation.z = st.bank || 0;
    for (const [o, ax, w] of c.userData.spin) o.rotation[ax] += w * dt; }
  function camFollow() { const p = P(); if (!p) return; window.__trainRiding = true; const back = st.k === 'heli' ? 15 : 17, up = st.k === 'heli' ? 5.5 : 4.5;
    const x = st.x + Math.sin(st.yaw) * back, z = st.z + Math.cos(st.yaw) * back; p.pos.set(x, Math.max(st.y + up, gAt(x, z) + 1.8), z); p.yaw = st.yaw; p.pitch = -0.17;
    if (CAM) CAM.position.copy(p.pos); }
  let checkT = 0;
  function update(t, dt) {
    dt = Math.min(dt || 0.016, 0.05) * (info.ts || 1);
    if (!built.surf) { const gq = window.__groundParts; if (gq && (gq.__terr || t > 25)) { buildSurfaces(); parkAll(); } else return; }
    if (st.mode === 'parked') { if ((checkT -= dt) > 0) return; checkT = 0.25; const p = P(); if (!p) return; let nk = null;
      for (const k of ['plane', 'heli']) { const c = craft[k]; if (c && Math.hypot(p.pos.x - c.position.x, p.pos.z - c.position.z) < (k === 'heli' ? 9 : 10)) nk = k; }
      if (nk !== near) { near = nk; if (nk) showPrompt(nk); else { ui.style.display = 'none'; menu = false; } } return; }
    if (st.mode === 'auto') { if (!st.leg && !nextLeg()) return; const L = st.leg; const spd=L.v0==null?L.v:L.v0+(L.v-L.v0)*Math.min(1,st.s/(L.ramp||1)); st.s += spd * dt; let u = Math.min(1, st.s / L.L);
      L.c.getPointAt(u, tmp); L.c.getTangentAt(u, tmp2); const g = gAt(tmp.x, tmp.z), want = g + 0.1 + Math.max(0,tmp.y); const prevY = st.y;
      st.x = tmp.x; st.z = tmp.z; st.y = L.low ? want : Math.max(want, g + FLOOR); st.vy = (st.y - prevY) / dt; st.spd = spd;
      if (Math.hypot(tmp2.x, tmp2.z) > 0.2) { const ny = Math.atan2(-tmp2.x, -tmp2.z); let d = ny - st.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); st.bank = st.k === 'plane' && !L.low ? Math.max(-0.5, Math.min(0.5, d * 6)) : 0; st.yaw += d * Math.min(1, dt * (L.low && st.k === 'heli' ? 1.5 : 6)); }
      if (u >= 1) nextLeg(); }
    else if (st.mode === 'free') { const K = st.keys, heli = st.k === 'heli';
      const gpT = (window.__ieFlyPad && window.__ieFlyPad.throttle) || 0; st.spd = Math.max(heli ? 0 : 25, Math.min(heli ? 45 : 70, st.spd + (((K.fast ? 1 : 0) - (K.slow ? 1 : 0)) + gpT) * (heli ? 10 : 12) * dt));
      /* v188f: one steering value, +1 = full right, -1 = full left, shared by keyboard, flight pad, touch sticks and mouse drag.
         Yaw grows to the left, so a right input lowers yaw. Coordinated turn: the plane banks into the turn (right input = right wing down,
         which is negative rotation.z because the nose points to local -Z), bank follows the turn rate, and it rolls back level on release. */
      const steer = flightSteer(K); const turn = -steer * (heli ? 0.8 : 0.5); st.yaw += turn * dt;
      const wantBank = heli ? 0 : -steer * 0.62; st.bank = (st.bank || 0) + (wantBank - (st.bank || 0)) * Math.min(1, dt * (steer ? 3 : 2.2));
      const gpC = (window.__ieFlyPad && window.__ieFlyPad.climb) || 0; st.vy = (((K.up ? 1 : 0) - (K.down ? 1 : 0)) + gpC) * (heli ? 8 : 12);
      st.x += -Math.sin(st.yaw) * st.spd * dt; st.z += -Math.cos(st.yaw) * st.spd * dt; st.y += st.vy * dt;
      const g = gAt(st.x, st.z); if (st.y < g + FLOOR) st.y += (g + FLOOR - st.y) * Math.min(1, dt * 4); if (st.y > CEIL) st.y += (CEIL - st.y) * Math.min(1, dt * 2);
      const out = st.x < -1500 || st.x > 600 || st.z < -4600 || st.z > 3500; if (out) { const [cx, cz] = W(-300, 1500); const want = Math.atan2(-(cx - st.x), -(cz - st.z)); let d = want - st.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); st.yaw += d * Math.min(1, dt * 1.2); }
      st.x = Math.max(-1580, Math.min(680, st.x)); st.z = Math.max(-4680, Math.min(3580, st.z)); }
    placeCraft(dt, t); if (st.k) camFollow(); info.pos = [+st.x.toFixed(1), +st.y.toFixed(1), +st.z.toFixed(1)];
  }
  return { info, update };
}
