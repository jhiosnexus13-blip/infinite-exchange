/* v184: preview only. Kill switch IE_V184=false.
   1. River boats: the GLB bow is +Z (propeller and rudder are at −Z). v182 turns that 180°,
      so the bow is the parent’s −Z, which is north when the group yaw is 0. v80 drifts them
      north and south and never sets a yaw, so they were going backwards half the time.
      This points the bow along the drift. The people in the boat turn with it.
   2. Waterline: v182 sat each hull on its lowest vertex and then sank it 15 cm, which lifted
      the author’s keel out of the river. The river mesh is y=0.08 and the boat group sits on
      that. The file origin (y=0) is put back on the group, so the modelled keel is the draught.
   3. Market Gates parked bus (e −494.5, n 452): the old box was 11 m north–south
      (length on X, yaw π/2). The GLB is 12 m on Z and was given the same yaw, so it faced east,
      across the bay. Yaw 0 puts the length north–south and the front (+Z, steering wheel) toward
      the dark end slab the old model put 5.5 m south of centre. */
export function initV184({ T, S, warp }) {
  const info = { yaw: 0, water: 0, bus: false };
  window.__fx184 = info;
  if (window.IE_V184 === false) { info.off = true; return { info, update() {} }; }
  const prev = new WeakMap();
  const HULL = /Fishing_Boat|Speedboat|Rescue_Boat|Harbour_Tug/;
  const spot = warp(-494.5, 452); /* v190: Market Gates parked bus removed at source */
  return { info, update() {
    const npc = S.getObjectByName('v80-npc');
    if (npc) for (const g of npc.children) {
      let hull = null;
      g.traverse(o => { if (!hull && HULL.test(o.name || '')) hull = o; });
      if (!hull) continue;
      const root = hull.parent;
      if (root && root.userData.v184water !== true) { root.position.y = 0; root.userData.v184water = true; info.water++; }
      const last = prev.get(g);
      prev.set(g, { x: g.position.x, z: g.position.z });
      if (!last) continue;
      const dx = g.position.x - last.x, dz = g.position.z - last.z;
      if (dx * dx + dz * dz < 1e-8) continue;
      /* bow is parent −Z. Three.js yaw sends parent −Z to (−sin yaw, −cos yaw). */
      g.rotation.y = Math.atan2(-dx, -dz);
      info.yaw++;
    }
    const tug = S.getObjectByName('v182-tug');
    if (tug) tug.traverse(o => {
      if (!HULL.test(o.name || '') || !o.parent || o.parent.userData.v184water === true) return;
      o.parent.position.y = 0;
      o.parent.userData.v184water = true;
      info.water++;
    });
    const buses = S.getObjectByName('v181-static-buses');
    if (buses && !info.bus) for (const g of buses.children) {
      if (Math.hypot(g.position.x - spot.x, g.position.z - spot.z) < 4) { g.rotation.y = 0; info.bus = true; }
    }
  } };
}
