/* v114: photoreal-leaning ground + physically based sky for Great Yarmouth / Gorleston.
   Aerial: Copernicus Sentinel-2 cloudless 2025 mosaic by EOX (https://s2maps.eu/), CC BY 4.0;
           contains modified Copernicus Sentinel data.
   Terrain: Environment Agency LIDAR Composite DTM 1m © Environment Agency copyright and/or
            database right 2022. Licensed under the Open Government Licence v3.0.
   Geographically aligned to the existing Marine Parade origin (52.6035, 1.7365) and warp().
   Flags: IE_V114_EARTH=false disables everything; IE_V114_SKY=false keeps the neon sky;
          IE_V114_TERRAIN=false skips the ground mesh; IE_V114_SHADOWS=false skips L2 shadows.
   L0 uses lite textures and fewer segments. Preview only — do not promote main. */
import { Sky } from 'three/addons/objects/Sky.js';

const ORG = { lat: 52.6035, lon: 1.7365, aod: 3.532 };
const BBOX = { lon0: 1.7128, lat0: 52.5691, lon1: 1.7498, lat1: 52.6469 };
const HMIN = -8, HMAX = 16, SINK = 0.12;
const ME = 111320 * Math.cos(ORG.lat * Math.PI / 180), MN = 110540;
const e0 = (BBOX.lon0 - ORG.lon) * ME, e1 = (BBOX.lon1 - ORG.lon) * ME;
const n0 = (BBOX.lat0 - ORG.lat) * MN, n1 = (BBOX.lat1 - ORG.lat) * MN;

