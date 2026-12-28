/* v188 (1Bot V2): one best layer per asset, free CC0 models & Poly Haven HDRI/PBR.
   Preview only. Kill switch: window.IE_V188 = false.
   - Retires all box/lap buses (v65, v69, v163 proc, v181 proc fallback), box cars (v69-cars, v177-car*),
     and all 3 old people layers (v80-npc block figures, v175-walkers, v187 capsule walkers).
   - Replaces parked cars with CC0 Kenney Car Kit GLBs (sedan, hatchback, suv, van, delivery, taxi).
   - Replaces people with ONE layer of CC0 Quaternius rigged animated humanoid GLBs (Walk_Loop / Walk_Formal_Loop),
     fully clothed (tattoos covered), no real people's likenesses, walking on local pavements.
   - Upgrades sky & lighting with Poly Haven CC0 HDRI (kloofendal_48d_partly_cloudy_puresky_1k.hdr)
     and flat grey/brown walls & pavements with Poly Haven CC0 PBR brick/plaster/concrete sets.
   - Grounds floating Newtown track billboards (Sturdee / Madden) to playable ground-level posts,
     hides remaining Britannia Pier arcade cabinets, removes floating Sturdee rings/spheres/beam. */

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export function initV188({ T, S, CAM, P, warp, fx, LITE }) {
  const info = {
    version: 'v188',
    hdri: false,
    pbrDressed: 0,
    cars: 0,
    walkers: 0,
    groundedClusters: 0,
    hiddenCabs: 0,
    errs: []
  };
  window.__fx188 = info;
  if (window.IE_V188 === false) { info.off = true; return { info, update() {} }; }

  const safe = (name, fn) => { try { fn(); } catch (e) { info.errs.push(name + ': ' + (e && e.message || e)); } };
  const gfx = () => window.__gfx || window.IE_GFX || 'solid';
  const phone = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const gAt = (x, z) => {
    for (const f of window.__groundParts || []) {
      try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {}
    }
    return 0;
  };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const root = new T.Group(); root.name = 'v188'; S.add(root);

  /* ---------------- 1. Poly Haven CC0 HDRI Sky & Environment ---------------- */
  let envTex = null;
  let skyDome = null;
  let lastGfx = '';
  const R = fx.renderer;
  if (R) {
    new RGBELoader().setDataType(T.HalfFloatType).load(
      '/assets/textures/v188/kloofendal_48d_partly_cloudy_puresky_1k.hdr?v=188',
      (hdr) => {
        try {
          const pmrem = new T.PMREMGenerator(R);
          pmrem.compileEquirectangularShader();
          envTex = pmrem.fromEquirectangular(hdr).texture;
          pmrem.dispose();
          hdr.mapping = T.EquirectangularReflectionMapping;
          const domeMat = new T.MeshBasicMaterial({ map: hdr, side: T.BackSide, depthWrite: false, fog: false, toneMapped: true });
          /* v188b: pin the sky just inside the far plane, so a shortened draw distance (v187 auto quality sets CAM.far = 1600)
             can no longer clip the centre of the 1800 m dome into a grey faceted disc. Depth stays behind every real object. */
          domeMat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.z = gl_Position.w * 0.999995;'); };
          domeMat.customProgramCacheKey = () => 'v188-sky-far';
          skyDome = new T.Mesh(new T.SphereGeometry(1800, 32, 16), domeMat);
          skyDome.name = 'v188-hdri-sky';
          skyDome.renderOrder = -10;
          skyDome.frustumCulled = false;
          root.add(skyDome);
          info.hdri = true;
          applySky();
        } catch (e) { info.errs.push('hdri-pmrem: ' + e.message); }
      },
      undefined,
      (e) => { info.errs.push('hdri-load: ' + (e && e.message || e)); }
    );
  }

  /* v188b: live Great Yarmouth weather (Open-Meteo via world-env, refreshed every 10 min) drives the HDRI clouds.
     Drift: rotate the sky dome with the real wind speed, the way the wind blows (from-direction + 180).
     Cover: overcast skies go greyer; clear skies keep the current look. Fetch failed: current look with a gentle drift. */
  let drift = 0, lastSkyT = 0;
  function skyWeather(dt) {
    const E = fx.env && fx.env.state;
    const live = !!(E && E.wx);
    const now = performance.now() / 1000; const d = lastSkyT ? Math.min(Math.max(now - lastSkyT, 0), 0.25) : 0.016; lastSkyT = now; // real seconds, so slow frames don't stall the drift
    let rate = 0.0015; // gentle fallback drift, rad/s
    let dirSign = 1;
    if (live) {
      const kmh = +E.wind || 0; // world-env stores wind_speed_10m as returned (km/h)
      rate = 0.0006 + Math.min(kmh, 80) * 0.00012;
      const to = (+E.dir || 0) + Math.PI; // blowing-towards, radians clockwise from north
      dirSign = Math.sin(to) >= 0 ? -1 : 1;
    }
    drift += d * rate * dirSign;
    skyDome.rotation.y = drift;
    const cover = live ? Math.min(1, Math.max(0, +E.cloud || 0)) : 0;
    const k = 1 - 0.22 * cover * cover;
    const grey = 1 - 0.10 * cover;
    skyDome.material.color.setRGB(k, k * (1 - 0.02 * cover), k * grey + 0.0);
    if (cover > 0) skyDome.material.color.lerp(new T.Color(0.62, 0.64, 0.66), 0.35 * cover);
    info.skyDrift = +drift.toFixed(4); info.skyCover = +cover.toFixed(2); info.skyLive = live;
  }

  function applySky() {
    const lvl = gfx();
    const isDay = !(fx.isNight || window.__isNight);
    const wantHdri = envTex && skyDome && isDay && (lvl === 'real' || lvl === 'solid');
    if (wantHdri) {
      if (S.environment !== envTex) S.environment = envTex;
      if ('environmentIntensity' in S) S.environmentIntensity = lvl === 'real' ? 1.05 : 0.85;
      skyDome.visible = true;
      if (CAM && CAM.position) skyDome.position.copy(CAM.position);
      if (fx.skyMesh) fx.skyMesh.visible = false;
      const v114sky = S.getObjectByName('v114-sky');
      if (v114sky) v114sky.visible = false;
    } else {
      if (skyDome) skyDome.visible = false;
      if (lvl === 'neon') {
        if (S.environment === envTex) S.environment = null;
        if (fx.skyMesh) fx.skyMesh.visible = true;
      }
    }
    lastGfx = lvl;
  }

  /* ---------------- 2. Poly Haven CC0 PBR Materials (Brick, Plaster, Concrete Pavement) ---------------- */
  const texLoader = new T.TextureLoader();
  const loadMap = (file, srgb, rx, ry) => new Promise((res) => {
    texLoader.load('/assets/textures/v188/' + file + '?v=188', (t) => {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
      t.anisotropy = 4;
      res(t);
    }, undefined, () => res(null));
  });

  let pbrSets = null;
  Promise.all([
    loadMap('red_brick_03_diff_1k.jpg', true, 2, 2),
    loadMap('red_brick_03_nor_gl_1k.jpg', false, 2, 2),
    loadMap('red_brick_03_rough_1k.jpg', false, 2, 2),
    loadMap('plastered_wall_diff_1k.jpg', true, 2, 2),
    loadMap('plastered_wall_nor_gl_1k.jpg', false, 2, 2),
    loadMap('plastered_wall_rough_1k.jpg', false, 2, 2),
    loadMap('concrete_pavement_diff_1k.jpg', true, 6, 6),
    loadMap('concrete_pavement_nor_gl_1k.jpg', false, 6, 6),
    loadMap('concrete_pavement_rough_1k.jpg', false, 6, 6),
  ]).then(([bD, bN, bR, pD, pN, pR, cD, cN, cR]) => {
    pbrSets = {
      brick: bD ? { map: bD, normalMap: bN, roughnessMap: bR, normalScale: new T.Vector2(0.85, 0.85), roughness: 0.9 } : null,
      plaster: pD ? { map: pD, normalMap: pN, roughnessMap: pR, normalScale: new T.Vector2(0.6, 0.6), roughness: 0.88 } : null,
      pave: cD ? { map: cD, normalMap: cN, roughnessMap: cR, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.92 } : null,
    };
    dressFlatBlocks();
  });

  const SKIP_PBR = /v188|v163|v175|v181|v182|v80-npc|v114-cab|v161|murals|sign|label|holo|viper|arcade|presence|player|train|bus|car|walker/i;
  function dressFlatBlocks() {
    if (!pbrSets) return;
    const lvl = gfx();
    if (lvl === 'neon' || lvl === 'lite') return;
    let count = 0;
    S.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.uv) return;
      if (o.userData && o.userData.v188pbr) return;
      let cur = o;
      while (cur) {
        if (cur.name && SKIP_PBR.test(cur.name)) return;
        cur = cur.parent;
      }
      const m = Array.isArray(o.material) ? null : o.material;
      if (!m || m.map || !m.color || m.transparent || m.wireframe) return;
      if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshBasicMaterial)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox;
      if (!bb) return;
      const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
      if (sy < 2.2 || Math.max(sx, sz) < 2.5 || Math.max(sx, sz) > 120) return;

      const hex = m.color.getHex();
      const r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255;
      let pick = null;
      // Reddish / terracotta / brown brick tones
      if (r > 95 && r > g * 1.25 && r > b * 1.4 && g < 150) pick = pbrSets.brick;
      // Neutral grey or pale cream/white plaster blocks
      else if (Math.abs(r - g) < 22 && Math.abs(g - b) < 26 && r > 120 && r < 248) pick = pbrSets.plaster;
      if (!pick) return;

      const nm = new T.MeshStandardMaterial({
        color: m.color.clone(),
        map: pick.map,
        normalMap: pick.normalMap,
        normalScale: pick.normalScale,
        roughnessMap: pick.roughnessMap,
        roughness: pick.roughness,
        metalness: 0.02
      });
      o.material = nm;
      o.userData.v188pbr = true;
      count++;
    });
    info.pbrDressed += count;
  }

  /* ---------------- 3. CC0 Kenney Car Kit Parked Cars & Vans ---------------- */
  const gltfLoader = new GLTFLoader();
  const CAR_MODELS = [
    { file: 'sedan.glb', targetLen: 4.35, van: false },
    { file: 'hatchback-sports.glb', targetLen: 4.05, van: false },
    { file: 'suv.glb', targetLen: 4.55, van: false },
    { file: 'taxi.glb', targetLen: 4.35, van: false },
    { file: 'van.glb', targetLen: 4.95, van: true },
    { file: 'delivery.glb', targetLen: 5.25, van: true },
  ];
  const carGrp = new T.Group(); carGrp.name = 'v188-cars'; root.add(carGrp);
  let carProtos = null;
  let carsPlaced = false;

  Promise.all(CAR_MODELS.map(cm => new Promise((res) => {
    gltfLoader.load('/assets/models/v188/' + cm.file + '?v=188', (gl) => {
      const sc = gl.scene;
      const box = new T.Box3().setFromObject(sc);
      const sz = box.getSize(new T.Vector3());
      const maxXZ = Math.max(sz.x, sz.z) || 1;
      const k = cm.targetLen / maxXZ;
      sc.scale.setScalar(k);
      const box2 = new T.Box3().setFromObject(sc);
      const c2 = box2.getCenter(new T.Vector3());
      sc.position.set(-c2.x, -box2.min.y, -c2.z);
      const wrap = new T.Group();
      wrap.add(sc);
      // If length is along X, rotate 90 deg so length aligns with Z (same as v69 ry)
      if (sz.x > sz.z) sc.rotation.y = Math.PI / 2;
      res({ wrap, van: cm.van });
    }, undefined, () => res(null));
  }))).then((loaded) => {
    carProtos = loaded.filter(Boolean);
    placeCars();
  });

  function placeCars() {
    if (carsPlaced || !carProtos || !carProtos.length) return;
    const spots = window.__v188CarSpots;
    if (!spots || !spots.length) return;
    carsPlaced = true;
    const sedans = carProtos.filter(c => !c.van);
    const vans = carProtos.filter(c => c.van);
    const cap = phone ? 55 : LITE ? 70 : 120;
    // Keep cars well spaced (>= 12 m apart) and away from road centrelines / junctions
    const chosen = [];
    const step = Math.max(1, Math.floor(spots.length / (cap * 2)));
    for (let i = 0; i < spots.length && chosen.length < cap; i += step) {
      const [w, ry, col, isVan] = spots[i];
      if (!w) continue;
      if (chosen.some(c => Math.hypot(c[0].x - w.x, c[0].z - w.z) < 12)) continue;
      chosen.push([w, ry, col, isVan]);
    }
    for (let i = 0; i < chosen.length; i++) {
      const [w, ry, , isVan] = chosen[i];
      const pool = isVan && vans.length ? vans : (sedans.length ? sedans : carProtos);
      const proto = pool[i % pool.length];
      const clone = proto.wrap.clone(true);
      const y = gAt(w.x, w.z);
      clone.position.set(w.x, y, w.z);
      clone.rotation.y = ry;
      clone.traverse(o => { if (o.isMesh) { o.castShadow = !phone; o.receiveShadow = true; } });
      carGrp.add(clone);
    }
    info.cars = chosen.length;
  }

  /* ---------------- 4. ONE People Layer: CC0 Quaternius Rigged Animated Humanoid GLBs ---------------- */
  const walkGrp = new T.Group(); walkGrp.name = 'v188-walkers'; root.add(walkGrp);
  const CLOTHES = [
    { main: 0x2c3e50, joint: 0x1b242c }, // navy jacket, dark trousers
    { main: 0x4a5568, joint: 0x23272e }, // slate coat
    { main: 0x5c3a2e, joint: 0x2a2420 }, // brown jacket
    { main: 0x2f4f3e, joint: 0x1e2622 }, // dark olive parka
    { main: 0x6b2c35, joint: 0x222024 }, // burgundy coat
    { main: 0x3b4d63, joint: 0x1d232b }, // steel blue hoodie
    { main: 0x524b42, joint: 0x242220 }, // taupe coat
    { main: 0x2a2e35, joint: 0x181a1e }, // charcoal jacket
  ];

  let walkerGltf = null;
  const animWalkers = [];
  let walkersBuilt = false;

  gltfLoader.load('/assets/models/v188/walker-humanoid.glb?v=188', (gl) => {
    walkerGltf = gl;
    buildWalkers();
  }, undefined, (e) => {
    info.errs.push('walker-glb: ' + (e && e.message || e));
  });

  function roadData() {
    return (fx.v69 && fx.v69.roads) || window.__roadsV69 || (fx.v121 && fx.v121.roads) || null;
  }

  // Fixed key-area pavement patrol loops (e0,n0 -> e1,n1) so Market Gates, Madden, Sturdee, Newtown Park & Seafront ALWAYS have live animated walkers
  const KEY_LOOPS = [
    // Market Gates
    [-512, 444, -496, 444], [-510, 462, -496, 462], [-506, 434, -504, 476], [-494, 438, -494, 468],
    // Regent Rd / Troll Cart
    [-490, 386, -420, 386], [-450, 392, -390, 392],
    // Seafront / Britannia Pier deck (y=1.5) & Marine Parade
    [200, 514, 310, 514, 1.5], [210, 506, 295, 506, 1.5], [22, 480, 18, 360], [8, 460, 4, 320],
    // Sturdee Avenue pavements (east & west kerb)
    [-128.0, 2450, -127.6, 2530], [-136.0, 2455, -135.6, 2535], [-139.0, 2436, -148.0, 2425],
    // Beatty Road / Madden Avenue corner
    [-217.5, 2555, -217.5, 2635], [-227.0, 2560, -227.0, 2638], [-218.0, 2395, -218.5, 2455],
    // Newtown Park / Youth Centre
    [-98, 2396, -62, 2396], [-92, 2418, -68, 2418], [-80, 2270, -42, 2270],
    // Iron Duke / North Drive
    [152, 2665, 152, 2720], [140, 2675, 140, 2715],
  ];

  function buildWalkers() {
    if (walkersBuilt || !walkerGltf) return;
    walkersBuilt = true;
    const walkClip = walkerGltf.animations.find(a => a.name === 'Walk_Loop')
      || walkerGltf.animations.find(a => a.name === 'Walk_Formal_Loop')
      || walkerGltf.animations[0];
    const formalClip = walkerGltf.animations.find(a => a.name === 'Walk_Formal_Loop') || walkClip;
    if (!walkClip) { info.errs.push('walker-no-clip'); return; }

    // Measure source height once
    const refBox = new T.Box3().setFromObject(walkerGltf.scene);
    const refH = (refBox.max.y - refBox.min.y) || 1.8;

    const total = phone ? 16 : LITE ? 20 : 32;
    for (let i = 0; i < total; i++) {
      const clone = SkeletonUtils.clone(walkerGltf.scene);
      const pal = CLOTHES[i % CLOTHES.length];
      const matMain = new T.MeshStandardMaterial({ color: pal.main, roughness: 0.82, metalness: 0.04 });
      const matJoint = new T.MeshStandardMaterial({ color: pal.joint, roughness: 0.86, metalness: 0.04 });
      clone.traverse((o) => {
        if (o.isMesh) {
          o.frustumCulled = false;
          o.castShadow = !phone;
          o.receiveShadow = true;
          const mname = (o.material && o.material.name) || '';
          o.material = /joint/i.test(mname) ? matJoint : matMain;
        }
      });
      const targetH = 1.66 + ((i * 37) % 15) * 0.01;
      clone.scale.setScalar(targetH / refH);

      const mixer = new T.AnimationMixer(clone);
      const clip = (i % 3 === 0) ? formalClip : walkClip;
      const action = mixer.clipAction(clip);
      action.timeScale = 0.88 + (i % 5) * 0.06;
      action.time = (i * 0.43) % (clip.duration || 1);
      action.play();

      const loop = KEY_LOOPS[i % KEY_LOOPS.length];
      const a = W(loop[0], loop[1]), b = W(loop[2], loop[3]);
      const fixY = loop.length >= 5 ? loop[4] : null;
      const t0 = ((i * 0.37) % 1);
      walkGrp.add(clone);
      animWalkers.push({
        obj: clone,
        mixer,
        ax: a[0], az: a[1],
        bx: b[0], bz: b[1],
        fixY,
        t: t0,
        dir: i % 2 ? 1 : -1,
        sp: 1.15 + (i % 4) * 0.14
      });
    }
    info.walkers = animWalkers.length;
  }

  function stepWalkers(dt) {
    if (!animWalkers.length) return;
    const lvl = gfx();
    const show = lvl !== 'neon';
    walkGrp.visible = show;
    if (!show) return;
    const px = P && P.pos ? P.pos.x : 0;
    const pz = P && P.pos ? P.pos.z : 0;
    const dStep = Math.min(dt, 0.05);

    for (let i = 0; i < animWalkers.length; i++) {
      const w = animWalkers[i];
      const L = Math.hypot(w.bx - w.ax, w.bz - w.az) || 1;
      w.t += w.dir * w.sp * dStep / L;
      if (w.t > 1) { w.t = 1; w.dir = -1; }
      else if (w.t < 0) { w.t = 0; w.dir = 1; }
      const x = w.ax + (w.bx - w.ax) * w.t;
      const z = w.az + (w.bz - w.az) * w.t;
      const dist = Math.hypot(x - px, z - pz);
      if (dist > 130) {
        w.obj.visible = false;
        continue;
      }
      w.obj.visible = true;
      const y = w.fixY != null ? w.fixY : gAt(x, z);
      const dx = (w.bx - w.ax) / L * w.dir;
      const dz = (w.bz - w.az) / L * w.dir;
      w.obj.position.set(x, y, z);
      w.obj.rotation.y = Math.atan2(dx, dz);
      w.mixer.update(dStep);
    }
  }

  /* ---------------- 5. Distortion & Floating Artefact Fixes ---------------- */
  function fixDistortions() {
    let grounded = 0, cabs = 0;

    // 5a. Ground floating Newtown residential song clusters (Sturdee Ave [-114,-2568], Madden/Newtown [-238,-2677], Barnard/Newtown)
    // Keep tracks 100% playable at ground level (~y=2.0) on neat pavement posts instead of floating high over roofs!
    for (const c of (fx.clusters || [])) {
      if (!c.grp || c.grp.userData.v188grounded) continue;
      const p = c.grp.position;
      const isNewtown = p.x > -280 && p.x < 10 && -p.z > 2280 && -p.z < 2720;
      if (!isNewtown) continue;
      c.grp.position.y = 0;
      c.grp.traverse((o) => {
        if (o === c.grp) return;
        if (o.isMesh || o.isSprite) {
          // Bring floating screens down to eye/kiosk level (y=1.8..2.6) and modest size
          if (o.position.y > 4.5) {
            o.position.y = o.isSprite ? 3.1 : 2.0;
          }
          if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry') {
            o.scale.setScalar(0.38);
          }
        }
      });
      c.grp.userData.v188grounded = true;
      grounded++;
    }
    if (grounded) info.groundedClusters += grounded;

    // 5b. Hide stray arcade cabinets on Britannia Pier deck & Newtown Park
    S.traverse((o) => {
      if (!/^v114-cab-/.test(o.name || '') || o.userData.v188hide) return;
      const v = new T.Vector3(); o.getWorldPosition(v);
      const onBritannia = v.x > 165 && v.x < 345 && -v.z > 485 && -v.z < 540;
      const onNewtown = v.x > -120 && v.x < -40 && -v.z > 2380 && -v.z < 2460;
      if (onBritannia || onNewtown) {
        o.visible = false;
        o.userData.v188hide = true;
        cabs++;
      }
    });
    if (cabs) info.hiddenCabs += cabs;

    // 5c. Enforce NO visible procedural box buses if GLB hasn't loaded
    S.traverse((o) => {
      if (o.name === 'v163-bus' && !o.userData.realBusV175) o.visible = false;
      if (o.name === 'v163-dmu' && !o.userData.realTrainV175) o.visible = false;
    });
  }

  /* ---------------- 6. Version badge ---------------- */
  function tagVersion() {
    const el = document.querySelector('#v150-ver, .v150-ver, #wver');
    if (el && !/v188/.test(el.textContent || '')) {
      el.textContent = (el.textContent || '').replace(/v187b?/i, 'v188') || 'v188';
    }
  }

  let acc = 0;
  const periodic = () => {
    safe('sky', applySky);
    safe('pbr', dressFlatBlocks);
    safe('cars', placeCars);
    safe('distort', fixDistortions);
    safe('tag', tagVersion);
  };
  [1500, 4000, 9000, 18000].forEach(ms => setTimeout(periodic, ms));

  return {
    info,
    update(t, dt) {
      if (skyDome && skyDome.visible && CAM && CAM.position) skyDome.position.copy(CAM.position);
      if (skyDome && skyDome.visible) safe('skyWeather', () => skyWeather(dt));
      safe('walkers', () => stepWalkers(dt));
      acc += dt;
      if (acc >= 2.0 || gfx() !== lastGfx) {
        acc = 0;
        periodic();
      }
    }
  };
}
