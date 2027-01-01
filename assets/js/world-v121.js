/* v121: real OSM street network for Great Yarmouth town (assets/data/gy-roads-v121.json, baked by tools/bake-roads-v121.py from the
   Geofabrik Norfolk extract, © OpenStreetMap contributors, ODbL). Replaces the v69 4 m-simplified ribbons, pavements and markings and the
   v66 sheen (hidden, never deleted). Carriageway widths from OSM width / lanes tags, else by highway class; round joins and caps so bends and
   junctions close without gaps; one carriageway material on one layer, so crossing roads never z-fight; pavements sit just under the
   carriageway so they never paint across a junction; centre dashes stop short of junctions. Roads follow the v120 ground (fx.earth.heightAt),
   skip anything already carried by a 3D bridge, ramp, raised path or a hand-built street (v63 / v115 / v116 / Newtown / Joyland).
   Tiers: L0 = carriageways only; L1/L2 = + pavements + centre dashes. Flags: IE_V121_ROADS=false keeps the v120 roads. */
// Clip side surfaces only against same-level carriageway quads of other road records.
// Use a spatial hash and preserve the interpolated vertex heights, including vertical kerb faces.
function surfaceCuts(roads) {
  const cell=32, grid=new Map(), key=(x,z)=>x+':'+z, out={grid,cell,key,trimmed:0};
  for(const {p,owner} of roads) {
    let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[2]-b[0]*a[2];}
    if(Math.abs(area)<1e-6)continue;if(area<0)p.reverse();
    const box=surfaceBox(p), row={p,box,owner};
    for(let x=Math.floor(box.x0/cell);x<=Math.floor(box.x1/cell);x++)for(let z=Math.floor(box.z0/cell);z<=Math.floor(box.z1/cell);z++){const id=key(x,z);if(!grid.has(id))grid.set(id,[]);grid.get(id).push(row);}
  }
  return out;
}
function surfaceBox(p){return {x0:Math.min(...p.map(v=>v[0])),x1:Math.max(...p.map(v=>v[0])),z0:Math.min(...p.map(v=>v[2])),z1:Math.max(...p.map(v=>v[2])),y0:Math.min(...p.map(v=>v[1])),y1:Math.max(...p.map(v=>v[1]))};}
function subtractSurface(poly,cutter){
  let remaining=poly;const outside=[];
  for(let k=0;k<cutter.length;k++){
    const a=cutter[k],b=cutter[(k+1)%cutter.length],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
    if(len<1e-7)continue;
    const vals=remaining.map(v=>(dx*(v[2]-a[2])-dz*(v[0]-a[0]))/len-.006);
    if(vals.every(v=>v<=0))return {pieces:[poly],cut:false};
    if(vals.every(v=>v>0))continue;
    const inn=[],out=[];
    for(let i=0;i<remaining.length;i++){
      const p=remaining[i],q=remaining[(i+1)%remaining.length],u=vals[i],v=vals[(i+1)%remaining.length];
      (u>0?inn:out).push(p);
      if((u>0)!==(v>0)){const t=u/(u-v),r=p.map((s,j)=>s+(q[j]-s)*t);inn.push(r);out.push(r);}
    }
    if(out.length>=3)outside.push(out);
    if(inn.length<3)return {pieces:[poly],cut:false};
    remaining=inn;
  }
  return {pieces:outside,cut:true};
}
function* clipSurfaceWork(V,I,owners,C,grade){
  const nextV=V.slice(),nextI=[];
  const valid=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);return Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>1e-6;};
  for(let i=0;i<I.length;i+=3){
    if(i%384===0)yield; // checkpoint every 128 triangles; caller controls the time budget
    const tri=[I[i],I[i+1],I[i+2]].map(j=>[V[j*3],V[j*3+1],V[j*3+2]]),b=surfaceBox(tri), candidates=new Set(),owner=owners[i/3];
    for(let x=Math.floor(b.x0/C.cell);x<=Math.floor(b.x1/C.cell);x++)for(let z=Math.floor(b.z0/C.cell);z<=Math.floor(b.z1/C.cell);z++)for(const r of C.grid.get(C.key(x,z))||[])if(r.owner!==owner)candidates.add(r);
    let pieces=[tri],changed=false;
    for(const r of candidates){const p=r.box;if(p.x0>=b.x1-.0001||p.x1<=b.x0+.0001||p.z0>=b.z1-.0001||p.z1<=b.z0+.0001||p.y0>b.y1+grade||p.y1<b.y0-grade)continue;
      if(!pieces.length)break;const out=[];for(const piece of pieces){const s=subtractSurface(piece,r.p);if(s.cut)changed=true;out.push(...s.pieces);}pieces=out;
    }
    if(!changed){nextI.push(I[i],I[i+1],I[i+2]);continue;}C.trimmed++;
    for(const piece of pieces){
      const base=nextV.length/3;for(const p of piece)nextV.push(...p);
      for(let k=1;k+1<piece.length;k++)if(valid(piece[0],piece[k],piece[k+1]))nextI.push(base,base+k,base+k+1);
    }
  }
  // Compact positions so fully clipped triangles leave no unused vertices.
  V.length=I.length=0;const remap=new Int32Array(nextV.length/3).fill(-1);for(let k=0;k<nextI.length;k++){if(k%4096===0)yield;const i=nextI[k];let n=remap[i];if(n<0){n=V.length/3;remap[i]=n;V.push(nextV[i*3],nextV[i*3+1],nextV[i*3+2]);}I.push(n);}
}

