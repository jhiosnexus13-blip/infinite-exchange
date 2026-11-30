/* v130/v136 — house on Sturdee Avenue, east side: walk-in two-storey interior
   with Joseph's old messy bedroom upstairs. Never draw a name or street address
   in this module. Door numbers come from OSM only (no hardcoded plate).
   Ref (room details only, no people — faces in the source photos are not reproduced):
   WEST wall (bedroom-wall-crew.jpg): cream/white upper covered in marker scrawl, gold
   spray JOE tag with a cross inside the O (Joe: gold; the photo shows it darker), deep-red
   lower band, plug socket bottom right, strobe in the top ceiling corner.
   NORTH wall (bedroom-wall-red-white.jpg): white upper with writing, striped shirt hanging
   top left, BOB MARLEY ONE LOVE poster, dark poster top right, red lower half with writing
   (including 'I H8 SHAVE'), plug socket on the right, red mattress with white clothes.
   East and south walls: plausible cream/red continuation — no photos, flagged uncertain.
   Whole-room strobe (Viper-style ceiling wash) at 2 Hz, prefers-reduced-motion = steady glow,
   behind the shared LIGHTS / STROBE switch. Toggle: IE_V130_23=false uses the generic room. */
const RX = -1480, RZ = -4720, FY = -230;
const W = 8.2, D = 7.4, H1 = 2.7, H2 = 2.85;
/* Mid-terrace on the Sturdee curve, north of the community centre. Door number is applied on the front, not as a floating label. */
const AT = { e: -130.54, n: 2431.35, r: 8 };

const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };

function scrawl(ctx, w, h, col, n, seed) {
  let s = seed || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.55; ctx.lineWidth = 0.7 + rnd() * 2.2;
    ctx.beginPath();
    let x = rnd() * w, y = rnd() * h;
    ctx.moveTo(x, y);
    const segs = 2 + (rnd() * 5 | 0);
    for (let k = 0; k < segs; k++) { x += (rnd() - 0.45) * 40; y += (rnd() - 0.5) * 18; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}

function doodles(ctx, w, h, seed) {
  let s = seed || 7;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 16;
    ctx.globalAlpha = 0.35 + rnd() * 0.4; ctx.strokeStyle = rnd() > 0.5 ? '#1a1a1a' : '#2a1a12'; ctx.lineWidth = 1 + rnd();
    ctx.beginPath();
    if (rnd() > 0.6) { ctx.arc(x, y, r, 0, Math.PI * (0.8 + rnd())); }
    else if (rnd() > 0.5) { ctx.rect(x, y, r * 1.6, r * 1.1); }
    else { ctx.moveTo(x, y); ctx.lineTo(x + r, y + r * (rnd() - 0.5)); ctx.lineTo(x + r * 0.2, y + r); }
    ctx.stroke();
  }
  ctx.restore();
}

function joeTag(ctx, cx, cy, s) {
  /* Gold spray JOE, graffiti-style, with a cross inside the O. */
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  const gold = '#e6c24a';
  const spray = (fn) => {
    ctx.strokeStyle = gold; ctx.fillStyle = gold; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.28 + i * 0.12; ctx.lineWidth = 13 - i * 1.8;
      ctx.beginPath(); fn(ctx, (i - 2) * 0.4, (i % 3 - 1) * 0.35); ctx.stroke();
    }
  };
  spray((c, dx, dy) => { /* J */ c.moveTo(-88 + dx, -36 + dy); c.lineTo(-52 + dx, -36 + dy); c.moveTo(-66 + dx, -36 + dy); c.lineTo(-66 + dx, 28 + dy); c.quadraticCurveTo(-66 + dx, 48 + dy, -90 + dx, 46 + dy); });
  spray((c, dx, dy) => { /* O */ c.ellipse(0 + dx, 2 + dy, 26, 34, 0, 0, Math.PI * 2); });
  /* cross inside the O */
  ctx.globalAlpha = 0.95; ctx.strokeStyle = gold; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(16, 2); ctx.moveTo(0, -18); ctx.lineTo(0, 22); ctx.stroke();
  spray((c, dx, dy) => { /* E */ c.moveTo(78 + dx, -36 + dy); c.lineTo(38 + dx, -36 + dy); c.lineTo(38 + dx, 42 + dy); c.lineTo(78 + dx, 42 + dy); c.moveTo(38 + dx, 3 + dy); c.lineTo(70 + dx, 3 + dy); });
  /* drips */
  ctx.globalAlpha = 0.55; ctx.lineWidth = 3;
  for (const [x, y, l] of [[-66, 48, 16], [12, 36, 10], [38, 42, 14]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y + l); ctx.stroke(); }
  ctx.restore();
}

