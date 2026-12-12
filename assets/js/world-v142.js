/* v142 — small preview-only tidy (IE_V142=false is the kill switch; it also restores the v141 duplicate Nelson's Monument in world-v141.js).
   1. Graphics panel (#wlite) no longer sits on top of the help "?" button on desktop: shifts right while the button is floating (not docked).
   2. world.html: the "3D world did not start after 12 s" banner now clears itself once the world is running, and its footer says v142 (was hard-coded v40).
   3. Nelson's Monument was built twice (world-v85 Britannia + world-v141); the v141 copy is now off by default.
   Not touched (UNCERTAIN, needs a live look): map-jump misfires, Britannia Pier players (v141 already lifts the NEON-only gate). */
export function initV142({ fx }) {
  const st = document.createElement('style'); st.id = 'v142-css';
  st.textContent = 'body:not(.touch):has(.whelp:not(.docked)) #wlite{left:calc(.6rem + 52px + env(safe-area-inset-left))!important}';
  document.head.appendChild(st);
  return { info: { help: 'wlite nudged right of floating ? button' } };
}
