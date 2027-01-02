/* v115: mobile HUD tidy. Joseph's v114 phone shots: chips stacked in the screen
   centre (ANONYMOUS OPERATOR, LOOK/SOLID/RICH, STOPS), weather + Chat/Hold over
   the minimap, and a big blurry dark disc in the view (near-camera digital-rain
   sprites under ACES, plus the old 800 m sky sphere). This pass:
     - collapses secondary controls into one Menu on touch
     - keeps the view centre clear and the joystick gutters clear
     - leaves the minimap alone in the top-right
   Flag: IE_V115_UI=false disables (v114 gutter CSS stays). */
export function initV115UI() {
  if (window.IE_V115_UI === false) return { off: true };

  const disableV114 = () => { const s = document.getElementById('v114-ui'); if (s) s.disabled = true; };
  disableV114(); setTimeout(disableV114, 200); setTimeout(disableV114, 1500);

  const css = document.createElement('style');
  css.id = 'v115-ui';
  css.textContent = `
/* sticks always on top of chrome, below full-screen map / welcome / office modal */
body.touch .stick{z-index:90!important;pointer-events:auto!important;width:108px;height:108px;bottom:calc(var(--player-h,72px) + 1.25rem + env(safe-area-inset-bottom))!important;border:2px solid rgba(0,255,157,.78)!important;background:rgba(0,14,12,.58)!important;box-shadow:0 0 16px rgba(0,255,157,.3)!important}
body.touch .stick .knob{width:44px;height:44px;margin:-22px 0 0 -22px;background:rgba(0,255,157,.78)!important;border:2px solid #eafff5!important;box-shadow:0 0 10px rgba(0,255,157,.55)!important}
body.touch .stick span{color:#eafff5!important;font-weight:700!important;font-size:11px!important;letter-spacing:.14em!important;text-shadow:0 1px 4px #000!important;opacity:1!important}
/* Touch target minimums (>=44px) for Back to home, player controls, minimiser, MANHUNT, chat */
body.touch .hud .hudbrand{min-height:44px!important;display:inline-flex!important;align-items:center!important;padding:0 6px!important}
body.touch .player button{min-width:44px!important;min-height:44px!important;width:44px!important;height:44px!important}
body.touch .wmin{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;right:54px!important}
body.touch .wmin.solo{right:6px!important}
body.touch .mh-btn{top:calc(env(safe-area-inset-top) + 6.35rem)!important;left:calc(.5rem + env(safe-area-inset-left))!important;bottom:auto!important;min-height:44px!important;min-width:44px!important;padding:0 14px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;z-index:55!important}
body.touch #v187-tag{bottom:auto!important;top:calc(env(safe-area-inset-top) + 6.85rem)!important;right:calc(.5rem + env(safe-area-inset-right))!important;z-index:62!important}
/* Keep chat + mic (.wsoc) and JUMP button on the mobile main screen, clear of minimap and sticks */
body.touch .wsoc{display:flex!important;position:fixed!important;right:calc(.5rem + env(safe-area-inset-right))!important;top:calc(env(safe-area-inset-top) + 8.25rem)!important;bottom:auto!important;left:auto!important;flex-direction:column!important;gap:6px!important;z-index:55!important}
  #v181hud{top:calc(env(safe-area-inset-top) + 15.6rem)!important;right:calc(.5rem + env(safe-area-inset-right))!important}
body.touch .wsoc button{min-width:44px!important;min-height:44px!important;padding:0 12px!important}
#v188-jump-btn{display:none;position:fixed;left:calc(.5rem + env(safe-area-inset-left) + 6.4rem);top:calc(env(safe-area-inset-top) + 6.35rem);z-index:55;min-width:44px;min-height:44px;padding:0 14px;border-radius:22px;border:1px solid #00e5ff;background:rgba(0,14,18,.92);color:#dffcff;font:700 .76rem ui-monospace,monospace;letter-spacing:.08em;cursor:pointer;box-shadow:0 0 10px rgba(0,229,255,.28);touch-action:manipulation}
body.touch #v188-jump-btn{display:inline-flex;align-items:center;justify-content:center}
#v188-map-lbl{position:fixed;z-index:56;top:calc(env(safe-area-inset-top) + 5.55rem);right:calc(.5rem + env(safe-area-inset-right));padding:2px 7px;border-radius:6px;background:rgba(0,12,16,.86);border:1px solid #00e5ff88;color:#dffcff;font:700 10px/1.2 ui-monospace,monospace;letter-spacing:.1em;pointer-events:none}
body:not(.touch) #v188-map-lbl{top:114px;right:12px}
/* SECONDARY CONTROLS: hidden on the free canvas; they live inside #v115panel */
body.touch #wlite,
body.touch .wchips,
body.touch #v66op,
body.touch #wxhud,
body.touch .wcredits,
body.touch .wpresence{display:none!important}
/* when hosted in the menu, undo fixed positioning so they stack as rows */
body.touch #v115panel #wlite,
body.touch #v115panel .wchips,
body.touch #v115panel .wtrain,
body.touch #v115panel #v66op,
body.touch #v115panel .wsoc,
body.touch #v115panel #wxhud,
body.touch #v115panel .wpresence{
  display:flex!important;position:static!important;transform:none!important;
  left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;
  max-width:100%!important;width:100%!important;margin:0 0 .45rem!important;
  z-index:auto!important;pointer-events:auto!important;flex-wrap:wrap
}
body.touch #v115panel #wxhud{align-items:center;gap:8px;font-size:12px}
body.touch #v115panel .wtrain{justify-content:flex-start}
body.touch #v115panel .wsoc{flex-direction:row;gap:.4rem}
body.touch #v115panel #v66op{justify-content:center}
/* menu button — top-left, under / beside the HUD, clear of minimap and sticks */
#v115btn{position:fixed;top:calc(env(safe-area-inset-top) + 3.15rem);left:calc(.5rem + env(safe-area-inset-left));
  z-index:55;min-width:44px;min-height:44px;padding:0 .85rem;border-radius:22px;
  border:1px solid #00ff9d;background:rgba(0,12,10,.92);color:#dfffe8;
  font:700 .78rem ui-monospace,monospace;letter-spacing:.08em;cursor:pointer;
  box-shadow:0 0 10px rgba(0,255,157,.25);touch-action:manipulation}
#v115btn[aria-expanded="true"]{background:#00ff9d;color:#00140c}
#v115panel{position:fixed;top:calc(env(safe-area-inset-top) + 6.1rem);left:calc(.5rem + env(safe-area-inset-left));
  z-index:80;width:min(312px,calc(100vw - 7.5rem));max-height:calc(100dvh - 280px - env(safe-area-inset-bottom));
  overflow:auto;padding:.7rem .7rem .85rem;border-radius:12px;
  border:1px solid #00ff9d88;background:rgba(0,10,12,.96);color:#dfffe8;
  font:.8rem/1.35 ui-monospace,monospace;box-shadow:0 8px 28px rgba(0,0,0,.55)}
#v115panel[hidden]{display:none!important}
#v115panel h3{margin:0 0 .55rem;font:700 .72rem ui-monospace,monospace;letter-spacing:.12em;color:#00ff9d}
#v115panel .v115x{position:absolute;top:6px;right:6px;width:36px;height:36px;border-radius:8px;
  border:1px solid #00ff9d88;background:transparent;color:#dfffe8;font:700 1.1rem/1 sans-serif;cursor:pointer}
/* minimap owns the top-right — nothing else sits there */
body.touch #minimap{top:calc(.4rem + env(safe-area-inset-top))!important;right:calc(.5rem + env(safe-area-inset-right))!important;
  width:72px!important;height:72px!important;z-index:40!important}
/* chat / train-stops menus: upper band, not centre, not stick gutters, not over minimap */
body.touch .wchat{top:calc(env(safe-area-inset-top) + 6.2rem)!important;left:calc(.5rem + env(safe-area-inset-left))!important;
  right:auto!important;bottom:auto!important;width:min(300px,calc(100vw - 8rem))!important;
  max-height:min(42vh,320px)!important;z-index:85!important}
body.touch .wtrain-menu{top:calc(env(safe-area-inset-top) + 6.2rem)!important;left:calc(.5rem + env(safe-area-inset-left))!important;
  right:auto!important;bottom:auto!important;transform:none!important;z-index:85!important;
  max-height:42vh;overflow:auto}
/* approach prompts + toasts sit in the upper third, never the view centre or gutters */
body.touch #v66act,body.touch #v114act{left:50%!important;top:calc(env(safe-area-inset-top) + 5.6rem)!important;
  bottom:auto!important;transform:translateX(-50%);z-index:55!important}
body.touch #v66p,body.touch #v114p,body.touch .whelp-box{top:18%!important;bottom:auto!important;
  max-height:calc(100dvh - 300px - env(safe-area-inset-bottom))!important;z-index:80!important}
body.touch .toast{top:calc(env(safe-area-inset-top) + 5.4rem)!important;bottom:auto!important;left:50%;transform:translateX(-50%)}
body.touch .wctl70{left:50%!important;right:auto!important;bottom:auto!important;
  top:calc(env(safe-area-inset-top) + 5.6rem)!important;transform:translateX(-50%);
  max-width:min(340px,86vw)!important;z-index:45!important}
body.touch.world .ytbox,body.world.touch .ytbox{top:calc(env(safe-area-inset-top) + 7.4rem)!important;
  left:calc(.5rem + env(safe-area-inset-left))!important;right:auto!important;bottom:auto!important;
  transform:none!important;width:min(180px,44vw)!important;z-index:48!important}
body.touch.world .ytbox.min{width:124px!important}
body.touch.world .queue{top:calc(env(safe-area-inset-top) + 7.4rem)!important;left:calc(.5rem + env(safe-area-inset-left))!important;
  right:auto!important;bottom:auto!important;max-height:36vh;z-index:49!important;width:min(280px,calc(100vw - 8rem))}
body.touch #v109office{bottom:42%!important}
body.touch .wcredits{display:none}
/* v118: proximity prompts sat between the thumb sticks; lift them into the upper third on touch */
body.touch #v81g,body.touch #v114act,body.touch #v66act{top:calc(env(safe-area-inset-top) + 30vh)!important;bottom:auto!important}
/* v118: globe demo notice no longer collides with the title chip / minimap on phones */
body.touch #globe-label{top:calc(env(safe-area-inset-top) + 7rem)!important;bottom:auto!important;left:50%!important;right:auto!important;
  transform:translateX(-50%)!important;max-width:min(300px,72vw)!important;font-size:10px!important;line-height:1.3!important;white-space:normal!important;transition:opacity .6s}
body.touch #globe-label.v118fade{opacity:0;pointer-events:none}
/* v147 HUD tidy (touch): header link clipped between PLAYLISTS and the minimap, 44px close button, GFX quick chip beside MENU */
body.touch .hud{left:9.5rem!important;right:auto!important;transform:none!important;align-items:flex-start!important;text-align:left!important;max-width:calc(100vw - 16.5rem)!important;font-size:.6rem!important;line-height:1.2}
body.touch .hud #hint{display:none!important}
#v115panel .v115x{width:44px;height:44px}
#v115panel h3{padding-right:48px}
#v147gfx{position:fixed;top:calc(env(safe-area-inset-top) + 3.15rem);left:calc(.5rem + env(safe-area-inset-left) + 5.1rem);z-index:55;min-height:44px;min-width:44px;padding:0 .8rem;border-radius:22px;
  border:1px solid #00ff9d88;background:rgba(0,12,10,.92);color:#dfffe8;font:700 .72rem ui-monospace,monospace;letter-spacing:.06em;cursor:pointer;touch-action:manipulation;display:none}
body.touch #v147gfx{display:block}
@media (max-width:640px){
  .hud .hudbrand{min-height:44px!important;display:inline-flex!important;align-items:center!important;padding:0 6px!important}
  .player button{min-width:44px!important;min-height:44px!important;width:44px!important;height:44px!important}
  .wmin{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;right:54px!important}
  .wmin.solo{right:6px!important}
  .mh-btn{top:calc(env(safe-area-inset-top) + 6.35rem)!important;left:calc(.5rem + env(safe-area-inset-left))!important;bottom:auto!important;min-height:44px!important;min-width:44px!important;padding:0 14px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;z-index:55!important}
  #v187-tag{bottom:auto!important;top:calc(env(safe-area-inset-top) + 6.85rem)!important;right:calc(.5rem + env(safe-area-inset-right))!important;z-index:62!important}
  .wsoc{display:flex!important;position:fixed!important;right:calc(.5rem + env(safe-area-inset-right))!important;top:calc(env(safe-area-inset-top) + 8.25rem)!important;bottom:auto!important;left:auto!important;flex-direction:column!important;gap:6px!important;z-index:55!important}
  .wsoc button{min-width:44px!important;min-height:44px!important;padding:0 12px!important}
  #v188-jump-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;left:calc(.5rem + env(safe-area-inset-left) + 5.9rem)!important}
  #v188-map-lbl{top:calc(env(safe-area-inset-top) + 5.55rem)!important;right:calc(.5rem + env(safe-area-inset-right))!important}
  #minimap{top:calc(.4rem + env(safe-area-inset-top))!important;width:72px!important;height:72px!important}
  /* Narrow view gets a compact title and exactly one ambience control, in MENU.
     The menu contains #wlite / #v188-amb-menu with the same on/off and volume state. */
  #ptoggle{width:8rem;max-width:8rem;padding:0 .35rem!important;font-size:.72rem;white-space:nowrap}
  body.world .hud{left:calc(8.7rem + env(safe-area-inset-left))!important;right:calc(6.7rem + env(safe-area-inset-right))!important;transform:none!important;max-width:none!important;align-items:flex-start!important}
  body.world .hud .hudbrand{font-size:0!important;max-width:100%;overflow:hidden;white-space:nowrap;padding:0 2px!important}
  body.world .hud .hudbrand::after{content:"← JHIOS";font-size:.66rem;letter-spacing:.01em}
  #v188-amb-hud{display:none!important}
  #v115panel #wlite{position:static!important;inset:auto!important;max-width:100%!important;width:100%!important;transform:none!important;display:flex!important;flex-wrap:wrap}
  #v115panel #v188-amb-menu{display:flex!important;flex-wrap:wrap}

}
`;
  document.head.appendChild(css);

  const isTouch = () => document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches || innerWidth <= 640;
  if (!document.getElementById('v115btn')) {
    const btn = document.createElement('button');
    btn.id = 'v115btn'; btn.type = 'button'; btn.textContent = 'MENU';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'v115panel');
    btn.setAttribute('aria-label', 'Open controls menu');
    const panel = document.createElement('div');
    panel.id = 'v115panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Controls');
    panel.innerHTML = '<button class="v115x" type="button" aria-label="Close">×</button><h3>CONTROLS</h3><div class="v115body"></div>';
    const place = () => { if (!isTouch()) { btn.style.display = 'none'; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); restore(); return; } btn.style.display = ''; gather(); };
    const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    const open = () => { gather(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); };
    btn.addEventListener('click', e => { e.stopPropagation(); panel.hidden ? open() : close(); });
    panel.querySelector('.v115x').addEventListener('click', e => { e.stopPropagation(); close(); });
    /* close when the player uses a stick, so the menu never sits over movement */
    document.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('.stick')) close(); }, { passive: true });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    const body = panel.querySelector('.v115body');
    /* v118 (P0.3): only gather on touch layouts; remember each widget's original DOM anchor
       so desktop (or a resize back to desktop) gets every widget back where it was. */
    const anchors = new Map();
    const gather = () => {
      if (!isTouch()) return;
      const ids = ['#wlite', '.wchips', '#v66op', '#wxhud', '.wpresence'];
      ids.forEach(sel => {
        const el = document.querySelector(sel);
        if (el && el.closest('#v115panel') !== panel) {
          if (!anchors.has(el) && el.parentNode) { const mk = document.createComment('v115-anchor'); el.parentNode.insertBefore(mk, el); anchors.set(el, mk); }
          body.appendChild(el);
        }
      });
    };
    const restore = () => {
      anchors.forEach((mk, el) => { if (mk.parentNode) { mk.parentNode.insertBefore(el, mk); mk.remove(); } });
      anchors.clear();
      /* widgets swapped in place while inside the menu (e.g. v116 re-creates #wlite) go back to the page */
      body.querySelectorAll('#wlite,.wchips,#v66op,#wxhud,.wpresence').forEach(el => document.body.appendChild(el));
    };
    /* v118: desktop layout for the GRAPHICS switcher — compact, top-left under PLAYLISTS, so it no longer
       covers the operator chip / STOPS along the bottom-left */
    const dcss = document.createElement('style'); dcss.id = 'v118-desk';
    dcss.textContent = `body:not(.touch) #wlite:not(#v115panel #wlite){position:fixed!important;left:.6rem!important;top:3.4rem!important;bottom:auto!important;right:auto!important;
  transform:none!important;max-width:262px!important;z-index:30!important;padding:4px!important}
body:not(.touch) #wlite button[data-gfx]{min-height:28px!important;min-width:0!important;padding:3px 8px!important;font-size:.7rem!important}
body:not(.touch) #wlite .v116tip{display:none}`;
    document.head.appendChild(dcss);
    document.body.append(btn, panel);
    if (!document.getElementById('v188-jump-btn')) {
      const jb = document.createElement('button');
      jb.id = 'v188-jump-btn'; jb.type = 'button'; jb.textContent = 'JUMP';
      jb.setAttribute('aria-label', 'Open Jump Map');
      jb.addEventListener('pointerdown', e => e.stopPropagation());
      jb.addEventListener('click', e => { e.stopPropagation(); if (window.__mapApi && window.__mapApi.openMap) window.__mapApi.openMap(); });
      document.body.appendChild(jb);
    }
    if (!document.getElementById('v188-map-lbl')) {
      const ml = document.createElement('div');
      ml.id = 'v188-map-lbl'; ml.textContent = 'MAP';
      ml.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ml);
    }
    /* v147: always-visible graphics quick chip (shows the current layer, opens the menu on the GRAPHICS block) */
    { const g = document.createElement('button'); g.id = 'v147gfx'; g.type = 'button'; g.setAttribute('aria-label', 'Graphics layers'); g.textContent = 'GFX';
      const sync = () => { const on = document.querySelector('#wlite button[aria-pressed="true"], #v116gfx button[aria-pressed="true"]'); g.textContent = 'GFX · ' + (on ? on.textContent.trim().toUpperCase() : '…'); };
      g.addEventListener('click', e => { e.stopPropagation(); open(); panel.scrollTop = 0; }); document.body.appendChild(g); sync(); setInterval(sync, 1500); }
    place(); gather();
    addEventListener('resize', place);
    addEventListener('ie-input-change', place);
    /* late-created widgets (weather, operator, train, chat) */
    const mo = new MutationObserver(() => { disableV114(); if (!panel.hidden) gather(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(gather, 600); setTimeout(gather, 2000); setTimeout(gather, 5000);
  }

  /* auto-dismiss the welcome control hint so it doesn't linger in the view */
  const auto = (sel, ms) => { const el = document.querySelector(sel); if (!el || !isTouch()) return;
    setTimeout(() => { if (!el || !el.parentNode) return; const b = el.querySelector('button,[class*=x],.wmin'); if (b) b.click(); else el.style.display = 'none'; }, ms); };
  setTimeout(() => auto('.wctl70', 10000), 400);
  /* v118: on phones the globe DEMO notice fades after 12 s (the in-world DEMO DATA sign stays on the globe) */
  setTimeout(() => { const g = document.getElementById('globe-label'); if (g && isTouch()) g.classList.add('v118fade'); }, 12000);

  console.info('[IE] v115 UI: mobile controls collapsed into one menu; centre and sticks clear');
  return { ok: true };
}

/* Near-camera blob: hide the old 800 m neon sky sphere (it tracks the camera) and
   cull / disable digital-rain point sprites that bloom into a dark disc under ACES. */
export function tidyV115Fx(fx, CAM, T) {
  if (window.IE_V115_BLOB === false) return;
  if (fx.skyMesh) { fx.skyMesh.visible = false; }
  if (fx.rain && fx.rain.pts) {
    fx.rain.pts.visible = false; /* neon embers fight the photoreal ground and caused the centre orb */
    if (fx.rain.pts.material) { fx.rain.pts.material.toneMapped = false; fx.rain.pts.material.size = 0.08; }
  }
  if (fx.env && fx.env.state) {
    const E = fx.env.state;
    if (E.lampMat) { E.lampMat.toneMapped = false; E.lampMat.size = Math.min(E.lampMat.size || 2.6, 0.9); E.lampMat.sizeAttenuation = true; }
    if (E.strMat) { E.strMat.toneMapped = false; E.strMat.size = Math.min(E.strMat.size || 0.9, 0.45); E.strMat.sizeAttenuation = true; }
  }
}


/* v195c: one shared rule for every world HUD / prompt / panel / game button (all versions, desktop + mobile, every graphics mode).
   1) No text selection or Android copy menu on hold. Real text inputs, textareas and editable fields stay selectable.
   2) On touch, any visible fixed control that overlaps the MOVE / LOOK joysticks is lifted above them, using the sticks' real rectangles. */
(() => {
  if (window.__ieV195cUI) return; window.__ieV195cUI = true;
  const EDIT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select,[contenteditable=""],[contenteditable="true"]';
  const CTL = 'button,[role=button],a,.stick,.v195-row,#v195-hud,#v195-prompt';
  const st = document.createElement('style'); st.id = 'v195c-ui';
  st.textContent = CTL.split(',').map(s => s + ':not(' + EDIT + ')').join(',') + '{user-select:none!important;-webkit-user-select:none!important;-webkit-touch-callout:none!important}'
    + 'button,[role=button],.stick{-webkit-tap-highlight-color:transparent}'
    + '#v195-hud,#v195-hud *,#v195-prompt{touch-action:none!important}'
    + '#v195-hud .v195-row{flex-wrap:nowrap!important;max-width:96vw}'
    + '#v195-hud .v195-row button{white-space:nowrap;padding-left:10px;padding-right:10px}'
    + '@media (max-width:430px){#v195-hud .v195-row button{font-size:14px;padding-left:8px;padding-right:8px;min-width:44px}}'
    + EDIT + '{user-select:text!important;-webkit-user-select:text!important;-webkit-touch-callout:default!important}';
  document.head.appendChild(st);
  const isEdit = t => t && t.closest && t.closest(EDIT);
  const isCtl = t => t && t.closest && t.closest(CTL);
  for (const ev of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(ev, e => { if (!isEdit(e.target) && isCtl(e.target)) e.preventDefault(); }, true);

  const moved = new Map();
  const vis = el => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity !== 0 && el.getClientRects().length > 0; };
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  function layout() {
    if (!document.body.classList.contains('touch')) return;
    const sticks = [...document.querySelectorAll('.stick')].filter(vis).map(s => s.getBoundingClientRect());
    const restore = (el, o) => { el.style.transform = o.t; el.style.translate = o.tr; };
    for (const [el, o] of moved) { if (!sticks.length || !vis(el)) { restore(el, o); moved.delete(el); } }
    if (!sticks.length) return;
    const stickTop = Math.min(...sticks.map(r => r.top));
    const els = new Set();
    document.querySelectorAll('button,[role=button],a[href],[id$="prompt"],[id$="hud"],[id$="act"],[id$="bar"]').forEach(el => {
      if (el.closest('.stick') || isEdit(el)) return;
      let f = el;
      while (f && f !== document.body) { if (getComputedStyle(f).position === 'fixed') break; f = f.parentElement; }
      if (!f || f === document.body || f.closest('.wmap,.wwel')) return;
      els.add(f);
    });
    for (const el of els) {
      if (!vis(el)) continue;
      const o = moved.get(el);
      if (o) restore(el, o);
      const r = el.getBoundingClientRect();
      if ((r.width >= innerWidth * 0.98 && r.height >= innerHeight * 0.98) || !sticks.some(s => hit(r, s))) { if (o) moved.delete(el); continue; }
      const dy = Math.ceil(r.bottom - stickTop + 10);
      if (dy <= 0) { if (o) moved.delete(el); continue; }
      moved.set(el, o || { t: el.style.transform, tr: el.style.translate });
      el.style.translate = '0 ' + (-dy) + 'px';
    }
  }
  setInterval(layout, 350);
  addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300));
})();
