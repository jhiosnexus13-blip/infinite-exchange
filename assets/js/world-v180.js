/* v180 (1Bot V2): regression fix for v178/v179. Kill switch window.IE_V180=false.
   OS OpenMap outlines (v178-newtown.json) are kept only where nothing hand-built stands:
   1. a baked drop list (assets/data/v180-drop.json): outlines on the pub + forecourt, palm terrace, Sturdee curve, Beatty Road east (v63),
      Beatty Close, v156 bungalow rows, community centre, reserved house, Cunningham flats, Jellicoe yard, or >20% over an OSM footprint;
   2. at run time, any outline that covers >10% of its area with a hand-built plot world-streets registered (window.__handBuilt:
      the restored Street-View Sturdee Avenue and Chaucer Road houses) or with the zones below. */
const ZONES = [[-217, 2325, -176, 2375], [-155, 2286, -75, 2362], [-141, 2410, -116, 2474], [-91, 2492, -80, 2542], [-158, 2447, -130, 2483],
  [-62, 2401, -52, 2411], [-200, 2262, -187, 2326], [-118, 2391, -77.5, 2400.5], [-120, 2355, -78.3, 2364.3], [-97, 2401, -68, 2413], [-450, 2676, -160, 2750]];
const area = P => { let A = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; } return Math.abs(A) / 2; };
function clip(P, r) { /* Sutherland–Hodgman against an axis box [e0,n0,e1,n1] */
  const edges = [[p => p[0] >= r[0], (a, b) => [r[0], a[1] + (b[1] - a[1]) * (r[0] - a[0]) / (b[0] - a[0])]], [p => p[0] <= r[2], (a, b) => [r[2], a[1] + (b[1] - a[1]) * (r[2] - a[0]) / (b[0] - a[0])]],
    [p => p[1] >= r[1], (a, b) => [a[0] + (b[0] - a[0]) * (r[1] - a[1]) / (b[1] - a[1]), r[1]]], [p => p[1] <= r[3], (a, b) => [a[0] + (b[0] - a[0]) * (r[3] - a[1]) / (b[1] - a[1]), r[3]]]];
  let out = P;
  for (const [ins, cut] of edges) { const inp = out; out = []; if (!inp.length) break;
    for (let i = 0; i < inp.length; i++) { const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      if (ins(b)) { if (!ins(a)) out.push(cut(a, b)); out.push(b); } else if (ins(a)) out.push(cut(a, b)); } }
  return out.length > 2 ? area(out) : 0;
}
export function filterOutlines(list, fx) {
  const info = window.__fx180 = window.__fx180 || {}; info.in = list.length;
  const waitStreets = new Promise(res => { let n = 0; const go = () => (fx.streets || window.__handBuilt || ++n > 40) ? res() : setTimeout(go, 500); go(); });
  return Promise.all([fetch('/assets/data/v180-drop.json?v=180').then(r => r.json()).catch(() => ({ drop: {} })), waitStreets]).then(([D]) => {
    const drop = D.drop || {}; const rects = ZONES.concat(window.__handBuilt || []); let baked = 0, live = 0;
    const out = list.filter((b, i) => {
      if (drop[String(i)]) { baked++; return false; }
      const P = []; for (let k = 0; k < b.pts.length; k += 2) P.push([b.pts[k], b.pts[k + 1]]);
      const A = area(P) || 1;
      for (const r of rects) if (clip(P, r) > 0.1 * A) { live++; return false; }
      return true;
    });
    info.dropBaked = baked; info.dropLive = live; info.kept = out.length; info.handBuilt = (window.__handBuilt || []).length;
    return out;
  });
}
