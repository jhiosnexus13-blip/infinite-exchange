/* v186: Golden Mile night is a separate preview page, not a change to the town.
   Kill switch window.IE_V186=false removes the button. Do not merge until Joseph says "live". */
export function initV186() {
  const info = { on: false };
  window.__fx186 = info;
  if (window.IE_V186 === false) { info.off = true; return { info, update() {} }; }
  info.on = true;
  const a = document.createElement('a');
  a.href = '/golden-mile';
  a.textContent = 'GOLDEN MILE NIGHT';
  a.title = 'Preview only. The town world is unchanged.';
  a.style.cssText = 'position:fixed;right:10px;top:calc(env(safe-area-inset-top) + 52px);z-index:30;padding:8px 12px;border-radius:10px;border:1px solid #e7c27a;background:rgba(8,10,14,.82);color:#f6efe2;font:600 12px Georgia,serif;letter-spacing:.04em;text-decoration:none';
  a.addEventListener('pointerdown', e => e.stopPropagation());
  document.body.appendChild(a);
  return { info, update() {} };
}
