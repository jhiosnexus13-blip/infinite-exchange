/* JHIOS world v191 — wing rooms off the v189 cyber office. Preview only.
   Kill switch: IE_V191=false.
   v192 narrow correction: the office wall is the doorway (a real 2.4 m cut
   through the v189 shell, lintel and low trim). Wing floors meet that wall
   with no seam. Lookout is on the west wall, clear of the north window.
   Local stamps only. Nothing is posted, sent, or fetched.
   Guest role ( ?guest=1 or sessionStorage ie_office_role=guest ) hides
   Approval and Memory. Default role is operator because the hatch
   already checks the office gate. */

export const DOOR_CUTS = [
  { id: 'approval', axis: 'z', at: -24, a: -10.2, b: -7.8 },
  { id: 'memory', axis: 'z', at: -24, a: 7.55, b: 9.95 },
  { id: 'lookout', axis: 'z', at: -24, a: 15.75, b: 18.15 },
  { id: 'world', axis: 'z', at: 24, a: -15.2, b: -12.8 },
  { id: 'music', axis: 'z', at: 24, a: 4.3, b: 6.7 },
  { id: 'screen', axis: 'x', at: -20, a: 9.8, b: 12.2 },
  { id: 'hangar', axis: 'x', at: -20, a: -14.2, b: -11.8 },
  { id: 'guest', axis: 'x', at: -20, a: 18.8, b: 21.2 },
];

/* Floor shells. Shared edge sits on the office wall so the slab meets the main floor. */
export const WING_SHELLS = [
  { id: 'approval', x0: -36, x1: -24, z0: -13, z1: -5 },
  { id: 'memory', x0: -36, x1: -24, z0: 5.5, z1: 12 },
  { id: 'lookout', x0: -36, x1: -24, z0: 14.6, z1: 26.2 },
  { id: 'world', x0: 24, x1: 36, z0: -18, z1: -10 },
  { id: 'music', x0: 24, x1: 34, z0: 2.4, z1: 8.6 },
  { id: 'screen', x0: 6, x1: 16, z0: -32, z1: -20 },
  { id: 'hangar', x0: -20, x1: -6, z0: -34, z1: -20 },
  { id: 'guest', x0: 16.4, x1: 23.6, z0: -30, z1: -20 },
];

/* v193: each wing (except Lookout's existing two rects) uses an interior rect inset 0.55 m
   plus a narrow doorway connector so players cannot walk through solid wall shoulders. */
export const WING_RECTS = WING_SHELLS.flatMap((sh) => {
  if (sh.id === 'lookout') {
    return [
      { id: 'lookout', x0: -35.45, x1: -22.75, z0: 15.85, z1: 18.05 },
      { id: 'lookout', x0: -35.45, x1: -24.55, z0: 15.2, z1: 25.6 },
    ];
  }
  const c = DOOR_CUTS.find((d) => d.id === sh.id);
  const interior = {
    id: sh.id,
    x0: +(sh.x0 + 0.55).toFixed(2),
    x1: +(sh.x1 - 0.55).toFixed(2),
    z0: +(sh.z0 + 0.55).toFixed(2),
    z1: +(sh.z1 - 0.55).toFixed(2),
  };
  if (!c) return [interior];
  const conn = c.axis === 'z'
    ? { id: sh.id, x0: +(c.at - 1.3).toFixed(2), x1: +(c.at + 1.3).toFixed(2), z0: +(c.a + 0.55).toFixed(2), z1: +(c.b - 0.55).toFixed(2) }
    : { id: sh.id, x0: +(c.a + 0.55).toFixed(2), x1: +(c.b - 0.55).toFixed(2), z0: +(c.at - 1.3).toFixed(2), z1: +(c.at + 1.3).toFixed(2) };
  return [interior, conn];
});

/** True when the rect shares a real patch of the main office walk (the door tongue). */
export function wingTongueHitsMain(r, halfX = 23.3, halfZ = 19.3) {
  const ix0 = Math.max(r.x0, -halfX), ix1 = Math.min(r.x1, halfX);
  const iz0 = Math.max(r.z0, -halfZ), iz1 = Math.min(r.z1, halfZ);
  return ix1 - ix0 > 0.4 && iz1 - iz0 > 0.4;
}

/** A point is on the main slab or on one of the shells passed in. */
export function wingPointSupported(x, z, shells, half = 24, depth = 20) {
  if (Math.abs(x) <= half + 0.02 && Math.abs(z) <= depth + 0.02) return true;
  return shells.some(s => x >= s.x0 - 0.02 && x <= s.x1 + 0.02 && z >= s.z0 - 0.02 && z <= s.z1 + 0.02);
}

