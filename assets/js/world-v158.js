/* v158 (13 Dec 2026, preview only). Viewpoint room windows back to opaque.
   Keeps the v152 interior exactly: gold-pattern carpet, round wooden tables,
   wooden-armed chairs, white frames, dark-red skirting, cream band, portals.
   IE_V158=false leaves the v152 see-through panes (opacity 0.1).
   Does not touch Newtown, the airstrip, the pier, or the gasholder. */
export function initV158({ T, S }) {
  const info = { applied: false, misses: 0 }; window.__fx158 = info;
  if (window.IE_V158 === false) { info.off = true; return { info, update() {} }; }
  const BLUE = 0x2f6db3; /* same blue as the v149 tower glazing */
  function apply() {
    if (info.applied) return;
    const g = S.getObjectByName('v152-glazing');
    if (!g) { info.misses++; return; }
    const prev = g.material;
    g.material = new T.MeshBasicMaterial({ color: BLUE, side: T.DoubleSide, fog: false });
    g.renderOrder = 1;
    if (prev && prev.dispose) prev.dispose();
    info.applied = true;
  }
  return { info, update() { apply(); } };
}
