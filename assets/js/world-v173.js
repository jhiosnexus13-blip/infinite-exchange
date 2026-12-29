/* v173: CC0 asphalt and pavement on the mapped streets (ambientCG Asphalt010, Concrete034).
   Applied to the existing v121 meshes, which stay the real centrelines. IE_V173=false removes it. */
export function initV173({ T, S }) {
  const info = { done: false }; window.__fx173 = info;
  if (window.IE_V173 === false) { info.off = true; return { info, update() {} }; }
  const uvOf = (geo, scale) => {
    const pos = geo.attributes.position; if (!pos) return;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / scale; uv[i * 2 + 1] = pos.getZ(i) / scale; }
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  };
  const load = url => { const t = new T.TextureLoader().load(url); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const asphalt = load('/assets/textures/cc0/asphalt-color.jpg');
  const concrete = load('/assets/textures/cc0/concrete-color.jpg');
  const t0 = performance.now();
  const tryApply = () => {
    const road = S.getObjectByName('v121-carriageway');
    const pave = S.getObjectByName('v121-pavement');
    if (!road || !pave) { if (performance.now() - t0 < 35000) setTimeout(tryApply, 600); else info.miss = true; return; }
    try {
      uvOf(road.geometry, 7); uvOf(pave.geometry, 4);
      road.material = new T.MeshStandardMaterial({ color: 0x464a50, map: asphalt, roughness: 0.92, metalness: 0, envMapIntensity: 0.10, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
      pave.material = new T.MeshStandardMaterial({ color: 0x98948b, map: concrete, roughness: 0.95, metalness: 0, envMapIntensity: 0.08, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      info.done = true; info.src = 'ambientCG CC0 Asphalt010 + Concrete034';
    } catch (e) { info.err = String(e); }
  };
  setTimeout(tryApply, 1200);
  return { info, update() {} };
}
