/* v161 (13 Dec 2026, preview only). Reprezent Project murals on the walls they
   were painted on. The pictures are redrawn here from the published murals
   (Mercury, Flickr, BBC, council). The press photographs are not copied in.
   The railway-station portrait was painted over in April 2026, so it is not shown.
   IE_V161=false removes this pass. Viewpoint room untouched. */
export function initV161({ T, S, warp, LITE }) {
  const info = { placed: [], errs: [] }; window.__fx161 = info;
  if (window.IE_V161 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v161-murals'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); return c; };
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  function board(canvas, e, n, yaw, w, h, lift) {
    const [x, z] = W(e, n);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex(canvas), side: T.FrontSide }));
    m.position.set(x, gAt(x, z) + lift + h / 2, z); m.rotation.y = yaw; grp.add(m); return m;
  }
  const EAST = -Math.PI / 2, SOUTH = 0;
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  /* Temple Road gable, beside Market Gates. Building 175506390 east face.
     The exact house end is UNCERTAIN by a few metres; the street is Temple Road. */
  const temple = cv(800, 1000, (g, w, h) => {
    g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f6fe5'; g.fillRect(0, 150, w, 560);
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(400, 470, 90, 0, 7); g.fill();
    g.fillStyle = '#7dba4a'; g.fillRect(0, 700, w, 300);
    g.fillStyle = '#2f6fd0'; g.beginPath(); g.moveTo(0, 860); g.quadraticCurveTo(200, 760, 400, 880); g.quadraticCurveTo(600, 980, 800, 820); g.lineTo(800, 1000); g.lineTo(0, 1000); g.fill();
    g.fillStyle = '#e23b2f'; g.font = 'italic 54px Georgia'; g.fillText('welcome to...', 70, 110);
    g.font = '800 92px Impact, Arial Black, sans-serif'; g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText('GREAT', 150, 250); g.fillStyle = '#f07a1a'; g.fillText('GREAT', 150, 250);
    g.font = '800 120px Impact, Arial Black, sans-serif'; g.strokeStyle = '#16324f'; g.lineWidth = 14; g.strokeText('YARMOUTH', 40, 560); g.fillStyle = '#7ec8f0'; g.fillText('YARMOUTH', 40, 560);
    g.fillStyle = '#f7f7f2'; g.beginPath(); g.moveTo(560, 180); g.quadraticCurveTo(700, 140, 760, 230); g.quadraticCurveTo(680, 250, 620, 300); g.quadraticCurveTo(560, 240, 560, 180); g.fill();
    g.fillStyle = '#e8e4dc'; g.beginPath(); g.moveTo(150, 760); g.lineTo(230, 620); g.lineTo(310, 760); g.fill();
    g.fillStyle = '#d7c2a2'; g.beginPath(); g.moveTo(190, 800); g.lineTo(270, 800); g.lineTo(250, 900); g.lineTo(210, 900); g.fill();
    g.fillStyle = '#14325a'; g.font = '20px sans-serif'; g.fillText('REPREZENT PROJECT', 520, 150);
    g.fillText('TEMPLE ROAD', 40, 960);
  });
  board(temple, -518.2, 549, EAST, 8.4, 6.6, 0.9); info.placed.push('temple-road');
  /* Joyland promenade wall, east face of OSM way 175853187. */
  const joy = cv(1400, 420, (g, w, h) => {
    g.fillStyle = '#7ec8ea'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2d23a'; g.beginPath(); g.moveTo(700, 40); for (let i = 0; i < 8; i++) { const a = -0.4 + i * 0.18; g.lineTo(700 + Math.cos(a) * 520, 40 + Math.sin(a) * 280); } g.lineTo(700, 40); g.fill();
    g.fillStyle = '#3fa35a'; g.beginPath(); g.moveTo(0, 260); g.quadraticCurveTo(280, 120, 520, 250); g.quadraticCurveTo(760, 160, 980, 240); g.quadraticCurveTo(1200, 180, 1400, 250); g.lineTo(1400, 420); g.lineTo(0, 420); g.fill();
    g.fillStyle = '#2f8f4a'; g.beginPath(); g.ellipse(430, 250, 90, 36, 0, 0, 7); g.fill();
    g.strokeStyle = '#e23b4a'; g.lineWidth = 8; g.beginPath(); g.moveTo(560, 300); g.quadraticCurveTo(700, 200, 860, 280); g.stroke();
    g.fillStyle = '#17324a'; g.font = 'italic 64px Georgia'; g.fillText('I', 40, 110);
    g.fillStyle = '#fff'; g.font = '72px Georgia'; g.fillText('♥', 90, 110);
    g.font = '64px Georgia'; g.fillText('GREAT YARMOUTH', 180, 110);
    g.fillStyle = '#111'; g.font = '28px sans-serif'; g.fillText('SNAILS', 400, 240);
  });
  board(joy, 115.4, 486, EAST, 16, 2.5, 0.15); info.placed.push('joyland');
  /* King's Arms, 229 Northgate Street, south wall toward the street. */
  const north = cv(1200, 640, (g, w, h) => {
    g.fillStyle = '#2f8f55'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f6b40'; rr(g, 40, 30, 1120, 110, 8); g.fill();
    g.fillStyle = '#f2d23a'; g.font = '64px Georgia'; g.fillText('WELCOME TO NORTHGATE', 150, 105);
    const panel = (x, title, sky) => {
      g.fillStyle = sky; g.fillRect(x, 170, 300, 300);
      g.fillStyle = '#f2d23a'; rr(g, x + 40, 500, 220, 70, 16); g.fill();
      g.fillStyle = '#1a1a1a'; g.font = '22px sans-serif'; g.textAlign = 'center'; g.fillText(title, x + 150, 542); g.textAlign = 'left';
    };
    panel(70, 'ORIGINAL NORTHGATE', '#8ec6ea');
    panel(450, 'SECOND WORLD WAR', '#7eb6e0');
    panel(830, 'PRESENT DAY', '#9fd0f0');
    g.fillStyle = '#d9dde2'; g.fillRect(130, 300, 160, 150); g.fillStyle = '#222'; g.fillRect(190, 340, 40, 110);
    g.fillStyle = '#d7b48a'; for (let i = 0; i < 4; i++) g.fillRect(500 + i * 55, 320, 40, 110);
    g.fillStyle = '#c5ccd2'; g.fillRect(900, 250, 160, 180); g.fillStyle = '#2f8f55'; g.beginPath(); g.moveTo(900, 270); g.lineTo(980, 210); g.lineTo(1060, 270); g.fill();
    g.strokeStyle = '#1f6b40'; g.lineWidth = 18; [360, 760].forEach(x => { g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 590); g.stroke(); });
  });
  board(north, -674.5, 954.4, SOUTH, 13.5, 4.6, 0.25); info.placed.push('kings-arms');
  /* Seabreeze Cafe, Pier Gardens, Gorleston. East side of the corner house. */
  const gorl = cv(1000, 640, (g, w, h) => {
    g.fillStyle = '#7ec8f0'; g.fillRect(0, 0, w, 280);
    const grd = g.createLinearGradient(0, 200, 0, 420); grd.addColorStop(0, '#f08a3a'); grd.addColorStop(1, '#5b4db5'); g.fillStyle = grd; g.fillRect(0, 220, w, 180);
    g.fillStyle = '#f2c14e'; g.fillRect(0, 400, w, 240);
    g.fillStyle = '#2f6fd0'; g.fillRect(0, 400, w, 40);
    g.fillStyle = '#e23b4a'; g.font = '800 92px Impact, Arial Black, sans-serif'; g.fillText('GORLESTON', 80, 120);
    g.fillStyle = '#fff'; g.font = '28px Georgia'; g.fillText('The place to make memories', 250, 165);
    g.fillStyle = '#f4d48a'; g.fillRect(620, 470, 140, 80); g.fillRect(655, 430, 24, 50); g.fillRect(700, 420, 24, 60);
  });
  board(gorl, -287.2, -3605, EAST, 11, 5.4, 0.4); info.placed.push('seabreeze');
  /* South Quay underpass, Nottingham Way. OSM has no tunnel way; this is the
     published spot (bus stop on South Quay at Nottingham Way). UNCERTAIN by metres. */
  const banner = cv(900, 220, (g, w, h) => {
    g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2c14e'; rr(g, 40, 40, 820, 140, 20); g.fill();
    g.fillStyle = '#1a1a1a'; g.font = 'italic 48px Georgia'; g.textAlign = 'center'; g.fillText('Historic Town Wall Mural', 450, 125);
  });
  const inside = cv(1200, 360, (g, w, h) => {
    g.fillStyle = '#e07a2f'; g.fillRect(0, 0, w, 120);
    g.fillStyle = '#f2c14e'; for (let x = 0; x < w; x += 80) { g.beginPath(); g.arc(x, 120, 30, Math.PI, 0); g.fill(); }
    g.fillStyle = '#3fa35a'; g.fillRect(0, 140, w, 220);
    g.fillStyle = '#f4f1ea'; for (let i = 0; i < 6; i++) { const x = 40 + i * 190; g.fillRect(x, 80, 90, 200); g.fillStyle = '#8d3b3b'; g.beginPath(); g.moveTo(x - 10, 90); g.lineTo(x + 45, 30); g.lineTo(x + 100, 90); g.fill(); g.fillStyle = '#f4f1ea'; }
    g.fillStyle = '#f2c14e'; g.fillRect(0, 250, w, 40);
  });
  board(banner, -678, -83, EAST, 8, 1.8, 1.6); board(inside, -673, -80.6, SOUTH, 14, 2.4, 0.2); info.placed.push('south-quay-underpass');
  /* Pleasure Beach east wall, OSM way 179321094, the beach side. About 446 m,
     the published jam is 500 m. Photographed panels sit at the south end.
     The other bays are the dark wall, not copies of artists we have not seen. */
  const panels = [
    ['#111', '#e23b4a', 'ROSE'], ['#123', '#f2c14e', 'GREETINGS'], ['#0e3a5a', '#f7f7f2', 'GULL'],
    ['#1a3a28', '#7ec8f0', 'WAVE'], ['#2a1240', '#f07a1a', 'SUN'], ['#102030', '#fff', 'OWL']
  ];
  panels.forEach((p, i) => {
    const c = cv(512, 320, (g, w, h) => {
      g.fillStyle = '#1a1c1e'; g.fillRect(0, 0, w, h); g.fillStyle = p[0]; g.fillRect(8, 8, w - 16, h - 16);
      g.fillStyle = p[1]; g.font = '64px Impact, sans-serif'; g.textAlign = 'center'; g.fillText(p[2], w / 2, h / 2);
    });
    const n = -1348 + i * 6.2;
    board(c, 5.2, n, EAST, 6, 2.4, 0.15);
  });
  const [x0, z0] = W(5.2, -1220), [x1, z1] = W(5.2, -910);
  const wall = new T.Mesh(new T.BoxGeometry(0.25, 2.5, Math.hypot(x1 - x0, z1 - z0)), new T.MeshBasicMaterial({ color: 0x2a2c30 }));
  wall.position.set((x0 + x1) / 2, gAt((x0 + x1) / 2, (z0 + z1) / 2) + 1.25, (z0 + z1) / 2);
  wall.rotation.y = Math.atan2(x1 - x0, z1 - z0); grp.add(wall);
  if (!LITE) {
    const cl = new T.Mesh(new T.ConeGeometry(0.35, 1.1, 5), new T.MeshBasicMaterial({ color: 0x6a8f45 }));
    const im = new T.InstancedMesh(cl.geometry, cl.material, 28); const M = new T.Matrix4();
    for (let i = 0; i < 28; i++) { const n = -1340 + i * 15, [x, z] = W(12 + (i % 3) * 2, n); M.makeTranslation(x, gAt(x, z) + 0.5, z); im.setMatrixAt(i, M); }
    grp.add(im);
  }
  info.placed.push('pleasure-beach-wall');
  info.notPlaced = ['railway-station portrait (painted over April 2026)', 'fire-station mess room (indoors)', 'Minster fabric hanging (indoors)'];
  return { info, update() {} };
}
