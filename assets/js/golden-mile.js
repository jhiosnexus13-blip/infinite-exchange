/* v186 preview: one Golden Mile strip at night. OSM footprints, public names only.
   Same walk as the town: W/S move, A turns left, D turns right, Q/E strafe, drag looks.
   Kill the town button with IE_V186=false. This page does not edit the town. */
import * as THREE from 'three';

const TINT = { church: 0xd5cfc2, hotel: 0xe4d5c0, show: 0xa24b40, shop: 0x7a4a3e, home: 0x5e463e, block: 0x6d4e44 };

function inside(poly, x, z) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi) c = !c;
  }
  return c;
}

function tex(draw, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const brick = tex(g => {
  g.fillStyle = '#6b4036'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 28) {
    const off = (y / 28) % 2 ? 32 : 0;
    for (let x = -64; x < 512; x += 64) {
      const shade = 90 + ((x * 3 + y * 7) % 40);
      g.fillStyle = `rgb(${shade + 40},${shade * 0.45},${shade * 0.32})`;
      g.fillRect(x + off + 1, y + 1, 61, 25);
    }
  }
}, 512, 512);

const emit = tex(g => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
  for (let f = 0; f < 4; f++) for (let k = 0; k < 6; k++) {
    if ((f * 5 + k * 3) % 7 === 0) continue;
    g.fillStyle = (f + k) % 3 === 0 ? '#ffd2a1' : '#ffb15a';
    g.fillRect(28 + k * (512 / 6), 36 + f * (512 / 4), 36, 52);
  }
}, 512, 512);

const cobble = tex(g => {
  g.fillStyle = '#1a1c20'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const v = 28 + (i % 22);
    g.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    g.beginPath();
    g.ellipse((i * 97) % 512, (i * 53) % 512, 14 + (i % 18) / 2, 8 + (i % 10) / 2, (i % 5) * 0.2, 0, Math.PI * 2);
    g.fill();
  }
}, 512, 512);
cobble.repeat.set(48, 48);

function signTexture(label) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(8,8,10,0.82)'; g.fillRect(8, 28, 496, 72);
  g.strokeStyle = '#e7c27a'; g.lineWidth = 3; g.strokeRect(8, 28, 496, 72);
  g.fillStyle = '#f6efe2'; g.font = '600 36px Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label.toUpperCase(), 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function mergeGeos(geos) {
  let vcount = 0, icount = 0;
  for (const g of geos) {
    vcount += g.getAttribute('position').count;
    icount += g.getIndex()?.count ?? 0;
  }
  const pos = new Float32Array(vcount * 3), nrm = new Float32Array(vcount * 3), uv = new Float32Array(vcount * 2), idx = new Uint32Array(icount);
  let vo = 0, io = 0;
  for (const g of geos) {
    const p = g.getAttribute('position'), n = g.getAttribute('normal'), u = g.getAttribute('uv'), index = g.getIndex();
    pos.set(p.array, vo * 3);
    if (n) nrm.set(n.array, vo * 3);
    if (u) uv.set(u.array, vo * 2);
    if (index) for (let i = 0; i < index.count; i++) idx[io++] = index.getX(i) + vo;
    vo += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

const pack = await fetch('/assets/data/golden-mile.json').then(r => r.json());
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b12);
scene.fog = new THREE.FogExp2(0x0a1018, 0.012);
const camera = new THREE.PerspectiveCamera(68, 1, 0.08, 420);
const eye = 1.65;
const pos = new THREE.Vector3(pack.start.x, eye, pack.start.z);
let yaw = pack.start.yaw, pitch = -0.04;

