/* v178: nearest-street direction for roof ridges (terraces run their ridge along the street, not along the longest wall).
   Built once from the OSM street graph already in the map (gy-roads-v121.json). streetDir(e, n) -> [ux, uy] or null (no street within 35 m). */
let P = null;
export function loadStreetDir() {
  if (P) return P;
  P = fetch('/assets/data/gy-roads-v121.json?v=178').then(r => r.json()).then(d => {
    const C = 25, grid = new Map(), put = (k, s) => { let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(s); };
    for (const r of d.roads || []) { if (!(r[0] >= 1)) continue; const p = r[4];
      for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], bx = p[i + 2], by = p[i + 3], L = Math.hypot(bx - ax, by - ay); if (L < 0.5) continue;
        const k = Math.ceil(L / 12); for (let j = 0; j < k; j++) { const x0 = ax + (bx - ax) * j / k, y0 = ay + (by - ay) * j / k, x1 = ax + (bx - ax) * (j + 1) / k, y1 = ay + (by - ay) * (j + 1) / k;
          put(Math.floor((x0 + x1) / 2 / C) + ',' + Math.floor((y0 + y1) / 2 / C), [x0, y0, x1, y1]); } } }
    return (e, n) => { let best = null, bd = 35; const gx = Math.floor(e / C), gy = Math.floor(n / C);
      for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (const s of grid.get((gx + dx) + ',' + (gy + dy)) || []) {
        const vx = s[2] - s[0], vy = s[3] - s[1], l2 = vx * vx + vy * vy; let u = ((e - s[0]) * vx + (n - s[1]) * vy) / l2; u = u < 0 ? 0 : u > 1 ? 1 : u;
        const d = Math.hypot(e - s[0] - u * vx, n - s[1] - u * vy); if (d < bd) { bd = d; const l = Math.sqrt(l2); best = [vx / l, vy / l]; } }
      return best; };
  }).catch(() => () => null);
  return P;
}
/* pick the footprint edge direction that best matches the street (edges shorter than 2.5 m ignored); falls back to the longest edge */
export function ridgeDir(pts, sd) {
  let bl = 0, lx = 1, ly = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L > bl) { bl = L; lx = dx / L; ly = dy / L; } }
  if (!sd) return [lx, ly, false];
  let bs = -1, sx = lx, sy = ly; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 2.5) continue; const c = Math.abs((dx * sd[0] + dy * sd[1]) / L); if (c > bs) { bs = c; sx = dx / L; sy = dy / L; } }
  return bs > 0.8 ? [sx, sy, true] : [lx, ly, false];
}
