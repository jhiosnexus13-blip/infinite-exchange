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
import { createPedestrianNetwork, routePose } from './world-pedestrian-routes.js?v=198f';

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

  /* ---------------- 0. Universal Input-Action Layer (Touch / Mouse+Keyboard / Gamepad) ---------------- */
  const ieVehicles = new Map();
  const ieInput = {
    kind: (matchMedia('(pointer:coarse)').matches && matchMedia('(hover:none)').matches) ? 'touch' : 'key',
    padStyle: 'xbox',
    get padBrand() { return this.padStyle; },
    _lastTouch: 0,
    setInput(k, padId) {
      const next = k || 'key';
      const now = performance.now();
      if (next === 'touch') this._lastTouch = now;
      const oldKind=this.kind, oldBrand=this.padStyle;
      this.kind = next;
      if (padId) {
        if (/playstation|dualsense|dualshock|054c|ps[345]/i.test(padId)) this.padStyle = 'ps';
        else if (/nintendo|switch|pro controller|joy-con|057e/i.test(padId)) this.padStyle = 'switch';
        else this.padStyle = 'xbox';
      }
      if(oldKind===this.kind&&oldBrand===this.padStyle)return;
      document.body.dataset.ieInput = this.kind;
      document.body.classList.toggle('touch', this.kind === 'touch');
      dispatchEvent(new CustomEvent('ie-input-change', { detail: { kind: this.kind, padBrand: this.padStyle } }));
    },
    hint(action) {
      if (this.kind === 'touch') return 'Tap';
      if (this.kind === 'pad') {
        const ps = this.padStyle === 'ps', sw = this.padStyle === 'switch';
        if (action === 'interact') return ps ? '✕' : sw ? 'Ⓑ' : 'Ⓐ';
        if (action === 'back')     return ps ? '○' : sw ? 'Ⓐ' : 'Ⓑ';
        if (action === 'bell')     return ps ? '□' : sw ? 'Ⓨ' : 'Ⓧ';
        if (action === 'deck')     return ps ? '△' : sw ? 'Ⓧ' : 'Ⓨ';
        return ps ? '✕' : 'Ⓐ';
      }
      if (action === 'back') return 'F/Esc';
      if (action === 'bell') return 'B';
      if (action === 'deck') return 'C';
      return 'F';
    },
    registerVehicle(id, handlers) { ieVehicles.set(id, handlers); },
    isRiding() { for (const h of ieVehicles.values()) if (h.isActive && h.isActive()) return true; return false; },
    hasNearVehicle() { for (const h of ieVehicles.values()) if (h.isNear && h.isNear()) return true; return false; },
    listVehicles() { return [...ieVehicles.keys()]; },
    exitVehicle() { for (const h of ieVehicles.values()) if (h.isActive && h.isActive() && h.exit && h.exit()) return true; return false; },
    interact() {
      for (const h of ieVehicles.values()) if (h.isActive && h.isActive() && h.interact && h.interact()) return true;
      for (const h of ieVehicles.values()) if (h.interact && h.interact()) return true;
      return false;
    },
    bell() { for (const h of ieVehicles.values()) if (h.isActive && h.isActive() && h.bell && h.bell()) return true; return false; },
    toggleDeck() { for (const h of ieVehicles.values()) if (h.isActive && h.isActive() && h.toggleDeck && h.toggleDeck()) return true; return false; }
  };
  window.__ieInput = ieInput;
  if (Array.isArray(window.__iePendingVehicles)) { for (const [vid, vh] of window.__iePendingVehicles) ieVehicles.set(vid, vh); window.__iePendingVehicles.length = 0; }
  document.body.dataset.ieInput = ieInput.kind;
  // world.js is the sole owner of pointer/key mode selection. Keep Escape handling here.
  addEventListener('keydown', e => {
    if (e.code === 'Escape') {
      const ae = document.activeElement;
      if (ae && (/INPUT|TEXTAREA|SELECT/.test(ae.tagName) || ae.isContentEditable)) {
        ae.blur();
        if (window.__chat && window.__chat.info && window.__chat.info.open) window.__chat.close();
        return;
      }
      const mp = document.getElementById('v115panel');
      if (mp && !mp.hidden) { const b = document.getElementById('v115btn'); if (b) b.click(); else mp.hidden = true; e.preventDefault(); return; }
      if (window.__chat && window.__chat.info && window.__chat.info.open) { window.__chat.close(); e.preventDefault(); return; }
      const pb = document.getElementById('pbody'); if (pb && !pb.hidden) { const pt = document.getElementById('ptoggle'); if (pt) pt.click(); else pb.hidden = true; e.preventDefault(); return; }
      if (ieInput.exitVehicle()) { e.preventDefault(); }
    }
  }, { capture: true });
  if (!document.getElementById('v188-uni-css')) {
    const ucss = document.createElement('style'); ucss.id = 'v188-uni-css';
    ucss.textContent = '#v163-bar button,#v164-bar button,.wtrain button,.wsoc button,#v188-amb-hud button,#v188-amb-menu button{min-height:44px;min-width:44px;touch-action:manipulation;cursor:pointer} #v163-bar button:focus-visible,#v164-bar button:focus-visible,#v188-amb-hud button:focus-visible,#v188-amb-menu button:focus-visible{outline:3px solid #ffe14a!important;outline-offset:2px!important}';
    document.head.appendChild(ucss);
  }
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

  /* v190: Real Great Yarmouth Sun & phase-shaded Moon discs pinned inside far plane (zero grey-disc clipping at any CAM.far) */
  let sunDisc = null, moonDisc = null, lastMoonPhase = -1;
  function pinFarMat(mat) {
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.z = gl_Position.w * 0.999990;');
    };
    mat.customProgramCacheKey = () => 'v190-celestial-far';
    return mat;
  }
  function makeSunTexture() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    grd.addColorStop(0.0, 'rgba(255,254,240,1.0)');
    grd.addColorStop(0.18, 'rgba(255,246,205,0.95)');
    grd.addColorStop(0.35, 'rgba(255,226,155,0.38)');
    grd.addColorStop(0.7, 'rgba(255,205,120,0.08)');
    grd.addColorStop(1.0, 'rgba(255,200,110,0.0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
  }
  const moonCanvas = document.createElement('canvas'); moonCanvas.width = 128; moonCanvas.height = 128;
  const moonTex = new T.CanvasTexture(moonCanvas); moonTex.colorSpace = T.SRGBColorSpace;
  function paintMoonPhase(phase) {
    const g = moonCanvas.getContext('2d'); g.clearRect(0, 0, 128, 128);
    const cx = 64, cy = 64, r = 34;
    // Soft moonlight halo
    const halo = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, 64);
    halo.addColorStop(0, 'rgba(210,224,245,0.22)'); halo.addColorStop(1, 'rgba(210,224,245,0)');
    g.fillStyle = halo; g.fillRect(0, 0, 128, 128);
    // Render illuminated fraction pixel-accurately in northern hemisphere orientation
    const id = g.getImageData(0, 0, 128, 128);
    const d = id.data;
    const ang = phase * Math.PI * 2;
    const sx = Math.sin(ang), sz = -Math.cos(ang); // phase=0.5 (full) -> sz=+1
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const nx = (x - cx) / r, ny = (y - cy) / r;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const lit = Math.max(0, Math.min(1, (nx * sx + nz * sz) * 3.2 + 0.12));
        // Subtle lunar maria pattern
        const maria = 0.84 + 0.14 * Math.sin(nx * 4.2 + ny * 2.1) * Math.cos(ny * 3.7 - nx * 1.9);
        const br = (0.07 + 0.93 * lit) * maria;
        const edge = Math.min(1, (1 - Math.sqrt(rr)) * 14);
        const idx = (y * 128 + x) * 4;
        d[idx] = Math.min(255, Math.round(244 * br));
        d[idx + 1] = Math.min(255, Math.round(240 * br));
        d[idx + 2] = Math.min(255, Math.round(226 * br));
        d[idx + 3] = Math.min(255, Math.round(255 * edge * (0.18 + 0.82 * lit)));
      }
    }
    g.putImageData(id, 0, 0);
    moonTex.needsUpdate = true;
  }
  let cloudVeil = null;
  function ensureCloudVeil() {
    if (cloudVeil || !skyDome || !skyDome.material || !skyDome.material.map) return;
    const mat = skyDome.material.clone();
    mat.transparent = true;
    mat.depthWrite = false;
    mat.depthTest = true;
    mat.side = T.BackSide;
    /* v195c: Material.clone() does not copy onBeforeCompile, so the old `prev` was the default no-op and the veil lost the
       v188b far-plane pin and night shading (grey circle back in the sky centre at short draw distance). Chain the dome's own hook. */
    const prev = skyDome.material.onBeforeCompile;
    mat.onBeforeCompile = (sh) => {
      if (typeof prev === 'function' && prev !== T.Material.prototype.onBeforeCompile) prev(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float v190lum = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float v190mx = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
        float v190mn = min(gl_FragColor.r, min(gl_FragColor.g, gl_FragColor.b));
        float v190cloud = smoothstep(0.28, 0.62, v190lum) * (1.0 - smoothstep(0.22, 0.55, v190mx - v190mn));
        if (v190cloud < 0.08) discard;
        gl_FragColor.a = clamp(v190cloud * 1.15, 0.0, 1.0);`);
    };
    mat.customProgramCacheKey = () => 'v195c-cloud-veil-far-night';
    mat.needsUpdate = true;
    cloudVeil = new T.Mesh(skyDome.geometry, mat);
    cloudVeil.name = 'v190-cloud-veil';
    cloudVeil.renderOrder = -8;
    cloudVeil.frustumCulled = false;
    root.add(cloudVeil);
  }
  function ensureCelestials() {
    if (sunDisc) return;
    const sm = pinFarMat(new T.MeshBasicMaterial({ map: makeSunTexture(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    sunDisc = new T.Mesh(new T.PlaneGeometry(220, 220), sm);
    sunDisc.name = 'v190-sun-disc'; sunDisc.renderOrder = -9; sunDisc.frustumCulled = false;
    root.add(sunDisc);
    const mm = pinFarMat(new T.MeshBasicMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    moonDisc = new T.Mesh(new T.PlaneGeometry(115, 115), mm);
    moonDisc.name = 'v190-moon-disc'; moonDisc.renderOrder = -9; moonDisc.frustumCulled = false;
    root.add(moonDisc);
  }
  function updateCelestials() {
    ensureCelestials();
    ensureCloudVeil();
    if (cloudVeil && skyDome) { cloudVeil.position.copy(skyDome.position); cloudVeil.rotation.copy(skyDome.rotation); cloudVeil.visible = skyDome.visible && gfx() !== 'neon'; }
    const lvl = gfx();
    const show = lvl !== 'neon' && !(window.__fx87 && window.__fx87.inside === 'viper');
    if (!show || !CAM) { sunDisc.visible = false; moonDisc.visible = false; return; }
    const E = fx.env && fx.env.state;
    const cover = E && E.wx ? Math.min(1, Math.max(0, +E.cloud || 0)) : 0;
    const sDir = fx.sunDir, mDir = fx.moonDir, astro = fx.astro;
    if (sDir && sDir.y > -0.04) {
      sunDisc.visible = true;
      sunDisc.position.copy(CAM.position).addScaledVector(sDir, 1400);
      sunDisc.quaternion.copy(CAM.quaternion);
      const hor = Math.min(1, Math.max(0, (sDir.y + 0.04) / 0.14));
      sunDisc.material.opacity = hor * (1 - 0.65 * cover);
    } else {
      sunDisc.visible = false;
    }
    if (mDir && mDir.y > -0.04) {
      const ph = astro && typeof astro.moonPhase === 'number' ? astro.moonPhase : 0.5;
      if (Math.abs(ph - lastMoonPhase) > 0.01) { lastMoonPhase = ph; paintMoonPhase(ph); }
      moonDisc.visible = true;
      moonDisc.position.copy(CAM.position).addScaledVector(mDir, 1400);
      moonDisc.quaternion.copy(CAM.quaternion);
      const hor = Math.min(1, Math.max(0, (mDir.y + 0.04) / 0.14));
      const day = skyDay();
      moonDisc.material.opacity = hor * (0.28 + 0.72 * (1 - day)) * (1 - 0.55 * cover);
    } else {
      moonDisc.visible = false;
    }
  }

  let skyAppliedOnce = false;
  function applySky() {
    const lvl = gfx();
    /* v190: consistent environmentIntensity (eliminates the 2.0s 2.5x brightness flash between applySky and update) */
    const wantHdri = envTex && skyDome && (lvl === 'real' || lvl === 'solid');
    if (wantHdri) {
      if (S.environment !== envTex) S.environment = envTex;
      if ('environmentIntensity' in S) S.environmentIntensity = (lvl === 'real' ? 0.42 : 0.28) * (0.12 + 0.88 * skyDay());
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
    skyAppliedOnce = true;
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
    /* v190: keep genuinely parked cars well-spaced, leaving room for circulating town traffic */
    const cap = phone ? 30 : LITE ? 42 : 58;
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

  /* ---------------- 3b. v190 Circulating Town Traffic (UK drive-on-left, OSM roads, bridge heights, near-player pool) ---------------- */
  const trafficGrp = new T.Group(); trafficGrp.name = 'v190-traffic'; root.add(trafficGrp);
  const trafficPool = [];
  let trafficRoads = null;
  let trafficReady = false;
  const roadYCar = (x, z) => {
    for (const f of window.__groundParts || []) {
      try { const v = f(x, z, 14); if (v != null) return v; } catch (_) {}
    }
    return 0;
  };
  function buildTrafficRoads() {
    if (trafficRoads) return trafficRoads;
    const raw = fx.v121Data && fx.v121Data.roads;
    if (!raw || !raw.length) return null;
    const list = [];
    for (const row of raw) {
      const cls = row[0] | 0, flags = row[1] | 0, flat = row[4];
      if (cls < 2 || !flat || flat.length < 4) continue;
      const pts = [];
      let len = 0;
      for (let i = 0; i < flat.length; i += 2) {
        const w = warp(flat[i], flat[i + 1]);
        if (pts.length) len += Math.hypot(w.x - pts[pts.length - 1].x, w.z - pts[pts.length - 1].z);
        pts.push({ x: w.x, z: w.z });
      }
      if (len < 42) continue;
      // Precompute cumulative distances & midpoint for fast near-player lookup
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
      const mid = pts[pts.length >> 1];
      const oneway = !!(flags & 2);
      const speed = cls >= 5 ? 11.5 : cls === 4 ? 9.8 : cls === 3 ? 8.2 : 6.6;
      list.push({ pts, cum, len, mx: mid.x, mz: mid.z, oneway, cls, speed });
    }
    trafficRoads = list;
    return list;
  }
  function sampleRoad(r, s) {
    s = Math.max(0, Math.min(r.len, s));
    let lo = 0, hi = r.cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.cum[m] <= s) lo = m; else hi = m; }
    const a = r.pts[lo], b = r.pts[hi], f = (s - r.cum[lo]) / ((r.cum[hi] - r.cum[lo]) || 1);
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f };
  }
  function spawnTrafficCar(car, px, pz, seed) {
    if (!trafficRoads || !trafficRoads.length) return false;
    // Find drivable roads within 50..250 m of the player
    const near = [];
    for (let i = 0; i < trafficRoads.length; i++) {
      const r = trafficRoads[i];
      const d = Math.hypot(r.mx - px, r.mz - pz);
      if (d > 28 && d < 260) near.push(r);
    }
    const pool = near.length ? near : trafficRoads;
    const r = pool[Math.abs(Math.floor(seed * 9301 + 49297)) % pool.length];
    const dir = r.oneway ? 1 : ((seed & 1) ? 1 : -1);
    car.road = r;
    car.dir = dir;
    car.s = dir > 0 ? (r.len * (0.05 + ((seed * 17) % 60) / 100)) : (r.len * (0.95 - ((seed * 17) % 60) / 100));
    car.speed = r.speed * (0.85 + ((seed * 13) % 30) / 100);
    car.smYaw = null; car.smPitch = 0; car.smY = null;
    return true;
  }
  function ensureTraffic() {
    if (trafficReady || !carProtos || !carProtos.length) return;
    if (!buildTrafficRoads() || !trafficRoads.length) return;
    trafficReady = true;
    const count = phone ? 16 : LITE ? 22 : 32;
    const px = P && P.pos ? P.pos.x : 0, pz = P && P.pos ? P.pos.z : 0;
    for (let i = 0; i < count; i++) {
      const proto = carProtos[i % carProtos.length];
      const mesh = proto.wrap.clone(true);
      mesh.traverse(o => { if (o.isMesh) { o.castShadow = !phone; o.receiveShadow = true; } });
      trafficGrp.add(mesh);
      const car = { mesh, road: null, s: 0, dir: 1, speed: 8, smYaw: null, smPitch: 0, smY: null, x: 0, z: 0, seed: i + 1 };
      spawnTrafficCar(car, px, pz, i * 7 + 3);
      trafficPool.push(car);
    }
    info.traffic = trafficPool.length;
  }
  let trafficRespawnIdx = 0;
  function stepTraffic(dt) {
    if (window.IE_V196_TRAFFIC !== false) { trafficGrp.visible = false; return; } // v196 replaces v190-traffic
    if (!trafficReady) ensureTraffic();
    if (!trafficPool.length) return;
    const show = gfx() !== 'neon';
    trafficGrp.visible = show;
    if (!show) return;
    const dtC = Math.min(dt, 0.06);
    const px = P && P.pos ? P.pos.x : 0, pz = P && P.pos ? P.pos.z : 0;
    const kYaw = 1 - Math.exp(-dtC * 7.0);
    const kY = 1 - Math.exp(-dtC * 12.0);
    for (let i = 0; i < trafficPool.length; i++) {
      const c = trafficPool[i];
      if (!c.road) continue;
      // Simple headway check against other traffic cars to keep spacing natural
      let slow = 1;
      for (let j = 0; j < trafficPool.length; j++) {
        if (i === j) continue;
        const o = trafficPool[j];
        const ddx = o.x - c.x, ddz = o.z - c.z;
        const d2 = ddx * ddx + ddz * ddz;
        if (d2 < 121 && c.smYaw != null) {
          const fwd = ddx * Math.sin(c.smYaw) + ddz * Math.cos(c.smYaw);
          if (fwd > 0 && fwd < 10.5) { slow = Math.min(slow, Math.max(0.15, (fwd - 4.5) / 6)); }
        }
      }
      c.s += c.dir * c.speed * slow * dtC;
      if (c.s < 2 || c.s > c.road.len - 2) {
        // Turn around smoothly or recycle onto a road near the player
        if (Math.hypot(c.x - px, c.z - pz) > 220) {
          spawnTrafficCar(c, px, pz, ++trafficRespawnIdx * 11 + i);
        } else if (!c.road.oneway) {
          c.dir = -c.dir;
          c.s = Math.max(2, Math.min(c.road.len - 2, c.s));
        } else {
          c.s = 2;
        }
      }
      const pC = sampleRoad(c.road, c.s);
      const pF = sampleRoad(c.road, c.s + c.dir * 2.4);
      const pR = sampleRoad(c.road, c.s - c.dir * 2.4);
      const dx = pF.x - pR.x, dz = pF.z - pR.z, dl = Math.hypot(dx, dz) || 1;
      // UK drive on the LEFT: left of forward (dx, dz) in XZ (+X east, -Z north) is (dz/dl, -dx/dl)
      const laneOff = c.road.oneway ? 0 : (c.road.cls >= 3 ? 1.65 : 1.35);
      const lx = (dz / dl) * laneOff, lz = (-dx / dl) * laneOff;
      const wx = pC.x + lx, wz = pC.z + lz;
      c.x = wx; c.z = wz;
      const distP = Math.hypot(wx - px, wz - pz);
      if (distP > 290) {
        spawnTrafficCar(c, px, pz, ++trafficRespawnIdx * 13 + i);
        continue;
      }
      const yF = roadYCar(pF.x + lx, pF.z + lz);
      const yR = roadYCar(pR.x + lx, pR.z + lz);
      const yC = roadYCar(wx, wz);
      const tY = Math.max(yC, (yF + yR) * 0.5);
      const tYaw = Math.atan2(dx, dz);
      const tPitch = Math.max(-0.22, Math.min(0.22, -Math.atan2(yF - yR, 4.8)));
      if (c.smYaw == null) { c.smYaw = tYaw; c.smPitch = tPitch; c.smY = tY; }
      else {
        let dy = tYaw - c.smYaw;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        c.smYaw += dy * kYaw;
        c.smPitch += (tPitch - c.smPitch) * kYaw;
        c.smY += (tY - c.smY) * kY;
      }
      c.mesh.position.set(wx, c.smY, wz);
      c.mesh.rotation.order = 'YXZ';
      c.mesh.rotation.y = c.smYaw;
      c.mesh.rotation.x = c.smPitch;
    }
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

  // 6 genuinely distinct CC0 Quaternius rigged character body models (shared CharacterArmature skeleton)
  // woman-casual.glb carries the 5 pruned animation clips (Walk, Idle, Idle_Neutral, Interact, Wave) shared across all 6.
  const NPC_MODEL_URLS = {
    'woman-casual': '/assets/models/v188/npc/woman-casual.glb?v=188f',
    'man-casual':   '/assets/models/v188/npc/man-casual.glb?v=188f',
    'man-casual2':  '/assets/models/v188/npc/man-casual2.glb?v=188f',
    'man-suit':     '/assets/models/v188/npc/man-suit.glb?v=188f',
    'man-worker':   '/assets/models/v188/npc/man-worker.glb?v=188f',
    'woman-formal': '/assets/models/v188/npc/woman-formal.glb?v=188f',
  };
  const npcModels = {};
  let sharedClips = null;
  /* v195h: pose-copy retarget (replaces the v193 change-from-rest retarget).
     The donor rig woman-casual rests with its arms down, but man-casual, man-casual2, man-suit, man-worker and
     woman-formal rest in a T-pose, so laying the donor's change-from-rest onto their rest pose left their arms
     straight out sideways. Both rigs share the same bone axes (+Y along each bone), so instead every target bone
     takes the donor bone's orientation in model space at the same moment: limbs point exactly where the donor's do. */
  let retargetSrc = null;
  const retargetCache = new Map();
  function makeRetargetSource(scene) {
    const src = SkeletonUtils.clone(scene);
    const mixer = new T.AnimationMixer(src);
    const by = new Map();
    src.traverse(o => { if (o.name && !by.has(o.name)) by.set(o.name, o); });
    const rest = [];
    src.traverse(o => rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]));
    return { src, mixer, by, rest };
  }
  function retargetAlias(by, n) {
    if (by.has(n)) return n;
    if (n.startsWith('Hand') && by.has('Wrist' + n.slice(4))) return 'Wrist' + n.slice(4);
    if (n.startsWith('Wrist') && by.has('Hand' + n.slice(4))) return 'Hand' + n.slice(4);
    return null;
  }
  function retargetClip(clip, tgtScene, modelKey) {
    const R = retargetSrc;
    const tgt = SkeletonUtils.clone(tgtScene);
    tgt.position.set(0, 0, 0); tgt.quaternion.identity(); tgt.scale.set(1, 1, 1);
    const pairs = [];
    tgt.traverse(o => { if (!o.isBone || !o.name) return; const a = retargetAlias(R.by, o.name); if (a) pairs.push([o, R.by.get(a)]); });
    const times = new Set();
    for (const tr of clip.tracks) for (const t of tr.times) times.add(+t.toFixed(5));
    const ts = Array.from(times).sort((a, b) => a - b);
    const out = new Map(pairs.map(([o]) => [o, new Float32Array(ts.length * 4)]));
    R.mixer.stopAllAction();
    const act = R.mixer.clipAction(clip); act.reset().play();
    const pw = new T.Quaternion(), sw = new T.Quaternion(), lq = new T.Quaternion();
    ts.forEach((t, i) => {
      for (const [o, p, q, sc] of R.rest) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(sc); }
      R.mixer.setTime(t); R.src.updateMatrixWorld(true);
      tgt.updateMatrixWorld(true);
      for (const [o, s] of pairs) {
        s.getWorldQuaternion(sw);
        if (o.parent) o.parent.getWorldQuaternion(pw); else pw.identity();
        lq.copy(pw).invert().multiply(sw).normalize();
        o.quaternion.copy(lq);
        o.updateMatrixWorld(true);
        const arr = out.get(o), k = i * 4;
        // keep quaternion signs continuous so interpolation never takes the long way round
        if (i > 0 && arr[k - 4] * lq.x + arr[k - 3] * lq.y + arr[k - 2] * lq.z + arr[k - 1] * lq.w < 0) lq.set(-lq.x, -lq.y, -lq.z, -lq.w);
        arr[k] = lq.x; arr[k + 1] = lq.y; arr[k + 2] = lq.z; arr[k + 3] = lq.w;
      }
    });
    act.stop();
    const tracks = pairs.map(([o]) => new T.QuaternionKeyframeTrack(o.name + '.quaternion', ts.slice(), out.get(o)));
    return new T.AnimationClip(clip.name + '_' + modelKey, clip.duration, tracks);
  }
  const animWalkers = [];
  let walkersPlanned = false;
  info.walkerModels = {};

  // Diverse everyday British coastal archetypes: men, women, older people, varied builds/heights, kids with adults.
  // No tattoos, no real people's likenesses; all clothed with varied natural skin, hair & clothing tones.
  const SKIN_TONES = [0xf2c9a5, 0xe8b992, 0xdba57e, 0xc98f65, 0x9c6644, 0x734832];
  const HAIR_TONES = [0x1c1714, 0x3b281c, 0x5c3c24, 0x8b6239, 0xb88b4a, 0x7a3b22];
  const ELDER_HAIR = [0xd4d7dc, 0xbec3ca, 0xe5e7eb, 0xa8aeb6];
  const TOP_TONES  = [0x243b55, 0x3d4f3d, 0x6b2d38, 0x2e3338, 0x52453a, 0x3b5978, 0x7a5c3a, 0x4b3b5a, 0x2d5a52, 0x8f7e6a];
  const BOT_TONES  = [0x1f2630, 0x2b3440, 0x3b3530, 0x25282c, 0x3d4856, 0x4a433b];
  const KID_TOPS   = [0xc94a38, 0x2e7bb5, 0xd99b26, 0x3c8f63, 0x7e4fa3];

  const ARCHETYPES = [
    { key: 'man-casual',   group: 'man',   h: [1.74, 1.86], sx: [0.96, 1.10], sz: [0.96, 1.08], elder: false },
    { key: 'woman-casual', group: 'woman', h: [1.60, 1.72], sx: [0.92, 1.04], sz: [0.92, 1.04], elder: false },
    { key: 'man-casual2',  group: 'man',   h: [1.72, 1.84], sx: [0.98, 1.12], sz: [0.96, 1.10], elder: false },
    { key: 'woman-formal', group: 'woman', h: [1.58, 1.71], sx: [0.92, 1.06], sz: [0.92, 1.04], elder: false },
    { key: 'man-suit',     group: 'man',   h: [1.75, 1.87], sx: [0.96, 1.06], sz: [0.96, 1.05], elder: false },
    { key: 'man-worker',   group: 'man',   h: [1.73, 1.85], sx: [1.02, 1.14], sz: [1.00, 1.10], elder: false },
    { key: 'woman-formal', group: 'elder', h: [1.56, 1.65], sx: [0.96, 1.06], sz: [0.96, 1.06], elder: true  },
    { key: 'man-casual2',  group: 'elder', h: [1.66, 1.76], sx: [0.98, 1.10], sz: [0.98, 1.08], elder: true  },
    { key: 'woman-casual', group: 'elder', h: [1.57, 1.66], sx: [0.94, 1.05], sz: [0.94, 1.04], elder: true  },
    { key: 'man-suit',     group: 'elder', h: [1.68, 1.78], sx: [0.98, 1.08], sz: [0.98, 1.06], elder: true  },
  ];

  // District seed points, NOT paths. Every actual route is selected from current OSM
  // pedestrian/pavement data and checked against geometry. The first 16 already span town.
  const DISTRICT_SEEDS = [
    [-500,450], [30,510], [-880,430], [-70,-1080], // market, seafront, hall quay, south beach
    [-550,-2585], [-1480,-3230], [-1550,-2350], [-750,900], // Gorleston, Magdalen, Beccles, Northgate
    [26,415], [-128,2490], [-800,2836], [165,2650], // promenade, Newtown, Bure Park, North Drive
    [-340,-2220], [-1600,-580], [-480,4600], [-675,-3000], // South Denes, Gapton, north, Lowestoft Rd
    [-86,2404], [-218,2570], [-910,850], [-830,310], // youth centre, Beatty, north/south quay
    [-430,386], [-60,-560], [-450,-3210], [-780,-1585],
    [-1300,-2810], [-520,1650], [112,2123], [-870,-1935], [-100,740], [-42,2270]
  ];

  // Dedicated chatting pairs (e, n, facing angle) & phone idlers
  const CHAT_PAIRS = [
    [-500, 446, 0.3], [-440, 386.6, 0.8], [26.5, 415, 1.4], [-86, 2404, 0.5]
  ];
  const PHONE_IDLERS = [
    [-503, 456, 1.2], [27.0, 450, -1.3], [-131, 2472, 0.4], [-789, 2838, 0.1]
  ];

  const phoneMatShared = new T.MeshStandardMaterial({ color: 0x15181c, roughness: 0.35, metalness: 0.5 });
  const phoneGeoShared = new T.BoxGeometry(0.075, 0.15, 0.015);

  function hashFrac(seed) {
    const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function tintNpcMaterial(mat, idx, arch, isKid) {
    const m = mat.clone();
    const nm = (m.name || '').toLowerCase();
    const skinHex = SKIN_TONES[idx % SKIN_TONES.length];
    const hairHex = arch.elder
      ? ELDER_HAIR[idx % ELDER_HAIR.length]
      : HAIR_TONES[(idx * 3 + 1) % HAIR_TONES.length];
    const topHex = isKid
      ? KID_TOPS[idx % KID_TOPS.length]
      : TOP_TONES[(idx * 5 + 2) % TOP_TONES.length];
    const botHex = BOT_TONES[(idx * 7 + 1) % BOT_TONES.length];

    if (/skin_darker/.test(nm)) {
      m.color.setHex(skinHex).multiplyScalar(0.84);
    } else if (/skin/.test(nm)) {
      m.color.setHex(skinHex);
    } else if (/hair|eyebrow|moustache/.test(nm)) {
      m.color.setHex(hairHex);
    } else if (/eye/.test(nm)) {
      // keep eyes clean
    } else if (/worker_vest|worker_yellow/.test(nm)) {
      m.color.setHex((idx % 2 === 0) ? 0xd9c726 : 0xd96b20);
    } else if (/purple|orange|limegreen|red_dark|red|suit|lightbrown/.test(nm)) {
      m.color.setHex(topHex);
    } else if (/lightblue|grey|brown/.test(nm)) {
      m.color.setHex(botHex);
    } else if (/tie|gold/.test(nm)) {
      m.color.setHex(TOP_TONES[(idx * 3 + 4) % TOP_TONES.length]);
    }
    /* v188f: prevent flat black silhouette NPCs */
    if (m.color && (m.color.r + m.color.g + m.color.b) < 0.22 && !/eye|shoe|boot/i.test(nm)) {
      m.color.setHex(TOP_TONES[(idx * 3 + 1) % TOP_TONES.length]);
    }
    m.roughness = Math.max(0.72, m.roughness != null ? m.roughness : 0.82);
    m.metalness = 0.02;
    m.envMapIntensity = 0.35;
    return m;
  }

  function attachModelToWalker(w, modelKey) {
    const entry = npcModels[modelKey];
    if (!entry || !sharedClips) return;
    if (w.obj) {
      walkGrp.remove(w.obj);
      w.obj = null;
    }
    const clone = SkeletonUtils.clone(entry.scene);
    const matCache = new Map();
    clone.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = false;
        o.castShadow = !phone;
        o.receiveShadow = true;
        if (Array.isArray(o.material)) {
          o.material = o.material.map(mm => {
            if (!matCache.has(mm)) matCache.set(mm, tintNpcMaterial(mm, w.idx, w.arch, w.isKid));
            return matCache.get(mm);
          });
        } else if (o.material) {
          if (!matCache.has(o.material)) matCache.set(o.material, tintNpcMaterial(o.material, w.idx, w.arch, w.isKid));
          o.material = matCache.get(o.material);
        }
      }
    });

    const f1 = hashFrac(w.idx * 1.7 + 3);
    const targetH = w.isKid
      ? (1.15 + f1 * 0.10)
      : Math.max(1.62, Math.min(1.88, w.arch.h[0] + f1 * (w.arch.h[1] - w.arch.h[0])));
    const baseS = targetH / (entry.refH || 1.8);
    /* v188f: strictly uniform scale — zero stretching or thinning */
    clone.scale.setScalar(baseS);

    const bones = {};
    clone.traverse((o) => {
      if (o.isBone && /^(Head|Neck|UpperArm\.R|LowerArm\.R|Wrist\.R|Hand\.R|UpperArm\.L|LowerArm\.L)$/.test(o.name)) {
        bones[o.name] = o;
      }
    });

    const nodeNames = new Set();
    clone.traverse(o => { if (o.name) nodeNames.add(o.name); });
    const fitClip = (clip) => {
      if (!clip) return clip;
      const cacheKey = clip.name + '|' + modelKey;
      if (retargetCache.has(cacheKey)) return retargetCache.get(cacheKey);
      /* v195h: copy the donor pose onto this body (see retargetClip) so every model walks, idles, chats and
         stands with arms hanging and swinging naturally, never stuck out sideways. */
      if (modelKey === 'woman-casual' || !retargetSrc) {
        const cTr = clip.tracks.filter(tr => tr.name.endsWith('.quaternion')).map(tr => tr.clone());
        const out = new T.AnimationClip(clip.name + '_' + modelKey, clip.duration, cTr);
        retargetCache.set(cacheKey, out);
        return out;
      }
      const out = retargetClip(clip, entry.scene, modelKey);
      retargetCache.set(cacheKey, out);
      return out;
    };
    const mixer = new T.AnimationMixer(clone);
    const walkAct = mixer.clipAction(fitClip(sharedClips.walk));
    const idleAct = mixer.clipAction(fitClip((w.arch.elder || w.idx % 2 === 0) ? sharedClips.idleNeutral : sharedClips.idle));
    const chatAct = mixer.clipAction(fitClip((w.idx % 2 === 0 && sharedClips.interact) ? sharedClips.interact : sharedClips.idle));

    /* v190: match walk animation cadence to ground speed (w.sp) so feet never slide */
    const baseSp = w.sp || (w.isKid ? 0.95 : 1.15);
    const pace = w.isKid ? Math.max(0.85, Math.min(1.45, baseSp / 0.85)) : Math.max(0.65, Math.min(1.35, baseSp / 1.20));
    walkAct.timeScale = pace;
    w.poseW = (w.kind === 'phone' || w.kind === 'chat') ? 1 : 0;
    walkAct.time = (w.idx * 0.47) % (sharedClips.walk.duration || 1);
    idleAct.time = (w.idx * 0.61) % (sharedClips.idle.duration || 1);
    chatAct.timeScale = 0.85;

    if (w.kind === 'phone') {
      idleAct.play();
      const hand = bones['Wrist.R'] || bones['Hand.R'] || bones['LowerArm.R'];
      if (hand) {
        const phMesh = new T.Mesh(phoneGeoShared, phoneMatShared);
        phMesh.position.set(0.02, 0.06, 0.03);
        hand.add(phMesh);
      }
    } else if (w.kind === 'chat') {
      chatAct.play();
    } else if (w.state === 'walk') {
      walkAct.play();
    } else {
      idleAct.play();
    }

    w.obj = clone;
    w.mixer = mixer;
    w.walkAct = walkAct;
    w.idleAct = idleAct;
    w.chatAct = chatAct;
    w.bones = bones;
    w.loadedModel = modelKey;
    const initY = w.fixY != null ? w.fixY : gAt(w.ax, w.az);
    clone.position.set(w.ax, initY, w.az);
    clone.rotation.y = w.yaw || 0;
    clone.visible = false; // only show after a valid pedestrian placement
    mixer.update(0.016);
    walkGrp.add(clone);
  }

  function planWalkers() {
    if (walkersPlanned) return;
    walkersPlanned = true;

    const totalWalkers = phone ? 16 : LITE ? 22 : 30;
    let idx = 0;

    // 1. Pavement walkers across diverse adult & older archetypes
    const walkCount = Math.min(totalWalkers, DISTRICT_SEEDS.length);
    for (let i = 0; i < walkCount; i++) {
      const [ae, an] = DISTRICT_SEEDS[i];
      const [ax, az] = W(ae, an);
      const [bx, bz] = [ax,az];
      const arch = ARCHETYPES[idx % ARCHETYPES.length];
      const baseSp = arch.elder ? (0.72 + (i % 3) * 0.06) : (0.98 + (i % 5) * 0.10);
      const adult = {
        idx: idx++,
        kind: 'walk', state: 'walk', stateT: 9.0 + (i % 7) * 2.5,
        arch, targetModel: arch.key, isKid: false,
        obj: null, mixer: null, walkAct: null, idleAct: null, chatAct: null, bones: {},
        ax, az, bx, bz, fixY: null, home: [(ax+bx)/2,(az+bz)/2], needsRoute: true,
        t: (i * 0.23) % 1, dir: i % 2 ? 1 : -1,
        sp: baseSp, ph: i * 1.9
      };
      animWalkers.push(adult);

      // Pair 3 kids walking beside adults (Market Gates i=0, Seafront Promenade i=8, Newtown/Bure Park i=16)
      if (i === 0 || i === 8 || i === 16) {
        const kidKey = (i % 2 === 0) ? 'man-casual' : 'woman-casual';
        const kidArch = { key: kidKey, group: 'kid', h: [1.14, 1.24], sx: [1.0, 1.04], sz: [1.0, 1.04], elder: false };
        animWalkers.push({
          idx: idx++,
          kind: 'kid', parent: adult, sideOff: (i === 8 ? 0.72 : -0.72), backOff: 0.28,
          state: 'walk', stateT: 99,
          arch: kidArch, targetModel: kidKey, isKid: true,
          obj: null, mixer: null, walkAct: null, idleAct: null, chatAct: null, bones: {},
          ax, az, bx, bz, fixY: null,
          t: adult.t, dir: adult.dir, sp: adult.sp, ph: idx * 2.3
        });
      }
    }

    // 2. Chatting pairs (men, women & older people facing each other)
    const chatCount = phone ? 2 : CHAT_PAIRS.length;
    for (let k = 0; k < chatCount; k++) {
      const [ce, cn, ang] = CHAT_PAIRS[k];
      for (let side = 0; side < 2; side++) {
        const off = side === 0 ? -0.58 : 0.58;
        const [wx, wz] = W(ce + Math.cos(ang) * off, cn + Math.sin(ang) * off);
        const yaw = Math.atan2(-Math.cos(ang) * off, Math.sin(ang) * off);
        const arch = ARCHETYPES[(idx + side * 3) % ARCHETYPES.length];
        animWalkers.push({
          idx: idx++,
          kind: 'chat', state: 'chat', stateT: 0,
          arch, targetModel: arch.key, isKid: false,
          obj: null, mixer: null, walkAct: null, idleAct: null, chatAct: null, bones: {},
          ax: wx, az: wz, bx: wx, bz: wz, fixY: null, t: 0, dir: 1, sp: 0, yaw, ph: idx * 1.3
        });
      }
    }

    // 3. On-the-phone idlers
    const phoneCount = phone ? 2 : PHONE_IDLERS.length;
    for (let k = 0; k < phoneCount; k++) {
      const [pe, pn, yaw] = PHONE_IDLERS[k];
      const [wx, wz] = W(pe, pn);
      const arch = ARCHETYPES[(idx + 2) % ARCHETYPES.length];
      animWalkers.push({
        idx: idx++,
        kind: 'phone', state: 'phone', stateT: 0,
        arch, targetModel: arch.key, isKid: false,
        obj: null, mixer: null, walkAct: null, idleAct: null, chatAct: null, bones: {},
        ax: wx, az: wz, bx: wx, bz: wz, fixY: null, t: 0, dir: 1, sp: 0, yaw, ph: idx * 2.1
      });
    }
    // 4. v193: Player-proximity pavement walker pool (recycled near player so town always feels alive without spawning hundreds)
    const roamCount = phone ? 3 : LITE ? 4 : 6;
    for (let r = 0; r < roamCount; r++) {
      const arch = ARCHETYPES[(idx + r) % ARCHETYPES.length];
      const baseSp = arch.elder ? (0.76 + (r % 3) * 0.06) : (1.02 + (r % 5) * 0.09);
      animWalkers.push({
        idx: idx++,
        kind: 'walk', roam: true, state: 'walk', stateT: 11.0 + (r % 6) * 2.4,
        arch, targetModel: arch.key, isKid: false,
        obj: null, mixer: null, walkAct: null, idleAct: null, chatAct: null, bones: {},
        ax: 0, az: 0, bx: 0, bz: 0, fixY: null,
        t: (r * 0.19) % 1, dir: r % 2 ? 1 : -1,
        sp: baseSp, ph: r * 2.7, needsRecycle: true
      });
    }
    info.walkers = animWalkers.length;
  }

  function registerNpcModel(key, gl) {
    gl.scene.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(gl.scene);
    let refH = box.max.y - box.min.y;
    if (!(refH > 0.3 && refH < 5.0)) refH = 1.8;
    npcModels[key] = { scene: gl.scene, refH };
    info.walkerModels[key] = true;

    if (key === 'woman-casual' && !retargetSrc) retargetSrc = makeRetargetSource(gl.scene);
    if (!sharedClips && gl.animations && gl.animations.length) {
      const byName = (n) => gl.animations.find(a => a.name === n);
      sharedClips = {
        walk: byName('Walk') || gl.animations[0],
        idle: byName('Idle') || byName('Idle_Neutral') || gl.animations[0],
        idleNeutral: byName('Idle_Neutral') || byName('Idle') || gl.animations[0],
        interact: byName('Interact') || byName('Wave') || byName('Idle') || gl.animations[0],
      };
    }

    planWalkers();
    for (const w of animWalkers) {
      if (w.targetModel === key && w.loadedModel !== key) {
        attachModelToWalker(w, key);
      } else if (!w.obj && key === 'woman-casual') {
        attachModelToWalker(w, key);
      }
    }
  }

  // Load animation donor first (woman-casual), then lazy-load the other 5 distinct body models staggered
  gltfLoader.load(NPC_MODEL_URLS['woman-casual'], (gl) => {
    registerNpcModel('woman-casual', gl);
    const rest = ['man-casual', 'man-casual2', 'man-suit', 'man-worker', 'woman-formal'];
    rest.forEach((key, idx) => {
      setTimeout(() => {
        gltfLoader.load(NPC_MODEL_URLS[key], (g2) => {
          registerNpcModel(key, g2);
        }, undefined, (e) => {
          info.errs.push('npc-' + key + ': ' + ((e && e.message) || e));
        });
      }, 150 + idx * 220);
    });
  }, undefined, (e) => {
    info.errs.push('npc-donor: ' + ((e && e.message) || e));
  });

  let walkClock = 0;

  let pedestrianNet = null, routeClaims = new Set();
  const crowdNear = (x,z,w,d=.8) => animWalkers.some(q=>q!==w && q.obj && q.placed &&
    Math.hypot(q.obj.position.x-x,q.obj.position.z-z)<d);
  function pedestrianBlocked(x,z,r) {
    if (fx.waterHit?.(x,-z)) return true;
    // Use actor ground height, not the PLAYER's global foot height (inside/ride positions differ).
    if (!fx.COL || !fx.inPoly) return window.__collide?.(x,z,r,true) ?? true;
    const n=-z, y=gAt(x,z), c=fx.COLC||32, gx=Math.floor(x/c), gz=Math.floor(n/c);
    for(let ix=gx-1;ix<=gx+1;ix++)for(let iz=gz-1;iz<=gz+1;iz++)
      for(const b of fx.COL.get(ix+':'+iz)||[]){
        if(b.ylo!=null&&(y+.3<b.ylo||y-.3>b.yhi))continue;
        if(x<b.x0-r||x>b.x1+r||n<b.y0-r||n>b.y1+r)continue;
        if(fx.inPoly(b.p,x,n))return true;
        for(let i=0;i<8;i++)if(fx.inPoly(b.p,x+Math.cos(i*Math.PI/4)*r,n+Math.sin(i*Math.PI/4)*r))return true;
      }
    return false;
  }
  function preparePedestrians(){
    if(pedestrianNet)return true;
    if(!fx.v121Data?.roads||fx.geo?.done===false||!fx.COL||!fx.inPoly)return false;
    // Normal production loads have no window.__ieFx debug export. Use the actual fx input.
    pedestrianNet=createPedestrianNetwork(fx.v121Data.roads,W,pedestrianBlocked,gAt);
    info.pedestrianRoutes=pedestrianNet.routes.length;
    return true;
  }
  function assignRoute(w,px,pz){
    const home=w.roam?[px,pz]:w.home;
    const view=w.roam&&CAM?CAM.getWorldDirection(new T.Vector3()):null;
    const occupied=p=>{if(crowdNear(...p,w,5))return true;if(!view)return false;const dx=p[0]-px,dz=p[1]-pz,L=Math.hypot(dx,dz)||1;return (dx*view.x+dz*view.z)/L>.3;};
    const next=pedestrianNet.choose(home,w.idx,routeClaims,occupied,!!w.roam);
    if(!next)return false;
    if(w.route)routeClaims.delete(w.route.id);
    routeClaims.add(next.id);w.route=next;w.needsRoute=false;w.needsRecycle=false;
    w.ax=next.a[0];w.az=next.a[1];w.bx=next.b[0];w.bz=next.b[1];
    w.placed=false;w.curYaw=null;w.t=.18+hashFrac(w.idx+7)*.64;w.dir=w.idx%2?1:-1;
    return true;
  }

  function stepWalkers(dt) {
    if (!animWalkers.length) return;
    const lvl = gfx();
    const show = lvl !== 'neon';
    walkGrp.visible = show;
    if (!show) return;
    if(!preparePedestrians()){ for(const w of animWalkers)if(w.obj)w.obj.visible=false;return; }
    const px = P && P.pos ? P.pos.x : 0;
    const pz = P && P.pos ? P.pos.z : 0;
    const dStep = Math.min(dt, 0.05);
    walkClock += dStep;
    let assignments=0, active=0;

    for (let i = 0; i < animWalkers.length; i++) {
      const w = animWalkers[i];
      if (!w.obj) continue;
      let x = w.ax, z = w.az, yaw = w.yaw || 0;
      if (w.kind === 'walk') {
        const far=w.roam&&w.route&&Math.hypot(w.obj.position.x-px,w.obj.position.z-pz)>240;
        if(!w.route || far){
          if(assignments<3 && walkClock>=(w.nextRouteTry||0)){
            assignments++;w.nextRouteTry=walkClock+2+hashFrac(w.idx);
            assignRoute(w,px,pz);
          }
          if(!w.route){w.placed=false;w.obj.visible=false;continue;}
        }
        w.stateT -= dStep;
        if (w.stateT <= 0) {
          if (w.state === 'walk') {
            w.state = (i % 3 === 0) ? 'idle_phone' : 'idle_stand';
            w.stateT = 4.0 + (i % 4) * 1.4;
            w.idleAct.reset().setEffectiveWeight(1).play();
            w.walkAct.crossFadeTo(w.idleAct, 0.4, false);
          } else {
            w.state = 'walk';
            w.stateT = 10.0 + (i % 6) * 3.0;
            w.walkAct.reset().setEffectiveWeight(1).play();
            w.idleAct.crossFadeTo(w.walkAct, 0.4, false);
          }
        }
        let oldT=w.t;
        let pose=routePose(w.route.points,w.t,w.dir);
        if(w.state==='walk'){
          w.t += w.dir*w.sp*dStep/pose.length;
          if(w.t>=1 || w.t<=0){
            const end=w.t>=1?w.route.points.at(-1):w.route.points[0];
            // Move to the endpoint first; any continuation begins exactly there.
            w.t=w.t>=1?1:0;
            if(oldT===w.t){
              const next=pedestrianNet.onward(end,w.route.id,w.idx,routeClaims);
              if(next){routeClaims.delete(w.route.id);routeClaims.add(next.id);w.route=next;w.t=oldT=0;w.dir=1;}
              else w.dir=-w.dir;
            }
          }
        }
        pose=routePose(w.route.points,w.t,w.dir);
        if(w.placed&&crowdNear(pose.x,pose.z,w,.72)){
          w.t=oldT;pose=routePose(w.route.points,w.t,w.dir);
          if(w.state==='walk'){w.state='idle_stand';w.stateT=.6+hashFrac(w.idx)*.6;w.idleAct.reset().setEffectiveWeight(1).play();w.walkAct.crossFadeTo(w.idleAct,.2,false);}
        }
        x=pose.x;z=pose.z;
        const targetYaw=pose.yaw;
        if (w.curYaw == null) w.curYaw = targetYaw;
        else {
          let dy = targetYaw - w.curYaw;
          dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          w.curYaw += dy * (1 - Math.exp(-dStep * 6.5));
        }
        yaw = w.curYaw;
        w.curX = x; w.curZ = z;
      } else if (w.kind === 'kid' && w.parent) {
        const p = w.parent;
        if(!p.route || !p.placed){w.placed=false;w.obj.visible=false;continue;}
        yaw = p.curYaw || 0;
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        const rx = fz, rz = -fx;
        x = (p.curX != null ? p.curX : p.ax) + rx * w.sideOff - fx * w.backOff;
        z = (p.curZ != null ? p.curZ : p.az) + rz * w.sideOff - fz * w.backOff;
        if(!pedestrianNet.safe([x,z])||crowdNear(x,z,w,.48)){
          x=p.curX-fx*.85;z=p.curZ-fz*.85;
        }
        const wantWalk = p.state === 'walk';
        if (wantWalk && w.state !== 'walk') {
          w.state = 'walk';
          w.idleAct.fadeOut(0.3);
          w.walkAct.reset().fadeIn(0.3).play();
        } else if (!wantWalk && w.state === 'walk') {
          w.state = 'idle_stand';
          w.walkAct.fadeOut(0.3);
          w.idleAct.reset().fadeIn(0.3).play();
        }
      }
      const dist = Math.hypot(x - px, z - pz);
      // Never spawn or step onto an invalid path. No snap-to-nearest-road artefact.
      if(!pedestrianNet.safe([x,z]) || (!w.placed && crowdNear(x,z,w,.65))){
        if(w.kind==='walk'&&w.route){routeClaims.delete(w.route.id);w.route=null;}
        w.placed=false;w.obj.visible=false;continue;
      }
      w.placed=true;w.obj.visible = dist <= (phone?180:320);active++;
      const y = gAt(x,z);
      w.obj.position.set(x, y, z);
      w.obj.rotation.y = yaw;
      if (!w.obj.visible) continue;
      w.mixer.update(dStep);

      // Subtle natural head turns & idle/phone/chat poses applied after mixer update
      const head = w.bones['Head'] || w.bones['Neck'];
      const uArmR = w.bones['UpperArm.R'];
      const fArmR = w.bones['LowerArm.R'];
      if (head) {
        if (w.state === 'chat') {
          head.rotation.x += Math.sin(walkClock * 2.4 + w.ph) * 0.12;
          head.rotation.y += Math.sin(walkClock * 0.9 + w.ph) * 0.14;
        } else if (w.state === 'phone' || w.state === 'idle_phone') {
          head.rotation.x += 0.20;
          head.rotation.z += -0.06;
        } else {
          head.rotation.y += Math.sin(walkClock * 0.65 + w.ph) * 0.18;
          head.rotation.x += Math.sin(walkClock * 0.4 + w.ph * 1.7) * 0.04;
        }
      }
      /* v190: smoothly damped anatomical arm pose so limbs never snap or clip into torso */
      const wantPose = (w.state === 'phone' || w.state === 'idle_phone' || w.state === 'chat') ? 1 : 0;
      w.poseW = (w.poseW || 0) + (wantPose - (w.poseW || 0)) * (1 - Math.exp(-dStep * 5.0));
      if (uArmR && fArmR && w.poseW > 0.01) {
        if (w.state === 'phone' || w.state === 'idle_phone') {
          uArmR.rotation.x += -0.52 * w.poseW;
          fArmR.rotation.x += -0.72 * w.poseW;
        } else if (w.state === 'chat') {
          const gest = Math.max(0, Math.sin(walkClock * 1.7 + w.ph)) * w.poseW;
          uArmR.rotation.x += -0.28 * gest;
          fArmR.rotation.x += -0.40 * gest;
        }
      }
    }
    info.pedestrianActive=active;info.pedestrianClaimedRoutes=routeClaims.size;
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
    if (el && !/v199b-preview/.test(el.textContent || '')) {
      el.textContent = (el.textContent || '').replace(/v(18[78]b?|190|195[a-z]?|196[a-z]?|197|198[a-z]?(?:-preview)?|199[a-z]?(?:-preview)?)/i, 'v199b-preview') || 'v199b-preview';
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
    const c = document.createElement('canvas'); c.width = 1024; c.height = 620; const g = c.getContext('2d');
    g.fillStyle = '#8d7a55'; g.fillRect(0, 0, 1024, 620);
    g.fillStyle = '#b59a63'; g.fillRect(22, 22, 980, 576);
    g.strokeStyle = '#5e4d30'; g.lineWidth = 12; g.strokeRect(30, 30, 964, 560);
    g.fillStyle = '#2a2114'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 108px Georgia, "Times New Roman", serif'; g.fillText("The Evans'tree", 512, 230, 900);
    g.font = 'italic 72px Georgia, "Times New Roman", serif'; g.fillText('Where everything comes to mind', 512, 400, 900);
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
    const foot = new T.Mesh(new T.BoxGeometry(1.35, 0.16, 0.78), stoneDark); foot.position.y = 0.07; pq.add(foot);
    const post = new T.Mesh(new T.BoxGeometry(0.34, 0.78, 0.26), stone); post.position.set(0, 0.14 + 0.39, -0.1); pq.add(post);
    const head = new T.Group(); head.position.set(0, 1.02, 0); head.rotation.x = -0.5; pq.add(head);
    const frame = new T.Mesh(new T.BoxGeometry(2.05, 1.26, 0.08), stone); head.add(frame);
    const face = new T.Mesh(new T.PlaneGeometry(1.88, 1.12), new T.MeshStandardMaterial({ map: etPlaqueTexture(), roughness: 0.55, metalness: 0.25 }));
    face.position.z = 0.048; head.add(face);
    for (const [bx, by] of [[-0.88, 0.48], [0.88, 0.48], [-0.88, -0.48], [0.88, -0.48]]) { const bolt = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.012, 8), new T.MeshStandardMaterial({ color: 0x3a3326, metalness: 0.6, roughness: 0.4 })); bolt.rotation.x = Math.PI / 2; bolt.position.set(bx, by, 0.04); head.add(bolt); }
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


  function addEvansBlossom() {
    if (!et.sway || et.blossom) return;
    const g = new T.Group(); g.name = 'evanstree-blossom';
    const geo = new T.SphereGeometry(0.22, 5, 4);
    const pink = new T.MeshBasicMaterial({ color: 0xf3a0bc });
    const white = new T.MeshBasicMaterial({ color: 0xfff4f7 });
    const N = 420;
    const pinkMesh = new T.InstancedMesh(geo, pink, N);
    const whiteMesh = new T.InstancedMesh(geo, white, N);
    pinkMesh.name = 'evanstree-blossom-pink'; whiteMesh.name = 'evanstree-blossom-white';
    pinkMesh.frustumCulled = false; whiteMesh.frustumCulled = false;
    const dummy = new T.Object3D();
    let ip = 0, iw = 0;
    for (let i = 0; i < N * 2; i++) {
      const a = i * 2.399963;
      const u = (i % 17) / 16;
      const rad = 0.8 + u * 10.2 + (i % 5) * 0.22;
      const y = 7.2 + ((i * 7) % 13) * 0.78 + Math.sin(i * 1.3) * 0.4;
      const sc = 1.05 + (i % 4) * 0.22;
      dummy.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.92);
      dummy.scale.set(sc * 1.25, sc * 0.85, sc * 1.15);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      if (i % 2 === 0) pinkMesh.setMatrixAt(ip++, dummy.matrix);
      else whiteMesh.setMatrixAt(iw++, dummy.matrix);
    }
    pinkMesh.count = ip; whiteMesh.count = iw;
    pinkMesh.instanceMatrix.needsUpdate = true; whiteMesh.instanceMatrix.needsUpdate = true;
    g.add(pinkMesh); g.add(whiteMesh);
    const flowerGeo = new T.SphereGeometry(0.12, 5, 4);
    const flowerMat = new T.MeshBasicMaterial({ color: 0xf0a0b8 });
    const flowers = new T.InstancedMesh(flowerGeo, flowerMat, 36);
    for (let i = 0; i < 36; i++) {
      const a = i * 2.399;
      const rad = 1.15 + (i % 6) * 0.32;
      dummy.position.set(Math.cos(a) * rad, 0.12, Math.sin(a) * rad);
      dummy.scale.set(1.15, 0.55, 1.15);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);
    }
    flowers.instanceMatrix.needsUpdate = true;
    g.add(flowers);
    const petalGeo = new T.PlaneGeometry(0.14, 0.09);
    const petalMat = new T.MeshBasicMaterial({ color: 0xf7c0d2, side: T.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false });
    const petals = [];
    for (let i = 0; i < 12; i++) {
      const m = new T.Mesh(petalGeo, petalMat);
      m.userData.ph = i * 0.7;
      m.userData.rad = 1.6 + (i % 5) * 0.75;
      m.userData.ang = i * 0.9;
      g.add(m); petals.push(m);
    }
    et.petals = petals;
    et.sway.add(g); et.blossom = g;
  }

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
          const k = 18.2 / h; // v190d: bigger Evans'tree, about 18 m tall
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
          et.loaded = true; removeEvansTreeFallback(); addEvansBlossom();
          info.evanstree = { loaded: true, height: 18.2, trunkOffset: [+cx.toFixed(2), +cz.toFixed(2)], scale: +k.toFixed(3), tries: et.tries };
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
  let cleanTimer = 0;
  function hideStrayBoards(dt) {
    if (window.__spawnGrid) window.__spawnGrid.visible = (gfx() === 'neon');
    cleanTimer += dt; if (cleanTimer < 1.2) return; cleanTimer = 0;
    const wp = new T.Vector3();
    S.traverse(o => {
      if (!(o.isMesh || o.isSprite) || !o.visible || o.userData.v188Keep) return;
      o.getWorldPosition(wp);
      const e = wp.x, n = -wp.z;
      if (e > -860 && e < -710 && n > 2780 && n < 2910 && wp.y > 4.2) {
        let anc = o; while (anc) { if (anc.name === 'evanstree') return; anc = anc.parent; }
        if (o.isSprite || (o.geometry && o.geometry.type === 'PlaneGeometry')) o.visible = false;
      }
      if (gfx() !== 'neon' && e > -180 && e < 180 && n < 60 && n > -650 && wp.y > 18 && wp.y < 80) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (m && m.transparent && m.opacity < 0.65 && o.geometry && o.geometry.type === 'PlaneGeometry') o.visible = false;
      }
    });
  }
  function updateEvansTree(dt) {
    hideStrayBoards(dt);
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
      if (et.petals) for (const p of et.petals) {
        const u = (etT * 0.18 + p.userData.ph) % 1;
        p.position.set(Math.cos(p.userData.ang + etT * 0.25) * p.userData.rad, 12.5 - u * 11.2, Math.sin(p.userData.ang + etT * 0.2) * p.userData.rad);
        p.rotation.set(etT + p.userData.ph, etT * 0.6, 0.4);
      }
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


  /* ---------------- 7. Ambient Sounds by Area (CC0 loops, HUD & Menu controls) ---------------- */
  const AMB_TRACKS = ['seafront', 'pleasure-beach', 'town-centre', 'river-quay', 'park-day', 'park-night', 'main-roads'];
  const amb = { started: false, els: {}, gains: {}, on: true, vol: 35 };
  try {
    const savedOn = localStorage.getItem('ie_amb_on');
    if (savedOn === '0' || savedOn === 'false') amb.on = false;
    const savedVol = localStorage.getItem('ie_amb_vol');
    if (savedVol !== null && !isNaN(+savedVol)) amb.vol = Math.max(0, Math.min(100, Math.round(+savedVol)));
  } catch (_) {}
  info.ambient = { started: false, top: 'none', on: amb.on, vol: amb.vol };

  function saveAmbPrefs() {
    try {
      localStorage.setItem('ie_amb_on', amb.on ? '1' : '0');
      localStorage.setItem('ie_amb_vol', String(amb.vol));
    } catch (_) {}
    info.ambient.on = amb.on;
    info.ambient.vol = amb.vol;
    syncAmbUI();
    if (amb.on && !amb.started) startAmbient();
    if (!amb.on) {
      for (const k of AMB_TRACKS) if (amb.els[k]) amb.els[k].volume = 0;
      info.ambient.top = 'off';
    }
  }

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
  const ambUnlock = () => { if (amb.on) startAmbient(); };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, ambUnlock, { once: true, passive: true }));

  const ambUiRefs = { btns: [], sliders: [], pcts: [] };
  function syncAmbUI() {
    const label = amb.on ? '🔊 Ambience' : '🔇 Ambience';
    ambUiRefs.btns.forEach(b => {
      b.textContent = label;
      b.setAttribute('aria-pressed', String(amb.on));
      b.classList.toggle('is-off', !amb.on);
    });
    ambUiRefs.sliders.forEach(s => {
      if (String(s.value) !== String(amb.vol)) s.value = String(amb.vol);
      s.disabled = !amb.on;
    });
    ambUiRefs.pcts.forEach(p => { p.textContent = amb.on ? (amb.vol + '%') : 'OFF'; });
  }

  function buildAmbControls() {
    if (document.getElementById('v188-amb-css')) return;
    const css = document.createElement('style');
    css.id = 'v188-amb-css';
    css.textContent = [
      '#v188-amb-hud{position:fixed;left:.6rem;top:6.35rem;z-index:55;display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:20px;background:#00120dd9;border:1px solid #00ff9d55;backdrop-filter:blur(8px);font:600 11px/1 ui-monospace,monospace;color:#dff;box-shadow:0 3px 12px #0006}',
      'body:not(.touch) #v188-amb-hud{display:none}',
      '#v188-amb-hud .amb-btn,#v188-amb-menu .amb-btn{display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:4px 10px;border-radius:14px;border:1px solid #00ff9d77;background:#00ff9d22;color:#b8ffe3;font:700 11px/1 ui-monospace,monospace;cursor:pointer;white-space:nowrap}',
      '#v188-amb-hud .amb-btn.is-off,#v188-amb-menu .amb-btn.is-off{background:#1a1f24;border-color:#5a6670;color:#9aa6b2}',
      '#v188-amb-hud .amb-rng,#v188-amb-menu .amb-rng{width:76px;accent-color:#00ff9d;cursor:pointer;height:20px}',
      '#v188-amb-hud .amb-pct,#v188-amb-menu .amb-pct{min-width:30px;text-align:right;font-size:10px;color:#8ad4b8}',
      'body.touch #v188-amb-hud{top:calc(env(safe-area-inset-top) + 3.15rem);left:calc(.5rem + env(safe-area-inset-left) + 10.6rem);padding:0 2px;min-height:44px;border-radius:22px;gap:4px}',
      'body.touch #v188-amb-hud .amb-btn{min-height:44px;min-width:44px;padding:0 12px;font-size:11px;border-radius:22px}',
      'body.touch #v188-amb-hud .amb-rng{width:54px}',
      'body.touch #v188-amb-hud .amb-pct{display:none}',
      '@media (max-width:420px){body.touch #v188-amb-hud .amb-rng{display:none}}',
      '#v188-amb-menu{flex:1 0 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;padding-top:6px;border-top:1px solid #00ff9d2a;font:600 11px/1.2 ui-monospace,monospace;color:#dff}',
      '#v188-amb-menu .amb-cap{flex:1 0 100%;letter-spacing:.12em;color:#00ff9d;font-size:.66rem}',
      '#v188-amb-menu .amb-btn{min-height:36px;padding:5px 12px}',
      '#v188-amb-menu .amb-rng{flex:1 1 90px;min-width:80px;height:26px}'
    ].join('\n');
    document.head.appendChild(css);

    function wireControls(root) {
      const btn = root.querySelector('.amb-btn');
      const rng = root.querySelector('.amb-rng');
      const pct = root.querySelector('.amb-pct');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        amb.on = !amb.on;
        saveAmbPrefs();
      });
      rng.addEventListener('input', (e) => {
        e.stopPropagation();
        amb.vol = Math.max(0, Math.min(100, Math.round(+rng.value || 0)));
        if (amb.vol > 0 && !amb.on) amb.on = true;
        saveAmbPrefs();
      });
      ['pointerdown', 'touchstart', 'click'].forEach(ev => root.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
      ambUiRefs.btns.push(btn);
      ambUiRefs.sliders.push(rng);
      ambUiRefs.pcts.push(pct);
    }

    const hud = document.createElement('div');
    hud.id = 'v188-amb-hud';
    hud.setAttribute('role', 'region');
    hud.setAttribute('aria-label', 'Area ambience audio');
    hud.innerHTML = '<button type="button" class="amb-btn" aria-pressed="true" title="Toggle area ambience (separate from music)">🔊 Ambience</button>'
      + '<input type="range" class="amb-rng" min="0" max="100" step="1" value="35" aria-label="Ambience volume">'
      + '<span class="amb-pct">35%</span>';
    document.body.appendChild(hud);
    wireControls(hud);

    const mountMenuCopy = () => {
      if (document.getElementById('v188-amb-menu')) return;
      const host = document.getElementById('wlite') || document.getElementById('v115panel');
      if (!host) return;
      const row = document.createElement('div');
      row.id = 'v188-amb-menu';
      row.innerHTML = '<div class="amb-cap">AREA AMBIENCE (SEPARATE FROM MUSIC)</div>'
        + '<button type="button" class="amb-btn" aria-pressed="true">🔊 Ambience</button>'
        + '<input type="range" class="amb-rng" min="0" max="100" step="1" value="35" aria-label="Ambience volume">'
        + '<span class="amb-pct">35%</span>';
      host.appendChild(row);
      wireControls(row);
      syncAmbUI();
    };
    mountMenuCopy();
    [800, 2000, 4500].forEach(ms => setTimeout(mountMenuCopy, ms));
    syncAmbUI();
  }
  safe('amb-ui', buildAmbControls);

  function updateAmbient(dt) {
    if (!amb.started || !P || !P.pos) return;
    if (!amb.on || amb.vol <= 0) {
      for (const k of AMB_TRACKS) if (amb.els[k]) amb.els[k].volume = 0;
      info.ambient.top = 'off';
      return;
    }
    // Quieter by default: 35% slider -> ~0.11 max gain; 100% -> 0.32
    let master = (amb.vol / 100) * 0.32;
    if (window.JX && window.JX.playing) master *= 0.25;
    const e = P.pos.x, n = -P.pos.z;
    const day = skyDay();
    const falloff = (d, r0, r1) => d <= r0 ? 1 : d >= r1 ? 0 : 1 - (d - r0) / (r1 - r0);
    const w = { 'seafront': 0, 'pleasure-beach': 0, 'town-centre': 0, 'river-quay': 0, 'park-day': 0, 'park-night': 0, 'main-roads': 0.16 };
    const dSea = Math.max(0, -e + 10) + (n < -1200 ? (-1200 - n) * 0.5 : n > 1900 ? (n - 1900) * 0.5 : 0);
    w['seafront'] = Math.max(w['seafront'], falloff(dSea, 45, 260));
    const dGorl = Math.hypot(e - (-420), n - (-2400));
    w['seafront'] = Math.max(w['seafront'], falloff(dGorl, 250, 950) * 0.52);
    const dPB = Math.min(Math.hypot(e - (-50), n - (-1000)), Math.hypot(e - 10, n - 180));
    w['pleasure-beach'] = falloff(dPB, 80, 320);
    const dTown = Math.min(Math.hypot(e - (-505), n - 455), Math.hypot(e - (-540), n - 640));
    w['town-centre'] = falloff(dTown, 90, 320);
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

  /* ---------------- 8. Magdalen Way Parade & Co-op, Gorleston (OSM footprints + shop nodes) ---------------- */
  const magGrp = new T.Group(); magGrp.name = 'v188-magdalen-parade'; S.add(magGrp);
  let magBuilt = false;

  function makeFasciaTex(title, bgHex, fgHex, subBadge) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = bgHex; g.fillRect(0, 0, 512, 96);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, 512, 7);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 88, 512, 8);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = fgHex;
    const sz = title.length > 22 ? 26 : title.length > 15 ? 32 : 40;
    g.font = '800 ' + sz + 'px system-ui, -apple-system, sans-serif';
    g.fillText(title, subBadge ? 210 : 256, 49);
    if (subBadge) {
      g.fillStyle = '#c8102e'; g.fillRect(365, 16, 132, 64);
      g.fillStyle = '#ffffff'; g.font = '800 20px system-ui, sans-serif';
      g.fillText(subBadge, 431, 49);
    }
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    return tx;
  }

  function buildMagdalenParade() {
    if (magBuilt) return;
    magBuilt = true;
    // Reference ground height along Magdalen Way parade (e=-1485, n=-3308 -> world x=-1485, z=3308)
    const gyAt = (e, n) => { const [wx, wz] = W(e, n); return gAt(wx, wz); };
    const baseY = gyAt(-1485, -3308);

    const brickWarm = new T.MeshStandardMaterial({ color: 0x9b664c, roughness: 0.88, metalness: 0.02 });
    const brickDark = new T.MeshStandardMaterial({ color: 0x734a39, roughness: 0.90, metalness: 0.02 });
    const brickCoop = new T.MeshStandardMaterial({ color: 0x8d4c3b, roughness: 0.86, metalness: 0.03 });
    const concrete  = new T.MeshStandardMaterial({ color: 0xb4b0a6, roughness: 0.92, metalness: 0.02 });
    const paveMat   = new T.MeshStandardMaterial({ color: 0x9c988e, roughness: 0.95, metalness: 0.0 });
    const kerbMat   = new T.MeshStandardMaterial({ color: 0x7e7c76, roughness: 0.92, metalness: 0.0 });
    const roofFelt  = new T.MeshStandardMaterial({ color: 0x4b4e52, roughness: 0.95, metalness: 0.04 });
    const frameDark = new T.MeshStandardMaterial({ color: 0x262b30, roughness: 0.45, metalness: 0.55 });
    const upvcWhite = new T.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.42, metalness: 0.08 });
    const shopGlass = new T.MeshStandardMaterial({ color: 0x5c7c8f, roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.62 });
    const shopBack  = new T.MeshStandardMaterial({ color: 0xe8d9b8, roughness: 0.85, emissive: 0x3a2e1a, emissiveIntensity: 0.25 });
    const flatGlass = new T.MeshStandardMaterial({ color: 0x2d3b46, roughness: 0.18, metalness: 0.42 });
    const poleMat   = new T.MeshStandardMaterial({ color: 0x62686e, roughness: 0.5, metalness: 0.65 });
    const binMat    = new T.MeshStandardMaterial({ color: 0x1c3629, roughness: 0.6, metalness: 0.25 });
    const postRed   = new T.MeshStandardMaterial({ color: 0xc2181c, roughness: 0.38, metalness: 0.25 });
    const lampGlow  = new T.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffd27a, emissiveIntensity: 0.85, roughness: 0.2 });

    const box = (mat, e, n, y, w, h, d, ry = 0) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      const [wx, wz] = W(e, n);
      m.position.set(wx, baseY + y + h / 2, wz);
      if (ry) m.rotation.y = ry;
      m.castShadow = !phone;
      m.receiveShadow = true;
      magGrp.add(m);
      return m;
    };

    // 1. Wide concrete parade forecourt & kerb along Magdalen Way (n=-3348..-3220)
    box(paveMat, -1489.5, -3284, -0.02, 8.6, 0.14, 128.5);
    box(kerbMat, -1493.85, -3284, -0.02, 0.28, 0.18, 128.5);

    // 2. Main Magdalen Way Parade (OSM way 219444988: frontage e=-1485.5, depth 15.5 m, n=-3269..-3346.8)
    // Exact shop bays from north (-3269) to south (-3346.8), real OSM business names only
    const SHOPS = [
      { n0: -3269.0, n1: -3276.5, name: 'WELL PHARMACY',     bg: '#0b4a5a', fg: '#ffffff' },
      { n0: -3276.5, n1: -3282.5, name: '',                  bg: '#32383e', fg: '#ffffff' },
      { n0: -3282.5, n1: -3288.8, name: "JOE'S CHIPPY",      bg: '#163e72', fg: '#ffd54a' },
      { n0: -3288.8, n1: -3295.0, name: 'MAGDALEN HARDWARE', bg: '#8c1d18', fg: '#fff5d6' },
      { n0: -3295.0, n1: -3301.0, name: 'ERAZOR',            bg: '#202429', fg: '#f0f4f8' },
      { n0: -3301.0, n1: -3311.0, name: 'MORRISONS DAILY',   bg: '#0f5932', fg: '#ffd833', badge: 'POST OFFICE' },
      { n0: -3311.0, n1: -3316.2, name: 'CORAL',             bg: '#004fa3', fg: '#ffffff' },
      { n0: -3316.2, n1: -3321.5, name: 'YUMMIES',           bg: '#a61c24', fg: '#ffdf40' },
      { n0: -3321.5, n1: -3328.0, name: "BARNARDO'S",        bg: '#3b872a', fg: '#ffffff' },
      { n0: -3328.0, n1: -3333.0, name: '',                  bg: '#343a40', fg: '#ffffff' },
      { n0: -3333.0, n1: -3339.0, name: 'BUSHELLS',          bg: '#4e301d', fg: '#f9ebd2' },
      { n0: -3339.0, n1: -3346.8, name: 'THE MAJESTIC',      bg: '#5e1726', fg: '#f3d27a' },
    ];

    const frontE = -1485.4;
    const depth = 15.2;
    const midE = frontE + depth / 2;
    const paradeLen = 77.8;
    const midN = -3307.9;

    // Ground-floor main structural core (recessed 0.55 m behind shopfront glass) & rear service extensions
    box(brickDark, midE + 0.3, midN, 0, depth - 0.6, 3.6, paradeLen);
    box(brickDark, -1463.5, -3305, 0, 13.0, 3.5, 12.0); // rear wing by Morrisons/Post Office
    box(brickDark, -1463.0, -3327, 0, 12.0, 3.5, 14.0); // rear wing south
    box(brickDark, -1465.0, -3344, 0, 12.0, 3.5, 5.2);  // south end wing

    // Projecting concrete parade canopy over the walkway (y=3.55..3.88)
    box(concrete, frontE - 0.85, midN, 3.55, 2.0, 0.32, paradeLen + 0.4);

    // First-floor flats block above the parade (y=3.87..7.40) + flat roof & coping parapet
    box(brickWarm, midE, midN, 3.87, depth, 3.53, paradeLen);
    box(roofFelt,  midE, midN, 7.40, depth - 0.5, 0.14, paradeLen - 0.5);
    box(concrete,  frontE + 0.18, midN, 7.40, 0.36, 0.32, paradeLen);
    box(concrete,  frontE + depth - 0.18, midN, 7.40, 0.36, 0.32, paradeLen);
    box(concrete,  midE, -3269.18, 7.40, depth, 0.32, 0.36);
    box(concrete,  midE, -3346.62, 7.40, depth, 0.32, 0.36);

    // Individual shopfronts, pilasters, glazed windows, doors, fascia signs & first-floor flat windows
    for (const sh of SHOPS) {
      const len = Math.abs(sh.n0 - sh.n1);
      const cn = (sh.n0 + sh.n1) / 2;
      // Dividing brick pilaster at north edge of unit
      box(brickDark, frontE + 0.12, sh.n0, 0, 0.45, 3.55, 0.38);
      // Stallriser under glass
      box(brickDark, frontE + 0.22, cn, 0, 0.35, 0.55, len - 0.38);
      // Warm interior shop backing + glazed shopfront
      box(shopBack,  frontE + 0.48, cn, 0.55, 0.12, 2.25, len - 0.44);
      box(shopGlass, frontE + 0.20, cn, 0.55, 0.08, 2.25, len - 0.42);
      // Dark aluminium top/bottom transom & doorway frame
      box(frameDark, frontE + 0.16, cn, 2.74, 0.14, 0.10, len - 0.38);
      box(frameDark, frontE + 0.16, cn, 0.55, 0.14, 0.08, len - 0.38);
      const doorN = cn + len * 0.24;
      box(frameDark, frontE + 0.15, doorN - 0.55, 0.55, 0.14, 2.22, 0.08);
      box(frameDark, frontE + 0.15, doorN + 0.55, 0.55, 0.14, 2.22, 0.08);
      // Fascia signboard facing West (-X)
      const fMat = sh.name
        ? new T.MeshStandardMaterial({ map: makeFasciaTex(sh.name, sh.bg, sh.fg, sh.badge), roughness: 0.42, metalness: 0.06 })
        : new T.MeshStandardMaterial({ color: sh.bg, roughness: 0.65 });
      const sign = new T.Mesh(new T.PlaneGeometry(len - 0.36, 0.68), fMat);
      const [sx, sz] = W(frontE - 0.04, cn);
      sign.position.set(sx, baseY + 3.18, sz);
      sign.rotation.y = -Math.PI / 2; // faces -X (Magdalen Way)
      sign.userData.v188sign = 1;
      magGrp.add(sign);
      // Backing box behind fascia
      box(frameDark, frontE + 0.08, cn, 2.84, 0.22, 0.70, len - 0.34);

      // First-floor flat windows (2 neat white uPVC windows per shop bay, no labels)
      const winCount = len > 8.5 ? 3 : 2;
      for (let wi = 0; wi < winCount; wi++) {
        const wn = sh.n1 + (wi + 0.5) * (len / winCount);
        box(upvcWhite, frontE - 0.03, wn, 4.95, 0.10, 1.38, 1.65);
        box(flatGlass, frontE - 0.06, wn, 5.05, 0.06, 1.18, 1.45);
        box(concrete,  frontE - 0.08, wn, 4.86, 0.20, 0.10, 1.78);
      }
    }
    // South end closing pilaster
    box(brickDark, frontE + 0.12, -3346.8, 0, 0.45, 3.55, 0.42);

    // 3. North Block: East of England Co-op (OSM way 219444883: e=-1489..-1451, n=-3222..-3260)
    const coopFrontE = -1489.0;
    box(brickCoop, -1479.0, -3241.0, 0, 20.0, 5.2, 37.5);
    box(brickCoop, -1460.0, -3252.5, 0, 19.0, 4.8, 14.0);
    box(roofFelt,  -1479.0, -3241.0, 5.2, 19.4, 0.14, 36.8);
    box(concrete,  coopFrontE + 0.2, -3241.0, 5.2, 0.4, 0.32, 37.5);
    // Co-op glazed entrance frontage & projecting canopy
    box(shopBack,  coopFrontE + 0.35, -3243.5, 0.35, 0.15, 2.85, 16.0);
    box(shopGlass, coopFrontE + 0.05, -3243.5, 0.35, 0.08, 2.85, 16.0);
    box(frameDark, coopFrontE - 0.80, -3243.5, 3.25, 1.85, 0.28, 18.0);
    const coopSign = new T.Mesh(
      new T.PlaneGeometry(14.0, 0.95),
      new T.MeshStandardMaterial({ map: makeFasciaTex('EAST OF ENGLAND CO-OP', '#004c6d', '#ffffff'), roughness: 0.42 })
    );
    const [cx, cz] = W(coopFrontE - 0.06, -3243.5);
    coopSign.position.set(cx, baseY + 4.15, cz);
    coopSign.rotation.y = -Math.PI / 2;
    coopSign.userData.v188sign = 1;
    magGrp.add(coopSign);

    // 4. Street furniture: Royal Mail Post Box (OSM node -1487.23, -3273.77), litter bins & street lamps
    const [pbx, pbz] = W(-1487.23, -3273.77);
    const pbox = new T.Mesh(new T.CylinderGeometry(0.24, 0.26, 1.38, 12), postRed);
    pbox.position.set(pbx, baseY + 0.75, pbz); pbox.castShadow = !phone; magGrp.add(pbox);
    const pcap = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.12, 12), postRed);
    pcap.position.set(pbx, baseY + 1.44, pbz); magGrp.add(pcap);

    // Litter bins (OSM waste_basket by Co-op + 3 along the parade)
    for (const [be, bn] of [[-1493.3, -3236.5], [-1492.6, -3280.0], [-1492.6, -3308.0], [-1492.6, -3336.0]]) {
      const [bx, bz] = W(be, bn);
      const bm = new T.Mesh(new T.CylinderGeometry(0.23, 0.20, 0.92, 10), binMat);
      bm.position.set(bx, baseY + 0.52, bz); bm.castShadow = !phone; magGrp.add(bm);
    }

    // Street lamps along Magdalen Way parade kerb
    for (const ln of [-3232, -3256, -3276, -3298, -3320, -3342]) {
      const [lx, lz] = W(-1493.3, ln);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.10, 6.4, 8), poleMat);
      pole.position.set(lx, baseY + 3.2, lz); magGrp.add(pole);
      const arm = new T.Mesh(new T.BoxGeometry(1.3, 0.08, 0.08), poleMat);
      arm.position.set(lx - 0.55, baseY + 6.35, lz); magGrp.add(arm);
      const head = new T.Mesh(new T.BoxGeometry(0.45, 0.12, 0.22), lampGlow);
      head.position.set(lx - 1.15, baseY + 6.28, lz); magGrp.add(head);
    }

    // Bollards outside Co-op
    for (const bn of [-3236, -3239, -3242, -3245, -3248]) {
      const [bx, bz] = W(-1491.8, bn);
      const bol = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.85, 8), frameDark);
      bol.position.set(bx, baseY + 0.48, bz); magGrp.add(bol);
    }
    info.magdalenParade = { shops: SHOPS.filter(s => s.name).length, coop: true };
  }
  safe('magdalen-parade', buildMagdalenParade);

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
  /* ---------------- v188f: Citywide Real OSM Water + Bure Park / Evans'tree Lake + Complete OSM Harbour Mouth ---------------- */
  let whLoaded = false;
  /* v195b: v118 also drew every inland OSM water polygon (flat, LIDAR-levelled). Where v188 draws the newer water
     for the same polygon, the old v118 copy is removed at its source group, so it can never sit on top of the v188 surface
     (on desktop the whole v118 group is lifted to >= 4 cm, which put the old lake copy above the v188 lake).
     v118 copies with no v188 water under them, and the Venetian Waterways, are kept. */
  let v188WaterPolys = null;
  function dropOldInlandWater() {
    if (!v188WaterPolys || !v188WaterPolys.length) return;
    const g = S.getObjectByName('v118-waterways-water'); if (!g) return;
    const inPoly = (e, n, pts) => { let r = false; for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) { const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1]; if ((yi > n) !== (yj > n) && e < (xj - xi) * (n - yi) / (yj - yi) + xi) r = !r; } return r; };
    let removed = 0;
    for (const m of [...g.children]) {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) continue;
      const pos = m.geometry.attributes.position; if (pos.count < 3) continue;
      let a = 1e9, b = -1e9, c = 1e9, d = -1e9, se = 0, sn = 0;
      for (let i = 0; i < pos.count; i++) { const e = pos.getX(i) + m.position.x, n = -(pos.getZ(i) + m.position.z); se += e; sn += n; a = Math.min(a, e); b = Math.max(b, e); c = Math.min(c, n); d = Math.max(d, n); }
      if (a > 100 && b < 170 && c > 1100 && d < 1800) continue; /* Venetian Waterways: v118 is the only surface there */
      const ce = se / pos.count, cn = sn / pos.count;
      const samples = [[ce, cn]];
      for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 6))) { const e = pos.getX(i) + m.position.x, n = -(pos.getZ(i) + m.position.z); samples.push([ce + (e - ce) * 0.5, cn + (n - cn) * 0.5]); }
      const dup = v188WaterPolys.some(pts => samples.some(([e, n]) => inPoly(e, n, pts)));
      if (!dup) continue;
      g.remove(m); if (m.geometry) m.geometry.dispose(); removed++;
    }
    if (removed) info.v118DupWaterRemoved = (info.v118DupWaterRemoved || 0) + removed;
  }
  function buildOsmWaterAndHarbour() {
    if (whLoaded) return;
    whLoaded = true;
    fetch('/assets/data/v188-water-harbour.json?v=188f').then(r => r.json()).then(D => {
      const grp = new T.Group(); grp.name = 'v188-water-harbour'; S.add(grp);
      const waterMat = new T.MeshStandardMaterial({
        color: 0x1a4c66, roughness: 0.16, metalness: 0.08, envMapIntensity: 0.72,
        side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      const concreteMat = new T.MeshStandardMaterial({ color: 0x9b9890, roughness: 0.94, metalness: 0, envMapIntensity: 0.08, side: T.DoubleSide });
      const wallMat = new T.MeshStandardMaterial({ color: 0x6f6d68, roughness: 0.95, metalness: 0, envMapIntensity: 0.06, side: T.DoubleSide });
      const redMat = new T.MeshStandardMaterial({ color: 0xd4382c, emissive: 0x66120c, roughness: 0.5 });
      const grnMat = new T.MeshStandardMaterial({ color: 0x1fa855, emissive: 0x0a4a22, roughness: 0.5 });

      // Remove superseded flat skyline water layer to prevent duplicate stacked meshes
      const oldW = S.getObjectByName('fx-osm-water');
      if (oldW) { if (oldW.parent) oldW.parent.remove(oldW); if (oldW.geometry) oldW.geometry.dispose(); }
      const oldWW = S.getObjectByName('v118-waterways-water');
      if (oldWW) oldWW.position.y = Math.max(oldWW.position.y, 0.04);
      v188WaterPolys = (D.waterPolys || []).filter(wp => {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        for (let i = 0; i < wp.pts.length; i += 2) { const e = wp.pts[i], n = wp.pts[i + 1]; if (e < a) a = e; if (e > b) b = e; if (n < c) c = n; if (n > d) d = n; }
        return !(a > 100 && b < 170 && c > 1100 && d < 1800); /* Venetian Waterways stay with v118 */
      }).map(wp => wp.pts);
      dropOldInlandWater();

      const WV = [], WI = [];
      const addPolyPts = (pts, yLift) => {
        if (pts.length < 6) return;
        const v2 = [], wx = [], wz = [];
        for (let i = 0; i < pts.length; i += 2) {
          const [x, z] = W(pts[i], pts[i + 1]);
          v2.push(new T.Vector2(x, z)); wx.push(x); wz.push(z);
        }
        if (v2.length < 3) return;
        const tris = T.ShapeUtils.triangulateShape(v2, []);
        if (!tris || !tris.length) return;
        const base = WV.length / 3;
        for (let i = 0; i < wx.length; i++) {
          const gy = gAt(wx[i], wz[i]);
          WV.push(wx[i], Math.max(gy + yLift, -0.04), wz[i]);
        }
        for (const [a, b, c] of tris) WI.push(base + a, base + c, base + b);
      };

      // 1. All 145 OSM natural=water / reservoir / basin / riverbank polygons (incl. Bure Park lake & Evans'tree pond)
      let pCount = 0;
      for (const wp of (D.waterPolys || [])) {
        // Skip Venetian Waterways narrow channels already built by v118
        let minE = 1e9, maxE = -1e9, minN = 1e9, maxN = -1e9;
        for (let i = 0; i < wp.pts.length; i += 2) { const e = wp.pts[i], n = wp.pts[i + 1]; if (e < minE) minE = e; if (e > maxE) maxE = e; if (n < minN) minN = n; if (n > maxN) maxN = n; }
        if (minE > 100 && maxE < 170 && minN > 1100 && maxN < 1800) continue;
        addPolyPts(wp.pts, 0.08);
        pCount++;
      }

      // 2. All 76 OSM waterway=river|canal|drain|stream|ditch as width-buffered terrain-draped ribbons
      let lCount = 0;
      for (const wl of (D.waterLines || [])) {
        const pts = wl.pts || [], hw = Math.max(1.2, (wl.w || 4) / 2);
        for (let i = 0; i < pts.length - 2; i += 2) {
          const [x0, z0] = W(pts[i], pts[i + 1]), [x1, z1] = W(pts[i + 2], pts[i + 3]);
          const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < 0.5) continue;
          const nx = -dz / L * hw, nz = dx / L * hw;
          const k = WV.length / 3;
          const a0 = [x0 + nx, z0 + nz], b0 = [x1 + nx, z1 + nz], b1 = [x1 - nx, z1 - nz], a1 = [x0 - nx, z0 - nz];
          WV.push(a0[0], Math.max(gAt(a0[0], a0[1]) + 0.08, -0.04), a0[1],
                  b0[0], Math.max(gAt(b0[0], b0[1]) + 0.08, -0.04), b0[1],
                  b1[0], Math.max(gAt(b1[0], b1[1]) + 0.08, -0.04), b1[1],
                  a1[0], Math.max(gAt(a1[0], a1[1]) + 0.08, -0.04), a1[1]);
          WI.push(k, k + 2, k + 1, k, k + 3, k + 2);
        }
        lCount++;
      }

      // 3. Seamless Harbour Mouth & Outer Harbour water fill connecting River Yare into North Sea with zero gaps
      addPolyPts([-260, -3460, 140, -3455, 620, -3380, 635, -2340, 120, -2360, 80, -3280, -260, -3310], 0.06);

      if (WV.length) {
        const wg = new T.BufferGeometry();
        wg.setAttribute('position', new T.Float32BufferAttribute(WV, 3));
        wg.setIndex(WI); wg.computeVertexNormals(); wg.computeBoundingSphere();
        const wm = new T.Mesh(wg, waterMat); wm.name = 'v188-osm-water'; wm.renderOrder = 1;
        grp.add(wm);
      }

      // 4. Complete Harbour Mouth structures from real OSM (Outer Harbour breakwaters, Gorleston South Pier, North Pier South Denes, Lifeboat Quay)
      const extrudeClosed = (pts, topY, mat) => {
        const v2 = [];
        for (let i = 0; i < pts.length; i += 2) { const [x, z] = W(pts[i], pts[i + 1]); v2.push(new T.Vector2(x, z)); }
        if (v2.length < 3) return;
        const sh = new T.Shape(v2);
        const eg = new T.ExtrudeGeometry(sh, { depth: topY + 1.5, bevelEnabled: false });
        eg.rotateX(Math.PI / 2);
        const m = new T.Mesh(eg, mat); m.position.y = topY; grp.add(m);
      };
      const buildPierRibbon = (pts, width, topY, mat) => {
        const hw = width / 2;
        for (let i = 0; i < pts.length - 2; i += 2) {
          const [x0, z0] = W(pts[i], pts[i + 1]), [x1, z1] = W(pts[i + 2], pts[i + 3]);
          const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < 0.5) continue;
          const m = new T.Mesh(new T.BoxGeometry(width, topY + 1.5, L + 0.6), mat);
          m.position.set((x0 + x1) / 2, (topY - 1.5) / 2, (z0 + z1) / 2);
          m.rotation.y = Math.atan2(dx, dz);
          grp.add(m);
        }
      };
      for (const h of (D.harbour || [])) {
        if (h.closed) extrudeClosed(h.pts, h.kind === 'breakwater' ? 3.4 : 2.6, h.kind === 'breakwater' ? wallMat : concreteMat);
        else buildPierRibbon(h.pts, 8.5, 3.0, concreteMat);
      }
      // North Pier at South Denes (opposite Gorleston South Pier, framing the ~95 m Yare entrance channel)
      buildPierRibbon([-150, -3335, -35, -3332, 65, -3328, 130, -3322], 9.0, 3.1, concreteMat);
      // Pierhead beacons: Red on South Pier head, Green on North Pier head
      const [spx, spz] = W(119, -3422); const sb = new T.Mesh(new T.CylinderGeometry(0.9, 1.1, 6.5, 10), redMat); sb.position.set(spx, 6.2, spz); grp.add(sb);
      const [npx, npz] = W(128, -3322); const nb = new T.Mesh(new T.CylinderGeometry(0.9, 1.1, 6.5, 10), grnMat); nb.position.set(npx, 6.2, npz); grp.add(nb);

      info.osmWater = { polys: pCount, lines: lCount, harbour: (D.harbour || []).length };
    }).catch(e => { info.errs.push('v188-wh: ' + e); });
  }

  function sweepMatteAndRealism() {
    const isReal = gfx() !== 'neon';
    if (fx.neonPaths) fx.neonPaths.visible = !isReal;
    S.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const m = o.material;
      const nm = (o.name || '') + ' ' + ((o.parent && o.parent.name) || '');
      if (m.isMeshStandardMaterial && /v159-greens|v160-grounds|fx-osm-grass|grass|field|park|turf|infield|earth|terrain/i.test(nm) && !/water|river|sea/i.test(nm)) {
        m.roughness = Math.max(0.95, m.roughness || 0);
        m.metalness = 0;
        m.envMapIntensity = Math.min(0.05, m.envMapIntensity != null ? m.envMapIntensity : 0.05);
      }
    });
  }

  [1500, 4000, 9000, 18000].forEach(ms => setTimeout(() => { periodic(); safe('wh', buildOsmWaterAndHarbour); safe('matte', sweepMatteAndRealism); safe('oldWater', dropOldInlandWater); }, ms));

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
        if (S.environment === envTex && 'environmentIntensity' in S) S.environmentIntensity = (lvl2 === 'real' ? 0.42 : 0.28) * (0.12 + 0.88 * day);
        info.skyNight = +skyNightU.value.toFixed(3);
      }
      safe('celestials', updateCelestials);
      safe('traffic', () => stepTraffic(dt));
      safe('walkers', () => stepWalkers(dt));
      safe('evanstree', () => updateEvansTree(dt));
      safe('ambient', () => updateAmbient(dt));
      acc += dt;
      if (gfx() !== lastGfx) {
        acc = 0;
        safe('sky', applySky);
        periodic();
      } else if (acc >= 4.0) {
        acc = 0;
        periodic();
      }
    }
  };
}
