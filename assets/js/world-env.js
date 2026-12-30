/* JHIOS world v38 — live Great Yarmouth weather (Open-Meteo), fast day/night cycle, street lamps,
   Marine Parade lights and beach waves. Loaded lazily by world-fx.js; every part fails soft. */
let T, S, CAM, P, fx, LITE, RED, warp, G;
const E = { wx: null, wxErr: null, marine: null, waveH: 0.75, waveDir: 0.75, wavePeriod: 6.0, phase: 0.3, day: 1, rain: 0, drizzle: 0, storm: 0, fogK: 1, cloud: 0, wind: 0, dir: 0, flash: 0, nextFlash: 5 };
const err = (w, e) => { console.error('[env]', w, e); window.__werr && window.__werr(`${w}: ${(e && e.message) || e}`); };
const safe = (w, f) => { try { return f(); } catch (e) { err(w, e); } };
const URL_WX = 'https://api.open-meteo.com/v1/forecast?latitude=52.6078&longitude=1.7302&current=weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,precipitation,rain,visibility,is_day,temperature_2m';
const URL_MARINE = 'https://marine-api.open-meteo.com/v1/marine?latitude=52.6078&longitude=1.7302&current=wave_height,wave_direction,wave_period';
const CYCLE = 300; // seconds per full day
const lerp = (a, b, k) => a + (b - a) * k;

export function initEnv(o) {
  ({ T, S, CAM, P, fx, LITE, RED, warp, G } = o);
  safe('hud', hud); safe('rain', rainInit); safe('lamps', lamps); safe('waves', waves);
  E.amb = []; S.traverse(c => { if (c.isAmbientLight) E.amb.push(c); });
  E.bg0 = S.background ? S.background.clone() : null; E.fogC0 = S.fog ? S.fog.color.clone() : null; E.fogD0 = S.fog ? S.fog.density : 0;
  weather(); marine(); setInterval(() => { weather(); marine(); }, 10 * 60 * 1000);
  return { update, state: E };
}

