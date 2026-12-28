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
      // Rotate BEFORE measuring box so centering/grounding is exact
      if (sz.x > sz.z) sc.rotation.y = Math.PI / 2;
      sc.updateMatrixWorld(true);
      const box2 = new T.Box3().setFromObject(sc);
      const c2 = box2.getCenter(new T.Vector3());
      sc.position.set(-c2.x, -box2.min.y, -c2.z);
      const wrap = new T.Group();
      wrap.add(sc);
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
  // Varied everyday outfits (long sleeves, no visible tattoos), natural skin & hair tones, no real likenesses
  const PEOPLE_PALETTES = [
    { hair: 0x241912, skin: 0xe8be9e, top: 0x283a4e, bottom: 0x1e2530, shoe: 0x1a1a1c },
    { hair: 0x6b4423, skin: 0xf0cbb0, top: 0x6e2b36, bottom: 0x252a34, shoe: 0x2e231c },
    { hair: 0xc9a35a, skin: 0xf2cfb6, top: 0x2f4f3e, bottom: 0x2b3340, shoe: 0xd8d6d0 },
    { hair: 0x141313, skin: 0x8d5a3b, top: 0xc29238, bottom: 0x1e2228, shoe: 0x18181a },
    { hair: 0x3b2618, skin: 0xd49c74, top: 0x3b5978, bottom: 0x3a3630, shoe: 0x22201e },
    { hair: 0x8c8a86, skin: 0xeac2a4, top: 0x4f4a44, bottom: 0x26282e, shoe: 0x1c1c1e },
    { hair: 0x7c341d, skin: 0xf4d4bc, top: 0x224a52, bottom: 0x1c222a, shoe: 0x2d241e },
    { hair: 0x1a1614, skin: 0x623b24, top: 0x8f3e2e, bottom: 0x22252b, shoe: 0xdcdad4 },
    { hair: 0x4f3622, skin: 0xe4b592, top: 0x525866, bottom: 0x2a3548, shoe: 0x1a1b1e },
    { hair: 0xa88248, skin: 0xedcab0, top: 0xd8d0c2, bottom: 0x2a384c, shoe: 0x332820 },
    { hair: 0x2a1e17, skin: 0xc68e66, top: 0x3b4d3b, bottom: 0x202226, shoe: 0x19191b },
    { hair: 0x563925, skin: 0xdfae8a, top: 0x563a5c, bottom: 0x242830, shoe: 0xc8c6c0 },
  ];

  function makePersonMat(pal, refMinY, refH) {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.03 });
    const cHair = new T.Color(pal.hair), cSkin = new T.Color(pal.skin), cTop = new T.Color(pal.top), cBot = new T.Color(pal.bottom), cShoe = new T.Color(pal.shoe);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uMinY = { value: refMinY };
      sh.uniforms.uH = { value: refH };
      sh.uniforms.uHair = { value: cHair };
      sh.uniforms.uSkin = { value: cSkin };
      sh.uniforms.uTop = { value: cTop };
      sh.uniforms.uBot = { value: cBot };
      sh.uniforms.uShoe = { value: cShoe };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vBindH;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBindH = (position.y - uMinY) / max(0.01, uH);');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uMinY;\nuniform float uH;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vBindH;\nuniform vec3 uHair;\nuniform vec3 uSkin;\nuniform vec3 uTop;\nuniform vec3 uBot;\nuniform vec3 uShoe;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 pCol = uShoe;
          if (vBindH > 0.895) pCol = uHair;
          else if (vBindH > 0.785) pCol = uSkin;
          else if (vBindH > 0.475) pCol = uTop;
          else if (vBindH > 0.065) pCol = uBot;
          diffuseColor.rgb *= pCol;`);
    };
    m.customProgramCacheKey = () => 'v188-person-bands';
    return m;
  }

  let walkerGltf = null;
  const animWalkers = [];
  let walkersBuilt = false;

  gltfLoader.load('/assets/models/v188/walker-humanoid.glb?v=188', (gl) => {
    walkerGltf = gl;
    buildWalkers();
  }, undefined, (e) => {
    info.errs.push('walker-glb: ' + (e && e.message || e));
  });

  // Fixed pavement patrol loops (all verified clear of roads & buildings)
  const KEY_LOOPS = [
    // Market Gates open apron & paved walkways
    [-512, 444, -496, 444], [-510, 462, -496, 462], [-506, 434, -504, 476], [-494, 438, -494, 468],
    // Regent Rd clear pedestrian spine (clear of #443/#446)
    [-485, 380, -420, 380], [-455, 382, -395, 382],
    // Seafront / Britannia Pier clear deck edges (y=1.5, clear of #598) & Marine Parade promenades (off carriageway)
    [205, 518.5, 305, 518.5, 1.5], [215, 503.5, 295, 503.5, 1.5], [28.5, 480, 25.0, 360], [13.5, 460, 10.5, 320],
    // Sturdee Avenue pavements (east & west kerb)
    [-128.0, 2450, -127.6, 2530], [-136.0, 2455, -135.6, 2535], [-139.0, 2436, -148.0, 2425],
    // Beatty Road / Madden Avenue corner
    [-217.5, 2555, -217.5, 2635], [-227.0, 2560, -227.0, 2638], [-218.0, 2395, -218.5, 2455],
    // Newtown Park / Youth Centre & Bure Park
    [-98, 2396, -62, 2396], [-92, 2418, -68, 2418], [-80, 2270, -42, 2270], [-795, 2836, -772, 2836],
    // Iron Duke / North Drive pavement
    [152, 2665, 152, 2720], [140, 2675, 140, 2715],
  ];

  // Dedicated chatting pairs (e, n, facing angle) & phone idlers
  const CHAT_PAIRS = [
    [-500, 446, 0.3], [-440, 381, 0.8], [26.5, 415, 1.4], [-86, 2404, 0.5]
  ];
  const PHONE_IDLERS = [
    [-503, 456, 1.2], [27.0, 450, -1.3], [-131, 2472, 0.4], [-789, 2838, 0.1]
  ];

  function makeWalkerInstance(idx, refMinY, refH, walkClip, formalClip, idleClip) {
    const clone = SkeletonUtils.clone(walkerGltf.scene);
    const pal = PEOPLE_PALETTES[idx % PEOPLE_PALETTES.length];
    const pMat = makePersonMat(pal, refMinY, refH);
    clone.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = false;
        o.castShadow = !phone;
        o.receiveShadow = true;
        o.material = pMat;
      }
    });
    const targetH = 1.63 + ((idx * 37) % 19) * 0.01;
    clone.scale.setScalar(targetH / refH);
    const bones = {};
    clone.traverse((o) => {
      if (o.isBone && /^(DEF-head|DEF-neck|DEF-upper_arm\.R|DEF-forearm\.R|DEF-hand\.R)$/.test(o.name)) {
        bones[o.name] = o;
      }
    });
    const mixer = new T.AnimationMixer(clone);
    const walkAct = mixer.clipAction((idx % 3 === 0) ? formalClip : walkClip);
    const idleAct = idleClip ? mixer.clipAction(idleClip) : walkAct;
    walkAct.timeScale = 0.82 + ((idx * 13) % 9) * 0.05;
    walkAct.time = (idx * 0.47) % (walkClip.duration || 1);
    idleAct.time = (idx * 0.61) % ((idleClip && idleClip.duration) || 1);
    walkGrp.add(clone);
    return { clone, mixer, walkAct, idleAct, bones };
  }

  function buildWalkers() {
    if (walkersBuilt || !walkerGltf) return;
    walkersBuilt = true;
    const walkClip = walkerGltf.animations.find(a => a.name === 'Walk_Loop')
      || walkerGltf.animations.find(a => a.name === 'Walk_Formal_Loop')
      || walkerGltf.animations[0];
    const formalClip = walkerGltf.animations.find(a => a.name === 'Walk_Formal_Loop') || walkClip;
    const idleClip = walkerGltf.animations.find(a => a.name === 'Idle_Loop') || walkClip;
    if (!walkClip) { info.errs.push('walker-no-clip'); return; }

    const refBox = new T.Box3().setFromObject(walkerGltf.scene);
    const refH = (refBox.max.y - refBox.min.y) || 1.8;
    const refMinY = refBox.min.y;

    const totalWalkers = phone ? 14 : LITE ? 18 : 26;
    let idx = 0;
    for (let i = 0; i < totalWalkers; i++, idx++) {
      const inst = makeWalkerInstance(idx, refMinY, refH, walkClip, formalClip, idleClip);
      inst.walkAct.play();
      const loop = KEY_LOOPS[i % KEY_LOOPS.length];
      const a = W(loop[0], loop[1]), b = W(loop[2], loop[3]);
      const fixY = loop.length >= 5 ? loop[4] : null;
      animWalkers.push({
        kind: 'walk',
        state: 'walk',
        stateT: 8 + (i % 7) * 3.5,
        obj: inst.clone,
        mixer: inst.mixer,
        walkAct: inst.walkAct,
        idleAct: inst.idleAct,
        bones: inst.bones,
        ax: a[0], az: a[1], bx: b[0], bz: b[1],
        fixY,
        t: ((i * 0.37) % 1),
        dir: i % 2 ? 1 : -1,
        sp: 0.96 + ((i * 7) % 6) * 0.11,
        ph: i * 1.37
      });
    }

    // Chatting pairs (standing, facing each other, Idle_Loop + conversational gestures)
    const pairCount = phone ? 2 : CHAT_PAIRS.length;
    for (let p = 0; p < pairCount; p++) {
      const [ce, cn, ang] = CHAT_PAIRS[p];
      const sep = 0.58;
      for (const side of [-1, 1]) {
        const inst = makeWalkerInstance(idx++, refMinY, refH, walkClip, formalClip, idleClip);
        inst.idleAct.play();
        const [wx, wz] = W(ce + Math.cos(ang) * sep * side, cn + Math.sin(ang) * sep * side);
        const yaw = Math.atan2(-Math.cos(ang) * side, Math.sin(ang) * side);
        animWalkers.push({
          kind: 'chat', state: 'chat', stateT: 0,
          obj: inst.clone, mixer: inst.mixer, walkAct: inst.walkAct, idleAct: inst.idleAct, bones: inst.bones,
          ax: wx, az: wz, bx: wx, bz: wz, fixY: null, t: 0, dir: 1, sp: 0, yaw, ph: idx * 1.9
        });
      }
    }

    // On-the-phone idlers (Idle_Loop + arm raised with small phone)
    const phoneCount = phone ? 2 : PHONE_IDLERS.length;
    const phoneMat = new T.MeshStandardMaterial({ color: 0x15181c, roughness: 0.35, metalness: 0.5 });
    const phoneGeo = new T.BoxGeometry(0.075, 0.15, 0.015);
    for (let k = 0; k < phoneCount; k++) {
      const [pe, pn, yaw] = PHONE_IDLERS[k];
      const inst = makeWalkerInstance(idx++, refMinY, refH, walkClip, formalClip, idleClip);
      inst.idleAct.play();
      if (inst.bones['DEF-hand.R']) {
        const phMesh = new T.Mesh(phoneGeo, phoneMat);
        phMesh.position.set(0, 0.05, 0.03);
        inst.bones['DEF-hand.R'].add(phMesh);
      }
      const [wx, wz] = W(pe, pn);
      animWalkers.push({
        kind: 'phone', state: 'phone', stateT: 0,
        obj: inst.clone, mixer: inst.mixer, walkAct: inst.walkAct, idleAct: inst.idleAct, bones: inst.bones,
        ax: wx, az: wz, bx: wx, bz: wz, fixY: null, t: 0, dir: 1, sp: 0, yaw, ph: idx * 2.1
      });
    }
    info.walkers = animWalkers.length;
  }

  let walkClock = 0;
  function stepWalkers(dt) {
    if (!animWalkers.length) return;
    const lvl = gfx();
    const show = lvl !== 'neon';
    walkGrp.visible = show;
    if (!show) return;
    const px = P && P.pos ? P.pos.x : 0;
    const pz = P && P.pos ? P.pos.z : 0;
    const dStep = Math.min(dt, 0.05);
    walkClock += dStep;

    for (let i = 0; i < animWalkers.length; i++) {
      const w = animWalkers[i];
      let x = w.ax, z = w.az, yaw = w.yaw || 0;
      if (w.kind === 'walk') {
        w.stateT -= dStep;
        if (w.stateT <= 0) {
          if (w.state === 'walk') {
            w.state = (i % 3 === 0) ? 'idle_phone' : 'idle_stand';
            w.stateT = 4.0 + (i % 4) * 1.4;
            w.walkAct.fadeOut(0.35);
            w.idleAct.reset().fadeIn(0.35).play();
          } else {
            w.state = 'walk';
            w.stateT = 10.0 + (i % 6) * 3.0;
            w.idleAct.fadeOut(0.35);
            w.walkAct.reset().fadeIn(0.35).play();
          }
        }
        const L = Math.hypot(w.bx - w.ax, w.bz - w.az) || 1;
        if (w.state === 'walk') {
          w.t += w.dir * w.sp * dStep / L;
          if (w.t > 1) { w.t = 1; w.dir = -1; }
          else if (w.t < 0) { w.t = 0; w.dir = 1; }
        }
        x = w.ax + (w.bx - w.ax) * w.t;
        z = w.az + (w.bz - w.az) * w.t;
        yaw = Math.atan2((w.bx - w.ax) / L * w.dir, (w.bz - w.az) / L * w.dir);
      }
      const dist = Math.hypot(x - px, z - pz);
      if (dist > 135) {
        w.obj.visible = false;
        continue;
      }
      w.obj.visible = true;
      const y = w.fixY != null ? w.fixY : gAt(x, z);
      w.obj.position.set(x, y, z);
      w.obj.rotation.y = yaw;
      w.mixer.update(dStep);

      // Subtle natural head turns & idle poses applied after mixer update
      const head = w.bones['DEF-head'] || w.bones['DEF-neck'];
      const uArmR = w.bones['DEF-upper_arm.R'];
      const fArmR = w.bones['DEF-forearm.R'];
      if (head) {
        if (w.state === 'chat') {
          head.rotation.x += Math.sin(walkClock * 2.4 + w.ph) * 0.12;
          head.rotation.y += Math.sin(walkClock * 0.9 + w.ph) * 0.14;
        } else if (w.state === 'phone' || w.state === 'idle_phone') {
          head.rotation.x += 0.22;
          head.rotation.z += -0.08;
        } else {
          head.rotation.y += Math.sin(walkClock * 0.65 + w.ph) * 0.22;
          head.rotation.x += Math.sin(walkClock * 0.4 + w.ph * 1.7) * 0.05;
        }
      }
      if (uArmR && fArmR) {
        if (w.state === 'phone' || w.state === 'idle_phone') {
          uArmR.rotation.x += -1.15;
          fArmR.rotation.x += -1.25;
        } else if (w.state === 'chat') {
          const gest = Math.max(0, Math.sin(walkClock * 1.7 + w.ph));
          uArmR.rotation.x += -0.45 * gest;
          fArmR.rotation.x += -0.65 * gest;
        }
      }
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
    const el = document.querySelector('#v187-tag, #v150-ver, .v150-ver, #wver');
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


  /* ---------------- 7. Ambient Sounds by Area (CC0 loops, distance crossfades) ---------------- */
  const AMB_TRACKS = ['seafront', 'pleasure-beach', 'town-centre', 'river-quay', 'park-day', 'park-night', 'main-roads'];
  const amb = { started: false, els: {}, gains: {}, active: false };
  info.ambient = { started: false, top: 'none' };

  function startAmbient() {
    if (amb.started || window.IE_AMBIENT === false) return;
    amb.started = true;
    info.ambient.started = true;
    for (const k of AMB_TRACKS) {
      try {
        const a = new Audio('/assets/audio/v188/' + k + '.mp3?v=188');
        a.loop = true;
        a.preload = 'auto';
        a.volume = 0;
        const p = a.play();
        if (p && p.catch) p.catch(() => {});
        amb.els[k] = a;
        amb.gains[k] = 0;
      } catch (_) {}
    }
  }
  const ambUnlock = () => { startAmbient(); };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, ambUnlock, { once: true, passive: true }));

  function updateAmbient(dt) {
    if (!amb.started || !P || !P.pos) return;
    let muted = false, master = 0.28;
    try {
      muted = localStorage.getItem('jx_mute') === '1';
      const sv = localStorage.getItem('jx_vol');
      if (sv !== null && !isNaN(+sv)) master = Math.max(0, Math.min(1, +sv / 100)) * 0.30;
    } catch (_) {}
    if (window.JX && window.JX.playing) master *= 0.18; // duck cleanly when in-world music plays
    if (muted || master < 0.002) {
      for (const k of AMB_TRACKS) if (amb.els[k]) amb.els[k].volume = 0;
      info.ambient.top = 'muted';
      return;
    }
    const e = P.pos.x, n = -P.pos.z;
    const day = skyDay();
    const falloff = (d, r0, r1) => d <= r0 ? 1 : d >= r1 ? 0 : 1 - (d - r0) / (r1 - r0);
    // Compute area weights
    const w = { 'seafront': 0, 'pleasure-beach': 0, 'town-centre': 0, 'river-quay': 0, 'park-day': 0, 'park-night': 0, 'main-roads': 0.18 };
    // Seafront (Marine Parade & beach & piers)
    const dSea = Math.max(0, -e + 10) + (n < -1200 ? (-1200 - n) * 0.5 : n > 1900 ? (n - 1900) * 0.5 : 0);
    w['seafront'] = Math.max(w['seafront'], falloff(dSea, 45, 260));
    // Gorleston: quieter seafront
    const dGorl = Math.hypot(e - (-420), n - (-2400));
    w['seafront'] = Math.max(w['seafront'], falloff(dGorl, 250, 950) * 0.52);
    // Pleasure Beach / arcades
    const dPB = Math.min(Math.hypot(e - (-50), n - (-1000)), Math.hypot(e - 10, n - 180));
    w['pleasure-beach'] = falloff(dPB, 80, 320);
    // Town centre / Market Gates / Regent Rd
    const dTown = Math.min(Math.hypot(e - (-505), n - 455), Math.hypot(e - (-540), n - 640));
    w['town-centre'] = falloff(dTown, 90, 320);
    // River & quay (+ boost near boats)
    const dRiv = Math.min(Math.abs(e - (-940)) + Math.max(0, Math.abs(n - 350) - 900), Math.abs(e - (-710)) + Math.max(0, Math.abs(n - (-1165)) - 500));
    w['river-quay'] = falloff(dRiv, 60, 260);
    const npcGrp = S.getObjectByName('v80-npc');
    if (npcGrp) {
      for (const ch of npcGrp.children) {
        if (ch.userData && ch.userData.v80boat) {
          const db = Math.hypot(ch.position.x - P.pos.x, ch.position.z - P.pos.z);
          if (db < 140) w['river-quay'] = Math.max(w['river-quay'], falloff(db, 25, 140));
        }
      }
    }
    // Parks: Bure Park / Evans'tree, Newtown Park, St George's Park, Venetian Waterways
    const dPark = Math.min(
      Math.hypot(e - (-784), n - 2844),
      Math.hypot(e - (-80), n - 2400),
      Math.hypot(e - (-390), n - 310),
      Math.hypot(e - 135, n - 1450)
    );
    const pW = falloff(dPark, 90, 300);
    w['park-day'] = pW * day;
    w['park-night'] = pW * (1 - day);

    let topK = 'main-roads', topV = 0;
    const rate = Math.min(1, (dt || 0.05) * 2.5);
    for (const k of AMB_TRACKS) {
      const target = Math.min(1, w[k]) * master;
      amb.gains[k] = (amb.gains[k] || 0) + (target - (amb.gains[k] || 0)) * rate;
      if (amb.els[k]) amb.els[k].volume = Math.max(0, Math.min(1, amb.gains[k]));
      if (w[k] > topV) { topV = w[k]; topK = k; }
    }
    info.ambient.top = topK;
  }

  /* Ensure river boats (v80-npc boats & v182-tug) stay visible in REAL and no DoubleSide text sign reads backwards */
  function keepBoatsAndFixSigns() {
    const npc = S.getObjectByName('v80-npc');
    if (npc) {
      npc.visible = true;
      for (const ch of npc.children) {
        if (ch.userData && ch.userData.v80boat) ch.visible = true;
      }
    }
    const tug = S.getObjectByName('v182-tug');
    if (tug) tug.visible = true;
    S.traverse((ch) => {
      if (!ch.isMesh || !ch.geometry || !ch.material || ch.userData.v116fixed || ch.userData.v188sign) return;
      const mat = ch.material;
      if (!mat || Array.isArray(mat) || !mat.map || mat.side !== T.DoubleSide) return;
      if (ch.geometry.type !== 'PlaneGeometry') return;
      ch.userData.v188sign = 1;
      mat.side = T.FrontSide;
      mat.needsUpdate = true;
      const back = new T.Mesh(ch.geometry, mat);
      back.userData.v188sign = 1;
      back.position.copy(ch.position);
      back.rotation.copy(ch.rotation);
      back.scale.copy(ch.scale);
      back.rotation.y += Math.PI;
      const nx = Math.sin(ch.rotation.y), nz = Math.cos(ch.rotation.y);
      back.position.x -= nx * 0.025; back.position.z -= nz * 0.025;
      ch.position.x += nx * 0.012; ch.position.z += nz * 0.012;
      (ch.parent || S).add(back);
    });
  }

  let acc = 0;
  const periodic = () => {
    safe('sky', applySky);
    safe('pbr', dressFlatBlocks);
    safe('cars', placeCars);
    safe('distort', fixDistortions);
    safe('boatsSigns', keepBoatsAndFixSigns);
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
      safe('ambient', () => updateAmbient(dt));
      acc += dt;
      if (acc >= 2.0 || gfx() !== lastGfx) {
        acc = 0;
        periodic();
      }
    }
  };
}
