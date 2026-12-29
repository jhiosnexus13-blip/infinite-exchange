/* v193: Reprezent Project murals — redrawn with layered street-art brushwork, brick grain,
   realistic MeshStandardMaterial lighting, and solid masonry wall backings (zero floating planes).
   Positions match references/areas/reprezent-murals.md. Kill switch: IE_V161=false. */
export function initV161({ T, S, warp, LITE }) {
  const info = { placed: [], errs: [] }; window.__fx161 = info;
  if (window.IE_V161 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v161-murals'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); return c; };
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = LITE ? 2 : 8; return t; };
  const brickMat = new T.MeshStandardMaterial({ color: 0x5c4a3e, roughness: 0.92, metalness: 0.02 });
  const concMat = new T.MeshStandardMaterial({ color: 0x4b4f54, roughness: 0.90, metalness: 0.03 });
  const copingMat = new T.MeshStandardMaterial({ color: 0x7a7e82, roughness: 0.84, metalness: 0.05 });

  function brickGrain(g, w, h, alpha = 0.08) {
    g.save();
    g.strokeStyle = 'rgba(20,16,14,' + alpha + ')';
    g.lineWidth = 2;
    const rowH = Math.max(14, Math.round(h / 34));
    const brickW = rowH * 2.6;
    for (let y = 0; y < h; y += rowH) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      const off = ((y / rowH) | 0) % 2 ? brickW * 0.5 : 0;
      for (let x = off; x < w; x += brickW) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + rowH); g.stroke();
      }
    }
    g.restore();
  }

  const FACE_E = Math.PI / 2, FACE_S = 0, FACE_W = -Math.PI / 2;
  function board(canvas, e, n, yaw, w, h, lift, opts = {}) {
    const [x, z] = W(e, n), gy = gAt(x, z);
    const holder = new T.Group();
    holder.position.set(x, gy, z);
    holder.rotation.y = yaw;
    if (opts.backing !== false) {
      const bH = lift + h + 0.16;
      const bk = new T.Mesh(new T.BoxGeometry(w + 0.24, bH, 0.32), opts.concrete ? concMat : brickMat);
      bk.position.set(0, bH * 0.5, -0.02);
      holder.add(bk);
      const cap = new T.Mesh(new T.BoxGeometry(w + 0.34, 0.12, 0.42), copingMat);
      cap.position.set(0, bH + 0.04, -0.02);
      holder.add(cap);
    }
    const mat = new T.MeshStandardMaterial({
      map: tex(canvas), roughness: 0.84, metalness: 0.02,
      side: T.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(0, lift + h * 0.5, 0.155);
    holder.add(m);
    grp.add(holder);
    return holder;
  }

  /* 1. Temple Road gable by Market Gates */
  const temple = cv(LITE ? 600 : 900, LITE ? 800 : 1200, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#f5efe6'); sky.addColorStop(0.14, '#2a7fd6'); sky.addColorStop(0.55, '#6ec2ef'); sky.addColorStop(1, '#f9be68');
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.66);
    const sun = g.createRadialGradient(w * 0.53, h * 0.36, w * 0.02, w * 0.53, h * 0.36, w * 0.24);
    sun.addColorStop(0, '#fff7c4'); sun.addColorStop(0.35, '#f9b342'); sun.addColorStop(1, 'rgba(249,179,66,0)');
    g.fillStyle = sun; g.beginPath(); g.arc(w * 0.53, h * 0.36, w * 0.24, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d93242'; g.font = 'italic bold ' + Math.round(w * 0.075) + 'px Georgia, serif';
    g.fillText('welcome to...', w * 0.08, h * 0.095);
    g.save(); g.textAlign = 'center';
    g.font = '900 ' + Math.round(w * 0.145) + 'px Impact, Arial Black, sans-serif';
    g.lineJoin = 'round'; g.lineWidth = w * 0.02; g.strokeStyle = '#fff6e5';
    g.strokeText('GREAT', w * 0.45, h * 0.26);
    const gGrad = g.createLinearGradient(0, h * 0.15, 0, h * 0.27);
    gGrad.addColorStop(0, '#ff9838'); gGrad.addColorStop(1, '#e0521c');
    g.fillStyle = gGrad; g.fillText('GREAT', w * 0.45, h * 0.26);
    g.font = '900 ' + Math.round(w * 0.165) + 'px Impact, Arial Black, sans-serif';
    g.lineWidth = w * 0.022; g.strokeStyle = '#102b46';
    g.strokeText('YARMOUTH', w * 0.5, h * 0.46);
    const yGrad = g.createLinearGradient(0, h * 0.34, 0, h * 0.47);
    yGrad.addColorStop(0, '#c8f0ff'); yGrad.addColorStop(1, '#58b4e8');
    g.fillStyle = yGrad; g.fillText('YARMOUTH', w * 0.5, h * 0.46);
    g.restore();
    g.fillStyle = '#eef2f6';
    g.beginPath(); g.moveTo(w * 0.68, h * 0.17); g.quadraticCurveTo(w * 0.82, h * 0.11, w * 0.94, h * 0.19);
    g.quadraticCurveTo(w * 0.83, h * 0.22, w * 0.77, h * 0.27); g.quadraticCurveTo(w * 0.71, h * 0.21, w * 0.68, h * 0.17); g.fill();
    g.fillStyle = '#8d99a8'; g.beginPath(); g.moveTo(w * 0.70, h * 0.175); g.quadraticCurveTo(w * 0.79, h * 0.14, w * 0.88, h * 0.185); g.lineTo(w * 0.77, h * 0.215); g.fill();
    g.fillStyle = '#f2b830'; g.beginPath(); g.moveTo(w * 0.91, h * 0.185); g.lineTo(w * 0.97, h * 0.176); g.lineTo(w * 0.925, h * 0.205); g.fill();
    g.fillStyle = '#e5a428'; g.fillRect(w * 0.94, h * 0.186, w * 0.045, h * 0.011);
    const sea = g.createLinearGradient(0, h * 0.58, 0, h * 0.76);
    sea.addColorStop(0, '#1e68b8'); sea.addColorStop(1, '#3c9ce0');
    g.fillStyle = sea; g.fillRect(0, h * 0.58, w, h * 0.22);
    g.fillStyle = '#e7c283'; g.beginPath(); g.moveTo(0, h * 0.74); g.quadraticCurveTo(w * 0.5, h * 0.68, w, h * 0.74); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#d48d3f'; g.beginPath(); g.moveTo(w * 0.17, h * 0.73); g.lineTo(w * 0.27, h * 0.73); g.lineTo(w * 0.22, h * 0.91); g.closePath(); g.fill();
    g.fillStyle = '#fff9f0'; g.beginPath(); g.arc(w * 0.22, h * 0.69, w * 0.06, 0, Math.PI * 2); g.arc(w * 0.22, h * 0.64, w * 0.042, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5c321a'; g.fillRect(w * 0.235, h * 0.60, w * 0.018, h * 0.085);
    g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.012;
    g.beginPath(); g.moveTo(w * 0.44, h * 0.80); g.quadraticCurveTo(w * 0.68, h * 0.72, w * 0.92, h * 0.81); g.stroke();
    g.fillStyle = '#14324f'; g.font = 'bold ' + Math.round(w * 0.026) + 'px sans-serif'; g.fillText('REPREZENT · TEMPLE ROAD', w * 0.04, h * 0.965);
    brickGrain(g, w, h, 0.09);
  });
  board(temple, -518.7, 549, FACE_E, 8.2, 7.2, 0.4, { backing: true });
  info.placed.push('temple-road');

  /* 2. Joyland promenade wall */
  const joy = cv(LITE ? 1024 : 1600, LITE ? 320 : 480, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#3caae0'); sky.addColorStop(1, '#8ed8f8');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,222,74,0.85)';
    for (let i = 0; i < 9; i++) {
      g.beginPath(); g.moveTo(w * 0.68, h * 0.08);
      g.lineTo(w * (0.45 + i * 0.068), h * 0.56); g.lineTo(w * (0.48 + i * 0.068), h * 0.56); g.closePath(); g.fill();
    }
    g.fillStyle = '#1c783f';
    g.beginPath(); g.moveTo(0, h * 0.58); g.quadraticCurveTo(w * 0.2, h * 0.32, w * 0.38, h * 0.56);
    g.quadraticCurveTo(w * 0.58, h * 0.34, w * 0.78, h * 0.56); g.quadraticCurveTo(w * 0.9, h * 0.38, w, h * 0.58);
    g.lineTo(w, h * 0.86); g.lineTo(0, h * 0.86); g.fill();
    g.fillStyle = '#f5efe2'; g.fillRect(w * 0.16, h * 0.38, w * 0.032, h * 0.22);
    g.fillStyle = '#c84b36'; g.beginPath(); g.moveTo(w * 0.152, h * 0.38); g.lineTo(w * 0.176, h * 0.26); g.lineTo(w * 0.20, h * 0.38); g.fill();
    g.fillStyle = '#6ec25a'; g.beginPath(); g.ellipse(w * 0.48, h * 0.68, w * 0.065, h * 0.08, -0.08, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e85d3a'; g.beginPath(); g.arc(w * 0.46, h * 0.56, h * 0.14, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffdf78'; g.lineWidth = Math.max(4, h * 0.018);
    g.beginPath(); g.arc(w * 0.46, h * 0.56, h * 0.085, 0, Math.PI * 1.6); g.stroke();
    g.fillStyle = '#1f5ec2'; g.fillRect(0, h * 0.82, w, h * 0.18);
    g.fillStyle = '#ffffff'; g.font = 'italic bold ' + Math.round(h * 0.20) + 'px Georgia, serif';
    g.fillText('I', w * 0.03, h * 0.27);
    g.fillStyle = '#e63648';
    g.beginPath(); g.moveTo(w * 0.095, h * 0.17);
    g.bezierCurveTo(w * 0.072, h * 0.06, w * 0.125, h * 0.06, w * 0.105, h * 0.19);
    g.bezierCurveTo(w * 0.125, h * 0.06, w * 0.175, h * 0.07, w * 0.112, h * 0.29);
    g.lineTo(w * 0.095, h * 0.17); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold ' + Math.round(h * 0.18) + 'px Georgia, serif';
    g.fillText('GREAT YARMOUTH', w * 0.16, h * 0.27);
    brickGrain(g, w, h, 0.07);
  });
  const jYaw = Math.atan2(0.88, 0.48);
  board(joy, 110.8, 495.2, jYaw, 16, 2.3, 0.15, { backing: true, concrete: true });
  info.placed.push('joyland');

  /* 3. King's Arms, 229 Northgate Street */
  const north = cv(LITE ? 960 : 1400, LITE ? 520 : 760, (g, w, h) => {
    g.fillStyle = '#267848'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#195432'; g.fillRect(w * 0.03, h * 0.03, w * 0.94, h * 0.14);
    g.strokeStyle = '#f2d23a'; g.lineWidth = 4; g.strokeRect(w * 0.03, h * 0.03, w * 0.94, h * 0.14);
    g.fillStyle = '#f2d23a'; g.font = 'bold ' + Math.round(h * 0.088) + 'px Georgia, serif';
    g.textAlign = 'center'; g.fillText('WELCOME TO NORTHGATE', w * 0.5, h * 0.125);
    const panels = [
      { x: 0.07, sky0: '#5ba0e0', sky1: '#b8dcf6', label: 'ORIGINAL NORTHGATE' },
      { x: 0.37, sky0: '#6faad8', sky1: '#cde2f2', label: 'SECOND WORLD WAR' },
      { x: 0.67, sky0: '#4f92d6', sky1: '#f5d47a', label: 'PRESENT DAY' },
    ];
    for (let idx = 0; idx < 3; idx++) {
      const p = panels[idx], px = w * p.x, pw = w * 0.26, py = h * 0.21, ph = h * 0.53;
      const sg = g.createLinearGradient(0, py, 0, py + ph);
      sg.addColorStop(0, p.sky0); sg.addColorStop(1, p.sky1);
      g.fillStyle = sg; g.fillRect(px, py, pw, ph);
      g.strokeStyle = '#f2d23a'; g.lineWidth = 5; g.strokeRect(px, py, pw, ph);
      if (idx === 0) {
        g.fillStyle = '#c8c3b8'; g.fillRect(px + pw * 0.14, py + ph * 0.34, pw * 0.72, ph * 0.66);
        g.fillStyle = '#8b857a'; g.fillRect(px + pw * 0.12, py + ph * 0.26, pw * 0.26, ph * 0.74); g.fillRect(px + pw * 0.62, py + ph * 0.26, pw * 0.26, ph * 0.74);
        g.fillStyle = '#22201d'; g.beginPath(); g.arc(px + pw * 0.5, py + ph * 0.72, pw * 0.14, Math.PI, 0); g.lineTo(px + pw * 0.64, py + ph); g.lineTo(px + pw * 0.36, py + ph); g.fill();
      } else if (idx === 1) {
        for (let n = 0; n < 5; n++) {
          const nx = px + pw * (0.14 + n * 0.16);
          g.fillStyle = '#3c527a'; g.fillRect(nx, py + ph * 0.54, pw * 0.11, ph * 0.46);
          g.fillStyle = '#f7f4ec'; g.fillRect(nx + pw * 0.015, py + ph * 0.56, pw * 0.08, ph * 0.22);
          g.fillStyle = '#e8c29e'; g.beginPath(); g.arc(nx + pw * 0.055, py + ph * 0.48, pw * 0.04, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#2f4532'; g.beginPath(); g.moveTo(px + pw * 0.26, py + ph * 0.20); g.lineTo(px + pw * 0.74, py + ph * 0.26); g.lineTo(px + pw * 0.48, py + ph * 0.30); g.fill();
      } else {
        g.fillStyle = '#d4cab6'; g.fillRect(px + pw * 0.22, py + ph * 0.48, pw * 0.56, ph * 0.52);
        g.fillStyle = '#5c7c68'; g.beginPath(); g.moveTo(px + pw * 0.38, py + ph * 0.48); g.lineTo(px + pw * 0.50, py + ph * 0.12); g.lineTo(px + pw * 0.62, py + ph * 0.48); g.fill();
        g.fillStyle = '#3a4a3a'; g.fillRect(px, py + ph * 0.88, pw, ph * 0.12);
      }
      g.fillStyle = '#f2d23a'; g.fillRect(px + pw * 0.06, h * 0.79, pw * 0.88, h * 0.11);
      g.fillStyle = '#18241c'; g.font = 'bold ' + Math.round(h * 0.032) + 'px sans-serif';
      g.fillText(p.label, px + pw * 0.5, h * 0.858);
    }
    brickGrain(g, w, h, 0.08);
  });
  board(north, -674.5, 954.2, FACE_S, 13.5, 4.8, 0.2, { backing: true });
  info.placed.push('kings-arms');

  /* 4. Seabreeze Cafe, Pier Gardens Gorleston */
  const gorl = cv(LITE ? 760 : 1100, LITE ? 520 : 760, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, '#3a8ad8'); sky.addColorStop(0.45, '#f08a3a'); sky.addColorStop(0.78, '#c250b8'); sky.addColorStop(1, '#32408c');
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.60);
    const sun = g.createRadialGradient(w * 0.5, h * 0.48, w * 0.01, w * 0.5, h * 0.48, w * 0.14);
    sun.addColorStop(0, '#fff7c4'); sun.addColorStop(0.4, '#f8d262'); sun.addColorStop(1, 'rgba(248,210,98,0)');
    g.fillStyle = sun; g.beginPath(); g.arc(w * 0.5, h * 0.48, w * 0.14, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center';
    g.fillStyle = '#fff'; g.lineWidth = w * 0.014; g.strokeStyle = '#7a1c34';
    g.font = '900 ' + Math.round(w * 0.115) + 'px Impact, Arial Black, sans-serif';
    g.strokeText('GORLESTON', w * 0.5, h * 0.22);
    g.fillStyle = '#d63656'; g.fillText('GORLESTON', w * 0.5, h * 0.22);
    g.fillStyle = '#fff9ee'; g.font = 'italic bold ' + Math.round(w * 0.036) + 'px Georgia, serif';
    g.fillText('The place to make memories', w * 0.5, h * 0.29);
    g.fillStyle = '#1f5eb8'; g.fillRect(0, h * 0.56, w, h * 0.12);
    g.fillStyle = '#5c4e44'; g.fillRect(w * 0.62, h * 0.54, w * 0.38, h * 0.045);
    g.fillStyle = '#f8f8f5'; g.fillRect(w * 0.65, h * 0.42, w * 0.03, h * 0.13);
    g.fillStyle = '#d63232'; g.fillRect(w * 0.65, h * 0.44, w * 0.03, h * 0.03);
    g.fillStyle = '#f0c464'; g.fillRect(0, h * 0.66, w, h * 0.34);
    g.strokeStyle = '#fff9ee'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, h * 0.72); g.quadraticCurveTo(w * 0.35, h * 0.67, w * 0.65, h * 0.73); g.quadraticCurveTo(w * 0.85, h * 0.77, w, h * 0.70); g.stroke();
    brickGrain(g, w, h, 0.08);
  });
  board(gorl, -287.2, -3605, FACE_E, 10, 5.6, 0.3, { backing: true });
  info.placed.push('seabreeze');

  /* 5. South Quay underpass — concrete portal headwall & wing wall */
  const banner = cv(LITE ? 640 : 1000, LITE ? 170 : 260, (g, w, h) => {
    g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e6b83e';
    g.beginPath(); g.moveTo(w * 0.04, h * 0.32); g.lineTo(w * 0.14, h * 0.14); g.lineTo(w * 0.86, h * 0.14);
    g.lineTo(w * 0.96, h * 0.32); g.lineTo(w * 0.86, h * 0.84); g.lineTo(w * 0.14, h * 0.84); g.closePath(); g.fill();
    g.strokeStyle = '#6c4d18'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#1b1a18'; g.font = 'italic bold ' + Math.round(h * 0.22) + 'px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Historic Town Wall Mural', w * 0.5, h * 0.50);
    brickGrain(g, w, h, 0.06);
  });
  const inside = cv(LITE ? 900 : 1400, LITE ? 280 : 420, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.36);
    sky.addColorStop(0, '#c86a28'); sky.addColorStop(1, '#f4c078');
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.38);
    g.fillStyle = '#3c8e50'; g.fillRect(0, h * 0.36, w, h * 0.64);
    for (let i = 0; i < 7; i++) {
      const tx = w * (0.03 + i * 0.138), tw = w * 0.068;
      g.fillStyle = '#ddd7ca'; g.fillRect(tx, h * 0.18, tw, h * 0.58);
      g.fillStyle = i % 2 ? '#8a3c32' : '#6b322a';
      g.beginPath(); g.moveTo(tx - 8, h * 0.20); g.lineTo(tx + tw * 0.5, h * 0.04); g.lineTo(tx + tw + 8, h * 0.20); g.fill();
      g.fillStyle = '#2a2723'; g.fillRect(tx + tw * 0.34, h * 0.38, tw * 0.32, h * 0.14);
    }
    g.fillStyle = '#d4aa4a'; g.fillRect(0, h * 0.74, w, h * 0.26);
    brickGrain(g, w, h, 0.09);
  });
  board(banner, -678, -83, FACE_W, 8, 1.8, 2.2, { backing: true, concrete: true });
  board(inside, -673, -80.6, FACE_S, 16, 2.6, 0.15, { backing: true, concrete: true });
  info.placed.push('south-quay-underpass');

  /* 6. Pleasure Beach sea wall, beach side — continuous concrete sea wall (-1360..-860) */
  {
    const [wx0, wz0] = W(5.2, -1360), [wx1, wz1] = W(5.2, -860);
    const len = Math.hypot(wx1 - wx0, wz1 - wz0);
    const wall = new T.Mesh(new T.BoxGeometry(0.42, 2.8, len), concMat);
    wall.position.set((wx0 + wx1) * 0.5, gAt((wx0 + wx1) * 0.5, (wz0 + wz1) * 0.5) + 1.4, (wz0 + wz1) * 0.5);
    grp.add(wall);
  }
  const pal = [
    ['#132e48', '#f2c14e', '#e23b4a', '#7ec8f0'],
    ['#1a3826', '#7ec8f0', '#f27a22', '#f7f4ee'],
    ['#2a1440', '#f7f4ee', '#e23b8a', '#f2d23a'],
    ['#102230', '#f2d23a', '#3fa35a', '#7ec8f0'],
    ['#3a2418', '#f4efe4', '#2f6fd0', '#f27a22'],
    ['#0e2a3a', '#f08a3a', '#ffffff', '#3dffb0'],
  ];
  const nJam = LITE ? 8 : 16;
  for (let i = 0; i < nJam; i++) {
    const p = pal[i % pal.length];
    const c = cv(LITE ? 420 : 640, LITE ? 240 : 360, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, p[0]); grd.addColorStop(1, '#101318');
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.strokeStyle = p[3]; g.lineWidth = h * 0.08; g.lineCap = 'round';
      g.beginPath(); g.moveTo(w * 0.06, h * 0.78); g.bezierCurveTo(w * 0.24, h * 0.12, w * 0.42, h * 0.92, w * 0.62, h * 0.22); g.bezierCurveTo(w * 0.78, h * 0.05, w * 0.88, h * 0.82, w * 0.94, h * 0.18); g.stroke();
      g.strokeStyle = p[1]; g.lineWidth = h * 0.036;
      g.beginPath(); g.moveTo(w * 0.06, h * 0.78); g.bezierCurveTo(w * 0.24, h * 0.12, w * 0.42, h * 0.92, w * 0.62, h * 0.22); g.bezierCurveTo(w * 0.78, h * 0.05, w * 0.88, h * 0.82, w * 0.94, h * 0.18); g.stroke();
      g.fillStyle = p[2]; g.beginPath(); g.arc(w * (0.22 + (i % 5) * 0.14), h * 0.52, h * 0.14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
      brickGrain(g, w, h, 0.07);
    });
    board(c, 5.26, -1348 + i * 7.2, FACE_E, 6.6, 2.4, 0.2, { backing: false });
  }
  info.placed.push('pleasure-beach-wall');
  info.note = 'v193 redrawn street-art murals on lit masonry backings; zero floating panels.';
  return { info, update() {} };
}