/* ---------- weather ---------- */
let wxTry = 0;
function weather() {
  const force = (location.search.match(/[?&]wx=(\d+)/) || [])[1];
  if (force) { apply({ weather_code: +force, cloud_cover: 90, wind_speed_10m: 30, wind_direction_10m: 240, precipitation: 2, rain: 2, visibility: 4000, is_day: 1, temperature_2m: 11 }, true); return; }
  const ac = 'AbortController' in window ? new AbortController() : null; const to = setTimeout(() => ac && ac.abort(), 8000);
  fetch(URL_WX, ac ? { signal: ac.signal } : {}).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => { clearTimeout(to); apply(j.current || {}); })
    .catch(e => { clearTimeout(to); E.wxErr = String(e && e.message || e); console.warn('[env] weather', e); if (!E.wx) chip(); if (wxTry < 4) setTimeout(weather, [2000, 6000, 15000, 45000][wxTry++]); }); // v42: retry with backoff (an Open-Meteo 503 or a slow phone network)
}
function marine() {
  const ac = 'AbortController' in window ? new AbortController() : null; const to = setTimeout(() => ac && ac.abort(), 8000);
  fetch(URL_MARINE, ac ? { signal: ac.signal } : {}).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => { clearTimeout(to); const c = j && j.current; if (!c) return; E.marine = c;
      if (typeof c.wave_height === 'number' && isFinite(c.wave_height)) E.waveH = Math.max(0.15, Math.min(4.5, c.wave_height));
      if (typeof c.wave_direction === 'number' && isFinite(c.wave_direction)) E.waveDir = c.wave_direction * Math.PI / 180;
      if (typeof c.wave_period === 'number' && isFinite(c.wave_period)) E.wavePeriod = Math.max(2.5, Math.min(16, c.wave_period)); })
    .catch(() => { clearTimeout(to); });
}
const DESC = c => c === 0 ? ['Clear', '☀'] : c <= 2 ? ['Partly cloudy', '⛅'] : c === 3 ? ['Overcast', '☁'] : c <= 48 ? ['Fog', '🌫'] : c <= 57 ? ['Drizzle', '🌦'] : c <= 67 ? ['Rain', '🌧'] : c <= 77 ? ['Snow', '🌨'] : c <= 82 ? ['Showers', '🌧'] : c <= 86 ? ['Snow showers', '🌨'] : ['Thunderstorm', '⛈'];
function apply(c, forced) {
  const code = c.weather_code | 0, first = !E.wx; E.wx = c; E.wxErr = null; E.forced = !!forced;
  E.cloud = (c.cloud_cover ?? 0) / 100; E.wind = c.wind_speed_10m ?? 0; E.dir = (c.wind_direction_10m ?? 0) * Math.PI / 180;
  const pr = Math.max(c.rain ?? 0, c.precipitation ?? 0);
  E.drizzle = (code >= 51 && code <= 57) ? 1 : 0;
  E.rain = (code >= 61 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 ? Math.min(1, 0.35 + pr / 4) : E.drizzle ? 0.25 : pr > 0 ? Math.min(0.5, pr / 3) : 0;
  E.storm = code >= 95 ? 1 : 0;
  const vis = c.visibility ?? 20000; E.fogK = (code === 45 || code === 48) ? 3.2 : 1 + Math.max(0, (10000 - vis) / 10000) * 1.8 + E.rain * 0.6;
  if (first && !E.holdPhase && !/[?&]sky=(day|night)/.test(location.search)) E.phase = c.is_day ? 0.3 : 0.8; /* v195i: don't flash night over ?sky=day or the real GY daylight clock */ // start the fast cycle at GY's real day/night
  chip();
}
function hud() {
  const box = document.createElement('div'); box.id = 'wxhud';
  box.style.cssText = 'position:fixed;right:8px;top:calc(env(safe-area-inset-top) + 46px);z-index:30;display:flex;gap:6px;align-items:center;font:12px/1.2 ui-monospace,Menlo,Consolas,monospace;pointer-events:none';
  const c = document.createElement('div'); c.id = 'wxchip'; c.style.cssText = 'background:rgba(0,20,14,.72);color:#9dffd2;border:1px solid #00ff9d66;border-radius:14px;padding:6px 10px;white-space:nowrap;max-width:62vw;overflow:hidden;text-overflow:ellipsis';
  c.textContent = 'GY weather…';
  const b = document.createElement('button'); b.type = 'button'; b.id = 'daynight'; b.setAttribute('aria-label', 'Toggle day / night');
  b.style.cssText = 'pointer-events:auto;min-width:44px;min-height:44px;border-radius:22px;border:1px solid #00ff9d88;background:rgba(0,20,14,.8);color:#ffe27a;font-size:20px;cursor:pointer;touch-action:manipulation';
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown']) b.addEventListener(ev, e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); E.phase = E.day > 0.5 ? 0.75 : 0.25; });
  box.append(c, b); document.body.appendChild(box); E.chip = c; E.btn = b;
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#dfe8ff;opacity:0;pointer-events:none;z-index:5;mix-blend-mode:screen'; document.body.appendChild(f); E.flashEl = f;
}
function chip() {
  if (!E.chip) return; const c = E.wx;
  if (!c) { E.chip.textContent = 'GY weather unavailable'; E.chip.title = E.wxErr || ''; return; }
  const [d, i] = DESC(c.weather_code | 0), t = c.temperature_2m != null ? Math.round(c.temperature_2m) + '°C' : '';
  E.chip.textContent = `${i} GY ${t} · ${d} · ${Math.round(E.wind)} km/h${E.forced ? ' (test)' : ''}`;
  E.chip.title = `Live Great Yarmouth weather (Open-Meteo), refreshed every 10 min. Cloud ${Math.round(E.cloud * 100)}%, visibility ${c.visibility ?? '?'} m`;
}

/* ---------- rain streaks (slanted by wind) ---------- */
function rainInit() {
  /* v116: still driven by live E.rain / E.drizzle — only the LOOK is refined:
     more, shorter, fainter grey streaks instead of crude long cyan lines. */
  const N = LITE ? 900 : 2800, pos = new Float32Array(N * 6), g = new T.BufferGeometry();
  for (let i = 0; i < N; i++) { pos[i * 6] = (Math.random() - 0.5) * 70; pos[i * 6 + 1] = Math.random() * 30; pos[i * 6 + 2] = (Math.random() - 0.5) * 70; }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
  const m = new T.LineBasicMaterial({ color: 0xc5cdd4, transparent: true, opacity: 0.2, depthWrite: false, fog: true });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; S.add(l); E.rl = { l, pos, N, g, m };
}
function rainUpdate(dt) {
  const R = E.rl; if (!R) return; const n = Math.floor(R.N * E.rain); R.g.setDrawRange(0, n * 2); if (!n) return;
  const w = Math.min(1.2, E.wind / 40), wx = -Math.sin(E.dir) * w, wz = Math.cos(E.dir) * w;
  const vy = E.drizzle ? 5.5 : 12, len = E.drizzle ? 0.16 : (0.22 + E.rain * 0.18), p = R.pos;
  for (let i = 0; i < n; i++) { const k = i * 6; let y = p[k + 1] - vy * dt;
    let x = p[k] + wx * vy * dt, z = p[k + 2] + wz * vy * dt;
    if (y < 0 || Math.abs(x - P.pos.x) > 40 || Math.abs(z - P.pos.z) > 40) { y = 16 + Math.random() * 10; x = P.pos.x + (Math.random() - 0.5) * 70; z = P.pos.z + (Math.random() - 0.5) * 70; }
    p[k] = x; p[k + 1] = y; p[k + 2] = z; p[k + 3] = x - wx * len; p[k + 4] = y + len; p[k + 5] = z - wz * len; }
  R.g.attributes.position.needsUpdate = true;
  R.m.color.setHex(0xc8d0d6);
  R.m.opacity = E.drizzle ? 0.15 : (0.18 + E.rain * 0.12);
}

/* ---------- lamps + Marine Parade lights along the Golden Mile ---------- */
function spriteTex(rgb) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, `rgba(${rgb},.85)`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); }
function lamps() {
  const R = fx.route; if (!R || R.length < 2) return;
  const STEP = LITE ? 60 : 32, heads = [], poles = [], string = [], strCol = [];
  let acc = 0, side = 1, sacc = 0, total = 0;
  for (let i = 1; i < R.length; i++) { const [ax, az] = R[i - 1], [bx, bz] = R[i], L = Math.hypot(bx - ax, bz - az); if (!L) continue; const nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let s = (STEP - acc); s < L; s += STEP) { const k = s / L, x = ax + (bx - ax) * k + nx * 6 * side, z = az + (bz - az) * k + nz * 6 * side; poles.push([x, z]); heads.push(x, 6.2, z); side = -side; }
    acc = (acc + L) % STEP;
    if (total < 1700) for (let s = (4 - sacc); s < L; s += 4) { const k = s / L; string.push(ax + (bx - ax) * k - nx * 6, 4.6 + Math.sin(s * 0.8) * 0.3, az + (bz - az) * k - nz * 6); strCol.push(1, 1, 1); }
    sacc = (sacc + L) % 4; total += L; }
  const pg = new T.CylinderGeometry(0.09, 0.12, 6.2, 5); pg.translate(0, 3.1, 0);
  const pm = new T.MeshBasicMaterial({ color: 0x1c4a3c }), im = new T.InstancedMesh(pg, pm, poles.length), M = new T.Matrix4();
  E.lampHeads = poles.slice(); poles.forEach(([x, z], i) => im.setMatrixAt(i, M.makeTranslation(x, 0, z))); im.frustumCulled = false; S.add(im);
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(heads, 3));
  E.lampMat = new T.PointsMaterial({ size: 2.6, map: spriteTex('255,200,110'), color: 0xffd28a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.1, fog: false });
  S.add(Object.assign(new T.Points(hg, E.lampMat), { frustumCulled: false }));
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(string, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(strCol, 3));
  E.strMat = new T.PointsMaterial({ size: 0.9, map: spriteTex('255,255,255'), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.2, fog: false });
  S.add(Object.assign(new T.Points(sg, E.strMat), { frustumCulled: false })); E.str = sg;
  E.lampInfo = { lamps: poles.length, parade_bulbs: string.length / 3 };
}
const PAL = [[1, 0.2, 0.6], [0.2, 1, 0.6], [1, 0.8, 0.2], [0.3, 0.6, 1]];
function strUpdate(t) { if (!E.str || t - (E.strT || 0) < 0.3) return; E.strT = t; const c = E.str.attributes.color, o = Math.floor(t * 3.3);
  for (let i = 0; i < c.count; i++) { const p = PAL[(i + o) % 4]; c.setXYZ(i, p[0], p[1], p[2]); } c.needsUpdate = true; }

