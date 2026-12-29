/* v175 (14 Dec 2026, preview only). IE_V175=false removes it.
   Real-scale buses (vinish city bus, open-top on 1C) and a Wherry commuter,
   with the path, lookahead yaw, seat and pavement alight left to v163.
   Earth-tone façades and mapped greens get ambientCG colour + roughness.
   A few people walk a real bus route. One objective: play a track at the Iron Duke.
   Viewpoint, murals, Wherry geometry and Manhunt rules are not touched. */
export function initV175({ T, S, warp, fx, P, LITE }) {
  const info = { buses: 0, train: false, dressed: 0, walkers: 0 }; window.__fx175 = info;
  if (window.IE_V175 === false) { info.off = true; return { info, update() {} }; }

  const gAt = (x, z) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {} } return 0; };
  const player = () => P || (window.__world && window.__world.player);
  const SKIP = /v163|v164|v168|v109-office|v87|v161|v152|v116|v69-iron-duke|v114|viper|arcade|holo|mural|sign|player|presence|label|neon|v175/;

  const loadTex = (url, srgb) => new Promise((res, rej) => {
    new T.TextureLoader().load(url, t => {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.colorSpace = srgb ? T.SRGBColorSpace : T.LinearSRGBColorSpace;
      t.anisotropy = 4;
      res(t);
    }, undefined, rej);
  });

  let mats = null;
  function toneOf(hex) {
    const r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255;
    if (b > r + 25 && b > g + 10) return null;
    if (r > 170 && b > 130 && g < 110) return null;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (chroma < 18 && r > 210) return null;
    if (g > r + 15 && g > b + 18 && r < 150 && b < 110 && g < 190) return 'grass';
    if (r > 80 && r < 200 && g > 40 && g < r * 0.72 && b < g && b > 18 && r - g > 25 && r - b > 40) return 'brick';
    if (r > 185 && g > 165 && b > 130 && b < 230 && r >= g - 5 && (r - b) < 80) return 'plaster';
    if (r >= 45 && r <= 110 && g >= 30 && g <= 95 && b >= 22 && b <= 80 && r > b + 6 && r + g + b > 110 && r + g + b < 280) return 'roof';
    return null;
  }
  function ancestorSkip(o) {
    for (let p = o; p; p = p.parent) {
      const n = p.name || '';
      if (SKIP.test(n)) return true;
    }
    return false;
  }
  function inNamed(o, re) {
    for (let p = o; p; p = p.parent) if (p.name && re.test(p.name)) return true;
    return false;
  }

  const dress = () => {
    if (!mats) return;
    let n = 0;
    S.traverse(o => {
      if (n > 2200 || !o.isMesh || o.isInstancedMesh) return;
      if (o.userData.v175tex || ancestorSkip(o)) return;
      const mat = o.material;
      if (!mat || mat.map || mat.transparent || mat.opacity < 1 || mat.fog === false || mat.vertexColors) return;
      if (mat.customProgramCacheKey) { try { const k = String(mat.customProgramCacheKey()); if (/facade|v175/.test(k)) return; } catch (e) {} }
      const col = mat.color; if (!col || !col.isColor) return;
      let tone = toneOf(col.getHex());
      if (inNamed(o, /v159-greens|v160-grounds/)) tone = tone === 'grass' ? 'grass' : null;
      if (!tone || !mats[tone]) return;
      /* v177: lit PBR needs normals; many extruded/merged meshes were built for MeshBasic without them (rendered black) */
      try { if (o.geometry && !o.geometry.attributes.normal) o.geometry.computeVertexNormals(); } catch (e) {}
      o.material = mats[tone];
      o.userData.v175tex = tone;
      n++;
    });
    info.dressed += n;
  };

  const templates = {};
  const prep = root => { root.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return root; };
  let loaderP = null;
  function loader() {
    if (!loaderP) loaderP = import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader());
    return loaderP;
  }
  function glb(url, key) {
    if (templates[key]) return Promise.resolve(templates[key]);
    return loader().then(L => new Promise((res, rej) => {
      L.load(url, g => {
        /* v181: only accept a model that actually has drawable meshes with a sane size; otherwise keep the procedural vehicle */
        if (window.IE_V181 !== false) { let n = 0; g.scene.traverse(c => { if (c.isMesh && c.geometry && c.geometry.attributes.position && c.geometry.attributes.position.count) n++; });
          const sz = new T.Box3().setFromObject(g.scene).getSize(new T.Vector3()); if (!n || !(sz.length() > 2 && sz.length() < 80)) return rej(new Error(key + ' model has no visible meshes (' + n + ', ' + sz.length().toFixed(1) + ' m)')); }
        templates[key] = prep(g.scene); res(templates[key]); }, undefined, rej);
    }));
  }

  function swapBuses() {
    const root = S.getObjectByName('v163');
    if (!root) return Promise.resolve(false);
    const buses = [];
    root.traverse(o => {
      if (o.userData && o.userData.seat && !o.userData.realBusV175 && !o.userData.v175lock) {
        o.userData.v175lock = true;
        buses.push(o);
      }
    });
    if (!buses.length) return Promise.resolve(info.buses > 0);
    const needOpen = buses.some(b => b.userData.open || b.userData.routeId === '1C');
    const fail = (e) => { buses.forEach(b => { if (!b.userData.realBusV175) b.userData.v175lock = false; }); info.busErr = String(e); return false; };
    return Promise.all([
      glb('/assets/models/city-bus.glb', 'city'),
      needOpen ? glb('/assets/models/open-top-bus.glb', 'open') : Promise.resolve(null)
    ]).then(([city, open]) => {
      let n = 0;
      for (const bus of buses) {
        if (bus.userData.realBusV175) continue;
        const isOpen = !!(bus.userData.open || bus.userData.routeId === '1C');
        const src = isOpen && open ? open : city;
        if (!src) { bus.userData.v175lock = false; continue; }
        if (window.IE_V181 !== false && window.IE_V188 === false) bus.userData.v175proc = bus.children.slice(); /* v188: never fall back to box bus */
        while (bus.children.length) bus.remove(bus.children[0]);
        const clone = src.clone(true);
        /* both models already face +Z, doors on -X (UK kerb). Do not spin them. Wheels already sit on y=0. */
        clone.rotation.y = 0;
        if (isOpen) clone.scale.set(2.55 / 2.96, 4.35 / 4.89, 1.0); else clone.scale.set(2.55 / 2.98, 1.0, 1.0);
        clone.position.y = 0;
        bus.add(clone);
        /* v193: dynamic LED destination blind on front of GLB bus, updated per leg by v163 */
        {
          const bc = document.createElement('canvas'); bc.width = 512; bc.height = 96;
          const bctx = bc.getContext('2d');
          const btex = new T.CanvasTexture(bc); btex.colorSpace = T.SRGBColorSpace;
          const paintBlind = (txt) => {
            bctx.fillStyle = '#0d1014'; bctx.fillRect(0, 0, 512, 96);
            bctx.strokeStyle = '#3a404a'; bctx.lineWidth = 4; bctx.strokeRect(2, 2, 508, 92);
            bctx.fillStyle = '#ffcf54'; bctx.font = 'bold 42px ui-monospace, Arial, sans-serif';
            bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
            bctx.fillText(String(txt || bus.userData.routeId || ''), 256, 48, 488);
            btex.needsUpdate = true;
          };
          paintBlind(bus.userData.dest || bus.userData.routeId || '');
          const blind = new T.Mesh(new T.PlaneGeometry(1.75, 0.34), new T.MeshBasicMaterial({ map: btex }));
          blind.position.set(0, isOpen ? 2.52 : 2.58, isOpen ? 5.15 : 5.32);
          bus.add(blind);
          bus.userData.setBlind = paintBlind;
        }
        bus.userData.seat = isOpen ? new T.Vector3(-0.35, 3.65, 2.3) : new T.Vector3(-0.42, 1.72, 2.5);
        bus.userData.realBusV175 = true; bus.visible = true;
        n++;
      }
      info.buses += n;
      return n > 0;
    }).catch(fail);
  }

  function swapTrain() {
    const dmu = S.getObjectByName('v163-dmu');
    if (!dmu || dmu.userData.realTrainV175 || dmu.userData.v175lock) return Promise.resolve(!!(dmu && dmu.userData.realTrainV175));
    dmu.userData.v175lock = true;
    return glb('/assets/models/commuter-train.glb', 'train').then(src => {
      if (dmu.userData.realTrainV175) return true;
      dmu.children.forEach(c => { c.visible = false; });
      /* ~2.70 m wide, ~3.55 m high, ~20 m per car. Two cars, pantograph off (the Wherry sets are diesel). */
      const sc = new T.Vector3(2.70 / 3.438, 3.55 / 4.07, 20.2 / 20.785);
      for (const z of [-10.35, 10.35]) {
        const c = src.clone(true);
        c.scale.copy(sc);
        c.position.set(0, 0, z);
        c.traverse(o => { if (o.name === 'Pantograph') o.visible = false; });
        dmu.add(c);
      }
      dmu.userData.realTrainV175 = true; dmu.visible = true;
      info.train = true;
      return true;
    }).catch(e => { dmu.userData.v175lock = false; info.trainErr = String(e); return false; });
  }

  /* ---------- a few people on a real route, even when Manhunt is off ---------- */
  const walkers = [];
  const person = (color) => {
    const g = new T.Group();
    const mat = new T.MeshStandardMaterial({ color, roughness: 0.8 });
    const limb = (geo, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
    limb(new T.CylinderGeometry(0.16, 0.18, 0.62, 8), 0, 1.15, 0);
    limb(new T.SphereGeometry(0.13, 8, 6), 0, 1.58, 0);
    const leg = new T.CylinderGeometry(0.07, 0.06, 0.72, 6);
    const arm = new T.CylinderGeometry(0.045, 0.04, 0.52, 6);
    g.userData.legs = [limb(leg, -0.08, 0.36, 0), limb(leg, 0.08, 0.36, 0)];
    g.userData.arms = [limb(arm, -0.26, 1.12, 0), limb(arm, 0.26, 1.12, 0)];
    return g;
  };
  const walkGrp = new T.Group(); walkGrp.name = 'v175-walkers'; S.add(walkGrp);
  if (window.IE_V188 === false) fetch(new URL('../data/v170-bus-paths.json', import.meta.url)).then(r => r.json()).then(d => {
    const road = (d['8'] && d['8'].path) || (d['1'] && d['1'].path);
    if (!road || road.length < 4) return;
    const pts = road.map(([e, n]) => { const p = warp(e, n); return { x: p.x, z: p.z }; });
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    const L = cum[cum.length - 1] || 1;
    const at = s => {
      s = ((s % L) + L) % L;
      let lo = 0, hi = cum.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      const a = pts[lo], b = pts[Math.min(hi, pts.length - 1)], f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
      return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, dx: b.x - a.x, dz: b.z - a.z };
    };
    const cols = [0x1c2430, 0x6b3a2a, 0x243656, 0x3a3a3a, 0x5a4632];
    for (let i = 0; i < 5; i++) {
      const m = person(cols[i]);
      walkGrp.add(m);
      walkers.push({ m, s: L * i / 5, L, at, side: i % 2 ? 1 : -1 });
    }
    info.walkers = walkers.length;
    info.walkerRoute = d['8'] ? '8' : '1';
  }).catch(e => { info.walkErr = String(e); });

  /* ---------- Iron Duke: play a track here ---------- */
  const DUKE = (() => { const p = warp(122, 2692); return { e: 122, n: 2692, x: p.x, z: p.z }; })();
  const signC = document.createElement('canvas'); signC.width = 512; signC.height = 256;
  const sg = signC.getContext('2d');
  sg.fillStyle = '#1a120c'; sg.fillRect(0, 0, 512, 256);
  sg.strokeStyle = '#ffcc66'; sg.lineWidth = 10; sg.strokeRect(8, 8, 496, 240);
  sg.fillStyle = '#ffe9a8'; sg.textAlign = 'center'; sg.font = 'bold 42px Georgia,serif';
  sg.fillText('THE IRON DUKE', 256, 78);
  sg.font = '28px Georgia,serif'; sg.fillStyle = '#f4efe4';
  sg.fillText('Play a track while you', 256, 140);
  sg.fillText('stand outside.', 256, 182);
  const stex = new T.CanvasTexture(signC); stex.colorSpace = T.SRGBColorSpace;
  const sign = new T.Mesh(new T.PlaneGeometry(2.2, 1.1), new T.MeshBasicMaterial({ map: stex, side: T.DoubleSide }));
  const sp = warp(140, 2690);
  sign.position.set(sp.x, gAt(sp.x, sp.z) + 2.2, sp.z);
  sign.name = 'v175-duke-sign';
  S.add(sign);
  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;z-index:28;left:50%;bottom:calc(78px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 12px;background:rgba(8,10,14,.9);color:#ffe9a8;border:1px solid #ffcc66;border-radius:8px;font:600 13px ui-monospace,monospace;display:none;max-width:92vw;text-align:center';
  document.body.appendChild(hud);
  let quest = false;
  try { quest = localStorage.getItem('ie-quest-iron-duke') === '1'; } catch (e) {}
  info.quest = quest ? 'done' : 'open';

  Promise.all([
    loadTex('/assets/textures/cc0/brick-color.jpg', true),
    loadTex('/assets/textures/cc0/brick-rough.jpg', false),
    loadTex('/assets/textures/cc0/concrete-color.jpg', true),
    loadTex('/assets/textures/cc0/concrete-rough.jpg', false),
    loadTex('/assets/textures/cc0/grass-color.jpg', true),
    loadTex('/assets/textures/cc0/grass-rough.jpg', false)
  ]).then(([bc, br, cc, cr, gc, gr]) => {
    const pbr = (map, rough, color, tile, off) => {
      const m = new T.MeshStandardMaterial({
        color, map, roughnessMap: rough, roughness: 1, metalness: 0, side: T.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off
      });
      m.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader.replace('#include <worldpos_vertex>',
          `#include <worldpos_vertex>
           {
             /* v177: own world position; three only declares worldPosition when shadows/envmaps are on (shader failed to compile otherwise) */
             vec4 v175wp = vec4( transformed, 1.0 );
             #ifdef USE_INSTANCING
               v175wp = instanceMatrix * v175wp;
             #endif
             v175wp = modelMatrix * v175wp;
             vec3 wn = mat3(modelMatrix) * normal;
             float nl = length(wn);
             vec2 uvw = v175wp.xz;
             if (nl > 0.15) {
               wn /= nl;
               if (abs(wn.y) > 0.55) uvw = v175wp.xz;
               else if (abs(wn.x) > abs(wn.z)) uvw = vec2(v175wp.z, v175wp.y);
               else uvw = vec2(v175wp.x, v175wp.y);
             }
             uvw /= ${tile.toFixed(2)};
             #ifdef USE_MAP
               vMapUv = uvw;
             #endif
             #ifdef USE_ROUGHNESSMAP
               vRoughnessMapUv = uvw;
             #endif
           }`);
      };
      m.customProgramCacheKey = () => 'v175w' + tile + off;
      return m;
    };
    mats = {
      brick: pbr(bc, br, 0xffffff, 2.4, -1),
      plaster: pbr(cc, cr, 0xf3ead8, 3.0, -1),
      roof: pbr(cc, cr, 0x5c564e, 2.6, -1),
      grass: pbr(gc, gr, 0xffffff, 6.0, -2)
    };
    dress();
  }).catch(e => { info.dressErr = String(e); });

  let tries = 0;
  const retry = () => {
    tries++;
    let lvl = window.__gfx || window.IE_GFX; if (window.IE_V181 !== false && !lvl) { try { lvl = (location.search.match(/[?&]gfx=(neon|lite|solid|real)/) || [])[1] || localStorage.getItem('IE_GFX'); } catch (e) {} } /* v181: read the level before v116 sets it, so buses and train get the same choice */
    const lite = window.IE_V179 !== false && lvl === 'lite';
    info.liteBus = false;
    swapBuses(); swapTrain();
    if (mats && (tries === 1 || tries === 8 || tries === 18)) dress();
    if (tries < 36 && !info.liteBus && (info.buses < 1 || !info.train)) setTimeout(retry, 700); else if (info.liteBus && tries < 18) setTimeout(retry, 700);
  };
  setTimeout(retry, 800);

  return { info, update(t, dt) {
    const step = 1.3 * dt;
    if (!info._buses || info._busScan < 8) {
      info._busScan = (info._busScan || 0) + 1;
      if (!info._buses || !info._buses.length) {
        info._buses = [];
        const root = S.getObjectByName('v163');
        if (root) root.traverse(o => { if (o.name === 'v163-bus') info._buses.push(o); });
      }
    }
    const busAt = info._busWp || (info._busWp = new T.Vector3());
    for (const w of walkers) {
      w.s += step;
      const q = w.at(w.s), q2 = w.at(w.s + 2);
      const dx = q.dx || (q2.x - q.x), dz = q.dz || (q2.z - q.z), len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      let off = 5.2;
      for (const b of info._buses || []) {
        b.getWorldPosition(busAt);
        const ex = q.x + nx * w.side * off - busAt.x, ez = q.z + nz * w.side * off - busAt.z;
        if (ex * ex + ez * ez < 36) off = 8.2;
      }
      const x = q.x + nx * w.side * off, z = q.z + nz * w.side * off;
      const y = gAt(x, z);
      w.m.position.set(x, y, z);
      w.m.rotation.y = Math.atan2(q2.x - q.x, q2.z - q.z);
      const sw = Math.sin(t * 4.2 + w.s) * 0.45;
      w.m.userData.legs[0].rotation.x = sw; w.m.userData.legs[1].rotation.x = -sw;
      w.m.userData.arms[0].rotation.x = -sw; w.m.userData.arms[1].rotation.x = sw;
    }
    if (sign && !info.signY) { sign.position.y = gAt(sign.position.x, sign.position.z) + 2.2; info.signY = true; }
    const p = player();
    if (!p || window.__ieInside) { hud.style.display = 'none'; return; }
    const near = Math.hypot(p.pos.x - DUKE.x, p.pos.z - DUKE.z) < 22;
    const playing = !!(window.JX && JX.current && JX.playing);
    if (!quest && near && playing) {
      quest = true; info.quest = 'done';
      try { localStorage.setItem('ie-quest-iron-duke', '1'); } catch (e) {}
    }
    if (quest && info.questToast !== 'hide') {
      hud.style.display = near ? 'block' : 'none';
      hud.textContent = 'Iron Duke · you played a track here';
      if (!info.questAt) info.questAt = performance.now();
      if (performance.now() - info.questAt > 8000) info.questToast = 'hide';
    } else if (!quest && near) {
      hud.style.display = 'block';
      hud.textContent = playing ? 'Iron Duke · this track counts' : 'Iron Duke · open Playlists and start a track';
    } else hud.style.display = 'none';
  } };
}