function phrases(ctx, list, col, font) {
  ctx.save(); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  for (const [txt, x, y, size, rot, alpha] of list) {
    ctx.save(); ctx.globalAlpha = alpha == null ? 0.8 : alpha;
    ctx.font = (font || 'bold ') + (size || 28) + 'px Arial,sans-serif';
    ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.fillText(txt, 0, 0); ctx.restore();
  }
  ctx.restore();
}

function socket(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#e6e2da'; ctx.fillRect(x, y, 92, 58);
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 92, 58);
  ctx.fillStyle = '#2a2a2a';
  for (const ox of [14, 54]) {
    ctx.fillRect(x + ox, y + 16, 8, 8); ctx.fillRect(x + ox + 16, y + 16, 8, 8);
    ctx.beginPath(); ctx.ellipse(x + ox + 12, y + 38, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function texWest(T) {
  /* WEST wall from bedroom-wall-crew.jpg — people painted out, not reproduced. */
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d');
  x.fillStyle = '#ddd8ce'; x.fillRect(0, 0, 1024, 1024);
  x.fillStyle = '#cfc8bc'; for (let i = 0; i < 60; i++) { x.globalAlpha = 0.12; x.fillRect(Math.random() * 1024, Math.random() * 1024, 90, 28); }
  x.globalAlpha = 1;
  /* deep red lower band — photo split sits low, about the bottom quarter */
  const g = x.createLinearGradient(0, 740, 0, 1024);
  g.addColorStop(0, '#7a2818'); g.addColorStop(0.5, '#6a2014'); g.addColorStop(1, '#4e160e');
  x.fillStyle = g; x.fillRect(0, 752, 1024, 272);
  x.fillStyle = '#8a3a28'; x.globalAlpha = 0.35; x.fillRect(0, 748, 1024, 8); x.globalAlpha = 1;
  scrawl(x, 1024, 752, '#1c1a16', 220, 3);
  scrawl(x, 1024, 752, '#3a2a22', 90, 9);
  doodles(x, 1024, 740, 11);
  phrases(x, [
    ['stay', 40, 80, 34, -0.08, 0.55], ['ok', 200, 160, 22, 0.1, 0.4],
    ['yeah', 60, 300, 26, -0.12, 0.45], ['here', 880, 120, 28, 0.15, 0.4],
    ['up', 40, 520, 40, 0.05, 0.35], ['go', 300, 640, 22, -0.2, 0.4]
  ], '#1a1814');
  x.save(); x.beginPath(); x.rect(0, 752, 1024, 272); x.clip(); scrawl(x, 1024, 1024, '#1a120e', 70, 15); x.restore();
  /* JOE tag on the right of the upper wall, gold spray with a cross in the O */
  joeTag(x, 780, 340, 1.85);
  socket(x, 900, 900);
  /* skirting */
  x.fillStyle = '#2a1a14'; x.fillRect(0, 1008, 1024, 16);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

function texNorth(T) {
  /* NORTH wall from bedroom-wall-red-white.jpg — people painted out, not reproduced. */
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d');
  /* white upper half */
  x.fillStyle = '#e6e0d6'; x.fillRect(0, 0, 1024, 512);
  scrawl(x, 1024, 512, '#1a1814', 110, 4);
  doodles(x, 1024, 500, 8);
  phrases(x, [
    ['hey', 360, 70, 24, -0.1, 0.45], ['yes', 520, 200, 20, 0.12, 0.4],
    ['out', 900, 280, 22, -0.08, 0.35]
  ], '#1a1814');
  /* red lower half */
  const g = x.createLinearGradient(0, 512, 0, 1024);
  g.addColorStop(0, '#8a2e1a'); g.addColorStop(1, '#5c1e12');
  x.fillStyle = g; x.fillRect(0, 512, 1024, 512);
  x.fillStyle = '#9a3a22'; x.globalAlpha = 0.4; x.fillRect(0, 508, 1024, 8); x.globalAlpha = 1;
  scrawl(x, 1024, 1024, '#0a0a0a', 120, 6);
  /* paler strip with I H8 SHAVE, mid-right on the red, as in the photo */
  x.fillStyle = '#c9b8a0'; x.globalAlpha = 0.85; x.fillRect(560, 560, 280, 70); x.globalAlpha = 1;
  x.fillStyle = '#1a1a1a'; x.font = 'bold 36px Arial,sans-serif';
  x.fillText('I H8 SHAVE', 575, 608);
  /* BOB MARLEY ONE LOVE poster — evocation only, pan-African blocks, no face */
  x.fillStyle = '#141414'; x.fillRect(200, 40, 250, 330);
  x.fillStyle = '#1f7a3a'; x.fillRect(212, 52, 226, 90);
  x.fillStyle = '#e6c24a'; x.fillRect(212, 142, 226, 90);
  x.fillStyle = '#b01a1a'; x.fillRect(212, 232, 226, 124);
  x.fillStyle = '#f4f0e8'; x.textAlign = 'center';
  x.font = 'bold 22px Arial,sans-serif'; x.fillText('BOB MARLEY', 325, 100);
  x.font = 'bold 20px Arial,sans-serif'; x.fillText('ONE LOVE', 325, 300);
  x.textAlign = 'left';
  /* dark poster, top right — ball on a dark field, not a reproduction */
  x.fillStyle = '#121010'; x.fillRect(760, 20, 230, 200);
  x.strokeStyle = '#3a2a22'; x.lineWidth = 4; x.strokeRect(760, 20, 230, 200);
  x.fillStyle = '#d8d4cc'; x.beginPath(); x.arc(875, 110, 48, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#222'; x.lineWidth = 3;
  x.beginPath(); x.arc(875, 110, 48, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(875, 110, 18, 0, Math.PI * 2); x.stroke();
  socket(x, 820, 700);
  /* hanging white cable from the socket, as in the photo */
  x.strokeStyle = '#e8e4dc'; x.lineWidth = 4; x.beginPath(); x.moveTo(890, 758); x.bezierCurveTo(900, 820, 930, 880, 910, 1000); x.stroke();
  x.fillStyle = '#2a1a14'; x.fillRect(0, 1008, 1024, 16);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

function texSide(T) {
  /* East / south walls — plausible cream upper + red lower. No photo; uncertain. */
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d');
  x.fillStyle = '#ddd6cc'; x.fillRect(0, 0, 1024, 640);
  scrawl(x, 1024, 640, '#2a241c', 50, 19);
  const g = x.createLinearGradient(0, 640, 0, 1024);
  g.addColorStop(0, '#8a321c'); g.addColorStop(1, '#5a1c10');
  x.fillStyle = g; x.fillRect(0, 640, 1024, 384);
  x.save(); x.beginPath(); x.rect(0, 640, 1024, 384); x.clip(); scrawl(x, 1024, 1024, '#1a100c', 40, 21); x.restore();
  x.fillStyle = '#2a1a14'; x.fillRect(0, 1008, 1024, 16);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function texRed(T) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#8a321c'); g.addColorStop(1, '#5a1c10');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  scrawl(x, 512, 512, '#1a100c', 40, 12);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function texShirt(T) {
  /* wide grey / off-white horizontal stripes, as in the north-wall photo */
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#e8e6e0' : '#8a8a8e'; x.fillRect(0, i * 32, 128, 32); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

export function initBedroom23({ T, S, CAM, P, LITE, warp, fx }) {
  const info = { inside: false, enters: 0, exits: 0, ready: false };
  if (window.IE_V130_23 === false) return { info, owns: () => false, enter() {}, leave() {}, update() {} };

  const g = new T.Group(); g.name = 'bedroom-23-sturdee'; g.position.set(RX, FY, RZ); g.visible = false; S.add(g);
  const _outer = new T.Mesh(new T.BoxGeometry(W + 1.2, H1 + H2 + 1.4, D + 1.2), new T.MeshBasicMaterial({ color: 0x0b0c0e, side: T.DoubleSide, depthWrite: true, transparent: false, fog: false, toneMapped: false }));
  _outer.position.y = (H1 + H2) / 2; _outer.renderOrder = -2; g.add(_outer);
  const M = (col, extra) => new T.MeshBasicMaterial(Object.assign({ color: col, side: T.DoubleSide, depthWrite: true, transparent: false, fog: false, toneMapped: false }, extra || {}));
  const add = (par, geo, mat, x, y, z, rx, ry, rz) => {
    const m = new T.Mesh(geo, typeof mat === 'number' ? M(mat) : mat);
    m.position.set(x, y, z); if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    par.add(m); return m;
  };
  const B = (a, b, c) => new T.BoxGeometry(a, b, c);

  /* ---------- downstairs hall (dingy, simple) ---------- */
  /* Floor + four walls only — no ceiling, so the stair well opens into the bedroom. */
  const down = new T.Group(); down.name = 'b23-down'; g.add(down);
  add(down, B(W, 0.06, D), 0x5a4a3c, 0, 0.03, 0);
  add(down, B(0.08, H1, D), 0x4a342c, -W / 2 + 0.04, H1 / 2, 0);
  add(down, B(0.08, H1, D), 0x4a342c, W / 2 - 0.04, H1 / 2, 0);
  add(down, B(W, H1, 0.08), 0x4a342c, 0, H1 / 2, D / 2 - 0.04);
  add(down, B(W, H1, 0.08), 0x4a342c, 0, H1 / 2, -D / 2 + 0.04);
  add(down, B(1.0, 2.1, 0.08), 0x2b2b30, 0, 1.05, D / 2 - 0.08); /* front door (exit) */
  add(down, B(1.2, 2.25, 0.04), 0xd9d2c2, 0, 1.12, D / 2 - 0.06);
  add(down, B(1.0, 2.1, 0.08), 0x2b2b30, 0, 1.05, -D / 2 + 0.08); /* back door (garden/alley) */
  add(down, B(1.2, 2.25, 0.04), 0xd9d2c2, 0, 1.12, -D / 2 + 0.06);
  add(down, B(0.9, 0.8, 0.4), 0x3b2a22, -3.2, 0.4, -2.8); /* side table */
  add(down, B(0.08, 0.7, 1.1), 0x6a8090, 4.05, 1.6, 0.8); /* window glow */
  /* v136: cheap downstairs — sofa, TV, kitchen, ceiling light, door switch */
  add(down, B(0.95, 0.55, 2.2), 0x4a3a32, 2.85, 0.35, 0.2);
  add(down, B(0.3, 0.5, 2.2), 0x5a4840, 3.2, 0.85, 0.2);
  add(down, B(0.9, 0.18, 0.5), 0x3a2e28, 2.85, 0.45, -0.95);
  add(down, B(0.9, 0.18, 0.5), 0x3a2e28, 2.85, 0.45, 1.35);
  add(down, B(1.1, 0.55, 0.4), 0x2a2a2e, 1.15, 0.32, 2.85);
  add(down, B(1.0, 0.58, 0.08), 0x111214, 1.15, 1.05, 2.72);
  add(down, B(2.2, 0.9, 0.62), 0x8a8a88, 2.4, 0.45, -3.15);
  add(down, B(2.2, 0.04, 0.62), 0xc8c4bc, 2.4, 0.92, -3.15);
  add(down, B(0.55, 0.06, 0.4), 0x333333, 2.85, 0.97, -3.15);
  add(down, B(0.7, 1.4, 0.5), 0x7a7a78, 3.4, 1.6, -3.15);
  const downLight = add(down, B(0.4, 0.06, 0.4), 0xfff0c8, 0.8, H1 - 0.1, 0.2);
  add(down, B(0.04, 0.12, 0.08), 0xe8e4dc, 0.75, 1.25, D / 2 - 0.1); /* switch by the front door */

  /* stairs along the west wall, rising toward -z (back of the house) */
  const stairs = new T.Group(); stairs.name = 'b23-stairs'; g.add(stairs);
  const STEPS = 9, rise = (H1 + 0.12) / STEPS, run = 2.4 / STEPS, xS = -2.9, z0 = 1.6;
  for (let i = 0; i < STEPS; i++) {
    add(stairs, B(1.15, 0.08, run + 0.02), 0x5a4a3c, xS, rise * (i + 1) - 0.04, z0 - run * i - run / 2);
    add(stairs, B(0.06, rise * (i + 1), 0.06), 0x3a3a3e, xS - 0.58, rise * (i + 1) / 2, z0 - run * i - run / 2);
  }
  add(stairs, B(1.2, 0.08, 0.9), 0x5a4a3c, xS, H1 + 0.04, z0 - run * STEPS - 0.55); /* top landing, on the upstairs floor */

  /* ---------- upstairs bedroom ---------- */
  const up = new T.Group(); up.name = 'b23-up'; up.position.y = H1; g.add(up);
  const westT = texWest(T), northT = texNorth(T), sideT = texSide(T), shirtT = texShirt(T);
  const westM = new T.MeshBasicMaterial({ depthWrite: true, transparent: false, fog: false, toneMapped: false, map: westT, side: T.DoubleSide });
  const northM = new T.MeshBasicMaterial({ depthWrite: true, transparent: false, fog: false, toneMapped: false, map: northT, side: T.DoubleSide });
  const sideM = new T.MeshBasicMaterial({ depthWrite: true, transparent: false, fog: false, toneMapped: false, map: sideT, side: T.DoubleSide });
  const ceilM = M(0x2a2420, { side: T.DoubleSide });
  const floorM = M(0x3a2a22, { side: T.DoubleSide });
  /* walls: +z is south (toward stairs/door below), -z is NORTH, -x is WEST, +x is east (east/south plausible, no photo) */
  add(up, B(0.06, H2, D), westM, -W / 2 + 0.03, H2 / 2, 0, 0, 0, 0);
  add(up, B(W, H2, 0.06), northM, 0, H2 / 2, -D / 2 + 0.03);
  add(up, B(0.06, H2, D), sideM, W / 2 - 0.03, H2 / 2, 0);
  add(up, B(W, H2, 0.06), sideM, 0, H2 / 2, D / 2 - 0.03);
  add(up, B(W, 0.06, D), ceilM, 0, H2 - 0.03, 0);
  /* real stair well: four floor slabs leave a hole where the flight arrives */
  const hx0 = xS - 0.65, hx1 = xS + 0.65, hz0 = -0.6, hz1 = 1.85;
  add(up, B(W / 2 - hx1, 0.06, D), floorM, (hx1 + W / 2) / 2, 0.03, 0);
  add(up, B(hx0 + W / 2, 0.06, D), floorM, (-W / 2 + hx0) / 2, 0.03, 0);
  add(up, B(hx1 - hx0, 0.06, hz0 + D / 2), floorM, (hx0 + hx1) / 2, 0.03, (-D / 2 + hz0) / 2);
  add(up, B(hx1 - hx0, 0.06, D / 2 - hz1), floorM, (hx0 + hx1) / 2, 0.03, (hz1 + D / 2) / 2);

  /* striped shirt hanging, top left of north wall */
  add(up, B(0.7, 1.15, 0.08), new T.MeshBasicMaterial({ map: shirtT }), -3.35, H2 - 0.75, -D / 2 + 0.12);
  add(up, B(0.08, 0.08, 0.08), 0x333, -3.35, H2 - 0.16, -D / 2 + 0.1);

  /* light switch on the red (east) wall */
  add(up, B(0.04, 0.12, 0.08), 0xe8e4dc, W / 2 - 0.05, 1.2, 1.6);

  /* small cabinet / table in the west-north corner */
  add(up, B(0.7, 0.7, 0.5), 0x4a3a2c, -W / 2 + 0.55, 0.35, -D / 2 + 0.5);
  add(up, B(0.18, 0.16, 0.12), 0x1a1a1a, -W / 2 + 0.5, 0.78, -D / 2 + 0.5);

  /* red mattress on the floor along the north wall (left/centre), white clothes piled on it */
  add(up, B(2.6, 0.18, 1.35), 0x8a2424, -1.1, 0.14, -D / 2 + 0.9);
  add(up, B(1.1, 0.22, 0.7), 0xf2efe8, -1.5, 0.32, -D / 2 + 0.85);
  add(up, B(0.7, 0.16, 0.5), 0xe8e4dc, -0.7, 0.3, -D / 2 + 1.15);
  add(up, B(0.5, 0.12, 0.4), 0xd8d4cc, -1.8, 0.28, -D / 2 + 0.7);
  /* teal / green bedding heap in the foreground, as in the north photo */
  add(up, B(1.5, 0.2, 1.1), 0x6a8a6a, 1.3, 0.16, -D / 2 + 1.8);
  add(up, B(0.8, 0.14, 0.6), 0x8aaa8a, 1.5, 0.28, -D / 2 + 1.6);

  /* messy bedding and clothes all over the floor */
  const clutter = [[-0.8, 0.08, 0.6, 0.7, 0.1, 0.5, 0xc8c0b4], [1.6, 0.07, 0.2, 0.6, 0.08, 0.4, 0x2a2a30],
    [0.2, 0.07, 1.4, 0.5, 0.08, 0.45, 0xe8e6e0], [2.2, 0.08, -0.8, 0.55, 0.1, 0.35, 0x4a3028],
    [-1.6, 0.07, 1.2, 0.45, 0.08, 0.35, 0xd0ccc4], [1.1, 0.09, 2.0, 0.8, 0.1, 0.5, 0x6a2020],
    [-2.0, 0.08, -0.4, 0.5, 0.1, 0.4, 0xf0eee8], [2.6, 0.07, 1.5, 0.4, 0.08, 0.4, 0x1a1a1e]];
  for (const [x, y, z, a, b, c, col] of clutter) add(up, B(a, b, c), col, x, y, z, 0, (x + z) * 0.2, 0);

  /* unmade / kicked bedding heap */
  add(up, B(1.4, 0.2, 1.0), 0x7a2020, 1.5, 0.16, -1.4);
  add(up, B(0.8, 0.14, 0.6), 0xc8c0b0, 1.7, 0.28, -1.2);

  /* music gear: small amp, guitar-ish shape, crate */
  add(up, B(0.45, 0.4, 0.3), 0x1a1a1a, 3.2, 0.22, 0.6);
  add(up, B(0.22, 0.08, 0.22), 0x333, 3.2, 0.46, 0.6);
  add(up, B(0.12, 0.85, 0.08), 0x3a2418, 3.35, 0.7, -0.2, 0, 0, 0.4);
  add(up, B(0.35, 0.45, 0.08), 0x3a2418, 3.4, 0.45, -0.15, 0, 0, 0.4);
  add(up, B(0.5, 0.28, 0.4), 0x5a4a30, 3.1, 0.16, 1.3);

  /* posters already on the north texture; a leaning poster board on the east wall */
  add(up, B(0.04, 0.7, 0.5), 0x1a1a22, W / 2 - 0.08, 1.4, -0.8);

  /* dim warm fill + corner fixture + Viper-style whole-room ceiling wash */
  const fillLight = add(up, B(1.2, 0.04, 0.8), 0x6a4a28, 0.8, H2 - 0.06, 0.4);
  const strobe = add(up, B(0.12, 0.08, 0.12), M(0xfff4d0), -W / 2 + 0.35, H2 - 0.1, -D / 2 + 0.35);
  const halo = add(up, B(0.28, 0.04, 0.28), M(0xffe8a0, { transparent: true, opacity: 0.35 }), -W / 2 + 0.35, H2 - 0.14, -D / 2 + 0.35);
  const washMat = new T.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
  const wash = new T.Mesh(new T.PlaneGeometry(W - 0.3, D - 0.3), washMat);
  wash.rotation.x = Math.PI / 2; wash.position.y = H2 - 0.2; up.add(wash);
  strobe.name = 'b23-strobe';
  info.strobe = strobe; info.halo = halo; info.wash = wash; info.fillLight = fillLight;
  add(up, B(0.04, 0.12, 0.08), 0xe8e4dc, -W / 2 + 0.08, 1.2, 1.6); /* upstairs switch */

  /* ---------- occupancy / movement ---------- */
  let cur = null, busy = 0, exitAt = 0, dwell = 0, btn = null;
  const ensureBtn = () => {
    if (btn) return btn;
    btn = document.createElement('button');
    btn.id = 'ie-b23-btn'; btn.type = 'button';
    btn.style.cssText = 'position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:140;display:none;padding:12px 20px;font:bold 16px Arial,sans-serif;color:#e8e2d2;background:#0b0e12;border:2px solid #b9a97f;border-radius:8px;cursor:pointer;pointer-events:auto;touch-action:manipulation;letter-spacing:.04em';
    document.body.appendChild(btn);
    const go = e => { if (e) { e.preventDefault(); e.stopPropagation(); } if (act) act(); };
    btn.onclick = go; btn.ontouchend = go;
    return btn;
  };
  let act = null;
  const show = (txt, fn) => { const b = ensureBtn(); act = fn; if (b.textContent !== txt) b.textContent = txt; b.style.display = 'block'; };
  const hide = () => { act = null; if (btn) btn.style.display = 'none'; };
  const fadeOn = () => { const f = fx.bm && fx.bm.fade; if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } };

  const ground = (x, z) => {
    if (!cur) return null;
    const lx = x - RX, lz = z - RZ;
    /* stairs: x around xS, z from z0 down through the well, y from 0 to H1 */
    const sx0 = xS - 0.7, sx1 = xS + 0.7, zTop = -0.6, zBot = z0 + 0.15;
    if (lx > sx0 && lx < sx1 && lz < zBot && lz > zTop - 0.15) {
      const t = Math.max(0, Math.min(1, (zBot - lz) / (zBot - zTop)));
      return FY + t * H1;
    }
    if (/* upstairs, not in the well */ Math.abs(lx) < W / 2 - 0.2 && Math.abs(lz) < D / 2 - 0.2) {
      const onWell = lx > sx0 - 0.1 && lx < sx1 + 0.1 && lz > zTop - 0.15 && lz < zBot;
      if (!onWell && (P.pos.y - FY) > H1 * 0.55) return FY + H1;
    }
    return FY;
  };
  (window.__groundParts = window.__groundParts || []).unshift(ground);

  const clamp = () => {
    let x = P.pos.x, z = P.pos.z;
    x = Math.max(RX - W / 2 + 0.45, Math.min(RX + W / 2 - 0.45, x));
    z = Math.max(RZ - D / 2 + 0.45, Math.min(RZ + D / 2 - 0.45, z));
    P.pos.x = x; P.pos.z = z;
  };

  const owns = d => {
    if (!d) return false;
    const b = d.b;
    if (b && b.special === 'bedroom-23') return true;
    if (b && b.p && fx.inPoly && fx.inPoly(b.p, AT.e, AT.n)) return true;
    const w = warp(AT.e, AT.n);
    return Math.hypot((d.x || 0) - w.x, (d.z || 0) - w.z) < AT.r;
  };

  function enter(d) {
    if (cur || busy) return; busy = 1; hide(); fadeOn(); info.enters++;
    setTimeout(() => {
      g.visible = true; cur = d; info.inside = true; window.__ieInside = true; fx.cullT = 0;
      try { (fx.ieSwitch || window.__ieSwitch).show(true); } catch (_) {}
      const back = d && d.side === 'back';
      P.pos.set(RX, FY + 1.7, RZ + (back ? -D / 2 + 1.6 : D / 2 - 1.6));
      P.yaw = back ? 0 : Math.PI; P.pitch = 0; /* face into the house, away from the door used */
      busy = 0; dwell = 0; exitAt = performance.now();
    }, 180);
  }
  function pickExit() {
    const d = cur; if (!d) return null;
    const lz = P.pos.z - RZ;
    const mate = d.mate || null;
    if (lz < -D / 2 + 1.7 && mate) return mate;
    if (lz > D / 2 - 1.7 && d.side === 'back' && mate) return mate;
    return d;
  }
  function leave() {
    if (!cur || busy) return; busy = 1; hide(); fadeOn(); info.exits++;
    const d = pickExit() || cur;
    setTimeout(() => {
      g.visible = false; cur = null; info.inside = false; window.__ieInside = false;
      try {
        if (window.__fx128) window.__fx128.inside = false;
        if (fx.v128 && fx.v128.resetInside) fx.v128.resetInside();
        else if (fx.v128 && 'cur' in fx.v128) fx.v128.cur = null;
        (window.__ieSwitch || {}).hide && window.__ieSwitch.hide();
      } catch (_) {}
      const ox = d.ox || 0, oz = d.oz || 1, dx0 = d.x, dz0 = d.z;
      let x = dx0 + ox * 1.7, z = dz0 + oz * 1.7;
      const clearOK = (x, z) => { const C = window.__collide; return !C || !C(x, z, 0.8); };
      for (const k of [1.7, 2.4, 3.2, 4.2, 5.5]) {
        x = dx0 + ox * k; z = dz0 + oz * k;
        if (clearOK(x, z)) break;
        if (clearOK(x - oz * 1.2, z + ox * 1.2)) { x = x - oz * 1.2; z = z + ox * 1.2; break; }
        if (clearOK(x + oz * 1.2, z - ox * 1.2)) { x = x + oz * 1.2; z = z - ox * 1.2; break; }
      }
      const hAt = (x, z) => { try { return fx.earth && fx.earth.heightAt ? Math.max(0, fx.earth.heightAt(x, z)) : 0; } catch (_) { return 0; } };
      P.pos.set(x, 1.7 + hAt(x, z), z); P.yaw = Math.atan2(-ox, -oz); P.pitch = 0;
      fx.cullT = 0; busy = 0; exitAt = performance.now(); dwell = 0;
    }, 180);
  }

  const FLASH = 2; /* Hz, at or under the 3 Hz photosensitive guideline */
  function applyLights() {
    const sw = window.__ieSwitch;
    const lights = !sw || sw.lights !== false;
    if (fillLight) fillLight.visible = lights;
    if (downLight) downLight.visible = lights;
    ceilM.color.setHex(lights ? 0x2a2420 : 0x100e0c);
  }
  try { (window.__ieSwitch || fx.ieSwitch) && (window.__ieSwitch || fx.ieSwitch).watch && (window.__ieSwitch || fx.ieSwitch).watch(applyLights); } catch (_) {}
  function update(t) {
    if (!cur) return;
    clamp();
    applyLights();
    /* whole-room strobe: brief on-pulse at 2 Hz, or a steady dim glow if reduced motion; respects the shared STROBE toggle */
    const sw = window.__ieSwitch;
    const strobeOn = !sw || sw.strobe !== false;
    if (strobe) {
      const quiet = reduce();
      const mat = strobe.material, hm = halo.material, wm = wash.material;
      if (!strobeOn) { mat.color.setHex(0x3a3828); hm.opacity = 0; wm.opacity = 0; }
      else if (quiet) { mat.color.setHex(0xffe8b0); hm.opacity = 0.25; wm.opacity = 0.2; }
      else {
        const phase = (t * FLASH) % 1;
        const on = phase < 0.12;
        mat.color.setHex(on ? 0xfff8e8 : 0x6a6048);
        hm.opacity = on ? 0.7 : 0.12;
        wm.opacity = on ? 0.85 : 0;
      }
    }
    const lx = P.pos.x - RX, lz = P.pos.z - RZ;
    const nearFront = Math.abs(lx) < 1.3 && lz > D / 2 - 1.5;
    const nearBack = Math.abs(lx) < 1.3 && lz < -D / 2 + 1.5;
    /* EXIT is always available from any room, including upstairs */
    if (!busy) show('EXIT — tap / Enter / F', leave);
    if (nearFront && !busy) {
      dwell = (lz > D / 2 - 1.1 && Math.cos(P.yaw) > 0.5) ? dwell + 1 / 60 : 0;
      if (dwell > 0.4 && performance.now() - exitAt > 900) leave();
    } else if (nearBack && !busy) {
      dwell = (lz < -D / 2 + 1.1 && Math.cos(P.yaw) < -0.5) ? dwell + 1 / 60 : 0;
      if (dwell > 0.4 && performance.now() - exitAt > 900) leave();
    } else dwell = 0;
  }

  addEventListener('keydown', e => {
    if (!cur || busy) return;
    if (e.code === 'KeyF' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); leave(); }
  });

  function resetInside() {
    g.visible = false; cur = null; info.inside = false; window.__ieInside = false;
    busy = 0; hide(); dwell = 0;
    try { (window.__ieSwitch || {}).hide && window.__ieSwitch.hide(); } catch (_) {}
  }
  info.ready = true; fx.b23Info = info; window.__b23 = info;
  return { info, owns, enter, leave, update, resetInside, AT };
}
