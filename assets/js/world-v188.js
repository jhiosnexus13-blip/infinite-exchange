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
  const skyNightU = { value: 0 }, skyCoverU = { value: 0 };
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
          domeMat.onBeforeCompile = (sh) => {
            sh.uniforms.uNight = skyNightU;
            sh.uniforms.uCoverN = skyCoverU;
            sh.vertexShader = sh.vertexShader
              .replace('#include <common>', '#include <common>\nvarying vec3 vSkyDir;')
              .replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.z = gl_Position.w * 0.999995;\n  vSkyDir = normalize(position);');
            sh.fragmentShader = sh.fragmentShader
              .replace('#include <common>', '#include <common>\nvarying vec3 vSkyDir;\nuniform float uNight;\nuniform float uCoverN;\nfloat v188hash(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }')
              .replace('#include <dithering_fragment>', `#include <dithering_fragment>
  if (uNight > 0.0005) {
    vec3 v188day = gl_FragColor.rgb;
    float v188lum = dot(v188day, vec3(0.2126, 0.7152, 0.0722));
    vec3 v188dir = normalize(vSkyDir);
    float v188h = smoothstep(-0.05, 0.55, v188dir.y);
    vec3 v188navy = mix(vec3(0.045, 0.065, 0.125), vec3(0.012, 0.022, 0.060), v188h);
    float v188cloud = smoothstep(0.30, 0.80, v188lum);
    vec3 v188cloudC = vec3(0.085, 0.100, 0.140) * (0.8 + 0.5 * uCoverN);
    vec3 v188night = mix(v188navy, v188cloudC, v188cloud * 0.85);
    vec3 v188cell = floor(v188dir * 220.0);
    float v188r = v188hash(v188cell);
    vec3 v188f = fract(v188dir * 220.0) - 0.5;
    float v188star = step(0.990, v188r) * smoothstep(0.42, 0.08, length(v188f)) * (0.45 + 0.55 * v188hash(v188cell + 7.0));
    v188star *= smoothstep(-0.02, 0.15, v188dir.y) * (1.0 - smoothstep(0.45, 0.90, uCoverN)) * (1.0 - v188cloud * 0.9);
    v188night += vec3(0.80, 0.86, 1.0) * v188star;
    gl_FragColor.rgb = mix(v188day, v188night, clamp(uNight, 0.0, 1.0));
  }`);
          };
          domeMat.customProgramCacheKey = () => 'v188-sky-far-night';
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

  /* v188c: real Great Yarmouth day value from world-env (v116 holds its phase to real solar time; ?sky=day|night overrides). */
  function skyDay() {
    const E = fx.env && fx.env.state;
    if (!E || typeof E.day !== 'number') return 1;
    const d = Math.min(1, Math.max(0, E.day));
    return d * d * (3 - 2 * d);
  }

  function applySky() {
    const lvl = gfx();
    /* v188c: the HDRI dome stays up at night too; its shader blends it to a dark navy night sky from the real GY day value. */
    const wantHdri = envTex && skyDome && (lvl === 'real' || lvl === 'solid');
    if (wantHdri) {
      if (S.environment !== envTex) S.environment = envTex;
      if ('environmentIntensity' in S) S.environmentIntensity = (lvl === 'real' ? 1.05 : 0.85) * (0.07 + 0.93 * skyDay());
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


  /* ---------------- v188d: Evans'tree, Bure Park ornamental lake (for Bobbie Evans) ----------------
     Poly Haven "Jacaranda Tree" (CC0), meshopt + WebP GLB, 9.4 MB, loaded only when the player is within 700 m.
     Spot: grass bank on the south shore of the lake, from Esri World Imagery + OSM paths (e -784, n 2844.5).
     The lake itself is not built in the world yet, so the bank is open grass here. */
  const EVANSTREE_READ_URL = '';            // paste the link here later (book, poem, or the B.E.L.I.E.V.E. album drop)
  const EVANSTREE_READ_LABEL = 'Sit and read'; // shown on the bench prompt once a URL is set; empty URL shows "Coming soon"
  const ET = { e: -784, n: 2844.5, benchE: -784, benchN: 2841.3, plaqueE: -781.3, plaqueN: 2842.6 };
  const et = { group: null, sway: null, loaded: false, loading: false, prompt: null, bench: null };
  info.evanstree = { loaded: false };
  function etReadUrl() { const u = String(window.EVANSTREE_READ_URL ?? EVANSTREE_READ_URL ?? '').trim(); return /^https?:\/\//i.test(u) ? u : ''; }
  function etReadLabel() { return etReadUrl() ? String(window.EVANSTREE_READ_LABEL ?? EVANSTREE_READ_LABEL) : 'Coming soon'; }
  function etOpen() { const u = etReadUrl(); if (!u) { etFlash('Coming soon'); return; } try { window.open(u, '_blank', 'noopener'); } catch (_) { location.href = u; } }
  let etFlashT = 0;
  function etFlash(msg) { if (!et.prompt) return; et.prompt.textContent = msg; clearTimeout(etFlashT); etFlashT = setTimeout(() => { etFlashT = 0; if (et.prompt) et.prompt.textContent = etReadLabel(); }, 1600); }

  function etPlaqueTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d');
    g.fillStyle = '#8d7a55'; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#b59a63'; g.fillRect(14, 14, 484, 292);
    g.strokeStyle = '#5e4d30'; g.lineWidth = 8; g.strokeRect(18, 18, 476, 284);
    g.fillStyle = '#2a2114'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 62px Georgia, "Times New Roman", serif'; g.fillText("The Evans'tree", 256, 125);
    g.font = 'italic 40px Georgia, "Times New Roman", serif'; g.fillText('Where everything comes to mind', 256, 215);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  function buildEvansTreeProps() {
    const g = new T.Group(); g.name = 'evanstree';
    const gy = gAt(...W(ET.e, ET.n));
    g.position.set(ET.e, gy, -ET.n);
    root.add(g); et.group = g;
    const wood = new T.MeshStandardMaterial({ color: 0x6e4f31, roughness: 0.8 });
    const iron = new T.MeshStandardMaterial({ color: 0x23272a, roughness: 0.6, metalness: 0.4 });
    // bench beside the tree, on the path side, seat facing the lake (north, -z)
    const bench = new T.Group(); bench.name = 'evanstree-bench';
    const by = gAt(...W(ET.benchE, ET.benchN)) - gy;
    bench.position.set(ET.benchE - ET.e, by, -(ET.benchN - ET.n));
    const add = (mat, x, y, z, sx, sy, sz) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = false; bench.add(m); return m; };
    for (const zz of [-0.16, 0, 0.16]) add(wood, 0, 0.45, zz, 1.8, 0.05, 0.13);
    for (const yy of [0.68, 0.84]) add(wood, 0, yy, 0.25, 1.8, 0.12, 0.04);
    for (const xx of [-0.75, 0.75]) { add(iron, xx, 0.22, 0, 0.06, 0.44, 0.42); add(iron, xx, 0.66, 0.25, 0.05, 0.42, 0.05); }
    const hit = new T.Mesh(new T.BoxGeometry(2.0, 1.2, 0.9), new T.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 0.6, 0.05); hit.name = 'evanstree-bench-hit'; bench.add(hit); et.benchHit = hit;
    g.add(bench); et.bench = bench;
    // ground plaque in front of the tree, facing the path
    const pq = new T.Group(); pq.name = 'evanstree-plaque';
    const py = gAt(...W(ET.plaqueE, ET.plaqueN)) - gy;
    pq.position.set(ET.plaqueE - ET.e, py, -(ET.plaqueN - ET.n));
    /* v188e: proper lectern plaque: stone footing, short stone post, angled brass plate in a stone frame, facing the path (+z). */
    const stone = new T.MeshStandardMaterial({ color: 0x7d786d, roughness: 0.95 });
    const stoneDark = new T.MeshStandardMaterial({ color: 0x5d594f, roughness: 0.95 });
    const foot = new T.Mesh(new T.BoxGeometry(0.9, 0.14, 0.62), stoneDark); foot.position.y = 0.07; pq.add(foot);
    const post = new T.Mesh(new T.BoxGeometry(0.34, 0.78, 0.26), stone); post.position.set(0, 0.14 + 0.39, -0.1); pq.add(post);
    const head = new T.Group(); head.position.set(0, 1.02, 0); head.rotation.x = -0.5; pq.add(head);
    const frame = new T.Mesh(new T.BoxGeometry(1.22, 0.78, 0.07), stone); head.add(frame);
    const face = new T.Mesh(new T.PlaneGeometry(1.1, 0.68), new T.MeshStandardMaterial({ map: etPlaqueTexture(), roughness: 0.55, metalness: 0.25 }));
    face.position.z = 0.037; head.add(face);
    for (const [bx, by] of [[-0.5, 0.29], [0.5, 0.29], [-0.5, -0.29], [0.5, -0.29]]) { const bolt = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.012, 8), new T.MeshStandardMaterial({ color: 0x3a3326, metalness: 0.6, roughness: 0.4 })); bolt.rotation.x = Math.PI / 2; bolt.position.set(bx, by, 0.04); head.add(bolt); }
    g.add(pq);
    // prompt
    const pr = document.createElement('button'); pr.type = 'button'; pr.id = 'evanstree-prompt';
    pr.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:80;display:none;background:#06140cee;border:1px solid #b59a63;color:#f3e6c4;font:600 15px/1.3 Georgia,serif;padding:9px 18px;border-radius:10px;cursor:pointer';
    pr.textContent = etReadLabel();
    pr.addEventListener('click', (e) => { e.stopPropagation(); etOpen(); });
    document.body.appendChild(pr); et.prompt = pr;
    // tap the bench itself
    const rc = new T.Raycaster(), nd = new T.Vector2();
    const cv = fx.renderer && fx.renderer.domElement;
    if (cv) cv.addEventListener('click', (e) => {
      if (!et.benchHit || !P || !P.pos) return;
      const bp = new T.Vector3(); et.benchHit.getWorldPosition(bp);
      if (Math.hypot(bp.x - P.pos.x, bp.z - P.pos.z) > 9) return;
      const r = cv.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      rc.setFromCamera(nd, CAM);
      if (rc.intersectObject(et.benchHit, false).length) etOpen();
    });
  }

  /* v188e: simple visible stand-in while the 9.4 MB GLB downloads/decodes; removed once the real tree is in. */
  function buildEvansTreeFallback() {
    if (et.fallback || et.loaded || !et.group) return;
    const f = new T.Group(); f.name = 'evanstree-fallback';
    const bark = new T.MeshStandardMaterial({ color: 0x5a4332, roughness: 0.95 });
    const leaf = new T.MeshStandardMaterial({ color: 0x4f6b35, roughness: 0.9 });
    const trunk = new T.Mesh(new T.CylinderGeometry(0.28, 0.48, 4.2, 9), bark); trunk.position.y = 2.1; f.add(trunk);
    for (const [x, y, z, r] of [[0, 8.2, 0, 4.6], [-2.6, 6.8, 0.8, 3.2], [2.7, 7.0, -0.6, 3.3], [0.4, 6.6, 2.6, 3.0], [-0.6, 6.9, -2.6, 3.0]]) {
      const c = new T.Mesh(new T.IcosahedronGeometry(r, 1), leaf); c.position.set(x, y, z); c.scale.y = 0.72; f.add(c); }
    et.group.add(f); et.fallback = f;
  }
  function removeEvansTreeFallback() { if (et.fallback) { et.group.remove(et.fallback); et.fallback = null; } }

  function loadEvansTree() {
    if (et.loading || et.loaded) return;
    if (et.retryAt && performance.now() < et.retryAt) return;
    et.loading = true; et.tries = (et.tries || 0) + 1;
    buildEvansTreeFallback();
    info.evanstree.loading = true;
    import('three/addons/libs/meshopt_decoder.module.js').then(({ MeshoptDecoder }) => {
      const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
      ld.load('/assets/models/v188/evanstree.glb?v=188d', (gl) => {
        try {
          const o = gl.scene;
          o.updateMatrixWorld(true);
          const box = new T.Box3().setFromObject(o);
          const h = box.max.y - box.min.y || 1;
          const k = 13.5 / h; // about 13.5 m tall
          o.scale.setScalar(k);
          // trunk centre: average of vertices in the lowest 6% of the height
          o.updateMatrixWorld(true);
          let sx = 0, sz = 0, cnt = 0; const v = new T.Vector3();
          const cut = box.min.y + h * 0.06;
          o.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; const step = Math.max(1, Math.floor(p.count / 20000));
            for (let i = 0; i < p.count; i += step) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (v.y <= cut) { sx += v.x; sz += v.z; cnt++; } } });
          const cx = cnt ? sx / cnt : (box.min.x + box.max.x) / 2, cz = cnt ? sz / cnt : (box.min.z + box.max.z) / 2;
          o.position.set(-cx, -box.min.y * k - 0.04, -cz);
          o.traverse((m) => { if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
            for (const mm of mats) { if (!mm) continue; if (mm.alphaMap || mm.transparent || /lea|branch/i.test(mm.name || '')) { mm.alphaTest = Math.max(mm.alphaTest || 0, 0.45); mm.transparent = false; mm.side = T.DoubleSide; mm.depthWrite = true; } mm.needsUpdate = true; }
            m.frustumCulled = true; });
          const sway = new T.Group(); sway.name = 'evanstree-sway'; sway.add(o); et.group.add(sway); et.sway = sway;
          et.loaded = true; removeEvansTreeFallback();
          info.evanstree = { loaded: true, height: 13.5, trunkOffset: [+cx.toFixed(2), +cz.toFixed(2)], scale: +k.toFixed(3), tries: et.tries };
        } catch (e) { etFail('evanstree-setup: ' + e.message); }
      }, undefined, (e) => etFail('evanstree-load: ' + ((e && e.message) || e)));
    }).catch((e) => etFail('evanstree-meshopt: ' + e.message));
  }
  function etFail(msg) {
    et.loading = false;
    if (info.errs.length < 40) info.errs.push(msg);
    info.evanstree.loading = false; info.evanstree.error = msg; info.evanstree.tries = et.tries;
    et.retryAt = performance.now() + Math.min(30000, 2000 * Math.pow(2, Math.min(et.tries, 4)));
  }

  let etT = 0;
  function updateEvansTree(dt) {
    if (!et.group) safe('evanstree-props', buildEvansTreeProps);
    if (!et.group || !P || !P.pos) return;
    const d = Math.hypot(P.pos.x - ET.e, P.pos.z + ET.n);
    if (d < 700) loadEvansTree();
    et.group.visible = d < 1400;
    if (et.sway) {
      etT += Math.min(dt || 0.016, 0.1);
      const E = fx.env && fx.env.state; const kmh = E && E.wx ? +E.wind || 0 : 8;
      const amp = 0.004 + Math.min(kmh, 60) * 0.00035;
      const to = E && E.wx ? (+E.dir || 0) + Math.PI : 0.8;
      const s = Math.sin(etT * 1.1) * 0.7 + Math.sin(etT * 2.3 + 1.3) * 0.3;
      et.sway.rotation.x = Math.cos(to) * amp * s;   // north is -z
      et.sway.rotation.z = -Math.sin(to) * amp * s;
    }
    if (et.prompt && et.bench) {
      const bp = et.bench.getWorldPosition(new T.Vector3());
      const db = Math.hypot(bp.x - P.pos.x, bp.z - P.pos.z);
      const show = db < 6 && !window.__mapOpen;
      et.prompt.style.display = show ? 'block' : 'none';
      if (show && et.prompt.textContent !== etReadLabel() && !etFlashT) et.prompt.textContent = etReadLabel();
      info.evanstree.benchDist = +db.toFixed(1);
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
      if (skyDome && skyDome.visible) {
        const day = skyDay();
        skyNightU.value = 1 - day;
        const Ew = fx.env && fx.env.state; skyCoverU.value = Ew && Ew.wx ? Math.min(1, Math.max(0, +Ew.cloud || 0)) : 0;
        const lvl2 = gfx();
        if (S.environment === envTex && 'environmentIntensity' in S) S.environmentIntensity = (lvl2 === 'real' ? 1.05 : 0.85) * (0.07 + 0.93 * day);
        info.skyNight = +skyNightU.value.toFixed(3);
      }
      safe('walkers', () => stepWalkers(dt));
      safe('evanstree', () => updateEvansTree(dt));
      acc += dt;
      if (acc >= 2.0 || gfx() !== lastGfx) {
        acc = 0;
        periodic();
      }
    }
  };
}