// Synchronous fixture/reference path; the browser uses the same generator incrementally.
function clipSurface(V,I,owners,C,grade){for(const _ of clipSurfaceWork(V,I,owners,C,grade)) {}}

export function initV121(o) {
  const { T, S, warp, fx } = o, info = { roads: 0, segs: 0, skippedCustom: 0, skippedRaised: 0, bridgesFlat: 0, dashes: 0, hidden: [] };
  fx.v121Info = info;
  if (window.IE_V121_ROADS === false) { info.off = true; return { info, update() {} }; }
  const NT = [-330, 2060, 240, 2760]; const inNT = (e, n) => e > NT[0] && e < NT[2] && n > NT[1] && n < NT[3];
  const grp = new T.Group(); grp.name = 'v121-roads'; let paveM = null, dashM = null;
  const ground = (x, z, y0) => { for (const f of window.__groundParts || []) { const v = f(x, z, y0); if (v != null) return v; } return null; };
  const ray = new T.Raycaster(), DOWN = new T.Vector3(0, -1, 0), V = new T.Vector3();
  const go = function* (D) {
    const H = (fx.earth && fx.earth.heightAt) || (() => -0.08);
    /* hand-built road surfaces that already exist at ground level: don't double them */
    const custom = []; for (const nm of ['v116', 'v63', 'v115-bridges', 'newtown-streets', 'v85', 'v118-waterways-water', 'bridge-haven', 'bridge-breydon']) { const g0 = S.getObjectByName(nm); if (g0) g0.traverse(m => { if (m.isMesh && m.visible !== false) custom.push(m); }); }
    const onCustom = (x, z, h) => { if (!custom.length) return false; V.set(x, h + 0.6, z); ray.set(V, DOWN); ray.far = 1.2; return ray.intersectObjects(custom, false).length > 0; };
    const J = new Map(), JK = (x, z) => Math.floor(x / 16) + ':' + Math.floor(z / 16), jv = D.junctions;
    for (let i = 0; i < jv.length; i += 2) { const w = warp(jv[i], jv[i + 1]); const k = JK(w.x, w.z); if (!J.has(k)) J.set(k, []); J.get(k).push(w.x, w.z); }
    const nearJ = (x, z, r) => { const cx = Math.floor(x / 16), cz = Math.floor(z / 16); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = J.get((cx + a) + ':' + (cz + b)); if (L) for (let i = 0; i < L.length; i += 2) if ((L[i] - x) ** 2 + (L[i + 1] - z) ** 2 < r * r) return true; } return false; };
    const RV = [], RI = [], PV = [], PI = [], KV = [], KI = [], DV = [], DI = [], PO=[], KO=[], roadQuads=[];
    let owner=0;
    const quad = (Vv, I, ax, az, ay, bx, bz, by, cx, cz, cy, dx, dz, dy) => { const k = Vv.length / 3; Vv.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz); I.push(k, k + 2, k + 1, k, k + 3, k + 2); if(I===RI)roadQuads.push({owner,p:[[ax,ay,az],[bx,by,bz],[cx,cy,cz],[dx,dy,dz]]}); else if(I===PI)PO.push(owner,owner); else if(I===KI)KO.push(owner,owner); };
    /* join fan at a bend: covers the angular gap between the two segment normals on both sides (2 small fans instead of a full disc) */
    const fan = (Vv, I, x, z, y, r, a0, a1, st = 0.35) => { let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const k = Math.max(1, Math.ceil(Math.abs(d) / st)), c = Vv.length / 3; Vv.push(x, y, z);
      for (let j = 0; j <= k; j++) { const a = a0 + d * j / k; Vv.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); } for (let j = 0; j < k; j++) { I.push(c, c + 1 + j, c + 2 + j); if(I===PI)PO.push(owner); } };
    const join = (Vv, I, b, y, r, n1x, n1z, n2x, n2z) => { const a0 = Math.atan2(n1z, n1x), a1 = Math.atan2(n2z, n2x); fan(Vv, I, b.x, b.z, y, r, a0, a1); fan(Vv, I, b.x, b.z, y, r, a0 + Math.PI, a1 + Math.PI); };
    const cap = (Vv, I, x, z, y, r, nx, nz) => { const a0 = Math.atan2(nz, nx); fan(Vv, I, x, z, y, r, a0, a0 + Math.PI - 1e-3, 1.05); fan(Vv, I, x, z, y, r, a0 + Math.PI, a0 + 2 * Math.PI - 1e-3, 1.05); };
    const disc = (Vv, I, x, z, y, r) => { const k = Vv.length / 3, N = r > 4 ? 12 : 8; Vv.push(x, y, z); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; Vv.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); } for (let i = 0; i < N; i++) I.push(k, k + 1 + (i + 1) % N, k + 1 + i); };
    for (const [cls, width, flags, , f] of D.roads) {
      if(owner%8===0)yield;
      owner++;
      const bridge = flags & 1, oneway = flags & 2, noPave = flags & 4, hw = width / 2, ped = cls === 0;
      if (noPave && cls >= 1) info.noPaveRows = (info.noPaveRows || 0) + 1;
      const pts = []; for (let i = 0; i < f.length; i += 2) { if (Math.hypot(f[i], f[i + 1]) > 4500) continue; pts.push([f[i], f[i + 1]]); }
      /* subdivide (<= 6 m) only where the ground is not flat, so the strip follows slopes without bloating flat town streets */
      const W = []; const P = (e, n, orig) => { const w = warp(e, n); return { x: w.x, z: w.z, e, n, orig, h: H(w.x, w.z) }; };
      const sub = (A, B, d) => { const L = Math.hypot(B.e - A.e, B.n - A.n); if (L <= 6 || d > 6) return; const M = P((A.e + B.e) / 2, (A.n + B.n) / 2, 0);
        if (Math.abs(M.h - (A.h + B.h) / 2) < 0.025 && Math.abs(A.h - B.h) < 0.04) return; sub(A, M, d + 1); W.push(M); sub(M, B, d + 1); };
      for (let i = 0; i < pts.length; i++) { const B = P(pts[i][0], pts[i][1], 1); if (W.length) sub(W[W.length - 1], B, 0); W.push(B); }
      let any = false, dashAcc = 0;
      /* round joins only where the line actually bends (> 6 deg) or ends */
      const bend = i => { if (i === 0 || i === W.length - 1) return true; const a = W[i - 1], b = W[i], c = W[i + 1]; const u = Math.atan2(b.z - a.z, b.x - a.x), v = Math.atan2(c.z - b.z, c.x - b.x); let d = Math.abs(u - v); if (d > Math.PI) d = 2 * Math.PI - d; return d > 0.1; };
      // The now-joined side geometry references the next road segment too. Cache the original eligibility check
      // so an expensive custom mesh raycast happens at most once per segment, never twice for a join.
      const eligible=[];
      const canDraw=i=>{
        if(i<0||i>=W.length-1)return false;
        if(eligible[i]!==undefined)return eligible[i];
        const a=W[i],b=W[i+1];
        if((inNT(a.e,a.n)&&inNT(b.e,b.n))||Math.hypot(b.x-a.x,b.z-a.z)<.05)return eligible[i]=false;
        const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,mh=(a.h+b.h)/2,g=ground(mx,mz,mh+(bridge?20:.5));
        if(g!=null&&g>mh+(bridge?.8:.3)){info.skippedRaised++;return eligible[i]=false;}
        if(onCustom(mx,mz,mh)){info.skippedCustom++;return eligible[i]=false;}
        return eligible[i]=true;
      };
      for (let i = 0; i < W.length - 1; i++) {
        if(!canDraw(i))continue;
        const a = W[i], b = W[i + 1], dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz);
        const hAt = (vx, vz) => { const hh = H(vx, vz); return hh > 1.0 ? hh + 0.28 : (bridge ? Math.max(hh, 0.12) : hh) + 0.14; };
        const ya = hAt(a.x, a.z), yb = hAt(b.x, b.z); if (bridge) info.bridgesFlat++;
        const nx = -dz / L, nz = dx / L;
        const Vv = ped ? PV : RV, I = ped ? PI : RI, yo = ped ? 0.02 : 0;
        const axp = a.x + nx * hw, azp = a.z + nz * hw, bxp = b.x + nx * hw, bzp = b.z + nz * hw;
        const axm = a.x - nx * hw, azm = a.z - nz * hw, bxm = b.x - nx * hw, bzm = b.z - nz * hw;
        quad(Vv, I, axp, azp, hAt(axp, azp) + yo, bxp, bzp, hAt(bxp, bzp) + yo, bxm, bzm, hAt(bxm, bzm) + yo, axm, azm, hAt(axm, azm) + yo);
        const c2 = W[i + 2]; let n2x = nx, n2z = nz, nextDraw = canDraw(i+1); if(nextDraw&&c2){const ex=c2.x-b.x,ez=c2.z-b.z,l2=Math.hypot(ex,ez);n2x=-ez/l2;n2z=ex/l2;}
        if (i === 0 && a.orig) cap(Vv, I, a.x, a.z, ya + yo, hw, nx, nz);
        if (b.orig && i === W.length - 2) cap(Vv, I, b.x, b.z, yb + yo, hw, nx, nz); else if (b.orig && nextDraw && bend(i + 1)) join(Vv, I, b, yb + yo, hw, nx, nz, n2x, n2z);
        if (cls >= 1 && !noPave) for (const s of [1, -1]) {
          const r0 = hw * s, rk = (hw + 0.20) * s, r1 = (hw + (cls >= 2 ? 2.05 : 1.15)) * s;
          const kh = cls >= 2 ? 0.12 : 0.08;
          const a0x = a.x + nx * r0, a0z = a.z + nz * r0, b0x = b.x + nx * r0, b0z = b.z + nz * r0;
          const akx = a.x + nx * rk, akz = a.z + nz * rk, bkx = b.x + nx * rk, bkz = b.z + nz * rk;
          const ya0 = hAt(a0x, a0z), yb0 = hAt(b0x, b0z), yak = hAt(akx, akz), ybk = hAt(bkx, bkz);
          quad(KV, KI, akx, akz, yak + kh, bkx, bkz, ybk + kh, b0x, b0z, yb0 + kh, a0x, a0z, ya0 + kh);
          quad(KV, KI, a0x, a0z, ya0 + kh, b0x, b0z, yb0 + kh, b0x, b0z, yb0, a0x, a0z, ya0);
          if (cls >= 2) {
            const a1x = a.x + nx * r1, a1z = a.z + nz * r1, b1x = b.x + nx * r1, b1z = b.z + nz * r1;
            const ya1 = hAt(a1x, a1z), yb1 = hAt(b1x, b1z);
            quad(PV, PI, a1x, a1z, ya1 + kh - 0.008, b1x, b1z, yb1 + kh - 0.008, bkx, bkz, ybk + kh - 0.008, akx, akz, yak + kh - 0.008);
          } }
        // Join the kerb and paving on the outside of a bend using the same circular road-edge radius.
        if (cls >= 1 && !noPave && b.orig && nextDraw && bend(i + 1)) {
          const turn=nx*n2z-nz*n2x, side=turn>0?-1:1, a0=Math.atan2(nz*side,nx*side);
          let da=Math.atan2(n2z*side,n2x*side)-a0;
          while(da>Math.PI)da-=2*Math.PI; while(da< -Math.PI)da+=2*Math.PI;
          if(Math.abs(da)>.1 && Math.abs(da)<Math.PI-.05) {
            const kh=cls>=2?.12:.08, rk=hw+.2, rw=hw+(cls>=2?2.05:1.15), n=Math.ceil(Math.abs(da)/.35);
            const at=(r,a,dy)=>{const x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;return [x,z,hAt(x,z)+dy];};
            for(let j=0;j<n;j++){const aa=a0+da*j/n,ab=a0+da*(j+1)/n;
              quad(KV,KI,...at(rk,aa,kh),...at(rk,ab,kh),...at(hw,ab,kh),...at(hw,aa,kh));
              quad(KV,KI,...at(hw,aa,kh),...at(hw,ab,kh),...at(hw,ab,0),...at(hw,aa,0));
              if(cls>=2)quad(PV,PI,...at(rw,aa,kh-.008),...at(rw,ab,kh-.008),...at(rk,ab,kh-.008),...at(rk,aa,kh-.008));
            }
            info.joinedKerbs=(info.joinedKerbs||0)+1;
          }
        }
        /* centre dashes: two-way tertiary+ (3 m on / 6 m off), not within 11 m of a junction */
        if (cls >= 3 && !oneway) { for (let s = dashAcc; s < L; s += 9) { const t0 = s / L, t1 = Math.min(1, (s + 3) / L); const x0 = a.x + dx * t0, z0 = a.z + dz * t0, x1 = a.x + dx * t1, z1 = a.z + dz * t1;
            if (nearJ(x0, z0, 11) || nearJ(x1, z1, 11)) continue; const y0 = ya + (yb - ya) * t0 + 0.016, y1 = ya + (yb - ya) * t1 + 0.016, q = 0.075;
            quad(DV, DI, x0 + nx * q, z0 + nz * q, y0, x1 + nx * q, z1 + nz * q, y1, x1 - nx * q, z1 - nz * q, y1, x0 - nx * q, z0 - nz * q, y0); info.dashes++; }
          dashAcc = ((dashAcc - L) % 9 + 9) % 9; }
        any = true; info.segs++; }
      if (any) info.roads++; }
    /* v190d: Hall Quay forecourt. Drop pavement and kerb triangles that cut across the square in front of the Town Hall. Keep the carriageway and the pavements along the outer roads. */
    const dropForecourt = (Vv, I, owners) => {
      const keep = [], keptOwners=[];
      for (let t = 0; t < I.length; t += 3) {
        let cx = 0, cz = 0;
        for (let k = 0; k < 3; k++) { const i = I[t + k]; cx += Vv[i * 3]; cz += Vv[i * 3 + 2]; }
        cx /= 3; cz /= 3;
        const inside = cx > -838 && cx < -772 && cz > -338 && cz < -292;
        if (!inside) { keep.push(I[t], I[t + 1], I[t + 2]); keptOwners.push(owners[t/3]); }
      }
      I.length = 0; for (const v of keep) I.push(v); owners.length=0; for(const v of keptOwners)owners.push(v);
    };
    dropForecourt(PV, PI, PO); dropForecourt(KV, KI, KO);
    // Remove kerb and pavement triangles where their actual XZ footprints intrude into a same-level carriageway.
    const cuts = surfaceCuts(roadQuads);
    info.stage = "clipping sides";
    yield* clipSurfaceWork(PV, PI, PO, cuts, .65); yield* clipSurfaceWork(KV, KI, KO, cuts, .65);
    info.junctionTrimmed = cuts.trimmed;
    // Conform the existing OSM grass mesh to the ground and trim actual road/pavement footprints, not another overlay.
    const gm = S.getObjectByName('fx-osm-grass');
    if (gm && gm.geometry && fx.earth && fx.earth.info && fx.earth.info.terrain) {
      const ga=gm.geometry.attributes.position, gv=[], gi=[];
      const add=(a,b,c,depth=0)=>{
        const d=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2]); const ab=d(a,b),bc=d(b,c),ca=d(c,a);
        if(depth<10 && Math.max(ab,bc,ca)>35){if(ab>=bc&&ab>=ca){const m=[(a[0]+b[0])/2,0,(a[2]+b[2])/2];add(a,m,c,depth+1);add(m,b,c,depth+1);}else if(bc>=ca){const m=[(b[0]+c[0])/2,0,(b[2]+c[2])/2];add(a,b,m,depth+1);add(a,m,c,depth+1);}else{const m=[(c[0]+a[0])/2,0,(c[2]+a[2])/2];add(a,b,m,depth+1);add(m,b,c,depth+1);}return;}
        const k=gv.length/3;for(const p of [a,b,c])gv.push(p[0],H(p[0],p[2])+.018,p[2]);gi.push(k,k+1,k+2);
      };
      info.stage = "conforming grass";
      for(let i=0;i+2<ga.count;i+=3){if(i%48===0)yield;const p=k=>[ga.getX(k),ga.getY(k),ga.getZ(k)];add(p(i),p(i+1),p(i+2));}
      // Clip grass against the same carriageway polygons; pavement sits above the conforming grass.
      const oldTrimmed=cuts.trimmed;yield* clipSurfaceWork(gv,gi,[],cuts,.65);
      // North Denes has one authored infield grass owner (v177r). Remove only the
      // generic OSM grass triangles beneath its exact polygon; terrain remains.
      if(window.IE_V177R!==false&&fx.earth.airfieldInfield&&T.ShapeUtils?.triangulateShape){
        const ring=fx.earth.airfieldInfield.map(([e,n])=>{const w=warp(e,n);return new T.Vector2(w.x,w.z);});
        const masks=T.ShapeUtils.triangulateShape(ring,[]).map(tr=>({owner:-177,p:tr.map(i=>[ring[i].x,H(ring[i].x,ring[i].y),ring[i].y])}));
        const maskCuts=surfaceCuts(masks);yield* clipSurfaceWork(gv,gi,[],maskCuts,Infinity);info.airfieldGrassTrimmed=maskCuts.trimmed;
      }
      const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gv,3));gg.setIndex(gi);gg.computeVertexNormals();gg.computeBoundingSphere();
      const old=gm.geometry;gm.geometry=gg;old.dispose();info.grassTriangles=gi.length/3;info.grassTrimmed=cuts.trimmed-oldTrimmed;
    }
    const mk = (Vv, I, mat, name, ro) => { if (!Vv.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Vv, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
      const m = new T.Mesh(g, mat); m.name = name; m.renderOrder = ro; m.receiveShadow = true; m.raycast = () => {}; grp.add(m); return m; };
    mk(RV, RI, new T.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 0.90, metalness: 0, envMapIntensity: 0.14, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 'v121-carriageway', 2);
    mk(KV, KI, new T.MeshStandardMaterial({ color: 0xb2afa6, roughness: 0.95, metalness: 0, envMapIntensity: 0.08, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'v121-kerbs', 2);
    paveM = mk(PV, PI, new T.MeshStandardMaterial({ color: 0x8b877e, roughness: 0.96, metalness: 0, envMapIntensity: 0.08, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'v121-pavement', 1);
    dashM = mk(DV, DI, new T.MeshBasicMaterial({ color: 0xe8e4d8, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 'v121-dashes', 3);
    S.add(grp);
    for (const nm of ['v69-roads', 'v69-pave', 'v69-marks', 'v66-sheen']) { const m = S.getObjectByName(nm); if (m) { if (m.parent) m.parent.remove(m); m.traverse && m.traverse(c => { if (c.geometry) c.geometry.dispose(); }); info.hidden.push(nm); } }
    info.ready = true; info.stage = "ready"; info.finishedMs = Math.round(performance.now()-t0); fx.v121Data = D; if (fx.bm) fx.bm.bake = null; console.info('[IE] v121 roads', info);
  };
  /* wait for the v120 ground + the hand-built bridges/streets, then build once */
  const t0 = performance.now();
  info.stage = "waiting for data";
  const failed = e => { info.stage = "failed"; info.error = String(e?.message || e); console.warn('v121 roads', e); };
  const start = D => {
    // Street furniture uses OSM centre-lines and existing terrain/collision, not the road render mesh.
    // Publish a separate input only after the original prerequisites; traffic/minimap still wait for v121Data.
    info.stage = "building roads"; info.startedMs = Math.round(performance.now()-t0);
    fx.v121PropData = D;
    if (typeof fx.v187RoadReady === 'function') fx.v187RoadReady();
    const work = go(D);
    const step = () => {
      const until = performance.now()+12;
      try { do { if(work.next().done)return; } while(performance.now()<until); setTimeout(step,0); }
      catch(e) { failed(e); }
    };
    step();
  };
  const wait = (D) => { const earthOk = !fx.earth || (fx.earth.info && fx.earth.info.ready) || (fx.earth.info && fx.earth.info.off);
    const mods = ['v69-roads', 'v116', 'v63', 'newtown-streets'].every(n => S.getObjectByName(n)); const late = performance.now() - t0 > 25000;
    if ((earthOk && mods) || late) start(D); else setTimeout(() => wait(D), 500); };
  fetch('/assets/data/gy-roads-v121.json?v=179').then(r => {if(r.ok===false)throw new Error('Road data HTTP '+r.status);return r.json();}).then(D => {info.stage='waiting for terrain / street layers';wait(D);}).catch(failed);
  return { info, update() { if (paveM) paveM.visible = true; if (dashM) dashM.visible = true; } };
}