const groups = new Map(), roofs = [];
for (const b of pack.buildings) {
  const poly = b.poly, positions = [], normals = [], uvs = [], indices = [];
  let cursor = 0;
  const cx = b.c[0], cz = b.c[1];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz);
    if (len < 0.4) continue;
    let nx = dz, nz = -dx;
    if (nx * ((p[0] + q[0]) / 2 - cx) + nz * ((p[1] + q[1]) / 2 - cz) < 0) { nx = -nx; nz = -nz; }
    const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    const base = cursor, h = b.h;
    const verts = [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]];
    const uv = [[0, 0], [len / 3.2, 0], [len / 3.2, h / 3.2], [0, h / 3.2]];
    for (let k = 0; k < 4; k++) { positions.push(verts[k][0], verts[k][1], verts[k][2]); normals.push(nx, 0, nz); uvs.push(uv[k][0], uv[k][1]); }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    cursor += 4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const key = b.kind in TINT ? b.kind : 'block';
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(geo);
  const shape = new THREE.Shape();
  shape.moveTo(poly[0][0], -poly[0][1]);
  for (let i = 1; i < poly.length; i++) shape.lineTo(poly[i][0], -poly[i][1]);
  const roof = new THREE.ShapeGeometry(shape);
  roof.rotateX(-Math.PI / 2);
  roof.translate(0, b.h + 0.02, 0);
  roof.computeVertexNormals();
  roofs.push(roof);
  if (b.label && b.name) {
    const east = poly.reduce((a, p) => (p[0] > a[0] ? p : a), poly[0]);
    const spr = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(14, 3.2 + b.name.length * 0.42), 1.6),
      new THREE.MeshBasicMaterial({ map: signTexture(b.name), transparent: true, depthWrite: false }),
    );
    spr.position.set(east[0] + 0.35, Math.min(b.h - 1.2, 7.2), east[1]);
    spr.rotation.y = -Math.PI / 2;
    scene.add(spr);
  }
}
for (const [kind, geos] of groups) {
  scene.add(new THREE.Mesh(mergeGeos(geos), new THREE.MeshStandardMaterial({
    map: brick, emissiveMap: emit, emissive: new THREE.Color(0xfff1dd),
    emissiveIntensity: kind === 'show' ? 0.85 : 0.55, color: TINT[kind], roughness: 0.86, metalness: 0.02,
  })));
}
scene.add(new THREE.Mesh(mergeGeos(roofs), new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 0.9, metalness: 0.04 })));

const { minX, maxX, minZ, maxZ } = pack.bounds;
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(maxX - minX + 120, maxZ - minZ + 120),
  new THREE.MeshPhysicalMaterial({ map: cobble, roughness: 0.42, metalness: 0.18, clearcoat: 0.35, clearcoatRoughness: 0.25, color: 0x9aa0a6 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
scene.add(ground);
const sea = new THREE.Mesh(
  new THREE.PlaneGeometry(180, maxZ - minZ + 80),
  new THREE.MeshPhysicalMaterial({ color: 0x07141c, roughness: 0.08, metalness: 0.72, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x041018, emissiveIntensity: 0.4 }),
);
sea.rotation.x = -Math.PI / 2;
sea.position.set(pack.seaX + 80, -0.15, (minZ + maxZ) / 2);
scene.add(sea);
scene.add(new THREE.HemisphereLight(0x24324a, 0x1a120c, 0.55));
const moon = new THREE.DirectionalLight(0xb9c7e6, 0.35);
moon.position.set(-40, 80, 20);
scene.add(moon);
const lampGeo = new THREE.CylinderGeometry(0.08, 0.1, 5.2, 6);
const lampMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.6, metalness: 0.4 });
const bulbGeo = new THREE.SphereGeometry(0.22, 10, 8);
const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc58a });
for (let z = minZ + 8; z < maxZ - 8; z += 34) {
  const x = pack.seaX - 7;
  const pole = new THREE.Mesh(lampGeo, lampMat); pole.position.set(x, 2.6, z); scene.add(pole);
  const bulb = new THREE.Mesh(bulbGeo, bulbMat); bulb.position.set(x, 5.15, z); scene.add(bulb);
  const light = new THREE.PointLight(0xffb36a, 26, 32, 2); light.position.set(x, 5.1, z); scene.add(light);
}

