/* v196: Animated double-leaf counterweighted bascule models for Haven Bridge (1930)
   and Herring Bridge (2024), replacing the static meshes in world-river.js.
   Schedules are simulated in UK local time (Europe/London) — never live bridge data.
   Flag: window.IE_V196_BRIDGES = false restores the legacy static river bridges. */
export function initV196Bridges(o) {
  const { T, S, P, LITE, warp, fx } = o;
  const info = { ready: false, haven: null, herring: null, simulated: true };
  if (window.IE_V196_BRIDGES === false) { info.off = true; return { info, update() {} }; }

  const root = new T.Group();
  root.name = 'v196-bridges';
  S.add(root);

  const ORG = { lat: 52.6035, lon: 1.7365 };
  const ME = 111320 * Math.cos(ORG.lat * Math.PI / 180), MN = 111320;
  const toWorld = (lat, lon) => warp((lon - ORG.lon) * ME, (lat - ORG.lat) * MN);
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  const stdMat = (color, roughness = 0.78, metalness = 0.12, extra = {}) =>
    LITE
      ? new T.MeshLambertMaterial(Object.assign({ color }, extra))
      : new T.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, extra));
  const sigMat = (color) => new T.MeshBasicMaterial({ color });

  /* Shared UK local time clock (polled every 10 s, zero per-frame allocations) */
  const ukFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
  });
  const ukTime = { hour: 12, minute: 0, weekday: true, lastMs: -1e9 };
  function refreshUKTime(nowMs) {
    if (nowMs - ukTime.lastMs < 10000) return;
    ukTime.lastMs = nowMs;
    try {
      const parts = ukFmt.formatToParts(new Date());
      let wd = 'Mon', hh = 12, mm = 0;
      for (const p of parts) {
        if (p.type === 'weekday') wd = p.value;
        else if (p.type === 'hour') hh = parseInt(p.value, 10) || 0;
        else if (p.type === 'minute') mm = parseInt(p.value, 10) || 0;
      }
      ukTime.hour = hh % 24;
      ukTime.minute = mm;
      ukTime.weekday = wd !== 'Sat' && wd !== 'Sun';
    } catch (_) {}
  }

  function addBox(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    m.castShadow = !LITE;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildBascule(cfg) {
    const a = toWorld(cfg.lat1, cfg.lon1);
    const b = toWorld(cfg.lat2, cfg.lon2);
    const dx = b.x - a.x, dz = b.z - a.z;
    const Lb = Math.hypot(dx, dz);
    const ux = dx / Lb, uz = dz / Lb;
    const ry = Math.atan2(-dz, dx);
    const R = cfg.ramp;
    const H = cfg.H;
    const HW = cfg.hw;
    const leafLen = cfg.span / 2;
    const mid = Lb * 0.5;
    const pW = mid - leafLen;
    const pE = mid + leafLen;
    const barW = pW - cfg.barrierOff;
    const barE = pE + cfg.barrierOff;

    const hp = (s) => {
      if (s < 0) return H * sm(1 + s / R);
      if (s > Lb) return H * sm(1 - (s - Lb) / R);
      return H + cfg.hump * Math.sin(Math.PI * s / Lb);
    };
    const hLeaf = hp(mid);

    const grp = new T.Group();
    grp.name = cfg.groupName;
    grp.position.set(a.x, 0, a.z);
    grp.rotation.y = ry;
    root.add(grp);

    const matDeck = stdMat(cfg.colDeck, 0.85, 0.05);
    const matTarmac = stdMat(cfg.colTarmac, 0.92, 0.02);
    const matFoot = stdMat(cfg.colFoot, 0.88, 0.02);
    const matSteel = stdMat(cfg.colSteel, 0.55, 0.42);
    const matPier = stdMat(cfg.colPier, 0.86, 0.04);
    const matEmb = stdMat(cfg.colEmb, 0.9, 0.02);
    const matRail = stdMat(cfg.colRail, 0.5, 0.35);
    const matWhite = stdMat(0xe8eaec, 0.7, 0.05);
    const matGlass = stdMat(0x213242, 0.18, 0.45);
    const matYellow = stdMat(0xdcb43c, 0.65, 0.1);
    const matRedBar = stdMat(0xb82b24, 0.55, 0.1);
    const matTower = stdMat(cfg.colTower, 0.78, 0.08);
    const matCounter = stdMat(0x4a4f55, 0.75, 0.35);

    /* ---- 1. Approach ramps + fixed side spans (leaving exact gap [pW, pE] for the lifting leaves) ---- */
    const ST = 3;
    for (let s0 = -R; s0 < Lb + R - 0.01; s0 += ST) {
      const s1 = Math.min(Lb + R, s0 + ST);
      const sm0 = (s0 + s1) * 0.5;
      if (sm0 > pW + 0.25 && sm0 < pE - 0.25) continue; // lifting span gap
      const h0 = hp(s0), h1 = hp(s1), hm = (h0 + h1) * 0.5;
      const sl = Math.atan2(h1 - h0, s1 - s0);
      const len = (s1 - s0) / Math.cos(sl) + 0.08;
      const onSpan = sm0 >= 0 && sm0 <= Lb;

      if (onSpan) {
        addBox(grp, len, 1.15, HW * 2, matDeck, sm0, hm - 0.58, 0, 0, 0, sl);
        addBox(grp, len, 0.08, HW * 2 - cfg.footW * 2, matTarmac, sm0, hm + 0.02, 0, 0, 0, sl);
      } else {
        const rh = Math.max(0.35, hm + 0.12);
        addBox(grp, len + 0.2, rh, HW * 2 + 1.2, matEmb, sm0, hm - rh * 0.5 + 0.02, 0, 0, 0, sl);
        addBox(grp, len + 0.2, 0.09, HW * 2 - cfg.footW * 2, matTarmac, sm0, hm + 0.04, 0, 0, 0, sl);
      }

      for (const side of [-1, 1]) {
        const fz = side * (HW - cfg.footW * 0.5);
        addBox(grp, len, 0.14, cfg.footW, matFoot, sm0, hm + 0.08, fz, 0, 0, sl);
        const rz = side * (HW + (onSpan ? 0.05 : 0.45));
        addBox(grp, len, 0.09, 0.09, matRail, sm0, hm + 1.18, rz, 0, 0, sl);
        addBox(grp, len, 0.07, 0.07, matRail, sm0, hm + 0.65, rz, 0, 0, sl);
        if (onSpan) {
          addBox(grp, len, 1.45, 0.34, matSteel, sm0, hm - 0.82, side * (HW + 0.12), 0, 0, sl);
        } else if (hm > 0.35) {
          addBox(grp, len, 0.95, 0.32, matEmb, sm0, hm + 0.48, rz, 0, 0, sl);
        }
      }
      // Road centre dashes on fixed sections
      if (Math.floor((sm0 + R) / 6) % 2 === 0) {
        addBox(grp, Math.min(2.6, len * 0.7), 0.05, 0.22, matWhite, sm0, hm + 0.06, 0, 0, 0, sl);
      }
    }

    /* ---- 2. River piers / bascule trunnion housings + rounded cutwaters + fenders ---- */
    for (const sPier of [pW - cfg.pierHalf, pE + cfg.pierHalf]) {
      const ph = hLeaf + 4.8;
      const pw = cfg.pierW;
      addBox(grp, pw, ph, HW * 2 + 2.4, matPier, sPier, hLeaf - 1.0 - ph * 0.5, 0);
      for (const side of [-1, 1]) {
        const cw = new T.Mesh(
          new T.CylinderGeometry(pw * 0.5, pw * 0.5, ph, 12, 1, false, 0, Math.PI),
          matPier
        );
        cw.rotation.y = side > 0 ? 0 : Math.PI;
        cw.position.set(sPier, hLeaf - 1.0 - ph * 0.5, side * (HW + 1.2));
        grp.add(cw);
        // Machinery / trunnion housing parapets flanking the pit
        addBox(grp, pw + 1.2, cfg.machH, 2.2, matPier, sPier, hLeaf + cfg.machH * 0.5 - 0.2, side * (HW + 1.2));
        if (cfg.kind === 'herring') {
          // Timber/rubber river fender protection dolphins along channel
          addBox(grp, 2.4, 4.2, HW * 2 + 12, matSteel, sPier + (sPier < mid ? pw * 0.55 : -pw * 0.55), 0.8, 0);
        } else {
          // Haven heritage lamp standards on piers
          addCyl(grp, 0.1, 0.15, 4.8, 6, matSteel, sPier, hLeaf + 3.4, side * (HW + 1.1));
          addBox(grp, 0.55, 0.55, 0.55, sigMat(0xfff1c4), sPier, hLeaf + 5.95, side * (HW + 1.1));
        }
      }
    }

    /* ---- 3. Quay abutments ---- */
    for (const sAb of cfg.abutments(Lb)) {
      const ah = hp(sAb) + 3.2;
      addBox(grp, 2.8, ah, HW * 2 + 2.2, matPier, sAb, ah * 0.5 - 3.0, 0);
    }

    /* ---- 4. Control building / tower (verified real-world side) ---- */
    if (cfg.kind === 'herring') {
      // Official NCC Herring Bridge Control Tower on WEST (Southtown Road) side, north of deck
      const tx = pW - 11, tz = -(HW + 9.5);
      addBox(grp, 10.5, 9.2, 8.2, matTower, tx, hLeaf + 1.8, tz);
      addBox(grp, 10.9, 2.1, 8.6, matGlass, tx, hLeaf + 4.9, tz);
      addBox(grp, 11.4, 0.45, 9.0, matSteel, tx, hLeaf + 6.5, tz);
      // Support plinth down to ground
      addBox(grp, 9.6, hLeaf + 2.5, 7.6, matPier, tx, (hLeaf - 2.5) * 0.5, tz);
    } else {
      // Haven Bridge operator cabin beside the east pier (north side)
      const tx = pE + 6.5, tz = -(HW + 5.2);
      addBox(grp, 6.2, 5.4, 5.0, matTower, tx, hLeaf + 1.8, tz);
      addBox(grp, 6.4, 1.5, 5.2, matGlass, tx, hLeaf + 3.4, tz);
      addBox(grp, 6.8, 0.35, 5.6, matSteel, tx, hLeaf + 4.6, tz);
      addBox(grp, 5.8, hLeaf + 2.5, 4.6, matPier, tx, (hLeaf - 2.5) * 0.5, tz);
    }

    /* ---- 5. Two counterweighted bascule leaves pivoting around trunnions at pW and pE ---- */
    function buildLeaf(sign) {
      // sign = +1 for west leaf (extends +X from pW to mid), -1 for east leaf (extends -X from pE to mid)
      const piv = new T.Group();
      piv.position.set(sign > 0 ? pW : pE, hLeaf - 0.55, 0);
      grp.add(piv);

      const fwd = leafLen - 0.08;
      const tail = cfg.tailLen;
      // Main forward structural deck & steel box girders
      addBox(piv, fwd, 0.95, HW * 2 - 0.2, matSteel, sign * (fwd * 0.5), 0, 0);
      addBox(piv, fwd, 0.09, HW * 2 - cfg.footW * 2, matTarmac, sign * (fwd * 0.5), 0.52, 0);
      // Yellow joint strip at leaf nose
      addBox(piv, 0.32, 0.11, HW * 2 - 0.4, matYellow, sign * (fwd - 0.18), 0.54, 0);
      // Lane markings on leaf
      for (const lz of cfg.laneLines) {
        addBox(piv, fwd - 1.2, 0.05, 0.22, matWhite, sign * (fwd * 0.5), 0.56, lz);
      }
      // Footways, side girders & railings moving with the leaf
      for (const side of [-1, 1]) {
        addBox(piv, fwd, 0.14, cfg.footW, matFoot, sign * (fwd * 0.5), 0.57, side * (HW - cfg.footW * 0.5));
        addBox(piv, fwd, 1.35, 0.36, matSteel, sign * (fwd * 0.5), 0.15, side * (HW + 0.08));
        addBox(piv, fwd, 0.09, 0.09, matRail, sign * (fwd * 0.5), 1.65, side * (HW + 0.02));
        addBox(piv, fwd, 0.07, 0.07, matRail, sign * (fwd * 0.5), 1.15, side * (HW + 0.02));
        for (let k = 2; k < fwd - 1; k += 3.5) {
          addBox(piv, 0.08, 1.15, 0.08, matRail, sign * k, 1.12, side * (HW + 0.02));
        }
      }
      // Rear counterweight tail & steel trunnion shaft (swings down into pier pit as leaf lifts)
      addBox(piv, tail, 1.85, HW * 1.6, matCounter, -sign * (tail * 0.52), -0.45, 0);
      addCyl(piv, 0.42, 0.42, HW * 2 + 1.2, 10, matSteel, 0, 0, 0, Math.PI * 0.5, 0, 0);
      return piv;
    }
    const leafW = buildLeaf(1);
    const leafE = buildLeaf(-1);

    /* ---- 6. Road traffic barriers (2 approaches) & road signals ---- */
    const barriers = [];
    const roadRedMats = [];
    const roadGrnMats = [];
    for (const [sBar, dir] of [[barW, 1], [barE, -1]]) {
      const hb = hp(sBar);
      for (const side of [-1, 1]) {
        const zPost = side * (HW - cfg.footW + 0.3);
        addBox(grp, 0.42, 1.25, 0.42, matYellow, sBar, hb + 0.62, zPost);
        // Barrier arm pivots around Z axis to swing down across carriageway
        const armPiv = new T.Group();
        armPiv.position.set(sBar, hb + 1.05, zPost);
        grp.add(armPiv);
        const armLen = HW - cfg.footW + 0.2;
        addBox(armPiv, 0.14, 0.14, armLen, matRedBar, 0, 0, -side * armLen * 0.5);
        addBox(armPiv, 0.16, 0.15, armLen * 0.35, matWhite, 0, 0, -side * armLen * 0.5);
        // Start raised (vertical up: rotateX)
        armPiv.rotation.x = side * (Math.PI * 0.48);
        barriers.push({ piv: armPiv, side });

        // Road signal mast
        addCyl(grp, 0.11, 0.14, 4.4, 6, matSteel, sBar - dir * 1.4, hb + 2.2, side * (HW + 0.35));
        addBox(grp, 0.38, 1.1, 0.44, matTarmac, sBar - dir * 1.4, hb + 4.1, side * (HW + 0.35));
        const rMat = sigMat(0x3a1414);
        const gMat = sigMat(0x35b860);
        addBox(grp, 0.42, 0.32, 0.32, rMat, sBar - dir * 1.4, hb + 4.35, side * (HW + 0.35));
        addBox(grp, 0.42, 0.32, 0.32, gMat, sBar - dir * 1.4, hb + 3.85, side * (HW + 0.35));
        roadRedMats.push(rMat);
        roadGrnMats.push(gMat);
      }
    }

    /* ---- 7. Marine river signals (3 vertical lights upstream & downstream, Peel Ports Ver 5) ---- */
    const marineNorth = [], marineSouth = [];
    for (const [zSide, arr] of [[-1, marineNorth], [1, marineSouth]]) {
      const mz = zSide * (HW + 2.3);
      addBox(grp, 0.55, 2.4, 0.35, matTarmac, pW - cfg.pierHalf, hLeaf + 3.2, mz);
      for (let k = 0; k < 3; k++) {
        const lm = sigMat(0x22262a);
        addBox(grp, 0.32, 0.32, 0.42, lm, pW - cfg.pierHalf, hLeaf + 2.55 + k * 0.62, mz);
        arr.push(lm);
      }
    }

    /* ---- 8. Lighting columns along deck (soft emissive heads, no dynamic lights) ---- */
    for (let sx = 6; sx < Lb - 6; sx += 22) {
      if (sx > pW - 2 && sx < pE + 2) continue;
      const hy = hp(sx);
      for (const side of [-1, 1]) {
        addCyl(grp, 0.09, 0.13, 6.8, 6, matRail, sx, hy + 3.4, side * (HW - 0.3));
        addBox(grp, 0.9, 0.18, 0.32, sigMat(0xdfe8ee), sx, hy + 6.8, side * (HW - 0.7));
      }
    }

    /* ---- 9. State machine & simulated UK schedule ---- */
    const st = {
      name: cfg.name,
      kind: cfg.kind,
      phase: 'closed', // 'closed' | 'closing' | 'raising' | 'open' | 'lowering' | 'reopening'
      tPhase: 0,
      leafAngle: 0,    // 0 = closed, 1 = fully open
      barrier: 0,      // 0 = open (up), 1 = closed (down)
      nextAutoT: cfg.firstAutoS,
      manualReq: false,
      a, b, ux, uz, Lb, R, hw: HW, hp, pW, pE, barW, barE, leafLen,
      isBlocked() { return this.phase !== 'closed'; }
    };

    function canAutoLift() {
      const hhmm = ukTime.hour * 60 + ukTime.minute;
      if (cfg.kind === 'haven') {
        // Peel Ports Ver 5: daylight only, NO lifts 07:30-09:30 and 15:00-18:30 on normal working days
        const E = fx.env && fx.env.state;
        const isDay = E && typeof E.day === 'number' ? E.day > 0.25 : (hhmm >= 450 && hhmm <= 1020);
        if (!isDay) return false;
        if (ukTime.weekday && ((hhmm >= 450 && hhmm <= 570) || (hhmm >= 900 && hhmm <= 1110))) return false;
        return true;
      }
      // Herring: 24/7 operation; reduce recreational lifts during peak 08:00-09:00 & 16:30-17:30 Mon-Fri
      if (ukTime.weekday && ((hhmm >= 480 && hhmm <= 540) || (hhmm >= 990 && hhmm <= 1050))) return false;
      return true;
    }

    function setLights(roadRed, mNCol, mSCol) {
      const rc = roadRed ? 0xe03228 : 0x3a1414;
      const gc = roadRed ? 0x163822 : 0x35b860;
      for (let i = 0; i < roadRedMats.length; i++) {
        roadRedMats[i].color.setHex(rc);
        roadGrnMats[i].color.setHex(gc);
      }
      for (let i = 0; i < 3; i++) {
        marineNorth[i].color.setHex(mNCol);
        marineSouth[i].color.setHex(mSCol);
      }
    }

    function applyPose() {
      const ang = st.leafAngle * cfg.maxRad;
      leafW.rotation.z = ang;
      leafE.rotation.z = -ang;
      const bFrac = 1 - st.barrier; // 1 = up, 0 = down across road
      for (let i = 0; i < barriers.length; i++) {
        barriers[i].piv.rotation.x = barriers[i].side * (Math.PI * 0.48 * bFrac);
      }
    }

    function protectPlayer() {
      if (!P || !P.pos || st.phase === 'closed') return;
      const rx = P.pos.x - a.x, rz = P.pos.z - a.z;
      const s = rx * ux + rz * uz;
      const lat = rx * uz - rz * ux;
      if (Math.abs(lat) > HW + 1.2) return;
      // P.pos.y is eye height; do not evacuate a player on a lower surface.
      if (P.pos.y < hp(s) + 1.7 - 0.8) return;
      // Clear player off the lifting span before/during lift onto nearest safe approach
      if (s > barW + 0.5 && s < barE - 0.5) {
        const targetS = s < mid ? (barW - 2.2) : (barE + 2.2);
        const ds = targetS - s;
        P.pos.x += ux * ds;
        P.pos.z += uz * ds;
        P.pos.y = Math.max(P.pos.y, hp(targetS) + 1.7);
      }
    }

    function step(t, dt) {
      const dur = cfg.dur;
      if (st.phase === 'closed') {
        st.leafAngle = 0;
        st.barrier = 0;
        if (st.manualReq || (t >= st.nextAutoT && canAutoLift())) {
          st.manualReq = false;
          st.phase = 'closing';
          st.tPhase = 0;
        }
        setLights(false, cfg.kind === 'herring' ? 0xc02822 : 0x22262a, cfg.kind === 'herring' ? 0xc02822 : 0x22262a);
      } else {
        st.tPhase += dt;
        if (st.phase === 'closing') {
          st.barrier = sm(st.tPhase / dur.barClose);
          st.leafAngle = 0;
          setLights(true, 0xe03228, 0xe03228);
          if (st.tPhase >= dur.barClose) { st.phase = 'raising'; st.tPhase = 0; }
        } else if (st.phase === 'raising') {
          st.barrier = 1;
          st.leafAngle = sm(st.tPhase / dur.raise);
          setLights(true, 0xe03228, 0xe03228);
          if (st.tPhase >= dur.raise) { st.phase = 'open'; st.tPhase = 0; }
        } else if (st.phase === 'open') {
          st.barrier = 1;
          st.leafAngle = 1;
          const half = st.tPhase > dur.open * 0.5;
          if (cfg.kind === 'herring') {
            // Herring: red -> green one side at a time
            setLights(true, half ? 0xe03228 : 0x2ec866, half ? 0x2ec866 : 0xe03228);
          } else {
            // Haven: 3 red lights extinguish one side at a time when clear
            setLights(true, half ? 0xe03228 : 0x22262a, half ? 0x22262a : 0xe03228);
          }
          if (st.tPhase >= dur.open) { st.phase = 'lowering'; st.tPhase = 0; }
        } else if (st.phase === 'lowering') {
          st.barrier = 1;
          st.leafAngle = 1 - sm(st.tPhase / dur.lower);
          setLights(true, 0xe03228, 0xe03228);
          if (st.tPhase >= dur.lower) { st.phase = 'reopening'; st.tPhase = 0; }
        } else if (st.phase === 'reopening') {
          st.barrier = 1 - sm(st.tPhase / dur.barOpen);
          st.leafAngle = 0;
          setLights(st.barrier > 0.2, cfg.kind === 'herring' ? 0xc02822 : 0x22262a, cfg.kind === 'herring' ? 0xc02822 : 0x22262a);
          if (st.tPhase >= dur.barOpen) {
            st.phase = 'closed';
            st.tPhase = 0;
            st.nextAutoT = t + cfg.intervalS;
          }
        }
        protectPlayer();
      }
      applyPose();
    }

    applyPose();
    return { st, step, grp };
  }

  const haven = buildBascule({
    kind: 'haven',
    name: 'Haven Bridge',
    groupName: 'v196-haven-bridge',
    lat1: 52.60643, lon1: 1.721964,
    lat2: 52.606972, lon2: 1.72325,
    H: 2.5, hump: 0.45, ramp: 24, hw: 11, footW: 1.9,
    span: 26.8, pierW: 6.4, pierHalf: 3.2, machH: 2.2, tailLen: 5.2, barrierOff: 6.0,
    maxRad: 1.22, // ~70 deg
    laneLines: [0],
    abutments: (Lb) => [0, Lb],
    colDeck: 0x6c7176, colTarmac: 0x3b3e42, colFoot: 0xa8a399, colSteel: 0x586d7e,
    colPier: 0xa39b8b, colEmb: 0x868176, colRail: 0xe2e4e0, colTower: 0x8f8575,
    firstAutoS: 240, intervalS: 360,
    dur: { barClose: 8, raise: 32, open: 26, lower: 32, barOpen: 6 }
  });

  const herring = buildBascule({
    kind: 'herring',
    name: 'Herring Bridge',
    groupName: 'v196-herring-bridge',
    lat1: 52.592916, lon1: 1.724964,
    lat2: 52.593006, lon2: 1.727006,
    H: 6.8, hump: 0.0, ramp: 75, hw: 14, footW: 2.8,
    span: 50.0, pierW: 9.0, pierHalf: 4.5, machH: 3.0, tailLen: 8.5, barrierOff: 8.0,
    maxRad: 1.28, // ~73 deg
    laneLines: [-4.4, 0, 4.4],
    abutments: (Lb) => [-16, Lb],
    colDeck: 0x8b9096, colTarmac: 0x383b40, colFoot: 0xa8a49c, colSteel: 0x5c6a76,
    colPier: 0x90959b, colEmb: 0x848078, colRail: 0xbac2c8, colTower: 0x9aa2a8,
    firstAutoS: 180, intervalS: 270,
    dur: { barClose: 7, raise: 24, open: 22, lower: 24, barOpen: 5 }
  });

  const all = [haven, herring];
  fx.herringBridge = herring.grp.position.clone();
  fx.havenBridge = haven.grp.position.clone();

  /* Walkable & drivable deck height hook for __groundParts (approaches always walkable; leaves walkable when closed) */
  const bridgeH = (x, z, curY) => {
    let best = null;
    for (let i = 0; i < all.length; i++) {
      const d = all[i].st;
      const rx = x - d.a.x, rz = z - d.a.z;
      const s = rx * d.ux + rz * d.uz;
      if (s < -d.R || s > d.Lb + d.R) continue;
      if (Math.abs(rx * d.uz - rz * d.ux) > d.hw + 0.35) continue;
      if (d.leafAngle > 0.05 && s > d.pW + 0.2 && s < d.pE - 0.2) continue;
      const h = d.hp(s);
      if (curY != null && curY < h - 2.2) continue;
      if (best === null || h > best) best = h;
    }
    return best;
  };
  const gp = window.__groundParts = window.__groundParts || [];
  gp.unshift(bridgeH);

  /* Shared query API for v196 road traffic & automated tests */
  const api = {
    haven: haven.st,
    herring: herring.st,
    isPointBlocked(x, z) {
      for (let i = 0; i < all.length; i++) {
        const d = all[i].st;
        if (!d.isBlocked()) continue;
        const rx = x - d.a.x, rz = z - d.a.z;
        const s = rx * d.ux + rz * d.uz;
        if (s >= d.barW - 2 && s <= d.barE + 2 && Math.abs(rx * d.uz - rz * d.ux) <= d.hw + 4) return d.kind;
      }
      return null;
    },
    triggerLift(kind) {
      const b = kind === 'haven' ? haven : kind === 'herring' ? herring : null;
      if (!b) return false;
      b.st.manualReq = true;
      return true;
    },
    forceClosed(kind) {
      const b = kind === 'haven' ? haven : kind === 'herring' ? herring : null;
      if (!b) return false;
      b.st.phase = 'closed'; b.st.tPhase = 0; b.st.leafAngle = 0; b.st.barrier = 0; b.st.manualReq = false;
      b.step(0, 0);
      return true;
    },
    state() {
      return {
        simulated: true,
        ukHour: ukTime.hour, ukMinute: ukTime.minute, ukWeekday: ukTime.weekday,
        haven: { phase: haven.st.phase, leafAngle: +haven.st.leafAngle.toFixed(3), barrier: +haven.st.barrier.toFixed(3) },
        herring: { phase: herring.st.phase, leafAngle: +herring.st.leafAngle.toFixed(3), barrier: +herring.st.barrier.toFixed(3) }
      };
    }
  };
  fx.v196Bridges = api;
  window.__ieBridges = api;
  info.ready = true;
  info.haven = haven.st;
  info.herring = herring.st;

  /* v196f: harbour water is draped with gAt(), which returns bridge-deck height on Haven/Herring.
     Those lifted vertices pull a blue water slab up onto the deck and out over the bank.
     Put only those deck-lifted vertices back on the terrain water level. */
  let waterSettled = false;
  function settleHarbourWater() {
    if (waterSettled) return;
    const m = S.getObjectByName('v188-osm-water');
    const terr = (window.__groundParts || []).__terr;
    if (!m || !terr || !m.geometry || !m.geometry.attributes.position) return;
    const pos = m.geometry.attributes.position;
    let changed = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      let ty = null;
      try { ty = terr(x, z); } catch (_) {}
      if (ty == null || y - ty < 0.7) continue;
      let onDeck = false;
      for (const d of [haven.st, herring.st]) {
        const rx = x - d.a.x, rz = z - d.a.z;
        const s = rx * d.ux + rz * d.uz;
        const lat = rx * d.uz - rz * d.ux;
        if (s >= -d.R - 2 && s <= d.Lb + d.R + 2 && Math.abs(lat) <= d.hw + 2.5) { onDeck = true; break; }
      }
      if (!onDeck) continue;
      pos.setY(i, Math.max(ty + 0.08, -0.04));
      changed++;
    }
    if (changed) {
      pos.needsUpdate = true;
      m.geometry.computeVertexNormals();
      m.geometry.computeBoundingSphere();
    }
    waterSettled = true;
    info.harbourWaterLowered = changed;
  }

  function update(t, dt) {
    settleHarbourWater();
    refreshUKTime(performance.now());
    const dtC = Math.min(dt || 0.016, 0.1);
    haven.step(t, dtC);
    herring.step(t, dtC);
  }

  return { info, update, api };
}
