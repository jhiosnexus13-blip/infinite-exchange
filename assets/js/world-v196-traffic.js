/* v196: Connected OSM road graph and instanced UK drive-on-left town traffic,
   replacing v190-traffic in world-v188.js.
   - Builds one connected directed graph from gy-roads-v121.json (fixing row[2] flags).
   - InstancedMesh rendering (4 draw calls total for all vehicles, zero per-frame allocations).
   - Cars keep safe distance, slow for bends/junctions, vary routes, and queue or reroute
     when Haven Bridge or Herring Bridge opens. */
export function initV196Traffic(o) {
  const { T, S, P, LITE, warp, fx } = o;
  const phone = window.innerWidth < 760 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const info = {
    ready: false,
    vehicles: 0,
    waysBefore: 0,
    componentsBefore: 0,
    componentsAfter: 0,
    largestComponentEdges: 0,
    nodes: 0,
    edges: 0,
    bridgeEdges: { haven: 0, herring: 0 }
  };
  if (window.IE_V196_TRAFFIC === false) { info.off = true; return { info, update() {} }; }

  const root = new T.Group();
  root.name = 'v196-traffic';
  S.add(root);

  const groundY = (x, z) => {
    for (const f of window.__groundParts || []) {
      try { const v = f(x, z, 14); if (v != null) return v; } catch (_) {}
    }
    return 0;
  };

  /* ---- 1. Build connected directed road graph from gy-roads-v121.json ---- */
  let graph = null;
  function buildGraph(rawRoads) {
    if (!rawRoads || !rawRoads.length) return null;
    const drivable = [];
    for (let i = 0; i < rawRoads.length; i++) {
      const row = rawRoads[i];
      const cls = row[0] | 0;
      const width = +row[1] || 6;
      const flags = row[2] | 0; // bit 1 = bridge, bit 2 = oneway, bit 4 = no pavement
      const flat = row[4];
      if (cls < 2 || !flat || flat.length < 4) continue;
      drivable.push({ cls, width, flags, flat });
    }
    info.waysBefore = drivable.length;
    info.componentsBefore = drivable.length; // v190-traffic treated every polyline as isolated

    // Quantize vertices on a 1.0 m grid to merge shared OSM junction nodes
    const SNAP = 1.0;
    const nodeMap = new Map();
    const nodes = []; // { id, x, z, out: edgeIdx[], in: edgeIdx[], comp: -1 }
    function getNode(wx, wz) {
      const gx = Math.round(wx / SNAP), gz = Math.round(wz / SNAP);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const k = (gx + dx) + ':' + (gz + dz);
          const id = nodeMap.get(k);
          if (id !== undefined) {
            const nd = nodes[id];
            if ((nd.x - wx) * (nd.x - wx) + (nd.z - wz) * (nd.z - wz) <= 1.8 * 1.8) return id;
          }
        }
      }
      const id = nodes.length;
      nodes.push({ id, x: wx, z: wz, out: [], inc: [], deg: 0 });
      nodeMap.set(gx + ':' + gz, id);
      return id;
    }

    // First pass: map all vertices to node IDs and count how many ways touch each node
    const wayNodeLists = [];
    const nodeWayTouch = new Map();
    for (let wi = 0; wi < drivable.length; wi++) {
      const f = drivable[wi].flat;
      const nids = [];
      for (let k = 0; k < f.length; k += 2) {
        const w = warp(f[k], f[k + 1]);
        const id = getNode(w.x, w.z);
        if (!nids.length || nids[nids.length - 1] !== id) nids.push(id);
      }
      if (nids.length < 2) continue;
      wayNodeLists.push({ way: drivable[wi], nids });
      for (let k = 0; k < nids.length; k++) {
        const id = nids[k];
        nodeWayTouch.set(id, (nodeWayTouch.get(id) || 0) + 1);
      }
    }

    // Bridge corridor classifier (Haven & Herring)
    const brApi = fx.v196Bridges || window.__ieBridges;
    function classifyBridge(x, z) {
      if (!brApi) return null;
      for (const kind of ['haven', 'herring']) {
        const d = brApi[kind];
        if (!d) continue;
        const rx = x - d.a.x, rz = z - d.a.z;
        const s = rx * d.ux + rz * d.uz;
        if (s >= d.barW - 12 && s <= d.barE + 12 && Math.abs(rx * d.uz - rz * d.ux) <= d.hw + 8) return kind;
      }
      return null;
    }

    // Second pass: split each way at any interior junction node (nodeWayTouch > 1) into clean directed edges
    const edges = [];
    function addDirectedEdge(pts, u, v, cls, width, oneway) {
      const cum = [0];
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
        cum.push(len);
      }
      if (len < 3.0) return;
      const mid = pts[pts.length >> 1];
      const p0 = pts[0], p1 = pts[1], pe0 = pts[pts.length - 2], pe1 = pts[pts.length - 1];
      const startYaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      const endYaw = Math.atan2(pe1.x - pe0.x, pe1.z - pe0.z);
      const speed = cls >= 5 ? 11.2 : cls === 4 ? 9.6 : cls === 3 ? 8.0 : 6.4;
      const laneOff = oneway ? 0 : Math.min(Math.max(1.35, width * 0.22), 2.3);
      let bridge = classifyBridge(mid.x, mid.z);
      if (!bridge) bridge = classifyBridge(p0.x, p0.z) || classifyBridge(pe1.x, pe1.z);
      const idx = edges.length;
      edges.push({
        idx, u, v, pts, cum, len, mx: mid.x, mz: mid.z,
        cls, width, oneway, speed, laneOff, startYaw, endYaw, bridge
      });
      nodes[u].out.push(idx);
      nodes[v].inc.push(idx);
      if (bridge === 'haven') info.bridgeEdges.haven++;
      else if (bridge === 'herring') info.bridgeEdges.herring++;
    }

    for (const { way, nids } of wayNodeLists) {
      const oneway = !!(way.flags & 2);
      let segStart = 0;
      for (let k = 1; k < nids.length; k++) {
        const isEnd = k === nids.length - 1;
        const isJunc = (nodeWayTouch.get(nids[k]) || 0) > 1;
        if (isEnd || isJunc) {
          const pts = [];
          for (let j = segStart; j <= k; j++) pts.push({ x: nodes[nids[j]].x, z: nodes[nids[j]].z });
          addDirectedEdge(pts, nids[segStart], nids[k], way.cls, way.width, oneway);
          if (!oneway) {
            const rev = pts.slice().reverse();
            addDirectedEdge(rev, nids[k], nids[segStart], way.cls, way.width, false);
          }
          segStart = k;
        }
      }
    }

    // Undirected connected components across active nodes
    const activeNodes = [];
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].out.length || nodes[i].inc.length) activeNodes.push(i);
    }
    const vis = new Int32Array(nodes.length);
    const compSizes = [];
    let compId = 0;
    const q = [];
    for (const start of activeNodes) {
      if (vis[start]) continue;
      compId++;
      vis[start] = compId;
      q.length = 0; q.push(start);
      let edgeCnt = 0;
      for (let qi = 0; qi < q.length; qi++) {
        const u = q[qi];
        for (const ei of nodes[u].out) {
          edgeCnt++;
          const v = edges[ei].v;
          if (!vis[v]) { vis[v] = compId; q.push(v); }
        }
        for (const ei of nodes[u].inc) {
          const v = edges[ei].u;
          if (!vis[v]) { vis[v] = compId; q.push(v); }
        }
      }
      compSizes.push({ id: compId, nodes: q.length, edges: edgeCnt });
    }
    compSizes.sort((a, b) => b.edges - a.edges);
    const mainComp = compSizes.length ? compSizes[0].id : 0;
    const mainEdges = [];
    for (let i = 0; i < edges.length; i++) {
      if (vis[edges[i].u] === mainComp && edges[i].len >= 8) mainEdges.push(i);
    }

    info.componentsAfter = compSizes.length;
    info.largestComponentEdges = compSizes.length ? compSizes[0].edges : 0;
    info.nodes = activeNodes.length;
    info.edges = edges.length;
    return { nodes, edges, mainEdges };
  }

  /* ---- 2. InstancedMesh vehicles (4 draw calls total, zero per-frame allocations) ---- */
  const MAX_CARS = phone ? 18 : LITE ? 24 : 44;
  const stdM = (c, r = 0.45, m = 0.25) => LITE ? new T.MeshLambertMaterial({ color: c }) : new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

  // Body (lower chassis)
  const bodyGeo = new T.BoxGeometry(1.78, 0.72, 4.15);
  bodyGeo.translate(0, 0.62, 0);
  const bodyInst = new T.InstancedMesh(bodyGeo, stdM(0xffffff, 0.42, 0.35), MAX_CARS);
  bodyInst.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bodyInst.frustumCulled = false;

  // Cabin (upper greenhouse)
  const cabGeo = new T.BoxGeometry(1.52, 0.56, 2.15);
  cabGeo.translate(0, 1.22, -0.18);
  const cabInst = new T.InstancedMesh(cabGeo, stdM(0x283440, 0.2, 0.4), MAX_CARS);
  cabInst.instanceMatrix.setUsage(T.DynamicDrawUsage);
  cabInst.frustumCulled = false;

  // Four wheels merged into one single BufferGeometry (1 draw call for all wheels!)
  const wheelGeo = (() => {
    const pos = [], norm = [];
    const base = new T.CylinderGeometry(0.32, 0.32, 0.22, 8);
    base.rotateZ(Math.PI * 0.5);
    const nonIdx = base.index ? base.toNonIndexed() : base;
    const pArr = nonIdx.attributes.position.array;
    const nArr = nonIdx.attributes.normal.array;
    const offs = [[-0.86, 0.32, 1.25], [0.86, 0.32, 1.25], [-0.86, 0.32, -1.25], [0.86, 0.32, -1.25]];
    for (const [ox, oy, oz] of offs) {
      for (let i = 0; i < pArr.length; i += 3) {
        pos.push(pArr[i] + ox, pArr[i + 1] + oy, pArr[i + 2] + oz);
        norm.push(nArr[i], nArr[i + 1], nArr[i + 2]);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    return g;
  })();
  const wheelInst = new T.InstancedMesh(wheelGeo, stdM(0x1f2226, 0.9, 0.05), MAX_CARS);
  wheelInst.instanceMatrix.setUsage(T.DynamicDrawUsage);
  wheelInst.frustumCulled = false;

  // Headlights + taillights merged into one emissive-free BasicMaterial strip (1 draw call!)
  const lightGeo = (() => {
    const pos = [], col = [];
    const addStrip = (x, y, z, w, h, d, r, g, b) => {
      const bx = new T.BoxGeometry(w, h, d);
      bx.translate(x, y, z);
      const ni = bx.index ? bx.toNonIndexed() : bx;
      const pa = ni.attributes.position.array;
      for (let i = 0; i < pa.length; i += 3) {
        pos.push(pa[i], pa[i + 1], pa[i + 2]);
        col.push(r, g, b);
      }
    };
    addStrip(-0.6, 0.66, 2.09, 0.36, 0.16, 0.06, 1.0, 0.96, 0.82);
    addStrip(0.6, 0.66, 2.09, 0.36, 0.16, 0.06, 1.0, 0.96, 0.82);
    addStrip(-0.6, 0.68, -2.09, 0.38, 0.16, 0.06, 0.88, 0.16, 0.14);
    addStrip(0.6, 0.68, -2.09, 0.38, 0.16, 0.06, 0.88, 0.16, 0.14);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return g;
  })();
  const lightInst = new T.InstancedMesh(lightGeo, new T.MeshBasicMaterial({ vertexColors: true }), MAX_CARS);
  lightInst.instanceMatrix.setUsage(T.DynamicDrawUsage);
  lightInst.frustumCulled = false;

  root.add(bodyInst, cabInst, wheelInst, lightInst);

  const PALETTE = [0xd8dde2, 0x353c45, 0x8e969e, 0x264468, 0x8a2c28, 0x3a5846, 0xb8a484, 0x4b4642, 0xc9d2da, 0x2e3338];
  const tmpCol = new T.Color();
  for (let i = 0; i < MAX_CARS; i++) {
    tmpCol.setHex(PALETTE[i % PALETTE.length]);
    bodyInst.setColorAt(i, tmpCol);
  }
  if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;

  /* ---- 3. Vehicle state & routing ---- */
  const cars = [];
  const tmpPos = new T.Vector3();
  const tmpQuat = new T.Quaternion();
  const tmpScale = new T.Vector3(1, 1, 1);
  const tmpEuler = new T.Euler(0, 0, 0, 'YXZ');
  const tmpMat = new T.Matrix4();
  const sampleOut = { x: 0, z: 0, dx: 0, dz: 1 };

  function sampleEdge(e, s, out) {
    s = s < 0 ? 0 : (s > e.len ? e.len : s);
    const cum = e.cum;
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (cum[m] <= s) lo = m; else hi = m;
    }
    const a = e.pts[lo], b = e.pts[hi];
    const seg = (cum[hi] - cum[lo]) || 1;
    const f = (s - cum[lo]) / seg;
    out.x = a.x + (b.x - a.x) * f;
    out.z = a.z + (b.z - a.z) * f;
    out.dx = (b.x - a.x) / seg;
    out.dz = (b.z - a.z) / seg;
    return out;
  }

  function isBridgeBlocked(kind) {
    if (!kind) return false;
    const br = fx.v196Bridges || window.__ieBridges;
    if (!br || !br[kind]) return false;
    return br[kind].isBlocked();
  }

  function pickNextEdge(curEdge, seed) {
    const outs = graph.nodes[curEdge.v].out;
    if (!outs.length) return -1;
    let best = -1, bestScore = -1e9;
    const curDx = Math.sin(curEdge.endYaw), curDz = Math.cos(curEdge.endYaw);
    for (let i = 0; i < outs.length; i++) {
      const ei = outs[i];
      const ne = graph.edges[ei];
      // Avoid entering a bridge that is currently open/closing (reroute!)
      if (ne.bridge && isBridgeBlocked(ne.bridge)) continue;
      const ndx = Math.sin(ne.startYaw), ndz = Math.cos(ne.startYaw);
      const dot = curDx * ndx + curDz * ndz;
      const isUTurn = ne.v === curEdge.u && outs.length > 1;
      // Prefer forward & main roads, with deterministic-looking variety so cars switch routes
      const jitter = (((seed * 1103515245 + ei * 12345) >>> 16) % 100) * 0.008;
      const score = (isUTurn ? -4.0 : dot * 1.4) + ne.cls * 0.18 + jitter;
      if (score > bestScore) { bestScore = score; best = ei; }
    }
    if (best < 0) {
      // If all outgoing edges are blocked by a raised bridge, wait at junction
      return -2;
    }
    return best;
  }

  function placeCar(car, px, pz, seed, avoidVisible) {
    const pool = graph.mainEdges;
    if (!pool.length) return;
    let chosen = -1;
    let chosenS = 0;
    for (let tries = 0; tries < 60; tries++) {
      const idx = pool[Math.abs((seed * 73 + tries * 197 + 31) | 0) % pool.length];
      const e = graph.edges[idx];
      if (e.bridge && isBridgeBlocked(e.bridge)) continue;
      const d = Math.hypot(e.mx - px, e.mz - pz);
      if (avoidVisible && d < 150) continue;
      if (tries < 40 && d > 420) continue;
      const sTry = e.len * (0.15 + (((seed + tries * 11) * 29) % 70) / 100);
      sampleEdge(e, sTry, sampleOut);
      const tx = sampleOut.x + sampleOut.dz * e.laneOff;
      const tz = sampleOut.z - sampleOut.dx * e.laneOff;
      let clear = true;
      for (let j = 0; j < cars.length; j++) {
        if (cars[j] === car) continue;
        if (Math.hypot(cars[j].x - tx, cars[j].z - tz) < 14.0) { clear = false; break; }
      }
      if (clear) { chosen = idx; chosenS = sTry; break; }
    }
    if (chosen < 0) {
      chosen = pool[Math.abs(seed * 97) % pool.length];
      chosenS = graph.edges[chosen].len * 0.5;
    }
    const e = graph.edges[chosen];
    car.edgeIdx = chosen;
    car.s = chosenS;
    car.vel = e.speed * 0.7;
    car.maxVel = e.speed * (0.88 + ((seed * 13) % 24) / 100);
    car.yaw = e.startYaw;
    sampleEdge(e, car.s, sampleOut);
    car.x = sampleOut.x + sampleOut.dz * e.laneOff;
    car.z = sampleOut.z - sampleOut.dx * e.laneOff;
    car.y = groundY(car.x, car.z);
    car.waiting = false;
  }

  let initialized = false;
  function tryInit() {
    if (initialized) return true;
    const raw = fx.v121Data && fx.v121Data.roads;
    if (!raw || !raw.length) return false;
    graph = buildGraph(raw);
    if (!graph || !graph.mainEdges.length) return false;
    initialized = true;
    const px = P && P.pos ? P.pos.x : 0, pz = P && P.pos ? P.pos.z : 0;
    for (let i = 0; i < MAX_CARS; i++) {
      const c = {
        id: i, edgeIdx: 0, s: 0, vel: 0, maxVel: 8,
        x: 0, y: 0, z: 0, yaw: 0, pitch: 0,
        seed: (i + 1) * 131, waiting: false, stuckT: 0
      };
      placeCar(c, px, pz, c.seed, false);
      cars.push(c);
    }
    info.vehicles = cars.length;
    info.ready = true;
    return true;
  }

  // Pre-allocated bucket map (edgeIdx -> car indices) for O(1) same-edge spacing check
  const edgeCars = new Map();

  function update(t, dt) {
    if (!initialized && !tryInit()) return;
    if (!cars.length) return;

    const dtC = Math.min(dt || 0.016, 0.06);
    const px = P && P.pos ? P.pos.x : 0, pz = P && P.pos ? P.pos.z : 0;
    const brApi = fx.v196Bridges || window.__ieBridges;

    // Rebuild per-edge car index list (reusing arrays to keep GC near zero)
    for (const arr of edgeCars.values()) arr.length = 0;
    for (let i = 0; i < cars.length; i++) {
      const ei = cars[i].edgeIdx;
      let arr = edgeCars.get(ei);
      if (!arr) { arr = []; edgeCars.set(ei, arr); }
      arr.push(i);
    }

    for (let i = 0; i < cars.length; i++) {
      const c = cars[i];
      const e = graph.edges[c.edgeIdx];
      let targetV = c.maxVel;
      c.waiting = false;

      // 1. Slow for approaching junction
      const rem = e.len - c.s;
      if (rem < 16) targetV = Math.min(targetV, 4.2 + rem * 0.25);

      // 2. Check distance to any car ahead on the same edge
      const same = edgeCars.get(c.edgeIdx);
      if (same && same.length > 1) {
        for (let k = 0; k < same.length; k++) {
          const oi = same[k];
          if (oi === i) continue;
          const ds = cars[oi].s - c.s;
          if (ds > 0 && ds < 14) {
            if (ds < 6.8) { targetV = 0; c.waiting = true; }
            else targetV = Math.min(targetV, cars[oi].vel * ((ds - 6.8) / 7.2));
          }
        }
      }

      // 3. Check 3D proximity to any other car directly ahead (prevents junction overlaps)
      const fwdX = Math.sin(c.yaw), fwdZ = Math.cos(c.yaw);
      for (let j = 0; j < cars.length; j++) {
        if (j === i) continue;
        const o = cars[j];
        const dx = o.x - c.x, dz = o.z - c.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < 100 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const ahead = (dx * fwdX + dz * fwdZ) / d;
          if (ahead > 0.65 && d < 7.2) {
            targetV = 0;
            c.waiting = true;
            break;
          } else if (ahead > 0.65 && d < 10.5) {
            targetV = Math.min(targetV, o.vel * 0.7);
          }
        }
      }

      // 4. Bridge lift stop check: brake cleanly before closed barrier on Haven or Herring
      if (brApi && e.bridge && isBridgeBlocked(e.bridge)) {
        const bd = brApi[e.bridge];
        const rx = c.x - bd.a.x, rz = c.z - bd.a.z;
        const bs = rx * bd.ux + rz * bd.uz;
        const headingIn = (fwdX * bd.ux + fwdZ * bd.uz);
        // Stop before west barrier if heading east, or before east barrier if heading west
        if ((headingIn > 0.2 && bs > bd.barW - 18 && bs < bd.barW + 2) ||
            (headingIn < -0.2 && bs < bd.barE + 18 && bs > bd.barE - 2)) {
          targetV = 0;
          c.waiting = true;
        }
      }

      // Smooth acceleration / braking
      const accel = targetV < c.vel ? 9.5 : 4.2;
      if (c.vel < targetV) c.vel = Math.min(targetV, c.vel + accel * dtC);
      else c.vel = Math.max(targetV, c.vel - accel * dtC);

      c.s += c.vel * dtC;

      // Transition cleanly across junction to next connected edge
      if (c.s >= e.len) {
        c.seed = (c.seed + 37) & 0x7fffffff;
        const nextIdx = pickNextEdge(e, c.seed);
        if (nextIdx >= 0) {
          c.edgeIdx = nextIdx;
          c.s = 0.2;
        } else if (nextIdx === -2) {
          // Waiting at a junction for a raised bridge to close
          c.s = e.len - 0.5;
          c.vel = 0;
          c.waiting = true;
        } else {
          // Dead-end cul-de-sac: only recycle if far out of sight, otherwise turn back
          const distP = Math.hypot(c.x - px, c.z - pz);
          if (distP > 320) {
            placeCar(c, px, pz, c.seed + i * 19, true);
          } else {
            c.s = e.len - 0.2;
            c.vel = 0;
          }
        }
      }

      // Recycle vehicles that wandered far out of sight (> 550 m from player)
      if (Math.hypot(c.x - px, c.z - pz) > 550) {
        c.seed = (c.seed + 101) & 0x7fffffff;
        placeCar(c, px, pz, c.seed, true);
      }

      // Sample world position with UK drive-on-left lateral offset
      const ce = graph.edges[c.edgeIdx];
      sampleEdge(ce, c.s, sampleOut);
      // Left of forward (dx, dz) in Three.js (+X east, +Z south, +Y up): left = (+dz, -dx)
      const lx = sampleOut.dz * ce.laneOff;
      const lz = -sampleOut.dx * ce.laneOff;
      const wx = sampleOut.x + lx;
      const wz = sampleOut.z + lz;
      const wy = groundY(wx, wz);

      const targetYaw = Math.atan2(sampleOut.dx, sampleOut.dz);
      let dyaw = targetYaw - c.yaw;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      c.yaw += dyaw * Math.min(1, dtC * 7.5);
      c.y += (wy - c.y) * Math.min(1, dtC * 12);
      c.x = wx;
      c.z = wz;

      // Slope pitch from 3 m ahead
      const wy2 = groundY(wx + sampleOut.dx * 3, wz + sampleOut.dz * 3);
      const targetPitch = -Math.atan2(wy2 - wy, 3);
      c.pitch += (targetPitch - c.pitch) * Math.min(1, dtC * 8);

      tmpPos.set(c.x, c.y, c.z);
      tmpEuler.set(c.pitch, c.yaw, 0, 'YXZ');
      tmpQuat.setFromEuler(tmpEuler);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      bodyInst.setMatrixAt(i, tmpMat);
      cabInst.setMatrixAt(i, tmpMat);
      wheelInst.setMatrixAt(i, tmpMat);
      lightInst.setMatrixAt(i, tmpMat);
    }

    bodyInst.instanceMatrix.needsUpdate = true;
    cabInst.instanceMatrix.needsUpdate = true;
    wheelInst.instanceMatrix.needsUpdate = true;
    lightInst.instanceMatrix.needsUpdate = true;
  }

  window.__ieTraffic = {
    info,
    getCars() { return cars.map(c => ({ id: c.id, x: +c.x.toFixed(1), z: +c.z.toFixed(1), vel: +c.vel.toFixed(2), edge: c.edgeIdx, waiting: c.waiting })); },
    overlapCount() {
      let n = 0;
      for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
          const d = Math.hypot(cars[i].x - cars[j].x, cars[i].z - cars[j].z);
          if (d < 3.6) n++;
        }
      }
      return n;
    }
  };
  fx.v196Traffic = window.__ieTraffic;

  return { info, update };
}
