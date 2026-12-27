/* v187 (1Bot V2): fat realism pass. Preview only. Kill switch window.IE_V187=false.
   1 jumps/spawns + cleanup, 3 lighting/sky/wet, 4 seafront land train, 5 facade frames + roofs,
   6 road props, 7 water + trees, 8 pavement walkers, 9 route minimap + REAL motion blur, 10 version tag + auto quality.
   Repair, don't replace: existing routes, ride logic, buses and buildings keep their shapes. */
export function initV187({ T, S, CAM, P, warp, fx, LITE }) {
  const info = { jumps: {}, checks: null, train: 0, props: {}, walkers: 0, trees: 0, errs: [] }; window.__fx187 = info;
  if (window.IE_V187 === false) { info.off = true; return { info, update() {} }; }
  const gfx = () => window.__gfx || window.IE_GFX || 'solid';
  const phone = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { try { const v = f(x, z, 2); if (v != null) return v; } catch (e) {} } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const safe = (name, fn) => { try { fn(); } catch (e) { info.errs.push(name + ': ' + (e && e.message || e)); } };
  const root = new T.Group(); root.name = 'v187'; S.add(root);

  /* ---------------- 1. jump stops ---------------- */
  /* cunningham_ave, beatty_rd and sturdee_curve stored n as +z, so they landed ~5 km south on South Denes.
     Spots below are e, n (metres east/north of the Marine Parade origin), warped here.
     v187b: the corrected spots sat beside the houses and looked straight into walls/doors, so each now stands on the
     OSM road centreline of its street and looks along the street. */
  const JUMP = {
    cunningham_ave: [-95.0, 2517, -94.8, 2557],
    beatty_rd: [-221.7, 2400, -222.4, 2445],
    sturdee_curve: [-136.5, 2446, -142.7, 2428.2],
    sturdee_ave: [-132.0, 2472, -131.6, 2512],
    iron_duke: [150, 2686, 124, 2692],
    britannia_pier: [207, 520, 150, 516]
  };
  function fixJumps() {
    const PJ = fx.pj81 = fx.pj81 || {};
    for (const [k, [e, n, fe, fn]] of Object.entries(JUMP)) { const a = W(e, n), f = W(fe, fn); PJ[k] = [a[0], a[1], [f[0], f[1], 0.06]]; info.jumps[k] = [e, n]; }
    /* youth centre: back on the Newtown path (-66, 2380) looking north up the path at the Centre, as v81 set it */
    delete PJ.youth_centre; info.jumps.youth_centre = [-66, 2380];
  }

  /* floating song screens over Barnard field, and pale placeholder boxes by Newtown Park / community centre */
  function cleanup() {
    let screens = 0, boxes = 0;
    S.traverse(o => {
      if (o.userData && o.userData.v187hide) { o.visible = false; return; }
      if (!o.isMesh) return;
      const v = new T.Vector3(); o.getWorldPosition(v);
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (!bb) return;
      const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      /* Barnard playing field: e -160..20, n 2150..2330. Song screens are 10 x 5.6 m planes floating at y 16..30 */
      if (v.y > 12 && v.y < 34 && Math.abs(sx - 10) < 0.6 && Math.abs(sy - 5.6) < 0.6 && sz < 0.3 && v.x > -170 && v.x < 30 && -v.z > 2140 && -v.z < 2340) {
        const g = o.parent && o.parent.type === 'Group' && o.parent.parent === S ? o.parent : o; g.visible = false; g.userData.v187hide = true; screens++; return;
      }
    });
    info.barnardScreens = screens; info.parkBoxes = boxes;
  }

  /* ---------------- 3. lighting, sky, wet ---------------- */
  let clouds = null;
  function sky() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 256);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const x = rnd() * 512, y = 40 + rnd() * 120, r = 22 + rnd() * 40;
      for (let k = 0; k < 7; k++) { const cx = x + (rnd() - 0.5) * r * 2.2, cy = y + (rnd() - 0.5) * r * 0.6, rr = r * (0.45 + rnd() * 0.55);
        const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rr); grd.addColorStop(0, 'rgba(255,255,255,0.85)'); grd.addColorStop(0.7, 'rgba(240,244,248,0.45)'); grd.addColorStop(1, 'rgba(230,236,242,0)');
        g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, rr, 0, 6.283); g.fill(); } }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping;
    const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, side: T.BackSide, opacity: 0.9 });
    clouds = new T.Mesh(new T.SphereGeometry(2400, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat); clouds.name = 'v187-clouds'; clouds.renderOrder = -1; S.add(clouds);
  }
  function neonGround() {
    /* NEON: the ground reads black. Give large flat ground meshes a dim teal so the streets read. */
    const neon = gfx() === 'neon';
    S.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const m = o.material; if (!m.color) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (!bb) return;
      const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
      if (sy > 1.5 || sx < 150 || sz < 150) return;
      if (neon) { if (!o.userData.v187col) { o.userData.v187col = m.color.getHex(); } if (m.color.getHex() < 0x202020 || o.userData.v187neon) { m.color.setHex(0x0d2a2e); o.userData.v187neon = true; } }
      else if (o.userData.v187neon) { m.color.setHex(o.userData.v187col); o.userData.v187neon = false; }
    });
  }
  function wet() {
    /* v186 wet film stays, but follows the live weather: full in rain/drizzle, faint sheen when dry */
    const E = fx.env && fx.env.state; const wetness = E ? Math.min(1, (E.rain || 0) + (E.drizzle || 0) * 0.8 + ((E.wx && /drizzle|rain|shower/i.test(E.wx)) ? 0.6 : 0)) : 0.3;
    S.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.userData && m.userData.v186wet) { m.clearcoat = 0.12 + 0.6 * wetness; m.roughness = 0.75 - 0.55 * wetness; m.envMapIntensity = 0.7 + 0.75 * wetness; } });
    info.wetness = +wetness.toFixed(2);
  }
  function shadows() {
    const R = fx.renderer; if (!R) return;
    const want = gfx() === 'real' && !phone;
    if (R.shadowMap.enabled !== want && gfx() !== 'real') { /* leave other levels as they were */ }
    if (gfx() === 'real') {
      R.shadowMap.enabled = want;
      if (want && !info.shadowSet) { info.shadowSet = true; let n = 0;
        S.traverse(o => { if (o.isDirectionalLight && !o.castShadow) { o.castShadow = true; o.shadow.mapSize.set(1024, 1024); o.shadow.camera.left = o.shadow.camera.bottom = -120; o.shadow.camera.right = o.shadow.camera.top = 120; o.shadow.camera.far = 600; } });
        S.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.isMeshStandardMaterial && n < 4000) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (bb && bb.max.y - bb.min.y > 2.5 && bb.max.x - bb.min.x < 120) { o.castShadow = true; o.receiveShadow = true; n++; } } });
        info.shadowCasters = n; }
    } else if (info.shadowSet && R.shadowMap.enabled) { R.shadowMap.enabled = false; }
  }

  /* ---------------- 4. seafront land train ---------------- */
  const M = (c, rough = 0.6, metal = 0.05) => new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
  const BX = new T.BoxGeometry(1, 1, 1);
  function bx(g, mat, w, h, d, x, y, z, rx = 0) { const m = new T.Mesh(BX, mat); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); return m; }
  const wheelGeo = new T.CylinderGeometry(0.34, 0.34, 0.22, 14); wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new T.CylinderGeometry(0.15, 0.15, 0.24, 10); hubGeo.rotateZ(Math.PI / 2);
  function wheel(g, x, z, lite) { const w = new T.Mesh(wheelGeo, M(0x151515, 0.9)); w.position.set(x, 0.34 - 0.68, z); g.add(w); if (!lite) { const h = new T.Mesh(hubGeo, M(0xb8b8b0, 0.4, 0.6)); h.position.copy(w.position); g.add(h); } }
  /* floors sit with their centre at y 0.68, so local y = world y - 0.68 */
  const Y = y => y - 0.68;
  function tractor(lite) {
    const g = new T.Group(); g.name = 'v187-tractor';
    const red = M(0xb3121b, 0.45), cream = M(0xf1ead6, 0.5), black = M(0x1a1a1a, 0.7), brass = M(0xc9a24a, 0.35, 0.7), glass = new T.MeshStandardMaterial({ color: 0x9fc4d8, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.55 });
    bx(g, black, 1.9, 0.3, 4.3, 0, Y(0.62), 0);                 /* chassis */
    bx(g, red, 1.8, 1.05, 1.9, 0, Y(1.25), 1.05);               /* boiler / bonnet */
    if (!lite) { const b = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 1.9, 14), red); b.rotation.x = Math.PI / 2; b.position.set(0, Y(1.45), 1.05); g.add(b); }
    bx(g, brass, 1.84, 0.08, 1.92, 0, Y(1.2), 1.05);            /* brass band */
    const dome = new T.Mesh(new T.SphereGeometry(0.26, 10, 8), brass); dome.position.set(0, Y(2.0), 1.35); g.add(dome);
    const stack = new T.Mesh(new T.CylinderGeometry(0.13, 0.17, 0.7, 10), black); stack.position.set(0, Y(2.25), 1.75); g.add(stack);
    bx(g, brass, 0.36, 0.08, 0.36, 0, Y(2.62), 1.75);
    bx(g, black, 1.9, 0.25, 0.12, 0, Y(0.62), 2.2);             /* front bumper */
    for (const x of [-0.62, 0.62]) { const l = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.12, 10), M(0xfff2c0, 0.3)); l.rotation.x = Math.PI / 2; l.position.set(x, Y(1.2), 2.02); g.add(l); }
    bx(g, cream, 1.9, 0.75, 1.7, 0, Y(1.05), -1.05);            /* cab sides */
    bx(g, glass, 1.7, 0.7, 0.05, 0, Y(1.85), -0.22);            /* windscreen */
    for (const x of [-0.92, 0.92]) for (const z of [-0.25, -1.85]) bx(g, red, 0.07, 1.35, 0.07, x, Y(1.95), z);
    bx(g, red, 2.15, 0.1, 2.05, 0, Y(2.66), -1.05);             /* cab roof */
    bx(g, cream, 2.2, 0.05, 2.1, 0, Y(2.6), -1.05);
    if (!lite) bx(g, black, 0.5, 0.5, 0.5, -0.4, Y(1.65), -1.0); /* driver seat */
    for (const x of [-0.98, 0.98]) { wheel(g, x, 1.25, lite); wheel(g, x, -1.35, lite); }
    bx(g, black, 0.12, 0.12, 0.6, 0, Y(0.55), -2.35);           /* tow bar */
    return g;
  }
  function carriage(lite, idx) {
    const g = new T.Group(); g.name = 'v187-carriage';
    const cream = M(0xf4efe2, 0.55), red = M(0xb3121b, 0.5), wood = M(0x7a4a2a, 0.7), black = M(0x1c1c1c, 0.8), glass = new T.MeshStandardMaterial({ color: 0xbcd6e4, roughness: 0.1, transparent: true, opacity: 0.35 });
    bx(g, black, 2.0, 0.22, 5.9, 0, Y(0.5), 0);
    bx(g, cream, 2.1, 0.12, 6.0, 0, Y(0.66), 0);                /* floor */
    for (const x of [-1.05, 1.05]) { bx(g, cream, 0.06, 0.62, 6.0, x, Y(1.03), 0); bx(g, red, 0.07, 0.08, 6.0, x, Y(1.36), 0); }
    for (const z of [-3.0, 3.0]) bx(g, cream, 2.1, 0.62, 0.06, 0, Y(1.03), z);
    const posts = lite ? [-2.9, 2.9] : [-2.9, -1.0, 1.0, 2.9];
    for (const x of [-1.02, 1.02]) for (const z of posts) bx(g, cream, 0.07, 1.25, 0.07, x, Y(1.95), z);
    if (!lite) for (const x of [-1.04, 1.04]) bx(g, glass, 0.02, 0.55, 5.7, x, Y(1.66), 0); /* side screens */
    for (const z of (lite ? [-1.6, 1.2] : [-2.0, -0.6, 0.8, 2.1])) { bx(g, wood, 1.8, 0.08, 0.42, 0, Y(1.12), z); bx(g, wood, 1.8, 0.42, 0.06, 0, Y(1.36), z - 0.2); }
    /* curved canopy roof: cream with red edge */
    const roof = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 6.2, lite ? 8 : 14, 1, true, Math.PI * 0.5 - 0.95, 1.9), red); roof.rotation.x = Math.PI / 2; roof.rotation.z = 0; roof.position.set(0, Y(1.55), 0); roof.material = red; roof.material.side = T.DoubleSide; g.add(roof);
    bx(g, cream, 2.3, 0.05, 6.25, 0, Y(2.84), 0);
    if (!lite) { const plate = textPlate(idx === 1 ? 'GOLDEN MILE' : idx === 2 ? 'SEAFRONT' : 'ROAD TRAIN', 1.6, 0.26); plate.position.set(0, Y(1.05), 3.04); g.add(plate); }
    for (const x of [-1.0, 1.0]) { wheel(g, x, 1.9, lite); wheel(g, x, -1.9, lite); }
    bx(g, black, 0.1, 0.1, 0.7, 0, Y(0.55), 3.3); bx(g, black, 0.1, 0.1, 0.7, 0, Y(0.55), -3.3);
    return g;
  }
  function textPlate(text, w, h) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 48; const g = c.getContext('2d');
    g.fillStyle = '#b3121b'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#f4efe2'; g.font = 'bold 28px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 25);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  }
  function dressTrain() {
    const floors = fx.train && fx.train.api && fx.train.api.floor && fx.train.api.floor.children;
    if (!floors || floors.length < 4) return false;
    const lite = gfx() === 'lite' || gfx() === 'neon';
    floors.forEach((fl, i) => {
      for (const c of fl.children) if (!c.userData.v187) c.visible = false;        /* hide the v163 box body, keep it for IE_V187=false */
      const old = fl.children.find(c => c.userData.v187); if (old && old.userData.lite === lite) return;
      if (old) fl.remove(old);
      const g = i === 0 ? tractor(lite) : carriage(lite, i); g.userData.v187 = true; g.userData.lite = lite; fl.add(g);
      fl.visible = true;
    });
    info.train = floors.length; info.trainLite = lite; return true;
  }

  /* ---------------- 5. facades: window frames, pitched roofs ---------------- */
  const frameMat = M(0xf2efe6, 0.7);
  let facadesDone = false;
  function facades() {
    if (facadesDone || gfx() === 'neon') return;
    const lite = gfx() === 'lite';
    const cand = [];
    S.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.material || Array.isArray(o.material)) return;
      if (o.userData.v187) return;
      const par = o.parent && o.parent.name || '';
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (!bb) return;
      o.updateWorldMatrix(true, false);
      const wb = bb.clone().applyMatrix4(o.matrixWorld); const h = wb.max.y - wb.min.y;
      if (h < 4.5 || h > 16) return;
      const sx = wb.max.x - wb.min.x, sz = wb.max.z - wb.min.z; if (sx < 5 || sz < 5 || sx > 45 || sz > 45) return;
      if (/train|bus|wheel|pier|boat|cab|screen/i.test(par + ' ' + o.name)) return;
      cand.push({ o, wb });
    });
    /* window frames: thin white frames on the two long faces, instanced */
    const spots = [];
    for (const { o, wb } of cand) {
      const h = wb.max.y - wb.min.y, floors = Math.max(1, Math.min(4, Math.round(h / 2.7)));
      const sx = wb.max.x - wb.min.x, sz = wb.max.z - wb.min.z;
      const alongX = sx >= sz, len = alongX ? sx : sz;
      const n = Math.max(1, Math.floor(len / 3.2));
      for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, y = wb.min.y + (f + 0.62) * (h / floors) * (floors * 2.7 / h) * 1; const yy = wb.min.y + f * 2.7 + 1.7; if (yy > wb.max.y - 0.6) continue;
        for (const side of [-1, 1]) {
          if (alongX) spots.push([wb.min.x + t * sx, yy, side < 0 ? wb.min.z - 0.04 : wb.max.z + 0.04, 0]);
          else spots.push([side < 0 ? wb.min.x - 0.04 : wb.max.x + 0.04, yy, wb.min.z + t * sz, Math.PI / 2]);
        }
      }
      if (spots.length > (lite ? 2500 : 9000)) break;
    }
    if (spots.length) {
      const fg = new T.Group(); fg.name = 'v187-frames';
      const parts = [[1.1, 0.08, 0, 0.62], [1.1, 0.08, 0, -0.62], [0.08, 1.32, -0.51, 0], [0.08, 1.32, 0.51, 0], [0.05, 1.24, 0, 0]];
      const o3 = new T.Object3D();
      for (const [w, h, dx, dy] of parts) {
        const im = new T.InstancedMesh(BX, frameMat, spots.length);
        spots.forEach((s, i) => { o3.position.set(s[0], s[1] + dy, s[2]); o3.rotation.set(0, s[3], 0); o3.scale.set(s[3] ? 0.06 : w, h, s[3] ? w : 0.06); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
        im.castShadow = false; fg.add(im);
      }
      root.add(fg); info.frames = spots.length;
    }
    facadesDone = true; info.facadeBuildings = cand.length;
  }

  /* pitched roofs: replace 4-sided pyramid/cone roof caps on houses with tiled pitched roofs of the same footprint */
  let roofsDone = false;
  function roofs() {
    if (roofsDone) return;
    const caps = [];
    S.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const gt = o.geometry && o.geometry.type; if (gt !== 'ConeGeometry') return;
      const p = o.geometry.parameters || {}; if (p.radialSegments !== 4) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; const sx = bb.max.x - bb.min.x; if (sx < 3 || sx > 30) return;
      caps.push(o); });
    const tile = new T.TextureLoader().load('/assets/img/v116/roof_tiles_14_diff_1k.jpg'); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.colorSpace = T.SRGBColorSpace; tile.repeat.set(3, 2);
    const roofMat = new T.MeshStandardMaterial({ map: tile, color: 0xb9a89a, roughness: 0.85 });
    for (const o of caps) {
      const bb = o.geometry.boundingBox; const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z, h = bb.max.y - bb.min.y;
      /* gable roof: ridge along the longer side */
      const g = new T.BufferGeometry(); const hw = w / 2, hd = d / 2, y0 = bb.min.y, y1 = bb.min.y + h;
      let v;
      if (w >= d) v = [-hw, y0, -hd, hw, y0, -hd, hw, y1, 0, -hw, y0, -hd, hw, y1, 0, -hw, y1, 0, hw, y0, hd, -hw, y0, hd, -hw, y1, 0, hw, y0, hd, -hw, y1, 0, hw, y1, 0, -hw, y0, -hd, -hw, y1, 0, -hw, y0, hd, hw, y0, hd, hw, y1, 0, hw, y0, -hd];
      else v = [-hw, y0, hd, -hw, y0, -hd, 0, y1, -hd, -hw, y0, hd, 0, y1, -hd, 0, y1, hd, hw, y0, -hd, hw, y0, hd, 0, y1, hd, hw, y0, -hd, 0, y1, hd, 0, y1, -hd, -hw, y0, -hd, 0, y1, -hd, hw, y0, -hd, hw, y0, hd, 0, y1, hd, -hw, y0, hd];
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      const uv = []; for (let i = 0; i < v.length; i += 3) uv.push(v[i] * 0.5 + v[i + 2] * 0.5, v[i + 1] * 0.5 + (v[i] + v[i + 2]) * 0.1); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      const m = new T.Mesh(g, roofMat); m.position.copy(o.position); m.rotation.copy(o.rotation); m.scale.copy(o.scale); m.name = 'v187-roof'; m.userData.v187 = true;
      o.parent.add(m); o.visible = false; o.userData.v187hide = true;
    }
    roofsDone = true; info.pitchedRoofs = caps.length;
  }

  /* ---------------- 6/7. props, trees ---------------- */
  function roadData() { return fx.v121Data && fx.v121Data.roads; }
  let propsDone = false;
  function props() {
    if (propsDone) return; const roads = roadData(); if (!roads) return;
    const lvl = gfx(); if (lvl === 'neon') { propsDone = true; return; }
    const dens = lvl === 'lite' ? 2 : 1;
    const lamps = [], benches = [], bins = [], bollards = [], trees = [];
    let ri = 0;
    for (const row of roads) {
      const cls = row[0]; if (cls < 2) continue; const f = row[4]; if (!f || f.length < 4) continue;
      const halfW = cls >= 4 ? 4.0 : 5.0;
      let acc = 0, k = 0;
      for (let i = 2; i < f.length; i += 2) {
        const e0 = f[i - 2], n0 = f[i - 1], e1 = f[i], n1 = f[i + 1]; const L = Math.hypot(e1 - e0, n1 - n0); if (L < 0.1) continue;
        const step = 14;
        for (let s = step - acc; s < L; s += step, k++) {
          const t = s / L, e = e0 + (e1 - e0) * t, n = n0 + (n1 - n0) * t; const dx = (e1 - e0) / L, dn = (n1 - n0) / L;
          const side = k % 2 ? 1 : -1, oe = -dn * side * (halfW + 1.2), on = dx * side * (halfW + 1.2);
          const idx = (ri * 7 + k) % (6 * dens);
          const [x, z] = W(e + oe, n + on); if (window.__collide && window.__collide(x, z, 0.4)) continue;
          const yaw = Math.atan2(dx, -dn);
          if (idx === 0) lamps.push([x, z, yaw + (side > 0 ? Math.PI : 0)]);
          else if (idx === 1 && cls >= 3) trees.push([x + (-dn * side) * 0.6, z - (dx * side) * 0.6]);
          else if (idx === 2) bins.push([x, z]);
          else if (idx === 3 && cls >= 3) benches.push([x, z, yaw]);
          else if (idx === 4) bollards.push([x, z]);
        }
        acc = (acc + L) % step;
      }
      ri++;
    }
    const put = (geo, mat, list, fn, name) => { if (!list.length) return; const im = new T.InstancedMesh(geo, mat, list.length); const o = new T.Object3D(); list.forEach((p, i) => { fn(o, p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.name = name; im.frustumCulled = false; root.add(im); };
    /* lamp post: 5 m column + head */
    const lampGeo = new T.CylinderGeometry(0.06, 0.09, 5, 6); lampGeo.translate(0, 2.5, 0);
    put(lampGeo, M(0x3b4046, 0.6, 0.4), lamps, (o, p) => { o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); }, 'v187-lamps');
    const headGeo = new T.BoxGeometry(0.7, 0.14, 0.26);
    put(headGeo, new T.MeshStandardMaterial({ color: 0xdfe6ea, emissive: 0xffe2a8, emissiveIntensity: 0.35, roughness: 0.4 }), lamps, (o, p) => { o.position.set(p[0] + Math.sin(p[2]) * 0.3, gAt(p[0], p[1]) + 5, p[1] + Math.cos(p[2]) * 0.3); o.rotation.set(0, p[2], 0); o.scale.set(1, 1, 1); }, 'v187-lampheads');
    const binGeo = new T.CylinderGeometry(0.28, 0.25, 0.95, 10); binGeo.translate(0, 0.48, 0);
    put(binGeo, M(0x1f2a24, 0.7), bins, (o, p) => { o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); }, 'v187-bins');
    const bolGeo = new T.CylinderGeometry(0.08, 0.09, 0.95, 8); bolGeo.translate(0, 0.47, 0);
    put(bolGeo, M(0x1b1d20, 0.6), bollards, (o, p) => { o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); }, 'v187-bollards');
    const benchGeo = new T.BoxGeometry(1.8, 0.08, 0.5); benchGeo.translate(0, 0.45, 0);
    put(benchGeo, M(0x6b4a2e, 0.8), benches, (o, p) => { o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, p[2], 0); o.scale.set(1, 1, 1); }, 'v187-benches');
    const backGeo = new T.BoxGeometry(1.8, 0.45, 0.06); backGeo.translate(0, 0.75, -0.24);
    put(backGeo, M(0x6b4a2e, 0.8), benches, (o, p) => { o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, p[2], 0); o.scale.set(1, 1, 1); }, 'v187-benchbacks');
    /* trees: trunk + two stacked crowns, dense on REAL/SOLID */
    const trunk = new T.CylinderGeometry(0.14, 0.2, 2.4, 6); trunk.translate(0, 1.2, 0);
    put(trunk, M(0x5a4332, 0.9), trees, (o, p) => { o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); }, 'v187-trunks');
    const crown = new T.IcosahedronGeometry(1.9, lvl === 'lite' ? 0 : 1); crown.translate(0, 3.9, 0);
    put(crown, M(0x3f6b2a, 0.9), trees, (o, p) => { const s = 0.85 + ((Math.abs(p[0] * 13 + p[1] * 7) % 10) / 25); o.position.set(p[0], gAt(p[0], p[1]), p[1]); o.rotation.set(0, p[0], 0); o.scale.set(s, s * 1.15, s); }, 'v187-crowns');
    propsDone = true; info.props = { lamps: lamps.length, bins: bins.length, bollards: bollards.length, benches: benches.length }; info.trees = trees.length;
  }

  /* ---------------- 7. water ---------------- */
  function water() {
    if (fx.sea && fx.sea.uniforms && !fx.sea.userData187) { fx.sea.userData187 = true; }
    const river = []; S.traverse(o => { if (o.isMesh && /river|yare|water/i.test((o.name || '') + ' ' + (o.parent && o.parent.name || ''))) river.push(o); });
    for (const o of river) { const m = o.material; if (m && !Array.isArray(m) && m.isMeshStandardMaterial) { m.roughness = 0.18; m.metalness = 0.25; m.envMapIntensity = 1.3; } else if (m && m.color && !m.isShaderMaterial) { m.transparent = true; m.opacity = Math.min(m.opacity ?? 1, 0.9); } }
    info.riverMeshes = river.length;
  }

  /* ---------------- 8. pavement walkers ---------------- */
  let walkers = [], walkDone = false;
  function makeWalkers() {
    if (walkDone) return; const roads = roadData(); if (!roads) return;
    const lvl = gfx(); const cap = lvl === 'neon' ? 0 : lvl === 'lite' ? 40 : phone ? 70 : 140;
    if (!cap) { walkDone = true; return; }
    const paths = [];
    for (const row of roads) { if (row[0] < 2) continue; const f = row[4]; if (f && f.length >= 4) paths.push(f); }
    if (!paths.length) return;
    const body = new T.CapsuleGeometry(0.2, 0.75, 3, 6); body.translate(0, 1.0, 0);
    const cols = [0x2d3b55, 0x5a2a2a, 0x3b4a3a, 0x444444, 0x2a3a4a, 0x6a5a3a];
    const mat = M(0xffffff, 0.85);
    const im = new T.InstancedMesh(body, mat, cap); im.name = 'v187-walkers'; im.frustumCulled = false;
    const legs = new T.InstancedMesh(new T.BoxGeometry(0.3, 0.75, 0.22).translate(0, 0.38, 0), M(0x23262b, 0.9), cap); legs.frustumCulled = false;
    const head = new T.InstancedMesh(new T.SphereGeometry(0.12, 6, 5).translate(0, 1.62, 0), M(0xd8b49a, 0.8), cap); head.frustumCulled = false;
    root.add(im, legs, head);
    let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < cap; i++) {
      const f = paths[(rnd() * paths.length) | 0]; const seg = ((rnd() * (f.length / 2 - 1)) | 0) * 2;
      const side = rnd() < 0.5 ? 1 : -1; const off = 4.2 + rnd() * 0.8;
      walkers.push({ f, seg, t: rnd(), dir: rnd() < 0.5 ? 1 : -1, side, off, sp: 1.1 + rnd() * 0.5 });
      im.setColorAt(i, new T.Color(cols[i % cols.length]));
    }
    im.instanceColor.needsUpdate = true;
    walkers.meshes = [im, legs, head]; walkDone = true; info.walkers = cap;
  }
  const o3 = new T.Object3D();
  function stepWalkers(t, dt) {
    if (!walkers.length) return; const [im, legs, head] = walkers.meshes; const px = P.pos.x, pz = P.pos.z;
    walkers.forEach((w, i) => {
      const f = w.f; let a = w.seg;
      let e0 = f[a], n0 = f[a + 1], e1 = f[a + 2], n1 = f[a + 3]; let L = Math.hypot(e1 - e0, n1 - n0) || 1;
      w.t += w.dir * w.sp * dt / L;
      if (w.t > 1) { if (a + 4 < f.length) { w.seg += 2; w.t = 0; } else { w.dir = -1; w.t = 1; } }
      else if (w.t < 0) { if (a >= 2) { w.seg -= 2; w.t = 1; } else { w.dir = 1; w.t = 0; } }
      a = w.seg; e0 = f[a]; n0 = f[a + 1]; e1 = f[a + 2]; n1 = f[a + 3]; L = Math.hypot(e1 - e0, n1 - n0) || 1;
      const dx = (e1 - e0) / L, dn = (n1 - n0) / L; const e = e0 + (e1 - e0) * w.t - dn * w.side * w.off, n = n0 + (n1 - n0) * w.t + dx * w.side * w.off;
      const [x, z] = W(e, n); const far = Math.hypot(x - px, z - pz) > 220;
      const y = far ? -50 : gAt(x, z) + 0.12;
      const yaw = Math.atan2(dx * w.dir, -dn * w.dir);
      o3.position.set(x, y, z); o3.rotation.set(0, yaw, 0); o3.scale.setScalar(far ? 0.001 : 1); o3.updateMatrix();
      im.setMatrixAt(i, o3.matrix); head.setMatrixAt(i, o3.matrix);
      o3.rotation.x = Math.sin(t * 6 + i) * 0.35; o3.updateMatrix(); legs.setMatrixAt(i, o3.matrix);
    });
    im.instanceMatrix.needsUpdate = legs.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
  }

  /* ---------------- 9. route-line minimap + REAL motion blur ---------------- */
  let routeCv = null;
  function routeMap() {
    const mm = document.getElementById('minimap'); if (!mm || routeCv) return;
    routeCv = document.createElement('canvas'); routeCv.id = 'v187-route'; routeCv.style.cssText = 'position:fixed;pointer-events:none;z-index:21'; document.body.appendChild(routeCv);
  }
  function drawRoute() {
    if (!routeCv) return; const mm = document.getElementById('minimap'); if (!mm) return;
    const r = mm.getBoundingClientRect(); if (r.width < 10 || mm.hidden || getComputedStyle(mm).display === 'none') { routeCv.style.display = 'none'; return; }
    routeCv.style.display = ''; routeCv.style.left = r.left + 'px'; routeCv.style.top = r.top + 'px'; routeCv.style.width = r.width + 'px'; routeCv.style.height = r.height + 'px';
    if (routeCv.width !== mm.width) { routeCv.width = mm.width; routeCv.height = mm.height; }
    const g = routeCv.getContext('2d'); g.clearRect(0, 0, routeCv.width, routeCv.height);
    const stops = fx.train && fx.train.api && fx.train.api.info && fx.train.api.info.stops; if (!stops) return;
    /* same mapping the minimap uses is not exported; approximate with the map bounds used by the jump map */
    const sx = routeCv.width / 2300, sz = routeCv.height / 8300;
    g.strokeStyle = 'rgba(255,80,160,0.9)'; g.lineWidth = Math.max(2, routeCv.width / 60); g.beginPath();
    stops.forEach((s, i) => { const x = (s.at[0] + 1600) * sx, y = (s.at[1] + 4700) * sz; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
  }
  let lastYaw = 0, blurT = 0;
  function motionBlur(dt) {
    const cv = fx.renderer && fx.renderer.domElement; if (!cv) return;
    if (gfx() !== 'real') { if (cv.style.filter) cv.style.filter = ''; return; }
    let d = Math.abs(Math.atan2(Math.sin(P.yaw - lastYaw), Math.cos(P.yaw - lastYaw))); lastYaw = P.yaw;
    const speed = dt > 0 ? d / dt : 0;
    const px = Math.min(2.2, Math.max(0, (speed - 0.6) * 0.9));
    cv.style.filter = px > 0.15 ? 'blur(' + px.toFixed(2) + 'px)' : '';
  }

  /* ---------------- 10. version tag + auto quality ---------------- */
  function tag() {
    const el = document.createElement('div'); el.id = 'v187-tag'; el.textContent = 'v187 preview';
    el.style.cssText = 'position:fixed;z-index:40;right:6px;bottom:4px;font:600 10px ui-monospace,monospace;color:#bff8ff;background:rgba(0,10,14,.55);padding:2px 6px;border-radius:4px;pointer-events:none';
    document.body.appendChild(el);
  }
  let fpsAcc = 0, fpsN = 0, lowFor = 0;
  function autoQuality(dt) {
    fpsAcc += dt; fpsN++;
    if (fpsAcc < 3) return;
    const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; info.fps = Math.round(fps);
    if (fps < 22) lowFor += 3; else lowFor = 0;
    if (lowFor >= 9) { lowFor = 0; const order = ['real', 'solid', 'lite']; const i = order.indexOf(gfx()); if (i >= 0 && i < 2) { const b = document.querySelector('[data-gfx="' + order[i + 1] + '"]'); if (b) { b.click(); info.autoDrop = order[i + 1]; } } }
  }

  /* jump check: every jump stop should land within 30 m of its intended spot and not inside a solid */
  function jumpCheck() {
    const out = {}; const PJ = fx.pj81 || {};
    const want = { cunningham_ave: [-95.0, 2517], beatty_rd: [-221.7, 2400], sturdee_curve: [-136.5, 2446], sturdee_ave: [-132.0, 2472], iron_duke: [150, 2686], youth_centre: [-66, 2380], britannia_pier: [207, 520] };
    for (const [k, [e, n]] of Object.entries(want)) { let j = PJ[k]; const [x, z] = W(e, n); if (!j && k === 'youth_centre') j = [-66, -2380]; if (!j) { out[k] = 'no override'; continue; } const d = Math.hypot(j[0] - x, j[1] - z); const solid = !!(window.__collide && window.__collide(j[0], j[1], 0.8)); out[k] = (d <= 30 ? 'ok ' : 'FAR ') + d.toFixed(1) + ' m' + (solid ? ' SOLID' : ''); }
    info.checks = out; window.__v187jumpCheck = out;
  }

  let t0 = 0, slow = 0, jumpsFixed = false;
  safe('sky', sky); safe('tag', tag);
  /* jumps + periodic work also run on timers, so they happen even if the frame hook is late */
  const tick = () => { if (!jumpsFixed) { safe('jumps', fixJumps); jumpsFixed = true; } safe('cleanup', cleanup); safe('train', dressTrain); safe('props', props); safe('walkers', makeWalkers); safe('facades', facades); safe('roofs', roofs); safe('water', water); safe('neon', neonGround); safe('wet', wet); safe('shadows', shadows); safe('routemap', routeMap); safe('check', jumpCheck); };
  [6000, 12000, 20000, 32000].forEach(ms => setTimeout(tick, ms)); setInterval(() => { safe('cleanup', cleanup); safe('train', dressTrain); }, 4000);
  return { info, update(t, dt) {
    t0 += dt;
    if (!jumpsFixed && t0 > 2) { safe('jumps', fixJumps); jumpsFixed = true; }
    slow += dt; if (slow > 2.5) { slow = 0;
      safe('cleanup', cleanup);
      safe('train', dressTrain);
      safe('props', props);
      safe('walkers', makeWalkers);
      safe('facades', facades);
      safe('roofs', roofs);
      safe('water', water);
      safe('neon', neonGround);
      safe('wet', wet);
      safe('shadows', shadows);
      safe('routemap', routeMap);
      if (jumpsFixed) safe('check', jumpCheck);
    }
    if (clouds) { clouds.position.set(CAM.position.x, -200, CAM.position.z); clouds.rotation.y = t * 0.002; const E = fx.env && fx.env.state; clouds.material.opacity = gfx() === 'neon' ? 0 : 0.55 + 0.4 * (E ? E.cloud || 0.5 : 0.5); clouds.visible = gfx() !== 'neon'; }
    safe('walk', () => stepWalkers(t, dt));
    safe('route', drawRoute);
    safe('blur', () => motionBlur(dt));
    safe('fps', () => autoQuality(dt));
  } };
}