/* ---------- beach waves: animated foam lines just seaward of the OSM coastline ---------- */
function waves() {
  if (!G || !G.coast) return; const s = [];
  for (const c of G.coast) { const W3 = []; for (let i = 0; i < c.length; i += 2) W3.push(warp(c[i], c[i + 1]));
    for (let k = 1; k <= (LITE ? 2 : 3); k++) for (let i = 0; i < W3.length - 1; i++) s.push(W3[i].x + k * 5, 0.12, W3[i].z, W3[i + 1].x + k * 5, 0.12, W3[i + 1].z); }
  if (!s.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(s, 3));
  E.foamMat = new T.LineBasicMaterial({ color: 0xd8fff4, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  E.foam = new T.LineSegments(g, E.foamMat); E.foam.frustumCulled = false; S.add(E.foam);
}

/* ---------- per frame ---------- */
const C = {}; const col = (k, h) => C[k] || (C[k] = new T.Color(h));

/* ---------- v195h: one night street-lighting system on the real lamp heads ----------
   Replaces the Golden Mile-only glow points as the street light source for the whole map.
   Glow sprites + ground pools are two instanced/points draws. A few pooled point lights
   (none on LITE/NEON) sit on the nearest heads so REAL/SOLID materials pick up the light.
   All of it goes through the existing ACES tone mapping; no second bloom, shadow or tone-map pass. */
const NL = { built: false, heads: [], glow: null, pool: null, lights: [], tries: 0 };
function gAt(x, z) { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {} } return 0; }
function softTex(inner) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,236,200,' + inner + ')'); g.addColorStop(0.35, 'rgba(255,206,130,0.45)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function addHead(list, x, y, z, gy) { for (const h of list) { if ((h.x - x) ** 2 + (h.z - z) ** 2 < 6.25) return; } list.push({ x, y, z, gy }); }
function collectHeads() {
  const list = [];
  const hh = S.getObjectByName('v187-lampheads');
  if (hh && hh.isInstancedMesh) {
    const a = hh.instanceMatrix.array;
    for (let i = 0; i < hh.count; i++) { const x = a[i * 16 + 12], y = a[i * 16 + 13], z = a[i * 16 + 14]; addHead(list, x, y, z, gAt(x, z)); }
  }
  // Golden Mile posts drawn by this module (heads at 6.2 m)
  if (E.lampHeads) for (const [x, z] of E.lampHeads) addHead(list, x, 6.2, z, gAt(x, z));
  const V = T.Vector3;
  S.traverse(o => {
    if (o.isInstancedMesh && (o.parent && /^v138/.test(o.parent.name || '')) && o.geometry.type === 'CylinderGeometry') {
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox;
      if (Math.abs((bb.max.y - bb.min.y) - 4.4) < 0.05) { const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const x = a[i*16+12], z = a[i*16+14]; addHead(list, x, a[i*16+13] + 2.25, z, gAt(x, z)); } }
      return;
    }
    if (!o.isMesh || o.isInstancedMesh || !o.material || Array.isArray(o.material)) return;
    const par = (o.parent && o.parent.name) || '';
    const m = o.material;
    const col = m.color ? m.color.getHexString() : '';
    let head = false, drop = 0;
    if (par === 'v188-magdalen-parade' && o.geometry.type === 'BoxGeometry' && col === 'fff3d4') head = true;
    else if (par === 'v115-bridges' && o.geometry.type === 'SphereGeometry' && col === 'ffe2a8') head = true;
    else if (par === 'v69' && col === 'ffcf7a') head = true;
    else if (m.emissive && m.emissive.getHexString() === '443318' && o.geometry.type === 'SphereGeometry') head = true; // North Drive lanterns
    else if ((par === 'v138' || par === 'v138-sgp' || par === 'v138-bure') && o.geometry.type === 'CylinderGeometry') {
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (Math.abs((bb.max.y - bb.min.y) - 4.4) < 0.05) { head = true; drop = -2.25; }
    }
    if (!head) return;
    const wp = o.getWorldPosition(new V());
    addHead(list, wp.x, wp.y - drop, wp.z, gAt(wp.x, wp.z));
  });
  return list;
}
function buildNightLights() {
  if (NL.built) return;
  const hh = S.getObjectByName('v187-lampheads');
  const neon = (window.__gfx || window.IE_GFX || 'solid') === 'neon';
  if (!hh && !neon && NL.tries++ < 240) return; // wait for v187 props (neon does not draw them)
  NL.built = true;
  const heads = collectHeads();
  NL.heads = heads;
  if (!heads.length) return;
  const gfx = () => window.__gfx || window.IE_GFX || 'solid';
  // head glow: one Points draw, small soft round sprite
  const pos = new Float32Array(heads.length * 3);
  heads.forEach((h, i) => { pos[i * 3] = h.x; pos[i * 3 + 1] = h.y; pos[i * 3 + 2] = h.z; });
  const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(pos, 3));
  NL.glowMat = new T.PointsMaterial({ size: 1.9, map: softTex(0.95), color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true, fog: true });
  NL.glow = new T.Points(gg, NL.glowMat); NL.glow.frustumCulled = false; NL.glow.name = 'v195h-lamp-glow'; NL.glow.raycast = () => {}; NL.glow.renderOrder = 3;
  S.add(NL.glow);
  // ground pools: one instanced draw of soft discs, sitting on the ground under each head
  const disc = new T.CircleGeometry(1, 20); disc.rotateX(-Math.PI / 2);
  NL.poolMat = new T.MeshBasicMaterial({ map: softTex(0.7), color: 0xffc98a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true });
  const pool = new T.InstancedMesh(disc, NL.poolMat, heads.length); pool.name = 'v195h-lamp-pools'; pool.frustumCulled = false; pool.raycast = () => {}; pool.renderOrder = 2;
  const M = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pv = new T.Vector3();
  let kept = 0;
  heads.forEach((h) => {
    const gy = h.gy;
    // skip pools that would sit over water or far below the lamp base (bad ground sample)
    let wet = false;
    if (fx.waterHit) { try { wet = !!fx.waterHit(h.x, -h.z); } catch (e) {} }
    if (wet || h.y - gy > 14 || h.y - gy < 2.2) return;
    const r = gfx() === 'lite' ? 4.2 : 5.4;
    pv.set(h.x, gy + 0.045, h.z); sc.set(r, 1, r);
    M.compose(pv, q, sc); pool.setMatrixAt(kept++, M);
  });
  pool.count = kept; pool.instanceMatrix.needsUpdate = true;
  S.add(pool); NL.pool = pool;
  // pooled real lights, created once so materials do not recompile later
  const nL = 3;
  for (let i = 0; i < nL; i++) { const lt = new T.PointLight(0xffd2a0, 0, 18, 2); lt.name = 'v195h-lamp-light'; lt.visible = gfx() !== 'lite' && gfx() !== 'neon'; S.add(lt); NL.lights.push(lt); }
  E.nightLights = { heads: heads.length, pools: kept };
}
const nlNear = [null, null, null], nlDist = new Float64Array(3), nlNorth = [];
function collectNorthLight(o) { if (o.isPointLight && o.userData && o.userData.v116) nlNorth.push(o); }
let nlInitial = false, nlRoad = null, nlHead = null, nlCacheNext = -Infinity, nlPicked = false, nlPickAt = 0, nlPickX = 0, nlPickZ = 0;
function updateNightLights() {
  buildNightLights();
  if (!NL.glow) return;
  const now = performance.now();
  if (now >= nlCacheNext) {
    // Cache fixed scene objects. Retry only while a module is missing or an object has been removed.
    const headMissing = !nlHead || !nlHead.parent;
    let roadMissing = !nlRoad || !nlRoad.parent;
    for (let i = 0; i < nlNorth.length; i++) if (!nlNorth[i].parent) roadMissing = true;
    if (headMissing || roadMissing) {
      // Both modules attach their groups directly to the scene; search only those groups.
      for (let i = 0; i < S.children.length; i++) {
        const root = S.children[i];
        if (headMissing && root.name === 'v187') { const found = root.getObjectByName('v187-lampheads'); if (found) nlHead = found; }
        if (roadMissing && root.name === 'v116') {
          nlRoad = root.getObjectByName('v116-road') || null;
          nlNorth.length = 0;
          if (nlRoad) nlRoad.traverse(collectNorthLight);
        }
      }
      if (!nlInitial) {
        nlInitial = true;
        if (!nlHead) nlHead = S.getObjectByName('v187-lampheads') || null;
        if (!nlRoad) {
          nlRoad = S.getObjectByName('v116-road') || null;
          nlNorth.length = 0;
          S.traverse(collectNorthLight);
        }
      }
    }
    nlCacheNext = now + 1000;
  }
  const night = Math.max(0, Math.min(1, 1 - (E.day ?? 1)));
  const gfx = window.__gfx || window.IE_GFX || 'solid';
  const glowK = gfx === 'neon' ? 0.62 : gfx === 'lite' ? 0.72 : gfx === 'real' ? 0.8 : 0.76;
  const poolK = gfx === 'neon' ? 0.22 : gfx === 'lite' ? 0.32 : gfx === 'real' ? 0.46 : 0.40;
  NL.glowMat.opacity = night * glowK;
  NL.glow.visible = night > 0.04;
  if (NL.pool) { NL.poolMat.opacity = night * poolK; NL.pool.visible = night > 0.06 && gfx !== 'neon'; }
  // lamp heads themselves: lit at night, unlit by day
  const hh = nlHead;
  if (hh && hh.material) hh.material.emissiveIntensity = 0.04 + night * 0.85;
  // Golden Mile glow points are superseded by the shared head glow
  if (E.lampMat) { E.lampMat.opacity = 0; E.lampMat.visible = false; }
  const lightMode = gfx !== 'lite' && gfx !== 'neon';
  const useLights = night > 0.12 && lightMode && NL.heads.length && CAM;
  const cp = CAM ? CAM.position : null;
  if (useLights && cp) {
    const dx = cp.x - nlPickX, dz = cp.z - nlPickZ;
    if (!nlPicked || now - nlPickAt >= 400 || dx * dx + dz * dz >= 9) {
      const heads = NL.heads;
      for (let j = 0; j < 3; j++) { nlNear[j] = null; nlDist[j] = Infinity; }
      for (let i = 0; i < heads.length; i++) {
        const h = heads[i], hx = h.x - cp.x, hz = h.z - cp.z, d = hx * hx + hz * hz;
        if (d >= nlDist[2]) continue;
        let j = 2;
        while (j > 0 && d < nlDist[j - 1]) { nlDist[j] = nlDist[j - 1]; nlNear[j] = nlNear[j - 1]; j--; }
        nlDist[j] = d; nlNear[j] = h;
      }
      for (let i = 0; i < NL.lights.length; i++) { const h = nlNear[i]; if (h) NL.lights[i].position.set(h.x, h.y - 0.3, h.z); }
      nlPicked = true; nlPickAt = now; nlPickX = cp.x; nlPickZ = cp.z;
    }
  } else nlPicked = false;
  for (let i = 0; i < NL.lights.length; i++) {
    const lt = NL.lights[i];
    // Keep the REAL/SOLID light count constant to avoid material recompiles.
    lt.visible = lightMode;
    lt.intensity = useLights && cp && nlNear[i] && nlDist[i] <= 70 * 70 ? night * (gfx === 'real' ? 10 : 8) : 0;
  }
  // North Drive's own fixed lamp lights: keep them, but only as part of this night system and never brighter than the pooled ones
  for (let i = 0; i < nlNorth.length; i++) { const o = nlNorth[i]; o.intensity = Math.min(o.intensity, night * 4.2); if (gfx === 'lite') { o.intensity = 0; o.visible = false; } }
}