/** Snap to the nearest point of the main office OR a wing rect. */
export function clampToUnion(lx, lz, rects, halfX = 23.3, halfZ = 19.3) {
  if (Math.abs(lx) <= halfX && Math.abs(lz) <= halfZ) return { x: lx, z: lz };
  for (const r of rects || []) {
    if (lx >= r.x0 && lx <= r.x1 && lz >= r.z0 && lz <= r.z1) return { x: lx, z: lz };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let bx = clamp(lx, -halfX, halfX), bz = clamp(lz, -halfZ, halfZ);
  let bd = (bx - lx) ** 2 + (bz - lz) ** 2;
  for (const r of rects || []) {
    const x = clamp(lx, r.x0, r.x1), z = clamp(lz, r.z0, r.z1);
    const d = (x - lx) ** 2 + (z - lz) ** 2;
    if (d < bd) { bd = d; bx = x; bz = z; }
  }
  return { x: bx, z: bz };
}

/** True when (lx, lz) lies inside the main office or any wing walk rect. */
export function pointInUnion(lx, lz, rects, halfX = 23.3, halfZ = 19.3) {
  if (Math.abs(lx) <= halfX && Math.abs(lz) <= halfZ) return true;
  for (const r of rects || []) {
    if (lx >= r.x0 && lx <= r.x1 && lz >= r.z0 && lz <= r.z1) return true;
  }
  return false;
}

/** Swept clamp from (prevX, prevZ) to (nextX, nextZ) so large frame steps cannot tunnel through wall shoulders. */
export function stepClampToUnion(prevX, prevZ, nextX, nextZ, rects, halfX = 23.3, halfZ = 19.3) {
  const dist = Math.hypot(nextX - prevX, nextZ - prevZ);
  if (!Number.isFinite(prevX) || !Number.isFinite(prevZ) || dist > 6) {
    return clampToUnion(nextX, nextZ, rects, halfX, halfZ);
  }
  const steps = Math.max(1, Math.ceil(dist / 0.2));
  let cx = prevX, cz = prevZ;
  const sx = (nextX - prevX) / steps, sz = (nextZ - prevZ) / steps;
  for (let i = 1; i <= steps; i++) {
    const tx = cx + sx, tz = cz + sz;
    if (pointInUnion(tx, tz, rects, halfX, halfZ)) {
      cx = tx; cz = tz;
    } else if (Math.abs(sx) > 1e-6 && pointInUnion(tx, cz, rects, halfX, halfZ)) {
      cx = tx;
    } else if (Math.abs(sz) > 1e-6 && pointInUnion(cx, tz, rects, halfX, halfZ)) {
      cz = tz;
    } else {
      break;
    }
  }
  return clampToUnion(cx, cz, rects, halfX, halfZ);
}

/** guest wins over a stored operator when the URL asks for it. */
export function officeRole(search, stored) {
  if (/[?&]guest=1(&|$)/.test(search || '')) return 'guest';
  if (stored === 'guest') return 'guest';
  return 'operator';
}

const DRAFTS = [
  { from: 'FACEBOOK BOT', title: 'Seafront reel', state: 'WAITING' },
  { from: 'YOUTUBE BOT', title: 'Shorts queue', state: 'WAITING' },
  { from: 'SCOUT NORTH', title: 'North sector log', state: 'WAITING' },
];

const MEMORY = [
  ['INFINITE EXCHANGE', 'Preview world of Great Yarmouth. Shapes are the build, not a survey.'],
  ['JHIOS HQ', 'Cyber office. This wing is a local record, not a live archive.'],
  ['SCR3WFAC3', 'Dance of the Ancients — 26 Sep 2025. Historical title, not a live count.'],
  ['CATALOGUE', '152 is a Sep 2025 checkpoint. It is not a current total.'],
];

const PINS = ['Hippodrome', 'Nelson Monument', 'Pleasure Beach', 'Railway station'];
const TRACKS = ['Dance of the Ancients', 'The 13 Faces of Madness', 'Om Asato Ma Sadgamaya'];
const POD_NAMES = ['JOE', '1BOT V2', 'ANGELINTEL', 'FACEBOOK BOT', 'INSTAGRAM BOT', 'YOUTUBE BOT', 'SCOUT NORTH', 'SCOUT SEAFRONT', 'SCOUT SYSTEMS', 'SCOUT FREE ROAM', 'SCOUT UX', 'SCOUT MUSIC'];

export function buildHqWings({ T, root, LITE, info, P, OX, OZ }) {
  const off = { zones: {}, rects: [], update() {} };
  if (typeof window !== 'undefined' && window.IE_V191 === false) return off;

  const C = {
    floor: 0x2a313d, wall: 0x2a3650, wallLo: 0x222c42, ceil: 0x2a3344,
    steel: 0x66717f, carbon: 0x3a4454, dark: 0x161b24,
    cyan: 0x35e6ff, indigo: 0x6c63ff, purple: 0xa66bff, amber: 0xffb15a, coral: 0xff7a59, green: 0x3dffb0,
  };
  const BOX = new T.BoxGeometry(1, 1, 1);
  const CYL = new T.CylinderGeometry(1, 1, 1, 10);
  const PLN = new T.PlaneGeometry(1, 1);
  const MC = new Map();
  const mat = (c, o) => {
    const k = c + (o ? JSON.stringify(o) : '');
    if (!MC.has(k)) MC.set(k, new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o || {})));
    return MC.get(k);
  };
  const box = (x, y, z, sx, sy, sz, c) => {
    const m = new T.Mesh(BOX, mat(c));
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); root.add(m); return m;
  };
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const k = c.getContext('2d'); draw(k, w, h);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    return { ctx: k, tex: tx, w, h, draw };
  }
  function panel(tex, w, h, x, y, z, ry) {
    const m = new T.Mesh(PLN, new T.MeshBasicMaterial({ map: tex, fog: false, side: T.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; m.scale.set(w, h, 1); root.add(m);
    box(x - Math.sin(ry) * 0.05, y, z - Math.cos(ry) * 0.05, Math.abs(Math.cos(ry)) > 0.5 ? w + 0.12 : 0.08, h + 0.12, Math.abs(Math.cos(ry)) > 0.5 ? 0.08 : w + 0.12, 0x070a10);
    return m;
  }
  function sign(lines, w, h, x, y, z, ry, border) {
    const cw = 512, ch = Math.max(64, Math.round(cw * h / w));
    const t = canvasTex(cw, ch, (k) => {
      k.fillStyle = '#070d18'; k.fillRect(0, 0, cw, ch);
      k.strokeStyle = border || '#35e6ff'; k.lineWidth = 8; k.strokeRect(6, 6, cw - 12, ch - 12);
      k.textAlign = 'center'; k.textBaseline = 'middle';
      const total = lines.length * 54;
      let yy = ch / 2 - total / 2 + 27;
      for (const l of lines) {
        k.fillStyle = l.c || '#dff8ff';
        k.font = 'bold ' + (l.s || 36) + 'px ui-monospace, Menlo, monospace';
        k.fillText(l.t, cw / 2, yy, cw * 0.9);
        yy += (l.s || 36) + 16;
      }
    });
    panel(t.tex, w, h, x, y, z, ry);
  }
  function wallX(x, z0, z1, gapZ, gap) {
    const H = 7.2;
    const seg = (a, b) => { if (b - a > 0.25) box(x, H / 2, (a + b) / 2, 0.16, H, b - a, C.wallLo); };
    if (gapZ == null) { seg(z0, z1); return; }
    seg(z0, gapZ - gap / 2); seg(gapZ + gap / 2, z1);
    box(x, 6.55, gapZ, 0.18, 1.3, gap, C.wallLo);
    box(x, 3.1, gapZ - gap / 2, 0.22, 6.0, 0.1, C.cyan);
    box(x, 3.1, gapZ + gap / 2, 0.22, 6.0, 0.1, C.cyan);
    box(x, 0.08, gapZ, 0.7, 0.03, gap - 0.2, C.cyan);
  }
  function wallZ(z, x0, x1, gapX, gap) {
    const H = 7.2;
    const seg = (a, b) => { if (b - a > 0.25) box((a + b) / 2, H / 2, z, b - a, H, 0.16, C.wallLo); };
    if (gapX == null) { seg(x0, x1); return; }
    seg(x0, gapX - gap / 2); seg(gapX + gap / 2, x1);
    box(gapX, 6.55, z, gap, 1.3, 0.18, C.wallLo);
    box(gapX - gap / 2, 3.1, z, 0.1, 6.0, 0.22, C.cyan);
    box(gapX + gap / 2, 3.1, z, 0.1, 6.0, 0.22, C.cyan);
    box(gapX, 0.08, z, gap - 0.2, 0.03, 0.7, C.cyan);
  }
  function roomBox(x0, x1, z0, z1, door) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, sx = x1 - x0, sz = z1 - z0;
    box(cx, -0.08, cz, sx, 0.16, sz, C.floor);
    box(cx, 7.22, cz, sx, 0.12, sz, C.ceil);
    box(cx, 7.05, cz, sx - 0.6, 0.03, 0.12, C.indigo);
    /* the shared office wall is the doorway — do not build a second wall there */
    if (door === 'e') { wallX(x0, z0, z1); wallZ(z0, x0, x1); wallZ(z1, x0, x1); }
    else if (door === 'w') { wallX(x1, z0, z1); wallZ(z0, x0, x1); wallZ(z1, x0, x1); }
    else if (door === 's') { wallZ(z1, x0, x1); wallX(x0, z0, z1); wallX(x1, z0, z1); }
    else { wallZ(z0, x0, x1); wallX(x0, z0, z1); wallX(x1, z0, z1); }
  }

  const role = () => officeRole(typeof location !== 'undefined' ? location.search : '', (() => { try { return sessionStorage.getItem('ie_office_role'); } catch (_) { return null; } })());
  const guest = () => role() === 'guest';

  /* shells meet the office wall. The office wall (cut in v189) is the door. */
  roomBox(-36, -24, -13, -5, 'e');
  roomBox(-36, -24, 5.5, 12, 'e');
  roomBox(-36, -24, 14.6, 26.2, 'e');
  /* east wall of the lookout only north of the office corner — the office wall covers the door */
  wallX(-24, 20.15, 26.2);
  roomBox(24, 36, -18, -10, 'w');
  roomBox(24, 34, 2.4, 8.6, 'w');
  roomBox(6, 16, -32, -20, 'n');
  roomBox(-20, -6, -34, -20, 'n');
  roomBox(16.4, 23.6, -30, -20, 'n');

  /* v193: mount every wing header sign flush on the back wall (never floating mid-room) */
  sign([{ t: '06 · APPROVAL', s: 42, c: '#ffb15a' }, { t: 'LOCAL STAMP · NOTHING SENT', s: 24, c: '#cfd8ff' }], 3.2, 0.8, -35.84, 5.4, -9, Math.PI / 2, '#ffb15a');
  sign([{ t: '07 · MEMORY', s: 42, c: '#ffb15a' }, { t: 'OPERATOR RECORDS', s: 24, c: '#cfd8ff' }], 3.2, 0.8, -35.84, 5.4, 8.8, Math.PI / 2, '#ffb15a');
  sign([{ t: '08 · LOOKOUT', s: 42, c: '#35e6ff' }, { t: 'LABELS ONLY', s: 24, c: '#cfd8ff' }], 3.2, 0.8, -30, 5.4, 26.04, Math.PI, '#35e6ff');
  sign([{ t: '09 · WORLD LAB', s: 40, c: '#35e6ff' }, { t: 'PINS ARE NAMES', s: 24, c: '#cfd8ff' }], 3.2, 0.8, 35.84, 5.4, -14, -Math.PI / 2, '#35e6ff');
  sign([{ t: '10 · MUSIC', s: 42, c: '#ff7a59' }, { t: 'NO MASTER IN THIS BUILD', s: 22, c: '#cfd8ff' }], 3.2, 0.8, 33.84, 5.4, 5.5, -Math.PI / 2, '#ff7a59');
  sign([{ t: '11 · SCREENING', s: 40, c: '#ff7a59' }, { t: 'NO LIVE FEED', s: 24, c: '#cfd8ff' }], 3.2, 0.8, 11, 5.4, -31.84, 0, '#ff7a59');
  sign([{ t: '12 · HANGAR', s: 42, c: '#3dffb0' }, { t: 'PRESENCE NOT EXPOSED', s: 22, c: '#cfd8ff' }], 3.4, 0.8, -13, 5.4, -33.84, 0, '#3dffb0');
  sign([{ t: '13 · GUEST', s: 42, c: '#a66bff' }, { t: 'YOUR SESSION ONLY', s: 24, c: '#cfd8ff' }], 3.2, 0.8, 20, 5.4, -29.84, 0, '#a66bff');

  /* approval console */
  box(-33.2, 0.85, -9, 1.2, 1.7, 3.2, C.carbon);
  box(-33.1, 1.72, -9, 0.4, 0.06, 3.0, C.steel);
  const approvalTex = canvasTex(LITE ? 384 : 512, LITE ? 256 : 320, () => {});
  box(-33.15, 2.35, -9.9, 0.08, 1.3, 0.08, C.steel); box(-33.15, 2.35, -8.1, 0.08, 1.3, 0.08, C.steel);
  const approvalMesh = panel(approvalTex.tex, 2.4, 1.5, -33.05, 3.5, -9, Math.PI / 2);
  function paintApproval() {
    const k = approvalTex.ctx, w = approvalTex.w, h = approvalTex.h;
    k.fillStyle = '#070d18'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#ffb15a'; k.lineWidth = 6; k.strokeRect(8, 8, w - 16, h - 16);
    k.fillStyle = '#ffb15a'; k.font = 'bold 28px ui-monospace, monospace'; k.textAlign = 'left';
    k.fillText(guest() ? 'GUEST LOCK' : 'APPROVAL QUEUE', 24, 48);
    k.fillStyle = '#cfd8ff'; k.font = '18px ui-monospace, monospace';
    if (guest()) {
      k.fillText('Queue hidden. Operator gate only.', 24, 90);
    } else {
      DRAFTS.forEach((d, i) => {
        k.fillStyle = d.state === 'APPROVED' ? '#3dffb0' : d.state === 'REJECTED' ? '#ff7a59' : '#cfd8ff';
        k.fillText((i + 1) + '  ' + d.from + '  ·  ' + d.title + '  ·  ' + d.state, 24, 92 + i * 36);
      });
      k.fillStyle = '#8fa3c8'; k.fillText('Stamp stays in this browser. Nothing is posted.', 24, h - 28);
    }
    approvalTex.tex.needsUpdate = true;
  }
  paintApproval();

  /* memory terminal */
  box(-33.2, 0.85, 8.8, 1.2, 1.7, 2.4, C.carbon);
  const memTex = canvasTex(512, 320, () => {});
  box(-33.15, 2.3, 8.0, 0.08, 1.2, 0.08, C.steel); box(-33.15, 2.3, 9.6, 0.08, 1.2, 0.08, C.steel);
  panel(memTex.tex, 2.2, 1.4, -33.05, 3.4, 8.8, Math.PI / 2);
  let memI = 0;
  function paintMemory() {
    const k = memTex.ctx, w = memTex.w, h = memTex.h;
    k.fillStyle = '#070d18'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#ffb15a'; k.lineWidth = 6; k.strokeRect(8, 8, w - 16, h - 16);
    k.textAlign = 'left';
    if (guest()) {
      k.fillStyle = '#ffb15a'; k.font = 'bold 28px ui-monospace, monospace';
      k.fillText('GUEST LOCK', 24, 64);
      k.fillStyle = '#cfd8ff'; k.font = '18px ui-monospace, monospace';
      k.fillText('Records hidden.', 24, 110);
    } else {
      const card = MEMORY[memI % MEMORY.length];
      k.fillStyle = '#ffb15a'; k.font = 'bold 26px ui-monospace, monospace';
      k.fillText(card[0], 24, 56);
      k.fillStyle = '#dfe8ff'; k.font = '20px ui-monospace, monospace';
      k.fillText(card[1], 24, 110, w - 48);
      k.fillStyle = '#8fa3c8'; k.font = '16px ui-monospace, monospace';
      k.fillText((memI % MEMORY.length + 1) + ' / ' + MEMORY.length + '  ·  public-safe notes only', 24, h - 28);
    }
    memTex.tex.needsUpdate = true;
  }
  paintMemory();

  /* world lab pins */
  box(32.4, 0.55, -14, 2.2, 1.1, 3.4, C.carbon);
  box(32.4, 1.12, -14, 2.3, 0.06, 3.5, C.steel);
  const pinTex = canvasTex(512, 280, () => {});
  panel(pinTex.tex, 2.6, 1.4, 35.84, 3.3, -14, -Math.PI / 2);
  let pinNote = false;
  function paintPins() {
    const k = pinTex.ctx, w = pinTex.w, h = pinTex.h;
    k.fillStyle = '#070d18'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#35e6ff'; k.lineWidth = 6; k.strokeRect(8, 8, w - 16, h - 16);
    k.fillStyle = '#35e6ff'; k.font = 'bold 24px ui-monospace, monospace'; k.textAlign = 'left';
    k.fillText(pinNote ? 'NOTE' : 'NAME PINS', 24, 46);
    k.fillStyle = '#dfe8ff'; k.font = '20px ui-monospace, monospace';
    PINS.forEach((p, i) => k.fillText('·  ' + p, 24, 88 + i * 32));
    k.fillStyle = '#8fa3c8'; k.font = '16px ui-monospace, monospace';
    k.fillText(pinNote ? 'No photo feed is connected.' : 'Names only. Not a live overlay.', 24, h - 24);
    pinTex.tex.needsUpdate = true;
  }
  paintPins();
  PINS.forEach((p, i) => {
    const z = -15.4 + i * 0.9;
    box(31.2, 1.2, z, 0.08, 0.08, 0.08, C.amber);
  });

  /* music */
  box(31.2, 0.7, 5.5, 1.4, 1.4, 2.6, 0x5a4030);
  const musTex = canvasTex(512, 256, () => {});
  panel(musTex.tex, 2.2, 1.15, 33.84, 2.8, 5.5, -Math.PI / 2);
  function paintMusic() {
    const k = musTex.ctx, w = musTex.w, h = musTex.h;
    k.fillStyle = '#140c10'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#ff7a59'; k.lineWidth = 6; k.strokeRect(8, 8, w - 16, h - 16);
    k.fillStyle = '#ff7a59'; k.font = 'bold 22px ui-monospace, monospace'; k.textAlign = 'left';
    k.fillText('HISTORICAL TITLES', 20, 42);
    k.fillStyle = '#dfe8ff'; k.font = '18px ui-monospace, monospace';
    TRACKS.forEach((t, i) => k.fillText('·  ' + t, 20, 80 + i * 30));
    k.fillStyle = '#8fa3c8'; k.font = '15px ui-monospace, monospace';
    k.fillText('No audio master in this build. Nothing plays.', 20, h - 22);
    musTex.tex.needsUpdate = true;
  }
  paintMusic();

  /* screening */
  [0, 1, 2].map((i) => {
    const tex = canvasTex(256, 160, (k, w, h) => {
      k.fillStyle = ['#12182c', '#1a1424', '#101820'][i]; k.fillRect(0, 0, w, h);
      k.strokeStyle = '#ff7a59'; k.lineWidth = 6; k.strokeRect(6, 6, w - 12, h - 12);
      k.fillStyle = '#dfe8ff'; k.font = 'bold 22px ui-monospace, monospace'; k.textAlign = 'center';
      k.fillText('PUBLIC SLOT ' + (i + 1), w / 2, h / 2 - 8);
      k.font = '16px ui-monospace, monospace'; k.fillStyle = '#8fa3c8';
      k.fillText('no feed connected', w / 2, h / 2 + 22);
    });
    panel(tex.tex, 2.0, 1.2, 8 + i * 3, 3.15, -31.84, 0);
    return tex;
  });
  let slot = 0;

  /* hangar diagnostics + test pad */
  const diagTex = canvasTex(LITE ? 384 : 640, LITE ? 256 : 360, () => {});
  panel(diagTex.tex, 4.2, 2.2, -13, 3.3, -33.84, 0);
  function paintDiag() {
    const k = diagTex.ctx, w = diagTex.w, h = diagTex.h;
    k.fillStyle = '#07140f'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#3dffb0'; k.lineWidth = 6; k.strokeRect(8, 8, w - 16, h - 16);
    k.fillStyle = '#3dffb0'; k.font = 'bold 22px ui-monospace, monospace'; k.textAlign = 'left';
    k.fillText('BOT NAMES ON FILE', 20, 40);
    k.font = '15px ui-monospace, monospace'; k.fillStyle = '#dfe8ff';
    POD_NAMES.forEach((n, i) => k.fillText(n, 20 + (i % 2) * (w / 2 - 10), 78 + Math.floor(i / 2) * 26));
    k.fillStyle = '#8fa3c8'; k.font = '16px ui-monospace, monospace';
    k.fillText('presence: not exposed     quota: not exposed', 20, h - 24);
    diagTex.tex.needsUpdate = true;
  }
  paintDiag();
  const pad = new T.Mesh(new T.CircleGeometry(1.3, 20), mat(C.green, { transparent: true, opacity: 0.35 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(-13, 0.04, -26); root.add(pad);
  const buggy = new T.Group(); buggy.position.set(-13, 0.4, -26); buggy.visible = false; root.add(buggy);
  const hull = new T.Mesh(BOX, mat(C.steel)); hull.scale.set(1.6, 0.45, 0.8); buggy.add(hull);
  const cab = new T.Mesh(BOX, mat(C.cyan)); cab.position.set(-0.15, 0.4, 0); cab.scale.set(0.7, 0.35, 0.7); buggy.add(cab);

  /* guest alcoves — kept inside x 16.4..23.6 */
  for (let i = 0; i < 3; i++) {
    const x = 17.6 + i * 2.2;
    box(x, 0.55, -27.6, 1.5, 1.1, 0.8, C.carbon);
    box(x, 1.35, -27.95, 0.08, 0.55, 0.08, C.steel);
    sign([{ t: 'GUEST ' + (i + 1), s: 36, c: '#a66bff' }], 1.4, 0.4, x, 1.8, -27.9, 0, '#a66bff');
  }
  sign([{ t: 'NO OPERATOR QUEUES IN HERE', s: 28, c: '#cfd8ff' }], 3.4, 0.45, 20, 3.8, -29.84, 0, '#a66bff');

  /* lookout: west exterior deck, north of the office corner, clear of the window */
  box(-30, 0.5, 25.85, 11.2, 1.0, 0.12, C.steel);
  box(-35.7, 0.5, 22.5, 0.12, 1.0, 6.6, C.steel);
  box(-30, 1.15, 23.2, 0.08, 1.5, 0.08, C.steel);
  box(-30, 1.9, 23.2, 0.5, 0.08, 0.16, C.cyan);
  sign([{ t: 'NEWTOWN', s: 32 }, { t: 'label, not a camera', s: 18, c: '#8fa3c8' }], 2.2, 0.7, -33.2, 2.4, 26.04, Math.PI, '#35e6ff');
  sign([{ t: 'SEAFRONT', s: 32 }, { t: 'label, not a camera', s: 18, c: '#8fa3c8' }], 2.2, 0.7, -30, 2.4, 26.04, Math.PI, '#35e6ff');
  sign([{ t: 'HARBOUR', s: 32 }, { t: 'label, not a camera', s: 18, c: '#8fa3c8' }], 2.2, 0.7, -26.8, 2.4, 26.04, Math.PI, '#35e6ff');

  /* pattern: ceiling plate over the archive, visual only */
  const star = canvasTex(LITE ? 256 : 512, LITE ? 256 : 512, (k, w, h) => {
    k.fillStyle = '#070b16'; k.fillRect(0, 0, w, h);
    k.strokeStyle = '#a66bff'; k.lineWidth = 3; k.beginPath(); k.arc(w / 2, h / 2, w * 0.36, 0, 7); k.stroke();
    for (let i = 0; i < 13; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 13;
      const x = w / 2 + Math.cos(a) * w * 0.36, y = h / 2 + Math.sin(a) * h * 0.36;
      k.fillStyle = '#ffb15a'; k.beginPath(); k.arc(x, y, 7, 0, 7); k.fill();
      k.fillStyle = '#cfd8ff'; k.font = 'bold 16px ui-monospace, monospace'; k.textAlign = 'center';
      k.fillText(String(i + 1), x, y - 14);
    }
    k.fillStyle = '#dfe8ff'; k.font = 'bold 20px ui-monospace, monospace'; k.textAlign = 'center';
    k.fillText('PATTERN · VISUAL ONLY', w / 2, h / 2 - 8);
    k.font = '14px ui-monospace, monospace'; k.fillStyle = '#8fa3c8';
    k.fillText('Keeper index stops at 665. Not a verified event.', w / 2, h / 2 + 18);
  });
  const sky = new T.Mesh(PLN, new T.MeshBasicMaterial({ map: star.tex, fog: false, side: T.DoubleSide }));
  sky.rotation.x = Math.PI / 2; sky.position.set(-15.5, 6.55, 14); sky.scale.set(6.5, 4.2, 1); root.add(sky);

  /* v193: door floor pads on the tongue + signs mounted flush on the doorway lintel (y=6.55, never across the opening) */
  const doors = [
    ['APPROVAL', -22.7, -9, -23.82, -9, Math.PI / 2],
    ['MEMORY', -22.7, 8.75, -23.82, 8.75, Math.PI / 2],
    ['LOOKOUT', -22.7, 16.95, -23.82, 16.95, Math.PI / 2],
    ['WORLD LAB', 22.7, -14, 23.82, -14, -Math.PI / 2],
    ['MUSIC', 22.7, 5.5, 23.82, 5.5, -Math.PI / 2],
    ['SCREENING', 11, -18.55, 11, -19.82, 0],
    ['HANGAR', -13, -18.55, -13, -19.82, 0],
    ['GUEST', 20, -18.55, 20, -19.82, 0],
  ];
  for (const [t, px, pz, sx, sz, ry] of doors) {
    box(px, 0.025, pz, 1.4, 0.02, 1.4, C.cyan);
    sign([{ t, s: 32, c: '#35e6ff' }], 2.2, 0.52, sx, 6.55, sz, ry, '#35e6ff');
  }

  let btn = document.getElementById('v191act');
  if (!btn) {
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'v191act';
    btn.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:130;display:none;padding:12px 18px;font:bold 14px ui-monospace,monospace;background:#07020a;color:#ffb15a;border:2px solid #ffb15a;border-radius:8px;cursor:pointer';
    document.body.appendChild(btn);
  }
  const spots = [
    { x: -31.5, z: -9, guestBlock: true, label: () => guest() ? 'APPROVAL LOCKED' : 'STAMP NEXT DRAFT', run() {
      if (guest()) return;
      const d = DRAFTS[0];
      DRAFTS.push(DRAFTS.shift());
      d.state = d.state === 'WAITING' ? 'APPROVED' : d.state === 'APPROVED' ? 'REJECTED' : 'WAITING';
      paintApproval();
    } },
    { x: -31.5, z: 8.8, guestBlock: true, label: () => guest() ? 'MEMORY LOCKED' : 'NEXT RECORD', run() {
      if (guest()) return;
      memI++; paintMemory();
    } },
    { x: 30.5, z: -14, label: () => pinNote ? 'SHOW NAMES' : 'SHOW NOTE', run() { pinNote = !pinNote; paintPins(); } },
    { x: 29.5, z: 5.5, label: () => 'NO MASTER TO PLAY', run() {} },
    { x: 11, z: -28, label: () => 'SLOT ' + ((slot % 3) + 1) + ' · NO FEED', run() { slot++; } },
    { x: -13, z: -26, label: () => buggy.visible ? 'CLEAR TEST PAD' : 'SPAWN TEST PAD', run() { buggy.visible = !buggy.visible; } },
    { x: 20, z: -26.5, label: () => 'GUEST ONLY · LOCAL', run() {} },
  ];
  let hot = null;
  btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); if (hot) hot.run(); };

  const zones = {
    approval: { label: 'Approval', x: -30, z: -9, yaw: Math.PI / 2 },
    memory: { label: 'Memory', x: -30, z: 8.8, yaw: Math.PI / 2 },
    world: { label: 'World Lab', x: 29, z: -14, yaw: -Math.PI / 2 },
    music: { label: 'Music', x: 28, z: 5.5, yaw: -Math.PI / 2 },
    screen: { label: 'Screening', x: 11, z: -26, yaw: 0 },
    hangar: { label: 'Hangar', x: -13, z: -27, yaw: 0 },
    lookout: { label: 'Lookout', x: -30, z: 21, yaw: 0 },
    guest: { label: 'Guest', x: 20, z: -25, yaw: 0 },
    pattern: { label: 'Pattern', x: -15.5, z: 12.2, yaw: Math.PI, pitch: -0.62 },
  };

  if (info) {
    info.v191 = {
      wings: Object.keys(zones),
      rects: WING_RECTS.map(r => r.id),
      get role() { return role(); },
      drafts: DRAFTS,
    };
  }

  function update(t, inside) {
    if (!inside || !P) { btn.style.display = 'none'; hot = null; return; }
    if (buggy.visible) buggy.position.y = 0.4 + Math.sin(t * 2) * 0.06;
    const lx = P.pos.x - OX, lz = P.pos.z - OZ;
    hot = null;
    let best = 2.3;
    for (const s of spots) {
      const d = Math.hypot(lx - s.x, lz - s.z);
      if (d < best) { best = d; hot = s; }
    }
    if (hot) { btn.textContent = hot.label(); btn.style.display = 'block'; }
    else btn.style.display = 'none';
    /* keep the approval plate honest if the role flips without a rebuild */
    if (approvalMesh && guest() && approvalTex._guest !== true) { approvalTex._guest = true; paintApproval(); paintMemory(); }
    if (approvalMesh && !guest() && approvalTex._guest === true) { approvalTex._guest = false; paintApproval(); paintMemory(); }
  }

  return { zones, rects: WING_RECTS, update };
}