const blocked = (x, z) => {
  if (x > pack.seaX + 6) return true;
  for (const b of pack.buildings) {
    const dx = x - b.c[0], dz = z - b.c[1];
    if (dx * dx + dz * dz > 6400) continue;
    if (inside(b.poly, x, z)) return true;
  }
  return false;
};
if (blocked(pos.x, pos.z)) {
  let freed = false;
  for (let dz = -50; dz <= 50 && !freed; dz += 2) {
    for (const dx of [0, -6, -12, 4]) {
      if (!blocked(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; freed = true; break; }
    }
  }
}

let look = false;
const keys = new Set();
const fwd = new THREE.Vector3(), right = new THREE.Vector3();
addEventListener('keydown', e => keys.add(e.code));
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => {
  if (e.target.closest && e.target.closest('.stick, .gate, a')) return;
  dragging = true; lastX = e.clientX; lastY = e.clientY; look = true;
});
addEventListener('pointermove', e => {
  if (document.pointerLockElement === canvas) { yaw -= e.movementX * 0.0022; pitch -= e.movementY * 0.0022; }
  else if (dragging && e.buttons) { yaw -= (e.clientX - lastX) * 0.004; pitch -= (e.clientY - lastY) * 0.004; lastX = e.clientX; lastY = e.clientY; }
  pitch = Math.max(-1.15, Math.min(1.05, pitch));
});
addEventListener('pointerup', () => { dragging = false; });

const stick = { x: 0, y: 0 };
const stickEl = document.getElementById('stick'), knob = document.getElementById('knob');
const setStick = (x, y) => { stick.x = x; stick.y = y; knob.style.left = `${50 + x * 32}%`; knob.style.top = `${50 + y * 32}%`; };
stickEl.addEventListener('pointerdown', e => { e.stopPropagation(); stickEl.setPointerCapture(e.pointerId); moveStick(e); });
function moveStick(e) {
  if (!stickEl.hasPointerCapture(e.pointerId) && e.buttons === 0) return;
  const r = stickEl.getBoundingClientRect();
  const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const m = Math.hypot(dx, dy) || 1, s = Math.min(1, m);
  setStick((dx / m) * s, (dy / m) * s);
  look = true;
}
stickEl.addEventListener('pointermove', moveStick);
const stickUp = e => { setStick(0, 0); try { stickEl.releasePointerCapture(e.pointerId); } catch (_) {} };
stickEl.addEventListener('pointerup', stickUp);
stickEl.addEventListener('pointercancel', stickUp);

const go = document.getElementById('go');
go.disabled = false;
go.textContent = 'Walk the strip';
go.onclick = () => { look = true; document.getElementById('gate').remove(); canvas.requestPointerLock?.(); };

const placeEl = document.getElementById('place');
let placeTick = 0, last = performance.now();
const TURN = 1.8, MOVE = 4.2;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let mv = 0, st = 0, turn = 0;
  if (look) {
    if (keys.has('KeyW') || keys.has('ArrowUp')) mv += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mv -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) turn -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) turn += 1;
    if (keys.has('KeyQ')) st -= 1;
    if (keys.has('KeyE')) st += 1;
    st += stick.x;
    mv += -stick.y;
  }
  yaw -= turn * TURN * dt;
  fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  right.set(Math.cos(yaw), 0, -Math.sin(yaw));
  const mag = Math.hypot(mv, st) || 1;
  if (mag > 1) { mv /= mag; st /= mag; }
  const spd = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.7 : 1) * MOVE;
  const nx = pos.x + (fwd.x * mv + right.x * st) * spd * dt;
  const nz = pos.z + (fwd.z * mv + right.z * st) * spd * dt;
  if (!blocked(nx, pos.z)) pos.x = nx;
  if (!blocked(pos.x, nz)) pos.z = nz;
  pos.x = Math.max(minX - 12, Math.min(pack.seaX + 4, pos.x));
  pos.z = Math.max(minZ - 12, Math.min(maxZ + 12, pos.z));
  camera.position.copy(pos);
  camera.lookAt(pos.x - Math.sin(yaw) * Math.cos(pitch), pos.y + Math.sin(pitch), pos.z - Math.cos(yaw) * Math.cos(pitch));
  placeTick += dt;
  if (placeTick > 0.25) {
    placeTick = 0;
    let best = '', bestD = 28;
    for (const b of pack.buildings) {
      if (!b.label) continue;
      const d = Math.hypot(pos.x - b.c[0], pos.z - b.c[1]);
      if (d < bestD) { bestD = d; best = b.name; }
    }
    placeEl.textContent = best;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
function resize() {
  const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