export function initV114Earth(o) {
  const { T, S, CAM, P, fx, LITE, RED, warp, renderer: R } = o;
  const info = { ready: false, sky: false, terrain: false, verts: 0, src: 'EA LIDAR DTM 1m OGL + Sentinel-2 2025 EOX CC-BY' };
  if (window.IE_V114_EARTH === false) { info.off = true; return { info, update() {}, heightAt: () => 0 }; }
  const DET = window.__detail ?? (LITE ? 0 : 1);
  const lite = DET === 0 || !!LITE;

  /* ---- renderer: ACES filmic + optional L2 shadows. Neon materials already set toneMapped:false where they must stay raw. */
  if (R) {
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = lite ? 0.85 : 1.05;
    if (R.outputColorSpace !== undefined) R.outputColorSpace = T.SRGBColorSpace;
    if (DET >= 2 && !lite && window.IE_V114_SHADOWS !== false) {
      R.shadowMap.enabled = true;
      R.shadowMap.type = T.PCFSoftShadowMap;
    }
  }
  S.traverse(obj => { if (obj.isGridHelper) obj.visible = false; });

  /* ---- physically based sky (Preetham / Three.js Sky) ---- */
  let sky = null, sun = new T.Vector3(), sunLight = null, hemi = null;
  if (window.IE_V114_SKY !== false) {
    sky = new Sky();
    sky.name = 'v114-sky';
    sky.scale.setScalar(45000);
    sky.material.depthWrite = false;
    sky.renderOrder = -20;
    sky.frustumCulled = false;
    S.add(sky);
    if (fx.skyMesh) fx.skyMesh.visible = false;
    S.background = null;
    if (S.fog) { S.fog.color.set(0x9eb8c8); S.fog.density = lite ? 0.00032 : 0.00024; }
    sunLight = new T.DirectionalLight(0xfff1d0, 2.2);
    sunLight.name = 'v114-sun';
    sunLight.position.set(80, 120, 40);
    sunLight.castShadow = !!(DET >= 2 && R && R.shadowMap && R.shadowMap.enabled);
    if (sunLight.castShadow) {
      const s = sunLight.shadow;
      s.mapSize.set(1536, 1536);
      s.camera.near = 2; s.camera.far = 700;
      s.camera.left = s.camera.bottom = -220;
      s.camera.right = s.camera.top = 220;
      s.bias = -0.0004; s.normalBias = 0.04;
    }
    S.add(sunLight); S.add(sunLight.target);
    hemi = new T.HemisphereLight(0x8ec0e8, 0x3d342c, 0.5);
    hemi.name = 'v114-hemi';
    S.add(hemi);
    const u = sky.material.uniforms;
    u.turbidity.value = 4; u.rayleigh.value = 1.8; u.mieCoefficient.value = 0.005; u.mieDirectionalG.value = 0.8;
    info.sky = true;
    /* old neon sea is built later in geo(); hide it from update() once it exists. IE_V114_OLDSEA=true restores. */
  }

  /* ---- height sampler (CPU, bilinear) ---- */
  let Hpix = null, Hw = 0, Hh = 0;
  function sampleAOD(u, imgV) {
    if (!Hpix) return ORG.aod;
    const x = u * (Hw - 1), y = imgV * (Hh - 1);
    const x0 = Math.max(0, Math.min(Hw - 2, Math.floor(x)));
    const y0 = Math.max(0, Math.min(Hh - 2, Math.floor(y)));
    const fx_ = x - x0, fy_ = y - y0;
    const at = (xx, yy) => Hpix[(yy * Hw + xx) * 4]; /* R = height */
    const r = (1 - fy_) * ((1 - fx_) * at(x0, y0) + fx_ * at(x0 + 1, y0)) + fy_ * ((1 - fx_) * at(x0, y0 + 1) + fx_ * at(x0 + 1, y0 + 1));
    return HMIN + (r / 255) * (HMAX - HMIN);
  }
  /* v196: seabed clearance seaward of OSM coastline so rolling/crashing wave troughs never clip flat DTM sand */
  const COAST_FB = [[4000,228],[3467,363],[2933,580],[2400,611],[1867,490],[1333,348],[800,303],[267,166],[-267,138],[-800,128],[-1333,53],[-1867,42],[-2400,559],[-2933,536],[-3467,460],[-4000,-208]];
  function coastAt(n) {
    if (fx.coastE) return fx.coastE(n);
    for (let i = 0; i < COAST_FB.length - 1; i++) {
      const a = COAST_FB[i], b = COAST_FB[i + 1];
      if (n <= a[0] && n >= b[0]) return a[1] + (b[1] - a[1]) * (n - a[0]) / (b[0] - a[0]);
    }
    return n > 0 ? COAST_FB[0][1] : COAST_FB[COAST_FB.length - 1][1];
  }
  function shoreAdjust(e, n, y) {
    if (window.IE_V196_SHORE === false) return y;
    const de = e - coastAt(n);
    if (de <= -16) return y; // town, promenade, piers' landward roots & dunes untouched
    if (de <= 0) {
      const t = (de + 16) / 16;
      const s = t * t * (3 - 2 * t);
      return Math.min(y, y * (1 - s) + (-0.28) * s);
    }
    const t = Math.min(1, de / 28);
    const s = 1 - (1 - t) * (1 - t); // drops swiftly below deepest wave troughs (-2.62m at max storm uAmp=3.2)
    return Math.min(y, -0.28 - 3.52 * s);
  }

  function heightAt(x, z) {
    const e = x, n = -z;
    const u = (ORG.lon + e / ME - BBOX.lon0) / (BBOX.lon1 - BBOX.lon0);
    const vv = (ORG.lat + n / MN - BBOX.lat0) / (BBOX.lat1 - BBOX.lat0);
    if (u < 0 || u > 1 || vv < 0 || vv > 1) return 0;
    return shoreAdjust(e, n, sampleAOD(u, 1 - vv) - ORG.aod - SINK);
  }
  info.heightAt = heightAt;

  /* ---- terrain mesh ---- */
  function buildTerrain(aerialTex) {
    if (window.IE_V114_TERRAIN === false) return;
    const segsW = lite ? (window.IE_V176_BLEND === false ? 64 : 96) : (window.IE_V176_BLEND === false ? (DET >= 2 ? 192 : 128) : (DET >= 2 ? 240 : 180));
    const segsH = lite ? (window.IE_V176_BLEND === false ? 160 : 280) : (window.IE_V176_BLEND === false ? (DET >= 2 ? 448 : 288) : (DET >= 2 ? 700 : 520));
    const geo = new T.PlaneGeometry(1, 1, segsW, segsH);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const e = e0 + (e1 - e0) * u;
      const n = n0 + (n1 - n0) * v; /* v=0 south */
      const w = warp(e, n);
      const y = shoreAdjust(e, n, sampleAOD(u, 1 - v) - ORG.aod - SINK);
      pos.setXYZ(i, w.x, y, w.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    aerialTex.colorSpace = T.SRGBColorSpace;
    aerialTex.anisotropy = (R && R.capabilities && R.capabilities.getMaxAnisotropy) ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 4;
    aerialTex.wrapS = aerialTex.wrapT = T.ClampToEdgeWrapping;
    aerialTex.minFilter = T.LinearMipmapLinearFilter;
    aerialTex.magFilter = T.LinearFilter;
    aerialTex.needsUpdate = true;
    const mat = new T.MeshStandardMaterial({
      map: aerialTex, roughness: 0.98, metalness: 0, envMapIntensity: 0.04,
      color: 0xffffff, flatShading: false,
      /* v135: a faint emissive of the aerial so the ground never drops to black at night / before HDRI */
      emissive: 0xffffff, emissiveMap: aerialTex, emissiveIntensity: 0.22
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.name = 'v114-terrain';
    mesh.receiveShadow = !!(sunLight && sunLight.castShadow);
    mesh.castShadow = false;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    S.add(mesh);
    fx.earthMesh = mesh;
    info.terrain = true;
    info.verts = pos.count;
    const gpT = window.__groundParts = window.__groundParts || []; gpT.push(gpT.__terr = (x, z) => {
      /* rooms / bridges unshift and return first; we only answer in the baked extent.
         v144: tagged as __terr so world.js keeps it LAST — when the DTM loaded before yarmouth-geo.json it was pushed ahead of the
         river bridge decks (fx.bridgeH) and piers, so Haven / Herring / Breydon decks returned the ground under them. */
      const e = x, n = -z;
      const u = (ORG.lon + e / ME - BBOX.lon0) / (BBOX.lon1 - BBOX.lon0);
      const vv = (ORG.lat + n / MN - BBOX.lat0) / (BBOX.lat1 - BBOX.lat0);
      if (u < 0 || u > 1 || vv < 0 || vv > 1) return null;
      return shoreAdjust(e, n, sampleAOD(u, 1 - vv) - ORG.aod - SINK);
    });
  }

  const loadImg = (url) => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + url)); i.src = url; });
  /* v120: DTM flattened under mapped town features (tools/bake-dtm-v120.py) so OSM buildings/roads/parks sit on the
     ground instead of floating or sinking; real LIDAR relief kept outside town. IE_V120_FLAT=false restores the raw DTM. */
  const flat = window.IE_V120_FLAT !== false;
  /* v121: adaptive edge blend. v176 lengthens that blend (about 3.5% slope, up to 160 m) so the town plateau
     meets the dunes, beach and river bank without a step. IE_V176_BLEND=false loads the v121 images. */
  const dv = window.IE_V121_SLOPES === false ? 'v120' : (window.IE_V176_BLEND === false ? 'v121' : 'v176');
  const dvQ = dv === 'v176' ? '176' : '157';
  const dtmUrl = flat ? (lite ? `/assets/img/gy-dtm-${dv}-lite.png?v=${dvQ}` : `/assets/img/gy-dtm-${dv}.png?v=${dvQ}`) : (lite ? '/assets/img/gy-dtm-lite.png?v=114' : '/assets/img/gy-dtm.png?v=114');
  const aerUrl = lite ? '/assets/img/gy-s2-2025-lite.jpg?v=114' : '/assets/img/gy-s2-2025.jpg?v=114';

  Promise.all([loadImg(dtmUrl), loadImg(aerUrl)]).then(([dimg, aimg]) => {
    const c = document.createElement('canvas'); c.width = dimg.width; c.height = dimg.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(dimg, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height);
    Hpix = id.data; Hw = c.width; Hh = c.height;
    const tex = new T.Texture(aimg);
    tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    buildTerrain(tex);
    info.ready = true;
    fx.earthInfo = info;
    console.info('[IE] v114 earth ready', { verts: info.verts, lite, sky: info.sky, terrain: info.terrain });
  }).catch(e => {
    console.warn('[IE] v114 earth textures', e);
    info.err = String(e && e.message || e);
    info.ready = true;
    /* sky still runs without the ground */
  });

  const viperOn = () => !!(window.__fx87 && window.__fx87.inside === 'viper');

  /* v190: Real astronomical Sun & Moon ephemeris for Great Yarmouth (52.6078 N, 1.7302 E).
     World coordinates: +X = East, -Z = North, +Y = Up. */
  const GY_LAT = 52.6078 * Math.PI / 180, GY_LON = 1.7302 * Math.PI / 180;
  const RAD = Math.PI / 180, OBL = 23.4393 * RAD;
  const moonVec = new T.Vector3(0, 0.5, -0.8);
  const lightDir = new T.Vector3(0, 0.6, 0.8);
  const fogDayClear = new T.Color(0xb7c8d4), fogDayGloom = new T.Color(0x8a97a0), fogNight = new T.Color(0x1a2430), fogTmp = new T.Color();
  const sunCol = new T.Color(), moonCol = new T.Color(0x9ab4d8);
  let lastAstroMs = -1e9;
  const astro = { sunAlt: 0.4, sunAz: Math.PI, moonAlt: 0.3, moonAz: 0, moonPhase: 0.5, moonIllum: 0.5, live: true };

  function azAltToWorld(az, alt, out) {
    const ca = Math.cos(alt);
    return out.set(ca * Math.sin(az), Math.sin(alt), -ca * Math.cos(az)).normalize();
  }
  function computeGYAstro(date) {
    const d = date.getTime() / 86400000 - 10957.5;
    const lw = -GY_LON;
    const sid = (280.16 + 360.9856235 * d) * RAD - lw;
    const M = (357.5291 + 0.98560028 * d) * RAD;
    const C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * RAD;
    const Lsun = M + C + 102.9372 * RAD + Math.PI;
    const sDec = Math.asin(Math.sin(Lsun) * Math.sin(OBL));
    const sRa = Math.atan2(Math.sin(Lsun) * Math.cos(OBL), Math.cos(Lsun));
    const sH = sid - sRa;
    const sunAlt = Math.asin(Math.sin(GY_LAT) * Math.sin(sDec) + Math.cos(GY_LAT) * Math.cos(sDec) * Math.cos(sH));
    const sunAz = Math.atan2(Math.sin(sH), Math.cos(sH) * Math.sin(GY_LAT) - Math.tan(sDec) * Math.cos(GY_LAT)) + Math.PI;
    const Lm = (218.316 + 13.176396 * d) * RAD;
    const Mm = (134.963 + 13.064993 * d) * RAD;
    const Fm = (93.272 + 13.229350 * d) * RAD;
    const mLon = Lm + 6.289 * RAD * Math.sin(Mm);
    const mLat = 5.128 * RAD * Math.sin(Fm);
    const mRa = Math.atan2(Math.sin(mLon) * Math.cos(OBL) - Math.tan(mLat) * Math.sin(OBL), Math.cos(mLon));
    const mDec = Math.asin(Math.sin(mLat) * Math.cos(OBL) + Math.cos(mLat) * Math.sin(OBL) * Math.sin(mLon));
    const mH = sid - mRa;
    const moonAlt = Math.asin(Math.sin(GY_LAT) * Math.sin(mDec) + Math.cos(GY_LAT) * Math.cos(mDec) * Math.cos(mH));
    const moonAz = Math.atan2(Math.sin(mH), Math.cos(mH) * Math.sin(GY_LAT) - Math.tan(mDec) * Math.cos(GY_LAT)) + Math.PI;
    const synodic = 29.530588853;
    const phase = ((((date.getTime() / 86400000 - 10962.76) % synodic) + synodic) % synodic) / synodic;
    const illum = 0.5 * (1 - Math.cos(phase * Math.PI * 2));
    astro.sunAlt = sunAlt; astro.sunAz = sunAz;
    astro.moonAlt = moonAlt; astro.moonAz = moonAz;
    astro.moonPhase = phase; astro.moonIllum = illum;
    astro.sunAltDeg = +(sunAlt / RAD).toFixed(2);
    astro.sunAzDeg = +(((sunAz / RAD) % 360 + 360) % 360).toFixed(1);
    astro.moonAltDeg = +(moonAlt / RAD).toFixed(2);
    astro.moonAzDeg = +(((moonAz / RAD) % 360 + 360) % 360).toFixed(1);
  }

  const skyOverride = (location.search.match(/[?&]sky=(day|night)/) || [])[1] || '';

  function update(/* t, dt */) {
    const E = fx.env && fx.env.state;
    const vip = viperOn();
    const hdriSky = S.getObjectByName('v188-hdri-sky');
    if (sky) sky.visible = !vip && !(hdriSky && hdriSky.visible);
    if (sunLight) sunLight.visible = !vip;
    if (hemi) hemi.visible = !vip;
    if (fx.skyMesh && window.IE_V114_SKY !== false) fx.skyMesh.visible = false;
    if (vip) return;
    if (sky) sky.position.copy(CAM.position);

    const nowMs = performance.now();
    if (nowMs - lastAstroMs > 1000) {
      lastAstroMs = nowMs;
      computeGYAstro(new Date());
    }

    const manual = !!skyOverride || (E && !E.holdPhase);
    let day;
    if (!manual) {
      azAltToWorld(astro.sunAz, astro.sunAlt, sun);
      azAltToWorld(astro.moonAz, astro.moonAlt, moonVec);
      const deg = astro.sunAlt / RAD;
      const u = Math.min(1, Math.max(0, (deg + 6) / 16));
      day = u * u * (3 - 2 * u);
      if (E) E.day = day;
      astro.live = true;
    } else {
      const phase = E ? E.phase : 0.3;
      const sunEl = Math.sin((phase - 0.05) * Math.PI * 2);
      const elevation = sunEl * 0.85;
      const azimuth = (phase - 0.3) * Math.PI * 2 + Math.PI;
      azAltToWorld(azimuth, elevation, sun);
      azAltToWorld(azimuth + Math.PI, Math.max(0.25, -elevation * 0.7 + 0.3), moonVec);
      day = Math.min(1, Math.max(0, sunEl * 2.2 + 0.5));
      astro.live = false;
    }
    fx.sunDir = sun;
    fx.moonDir = moonVec;
    fx.astro = astro;

    if (sky && sky.material.uniforms.sunPosition) sky.material.uniforms.sunPosition.value.copy(sun);
    const gloom = E ? Math.min(1, (E.cloud || 0) * 0.6 + (E.rain || 0) * 0.4) : 0;

    if (day > 0.08) {
      lightDir.copy(sun);
      if (lightDir.y < 0.22) { lightDir.y = 0.22; lightDir.normalize(); }
    } else {
      lightDir.copy(moonVec);
      if (lightDir.y < 0.25) { lightDir.y = 0.25; lightDir.normalize(); }
    }
    fx.lightDir = lightDir;

    if (sunLight) {
      const px = P && P.pos ? P.pos.x : 0, pz = P && P.pos ? P.pos.z : 0;
      sunLight.target.position.set(px, 0, pz);
      sunLight.position.copy(lightDir).multiplyScalar(220).add(sunLight.target.position);
      const dayInt = day * (1.82 - gloom * 0.80);
      const moonInt = (1 - day) * (0.38 + 0.22 * (astro.moonIllum || 0.5));
      sunLight.intensity = Math.max(0.38, dayInt + moonInt);
      sunCol.setHSL(0.08 + day * 0.04, 0.30 - day * 0.06, 0.88 + day * 0.07);
      sunLight.color.copy(moonCol).lerp(sunCol, day);
    }
    if (hemi) hemi.intensity = 0.36 + day * 0.28 * (1 - gloom * 0.35);
    if (R && R.toneMapping === T.ACESFilmicToneMapping) R.toneMappingExposure = 0.82 + day * (lite ? 0.16 : 0.20) * (1 - gloom * 0.18);
    if (sky) {
      sky.material.uniforms.turbidity.value = 3.0 + gloom * 8 + (1 - day) * 2;
      sky.material.uniforms.rayleigh.value = 0.5 + (1 - gloom) * 1.4 * day + (1 - day) * 0.2;
    }
    if (S.fog) {
      fogTmp.copy(fogDayClear).lerp(fogDayGloom, gloom);
      S.fog.color.copy(fogNight).lerp(fogTmp, day);
      const k = E && E.fogK ? E.fogK : 1;
      S.fog.density = (lite ? 0.00034 : 0.00025) * k;
      if (E) { E.fogD0 = lite ? 0.00115 : 0.0009; if (E.fogC0) E.fogC0.set(S.fog.color); }
    }
    if (E && E.amb) for (const a of E.amb) a.intensity = 0.18 + day * 0.20;
    if (window.IE_V114_OLDSEA === false && fx.sea && fx.sea.visible) { fx.sea.visible = false; info.oldSeaHidden = true; }
    if (!info.dimmedPlaza) {
      S.traverse(obj => { if (obj.isPointLight && obj.color && obj.color.getHex() === 0x00ff9d) { obj.intensity = Math.min(obj.intensity, 8); obj.distance = obj.distance || 40; } });
      info.dimmedPlaza = true;
    }
  }

  fx.earth = { info, update, heightAt };
  return { info, update, heightAt };
}
