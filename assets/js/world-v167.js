/* v167: Ocean Room as a smooth curve on its real footprint (OSM way 182377167),
   and the bus / railway stops in the STOPS menu. IE_V167=false removes this pass. */
export function initV167({ T, S, warp, fx, P }) {
  const info = { errs: [] }; window.__fx167 = info;
  if (window.IE_V167 === false) { info.off = true; return { info, update() {} }; }
  const grp = new T.Group(); grp.name = 'v167'; S.add(grp);
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const W = (e, n) => { const p = warp(e, n); return [p.x, p.z]; };
  const ring = [[-234.1,-3645.5],[-238.5,-3641.1],[-243.7,-3635.5],[-250.4,-3619.2],[-246.6,-3617.6],[-248.5,-3611.7],[-229.3,-3603.9],[-226.5,-3603.5],[-223.1,-3603.5],[-221.1,-3603.7],[-220.1,-3599.4],[-215.2,-3600.9],[-212.1,-3602.5],[-209.0,-3605.2],[-206.0,-3609.1],[-203.9,-3612.8],[-202.5,-3617.4],[-202.2,-3621.4],[-202.8,-3626.0],[-204.0,-3631.0],[-206.5,-3635.0],[-210.6,-3632.1],[-229.8,-3650.4]];
  const cr = (a, b, c, d, f) => 0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
  const smooth = [];
  const N = 72;
  for (let i = 0; i < N; i++) { const t = i / N * ring.length, i0 = Math.floor(t), f = t - i0, p = k => ring[(k % ring.length + ring.length) % ring.length];
    const a = p(i0 - 1), b = p(i0), c = p(i0 + 1), d = p(i0 + 2); smooth.push([cr(a[0], b[0], c[0], d[0], f), cr(a[1], b[1], c[1], d[1], f)]); }
  const cx = smooth.reduce((s, p) => s + p[0], 0) / smooth.length, cy = smooth.reduce((s, p) => s + p[1], 0) / smooth.length;
  for (const p of smooth) { const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1; p[0] += dx / L * 0.35; p[1] += dy / L * 0.35; }
  try {
  const sh = new T.Shape();
  smooth.forEach(([e, n], i) => { const [x, z] = W(e, n); if (i) sh.lineTo(x, z); else sh.moveTo(x, z); });
  const geo = new T.ExtrudeGeometry(sh, { depth: 7.2, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.55, bevelSegments: 3, curveSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  const body = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.72 }));
  let y = 0; smooth.forEach(([e, n]) => { const [x, z] = W(e, n); y += gAt(x, z); });
  body.position.y = y / smooth.length;
  grp.add(body);
  const glass = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false }), new T.MeshBasicMaterial({ color: 0x9ec4d8, transparent: true, opacity: 0.55 }));
  glass.geometry.rotateX(-Math.PI / 2); glass.position.y = body.position.y + 2.4; grp.add(glass);
  info.ocean = 'curved on the real footprint';
  } catch (e) { info.errs.push('ocean ' + e); }

  const player = () => P || (window.__world && window.__world.player);
  const go = (e, n, fe, fn) => () => { const p = player(); if (!p) return; const [x, z] = W(e, n), [lx, lz] = W(fe, fn); p.pos.set(x, gAt(x, z) + 1.7, z); p.yaw = Math.atan2(-(lx - x), -(lz - z)); p.pitch = 0; if (fx) fx.cullT = 0; };
  window.__rideStops = [
    { k: 'iron_duke_bus', name: 'Bus · Iron Duke  (then press F)', go: go(164, 2664, 168, 2672) },
    { k: 'market_gates_bus', name: 'Bus · Market Gates  (then press F)', go: go(-556, 528, -562, 533) },
    { k: 'railway', name: 'National rail · station  (then press F)', go: go(-1114, 944, -1100, 960) },
    { k: 'joyland_rides', name: 'Joyland rides', go: go(70, 470, 80, 489) },
    { k: 'ocean_room', name: 'Ocean Room', go: go(-216, -3608, -206, -3616) }
  ];
  return { info, update() {} };
}