function update(t, dt) {
  if (!E.holdPhase) E.phase = (E.phase + dt / CYCLE) % 1; /* v116: holdPhase freezes the 5-min cycle so the sky can follow real GY time */
  const sun = Math.sin((E.phase - 0.05) * Math.PI * 2); // >0 day; noon at phase .30, midnight .80
  E.day = Math.min(1, Math.max(0, sun * 2.2 + 0.5)); const night = 1 - E.day, gloom = Math.min(1, E.cloud * 0.6 + E.rain * 0.4);
  if (E.btn) { const s = E.day > 0.5 ? '☀' : '☾'; if (E.btn.textContent !== s) E.btn.textContent = s; }
  const dk = E.day * (1 - gloom * 0.55);
  if (S.background && E.bg0) S.background.copy(E.bg0).lerp(col('dayBg', gloom > 0.5 ? 0x45525a : 0x3a6a8a), dk * 0.85);
  if (fx.sky && fx.sky.uniforms.uDay) { fx.sky.uniforms.uDay.value = dk; fx.sky.uniforms.uGloom.value = gloom; } if (fx.sea && fx.sea.uniforms.uDay) fx.sea.uniforms.uDay.value = dk; // v45: daylight blue sea
  if (S.fog && E.fogC0) { S.fog.color.copy(E.fogC0).lerp(col('dayFog', 0x5d7a80), dk * 0.7); S.fog.density = E.fogD0 * E.fogK * (LITE ? 0.8 : 1); }
  if (!(fx.earth && fx.earth.info && fx.earth.info.sky)) { for (const a of E.amb) a.intensity = 1.2 + dk * 1.6; }
  if (fx.goldMat && fx.goldMat.uniforms.uGlow) fx.goldMat.uniforms.uGlow.value = 0.8 + night * 1.0;
  if (fx.lmMat) fx.lmMat.opacity = 0.6 + night * 0.4;
  if (fx.wheel) fx.wheel.traverse(o => { if (o.isLineSegments || o.isLineLoop) { o.material.color.setHex(night > 0.5 ? 0xff7ad9 : 0x00ff9d); } });
  try { updateNightLights(); } catch (e) { err('night-lights', e); }
  if (E.lampMat) E.lampMat.opacity = 0; if (E.strMat) E.strMat.opacity = 0.15 + night * 0.85;
  strUpdate(t);
  const w = Math.min(1, E.wind / 50);
  const wh = E.marine ? E.waveH : (0.45 + w * 1.6 + E.storm * 0.7);
  const wp = E.marine ? E.wavePeriod : Math.max(3.5, 7.5 - w * 3.0);
  const wd = E.marine ? E.waveDir : (E.dir || 0.75);
  if (fx.sea && fx.sea.uniforms) {
    if (fx.sea.uniforms.uAmp) fx.sea.uniforms.uAmp.value = Math.max(0.45, Math.max(0.35, Math.min(3.2, wh * 0.95 + w * 0.35 + E.storm * 0.45)));
    if (fx.sea.uniforms.uWaveDir) fx.sea.uniforms.uWaveDir.value.set(-Math.sin(wd), -Math.cos(wd));
    if (fx.sea.uniforms.uWaveSpeed) fx.sea.uniforms.uWaveSpeed.value = Math.max(0.55, Math.min(2.4, 6.283 / wp));
    if (fx.sea.uniforms.uSurf) fx.sea.uniforms.uSurf.value = Math.max(0.3, Math.min(1.8, wh * 0.8 + w * 0.3));
  }
  if (E.foam && !RED) { const sp = Math.max(0.22, Math.min(0.95, 1.8 / wp + w * 0.25)), ph = (t * sp) % 1; E.foam.position.x = -ph * (4.5 + wh * 2.5); E.foamMat.opacity = Math.min(0.85, (0.18 + wh * 0.22) * Math.sin(ph * Math.PI) + 0.12); }
  if (!RED) rainUpdate(dt);
  /* v190: disabled screen-wide white lightning flash overlay (caused continuous screen flashing) */
  if (E.flashEl && E.flashEl.style.opacity !== '0') E.flashEl.style.opacity = '0';
}
