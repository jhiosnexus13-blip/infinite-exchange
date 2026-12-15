/* v166: the murals sit on the real walls and face the street.
   The paintings are new, made for this model. They follow the real walls:
   the same place, the same words, the same colours, the same subjects.
   The press photographs are not used as textures. IE_V161=false removes them. */
export function initV161({ T, S, warp, LITE }) {
  const info = { placed: [], errs: [] }; window.__fx161 = info;
  if (window.IE_V161 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v161-murals'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); return c; };
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  /* Plane faces +Z at yaw 0 (south). yaw = atan2(nx, nz) turns the front toward (nx, nz). */
  const FACE_E = Math.PI / 2, FACE_S = 0, FACE_W = -Math.PI / 2;
  function board(canvas, e, n, yaw, w, h, lift) {
    const [x, z] = W(e, n), nx = Math.sin(yaw), nz = Math.cos(yaw);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex(canvas), side: T.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.position.set(x + nx * 0.15, gAt(x, z) + lift + h / 2, z + nz * 0.15);
    m.rotation.y = yaw; grp.add(m); return m;
  }
  const box = (c, w, h, d, e, n, y) => { const [x, z] = W(e, n); const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c })); m.position.set(x, gAt(x, z) + y, z); grp.add(m); };

  /* Temple Road gable. East face of building 175506390 (e -541..-519, n 540..558).
     Viewer stands on Temple Road, east of the wall. */
  const temple = cv(900, 1200, (g, w, h) => {
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, 150);
    g.fillStyle = '#1e6fd4'; g.fillRect(0, 150, w, 620);
    const sky = g.createLinearGradient(0, 150, 0, 520); sky.addColorStop(0, '#2f86e0'); sky.addColorStop(1, '#7ec8f2'); g.fillStyle = sky; g.fillRect(0, 150, w, 420);
    g.fillStyle = '#f6a23a'; g.beginPath(); g.arc(470, 430, 78, 0, 7); g.fill();
    g.fillStyle = '#f8d27a'; g.beginPath(); g.arc(470, 430, 48, 0, 7); g.fill();
    g.fillStyle = '#f27a22'; g.font = '800 118px Impact, Arial Black, sans-serif';
    g.lineWidth = 14; g.strokeStyle = '#fff6e8'; g.strokeText('GREAT', 175, 310); g.fillText('GREAT', 175, 310);
    g.font = '800 150px Impact, Arial Black, sans-serif'; g.lineWidth = 16; g.strokeStyle = '#14324f';
    g.strokeText('YARMOUTH', 28, 560); g.fillStyle = '#8fd4f5'; g.fillText('YARMOUTH', 28, 560);
    g.fillStyle = '#e23b4a'; g.font = 'italic 64px Georgia, serif'; g.fillText('welcome to...', 70, 115);
    /* gull, original silhouette, chip in the beak */
    g.fillStyle = '#d9dde2'; g.beginPath(); g.moveTo(620, 210); g.quadraticCurveTo(760, 150, 860, 230); g.quadraticCurveTo(760, 250, 700, 320); g.quadraticCurveTo(640, 250, 620, 210); g.fill();
    g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(830, 220); g.lineTo(880, 210); g.lineTo(840, 245); g.fill();
    g.fillStyle = '#6aaa45'; g.fillRect(0, 700, w, 500);
    g.fillStyle = '#d8b48a'; g.beginPath(); g.moveTo(0, 860); g.lineTo(w, 820); g.lineTo(w, 980); g.lineTo(0, 1020); g.fill();
    g.fillStyle = '#f7f4ee'; g.beginPath(); g.moveTo(150, 760); g.quadraticCurveTo(210, 640, 250, 760); g.quadraticCurveTo(230, 820, 200, 900); g.quadraticCurveTo(160, 820, 150, 760); g.fill();
    g.fillStyle = '#c9843a'; g.beginPath(); g.moveTo(175, 880); g.lineTo(235, 880); g.lineTo(215, 1040); g.lineTo(195, 1040); g.fill();
    g.fillStyle = '#2f6fd0'; g.beginPath(); g.moveTo(480, 980); g.quadraticCurveTo(640, 860, 820, 980); g.quadraticCurveTo(700, 1080, 520, 1120); g.fill();
    g.fillStyle = '#14324f'; g.font = '22px sans-serif'; g.fillText('TEMPLE ROAD', 36, 1160);
  });
  board(temple, -518.7, 549, FACE_E, 8.2, 7.2, 0.4); info.placed.push('temple-road');

  /* Joyland promenade wall: the east edge of way 175853187, from (106.2, 486.8) to (115.4, 503.6). */
  const joy = cv(1600, 480, (g, w, h) => {
    g.fillStyle = '#5ec4ea'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2d23a'; g.beginPath(); g.moveTo(700, 0); g.lineTo(1500, 210); g.lineTo(1500, 0); g.fill();
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(980, 40); g.lineTo(1080 + i * 70, 200); g.lineTo(1000 + i * 70, 200); g.fill(); }
    g.fillStyle = '#1a6e3a'; g.beginPath(); g.moveTo(0, 250); g.quadraticCurveTo(280, 140, 520, 250); g.quadraticCurveTo(760, 160, 1040, 250); g.quadraticCurveTo(1300, 170, 1600, 260); g.lineTo(1600, 420); g.lineTo(0, 420); g.fill();
    g.fillStyle = '#7dba4a'; g.beginPath(); g.moveTo(0, 280); g.quadraticCurveTo(300, 180, 560, 290); g.lineTo(0, 340); g.fill();
    g.fillStyle = '#2f8f4a'; g.beginPath(); g.ellipse(430, 300, 70, 28, -0.2, 0, 7); g.fill();
    g.strokeStyle = '#e23b4a'; g.lineWidth = 10; g.beginPath(); g.moveTo(620, 340); g.quadraticCurveTo(780, 230, 940, 320); g.stroke();
    g.fillStyle = '#14321c'; g.beginPath(); g.arc(900, 300, 16, 0, 7); g.fill();
    g.fillStyle = '#f4efe4'; g.fillRect(250, 200, 36, 90); g.fillStyle = '#d7c4a2'; g.beginPath(); g.moveTo(240, 200); g.lineTo(268, 150); g.lineTo(296, 200); g.fill();
    g.fillStyle = '#2f6fd0'; g.fillRect(0, 400, w, 80);
    g.fillStyle = '#fff'; g.font = 'italic 86px Georgia, serif'; g.fillText('I', 40, 120);
    g.beginPath(); g.moveTo(150, 90); g.bezierCurveTo(110, 20, 210, 20, 170, 100); g.bezierCurveTo(200, 20, 300, 30, 200, 120); g.fill();
    g.font = '78px Georgia, serif'; g.fillText('GREAT YARMOUTH', 250, 120);
  });
  const jYaw = Math.atan2(0.88, 0.48);
  board(joy, 110.8, 495.2, jYaw, 16, 2.3, 0.15); info.placed.push('joyland');
  for (const [e, n] of [[112.4, 490], [113.2, 496], [114.0, 502]]) box(0x3a3a3a, 1.6, 0.12, 0.45, e, n, 0.45);

  /* King's Arms, south wall onto Northgate Street. */
  const north = cv(1400, 760, (g, w, h) => {
    g.fillStyle = '#2f8f55'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f6b40'; g.fillRect(40, 24, 1320, 110);
    g.fillStyle = '#f2d23a'; g.font = '64px Georgia, serif'; g.fillText('WELCOME TO NORTHGATE', 210, 98);
    const col = x => { g.fillStyle = '#267a48'; g.fillRect(x, 150, 54, 430); for (let i = 0; i < 6; i++) { g.fillStyle = '#1c5c36'; g.fillRect(x + 6 + i * 8, 160, 3, 400); } };
    col(50); col(430); col(900); col(1280);
    const frame = (x, sky) => { g.fillStyle = sky; g.fillRect(x, 165, 340, 390); };
    frame(110, '#7eb6ea'); frame(500, '#8ec6ea'); frame(970, '#9fd0f0');
    g.fillStyle = '#d9dde2'; g.fillRect(190, 340, 180, 180); g.fillStyle = '#222'; g.fillRect(250, 390, 60, 130); g.fillStyle = '#1a1a1a'; g.fillRect(255, 400, 50, 110);
    g.fillStyle = '#3a6a32'; g.fillRect(120, 460, 40, 70); g.fillRect(400, 450, 40, 80);
    g.fillStyle = '#c5b49a'; for (let i = 0; i < 5; i++) { g.fillRect(545 + i * 58, 400, 40, 130); g.fillStyle = '#f4efe4'; g.fillRect(552 + i * 58, 410, 26, 18); g.fillStyle = '#c5b49a'; }
    g.fillStyle = '#3d6b32'; g.beginPath(); g.moveTo(620, 200); g.lineTo(760, 250); g.lineTo(700, 230); g.fill();
    g.fillStyle = '#c9b89a'; g.fillRect(1040, 300, 200, 200); g.fillStyle = '#6a8a4a'; g.beginPath(); g.moveTo(1020, 340); g.lineTo(1140, 230); g.lineTo(1260, 340); g.fill();
    g.fillStyle = '#f2d23a'; g.fillRect(1040, 165, 200, 80);
    const plaque = (x, t) => { g.fillStyle = '#f2d23a'; g.beginPath(); g.roundRect(x, 590, 250, 70, 16); g.fill(); g.fillStyle = '#1a1a1a'; g.font = '22px sans-serif'; g.textAlign = 'center'; g.fillText(t, x + 125, 632); g.textAlign = 'left'; };
    plaque(150, 'ORIGINAL NORTHGATE'); plaque(560, 'SECOND WORLD WAR'); plaque(1020, 'PRESENT DAY');
  });
  board(north, -674.5, 954.2, FACE_S, 13.5, 4.8, 0.2); info.placed.push('kings-arms');

  /* Seabreeze Cafe, Pier Gardens. East wall, toward the prom. */
  const gorl = cv(1100, 760, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, 280); sky.addColorStop(0, '#7ec8f0'); sky.addColorStop(1, '#b7e2f8'); g.fillStyle = sky; g.fillRect(0, 0, w, 300);
    g.fillStyle = '#f4f7fb'; g.beginPath(); g.ellipse(180, 90, 90, 28, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(820, 70, 110, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#c23b55'; g.font = '800 120px Impact, Arial Black, sans-serif'; g.fillText('GORLESTON', 80, 160);
    g.fillStyle = '#fff'; g.font = 'italic 32px Georgia, serif'; g.fillText('The place to make memories', 250, 210);
    const sun = g.createLinearGradient(0, 260, 0, 460); sun.addColorStop(0, '#f08a3a'); sun.addColorStop(0.5, '#c45ad4'); sun.addColorStop(1, '#3a4ea8'); g.fillStyle = sun; g.fillRect(0, 280, w, 180);
    g.fillStyle = '#f8e27a'; g.beginPath(); g.arc(520, 360, 36, 0, 7); g.fill();
    g.fillStyle = '#2f6fd0'; g.fillRect(0, 440, w, 70);
    g.fillStyle = '#f2c14e'; g.fillRect(0, 500, w, 260);
    g.fillStyle = '#e7b25a'; g.beginPath(); g.moveTo(0, 620); g.quadraticCurveTo(300, 540, 600, 640); g.quadraticCurveTo(900, 720, 1100, 600); g.lineTo(1100, 760); g.lineTo(0, 760); g.fill();
    g.fillStyle = '#f4d9a0'; g.fillRect(700, 560, 120, 70); g.fillRect(730, 520, 18, 50); g.fillRect(770, 510, 18, 60);
    g.strokeStyle = '#2f6fd0'; g.lineWidth = 6; g.beginPath(); g.arc(760, 640, 50, 0.2, Math.PI - 0.2); g.stroke();
  });
  board(gorl, -287.2, -3605, FACE_E, 10, 5.6, 0.3); info.placed.push('seabreeze');

  /* South Quay underpass. Banner on the headwall, frieze inside the passage.
     OSM has no tunnel; the published spot is Nottingham Way. UNCERTAIN by metres. */
  const banner = cv(1000, 260, (g, w, h) => {
    g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(40, 80); g.lineTo(160, 40); g.lineTo(840, 40); g.lineTo(960, 80); g.lineTo(840, 210); g.lineTo(160, 210); g.closePath(); g.fill();
    g.fillStyle = '#1a1a1a'; g.font = 'italic 48px Georgia, serif'; g.textAlign = 'center'; g.fillText('Historic Town Wall Mural', 500, 145);
  });
  const inside = cv(1400, 420, (g, w, h) => {
    g.fillStyle = '#e07a2f'; g.fillRect(0, 0, w, 90);
    g.fillStyle = '#f4f1ea'; g.beginPath(); for (let x = 0; x <= w; x += 70) { g.arc(x, 90, 28, Math.PI, 0); } g.fill();
    g.fillStyle = '#3fa35a'; g.fillRect(0, 110, w, 310);
    g.fillStyle = '#f4f1ea';
    for (let i = 0; i < 7; i++) { const x = 30 + i * 190; g.fillRect(x, 70, 80, 230); g.fillStyle = i % 2 ? '#8d3b3b' : '#6a3030'; g.beginPath(); g.moveTo(x - 12, 80); g.lineTo(x + 40, 20); g.lineTo(x + 92, 80); g.fill(); g.fillStyle = '#f4f1ea'; g.fillRect(x + 28, 140, 22, 36); }
    g.fillStyle = '#f2c14e'; g.fillRect(0, 300, w, 50);
    g.fillStyle = '#c9a24a'; for (let x = 20; x < w; x += 48) g.fillRect(x, 360, 28, 40);
  });
  board(banner, -678, -83, FACE_W, 8, 1.8, 2.2);
  board(inside, -673, -80.6, FACE_S, 16, 2.6, 0.15);
  info.placed.push('south-quay-underpass');

  /* Pleasure Beach sea wall, beach side. Original panels along the south end.
     Not copies of any one artist's piece. The rest of the run stays a dark wall. */
  const pal = [['#14324a', '#f2c14e', '#e23b4a'], ['#1a3a28', '#7ec8f0', '#f27a22'], ['#2a1240', '#f7f4ee', '#e23b8a'], ['#102030', '#f2d23a', '#3fa35a'], ['#3a2418', '#f4efe4', '#2f6fd0'], ['#0e2a3a', '#f08a3a', '#fff']];
  for (let i = 0; i < (LITE ? 8 : 16); i++) {
    const p = pal[i % pal.length];
    const c = cv(640, 360, (g, w, h) => {
      g.fillStyle = '#121416'; g.fillRect(0, 0, w, h);
      const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, p[0]); grd.addColorStop(1, '#0c0e10'); g.fillStyle = grd; g.fillRect(10, 10, w - 20, h - 20);
      g.strokeStyle = p[1]; g.lineWidth = 10; g.beginPath();
      g.moveTo(40, h * 0.7); g.bezierCurveTo(120, 40, 220, h, 340, 80); g.bezierCurveTo(460, 20, 520, h * 0.8, 600, 60); g.stroke();
      g.fillStyle = p[2]; g.beginPath(); g.arc(160 + (i % 5) * 70, 200, 36, 0, 7); g.fill();
      g.fillStyle = p[1]; g.globalAlpha = 0.85; g.fillRect(80, 250, 180, 18); g.fillRect(300, 120, 22, 140); g.globalAlpha = 1;
    });
    board(c, 5.4, -1348 + i * 7.2, FACE_E, 6.6, 2.5, 0.2);
  }
  const [x0, z0] = W(5.2, -1220), [x1, z1] = W(5.2, -860);
  const wall = new T.Mesh(new T.BoxGeometry(0.35, 2.6, Math.hypot(x1 - x0, z1 - z0)), new T.MeshBasicMaterial({ color: 0x23262b }));
  wall.position.set((x0 + x1) / 2 + 0.1, gAt((x0 + x1) / 2, (z0 + z1) / 2) + 1.3, (z0 + z1) / 2);
  grp.add(wall);
  info.placed.push('pleasure-beach-wall');
  info.note = 'Paintings are new. They match the real walls in place, words and subject. The photographs are not on the model.';
  return { info, update() {} };
}
