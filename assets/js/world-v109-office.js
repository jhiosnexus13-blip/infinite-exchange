import { buildCyberOffice } from './world-v189-cyber-office.js?v=193';
import { clampToUnion, stepClampToUnion } from './world-v191-hq-wings.js?v=193';
/* JHIOS world v117 — SECRET UNDERGROUND JHIOS OFFICE (password-gated enterable).
   Neon synthwave trading-city: each bot is a tower with a beam + floating card,
   a central Mainframe dome shows fleet totals (demo values), a timeline strip
   runs around the arena curb. Purple / magenta grid, skyline backdrop, neon-green
   terminal accents. Gate: IE_V109_OFFICE=false disables. Password: window.IE_OFFICE_PASS
   (default below). Lean: MeshBasic + additive beams, instanced skyline, shared
   geometry, no point lights. Phones get the same layout with fewer instances. */
export function initV109Office({ T, S, LITE, warp, fx, P, CL, CAM }) {
  const info = { ready: false, rooms: [], inside: null, unlocked: false, plan: 'v117-trading-city' };
  window.__jhiosOffice = info;
  if (window.IE_V109_OFFICE === false) { info.off = true; info.ready = true; return { info, update() {} }; }

  const PASS = String(window.IE_OFFICE_PASS || 'JHIOS-MAINFRAME'); // Joseph can override via window.IE_OFFICE_PASS
  const FY = -220, OX = -1340, OZ = -4600, W = window.IE_V143 === false ? 40 : 48, D = window.IE_V143 === false ? 32 : 40, H = 24; /* v143: wider + deeper so the aisles are less cramped */
  const grp = new T.Group(); grp.name = 'v109-office'; S.add(grp);
  const MC = new Map();
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o))); return MC.get(k); };
  const BOX = new T.BoxGeometry(1, 1, 1);
  const CYL = new T.CylinderGeometry(1, 1, 1, 12);
  const SPH = new T.SphereGeometry(1, 16, 12);
  const add = (g, geo, mtl, x, y, z, sx, sy, sz) => {
    const m = new T.Mesh(geo, typeof mtl === 'number' ? mat(mtl) : mtl);
    m.position.set(x, y, z);
    if (sx != null) m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
    g.add(m);
    return m;
  };

  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const k = c.getContext('2d'); draw(k, c, w, h);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.needsUpdate = true;
    return { canvas: c, ctx: k, tex: tx };
  }
  function termBoard(g, lines, w, h, x, y, z, ry, opts = {}) {
    const { canvas: c, ctx: k, tex: tx } = canvasTex(opts.cw || 768, opts.ch || Math.max(128, Math.round((opts.cw || 768) * h / w)), (k, c) => {
      k.fillStyle = opts.bg || '#070614'; k.fillRect(0, 0, c.width, c.height);
      k.strokeStyle = opts.border || '#3dff9a'; k.lineWidth = 4; k.strokeRect(3, 3, c.width - 6, c.height - 6);
      k.fillStyle = 'rgba(61,255,154,0.04)'; for (let yy = 0; yy < c.height; yy += 4) k.fillRect(0, yy, c.width, 1);
    });
    const paint = (rows) => {
      k.fillStyle = opts.bg || '#070614'; k.fillRect(0, 0, c.width, c.height);
      k.strokeStyle = opts.border || '#3dff9a'; k.lineWidth = 4; k.strokeRect(3, 3, c.width - 6, c.height - 6);
      k.fillStyle = 'rgba(61,255,154,0.045)'; for (let yy = 0; yy < c.height; yy += 4) k.fillRect(0, yy, c.width, 1);
      k.textAlign = 'left'; k.textBaseline = 'top';
      const pad = opts.pad || 18; let yy = pad;
      for (const row of rows) {
        const col = row.c || opts.fg || '#3dff9a'; const sz = row.s || opts.s || 28;
        k.fillStyle = col; k.font = `${row.b ? 'bold ' : ''}${sz}px ui-monospace,monospace`;
        k.fillText(String(row.t || row), pad + (row.x || 0), yy); yy += sz + (row.gap || 8);
        if (yy > c.height - pad) break;
      }
      tx.needsUpdate = true;
    };
    paint(lines);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, fog: false, transparent: !!opts.transparent, opacity: opts.opacity || 1 }));
    m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
    return { mesh: m, canvas: c, ctx: k, tex: tx, paint, w, h, opts };
  }

  const g = new T.Group(); g.name = 'v109-office-room'; g.position.set(OX, FY, OZ); g.visible = false; grp.add(g);

  /* v189: cyber-robotic JHIOS HQ interior replaces the v117 synthwave trading-city arena. */
  let cyber = null;
  try { cyber = buildCyberOffice({ T, g, LITE, P, OX, OZ, FY, W, D, info, CL, CAM }); }
  catch (e) { console.warn('[IE] v189 cyber office failed', e); }

  /* ---------- surface hatch (unchanged world spot) ---------- */
  const hatchE = -70, hatchN = -430;
  const hp = warp(hatchE, hatchN);
  const hatch = new T.Group(); hatch.position.set(hp.x, 0, hp.z); S.add(hatch);
  add(hatch, BOX, 0x1a1a1a, 0, 0.08, 0, 2.4, 0.15, 2.4);
  add(hatch, BOX, 0x3dff9a, 0, 0.16, 0, 2.0, 0.04, 2.0);
  termBoard(hatch, [{ t: 'JHIOS OFFICE ↓', s: 28, b: 1 }, { t: 'PASSWORD', s: 18, c: '#ffcc4a' }], 2.2, 0.85, 0, 1.45, 0, 0, { cw: 512, ch: 200 });

  let cur = null, busy = 0, exitT = 0;
  try { info.unlocked = sessionStorage.getItem('ie_office_ok') === '1'; } catch (_) {}

  const fadeOn = () => { const f = fx.bm && fx.bm.fade; if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } };
  (window.__groundParts = window.__groundParts || []).unshift((x, z) => cur ? FY : null);

  /* password modal (DOM — lean, starts hidden) */
  let modal = document.getElementById('v109pass');
  if (!modal) {
    modal = document.createElement('div'); modal.id = 'v109pass'; modal.hidden = true;
    modal.style.cssText = 'position:fixed;inset:0;z-index:200;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);font-family:ui-monospace,monospace';
    modal.innerHTML = `<form style="background:#020806;border:2px solid #3dff9a;border-radius:10px;padding:18px 20px;min-width:280px;max-width:92vw;box-shadow:0 0 24px rgba(61,255,154,.25)">
      <div style="color:#3dff9a;font-weight:700;margin-bottom:8px">JHIOS OFFICE // AUTH</div>
      <div style="color:#7fe9ff;font-size:12px;margin-bottom:12px">Authorized agents only. Visitors stay locked out.</div>
      <input name="pw" type="password" autocomplete="off" placeholder="password" style="width:100%;box-sizing:border-box;padding:10px;background:#000;border:1px solid #3dff9a;color:#3dff9a;border-radius:6px;font:15px monospace" />
      <div class="err" style="color:#ff6a6a;font-size:12px;min-height:16px;margin-top:6px"></div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button type="submit" style="flex:1;padding:10px;background:#06140c;color:#3dff9a;border:1px solid #3dff9a;border-radius:6px;font-weight:700;cursor:pointer">ENTER</button>
        <button type="button" data-x style="padding:10px 14px;background:#100808;color:#ccc;border:1px solid #445;border-radius:6px;cursor:pointer">✕</button>
      </div>
    </form>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) hidePass(); });
    modal.querySelector('[data-x]').onclick = () => hidePass();
    modal.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const v = modal.querySelector('[name=pw]').value;
      if (v === PASS) { info.unlocked = true; try { sessionStorage.setItem('ie_office_ok', '1'); sessionStorage.setItem('ie_office_role', 'operator'); } catch (_) {} hidePass(); enter(true); }
      else { modal.querySelector('.err').textContent = 'ACCESS DENIED'; modal.querySelector('[name=pw]').value = ''; }
    };
  }
  function showPass() { modal.hidden = false; modal.style.display = 'flex'; const inp = modal.querySelector('[name=pw]'); inp.value = ''; modal.querySelector('.err').textContent = ''; setTimeout(() => inp.focus(), 50); }
  function hidePass() { modal.hidden = true; modal.style.display = 'none'; }

  let btn = document.getElementById('v109office');
  if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.id = 'v109office'; document.body.appendChild(btn); }
  btn.style.cssText = 'position:fixed;left:50%;bottom:34%;transform:translateX(-50%);z-index:142;display:none;padding:12px 20px;font:bold 15px ui-monospace,monospace;background:#07020a;color:#3dff9a;border:2px solid #3dff9a;border-radius:8px;cursor:pointer';
  let act = null; const fire = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (act) act(); };
  btn.onclick = fire; // Touch synthesises click; avoid a second touchend activation.
  /* v143: Enter / F work like the other enterables (was click / tap only) */
  addEventListener('keydown', e => { if (window.IE_V143 === false || btn.style.display !== 'block' || !act || e.repeat) return; if (e.code !== 'Enter' && e.code !== 'NumpadEnter' && e.code !== 'KeyF') return; const a = document.activeElement; if (a && /INPUT|TEXTAREA|BUTTON/.test(a.tagName)) return; if (modal && !modal.hidden) return; e.preventDefault(); fire(); });
  const show = (txt, fn) => { act = fn; btn.textContent = txt; btn.style.display = 'block'; };

  /* spawn on the south apron, looking north into the arena (yaw=PI → +Z) */
  const spawnX = OX, spawnZ = OZ - 7.4, spawnYaw = Math.PI; /* v189: inside the Cyber Lounge apron, clear of the exit pad prompt */
  function enter(authed) {
    if (!authed && !info.unlocked) { showPass(); return; }
    if (cur || busy) return; busy = 1; fadeOn(); info.enters = (info.enters || 0) + 1;
    setTimeout(() => { cur = true; info.inside = 'jhios-office'; g.visible = true;
      fx.clear = fx.clear || []; const clr = [OX, OZ, 70]; fx.clear.push(clr); enter._clr = clr;
      P.pos.set(spawnX, FY + 1.7, spawnZ); P.yaw = spawnYaw; P.pitch = 0.08; fx.cullT = 0; busy = 0; }, 180);
  }
  function exit() {
    if (!cur || busy) return; busy = 1; fadeOn(); info.exits = (info.exits || 0) + 1;
    setTimeout(() => { cur = null; info.inside = null; g.visible = false;
      if (fx.clear && enter._clr) { const i = fx.clear.indexOf(enter._clr); if (i >= 0) fx.clear.splice(i, 1); }
      P.pos.set(hp.x, 1.7, hp.z + 4); P.yaw = 0; P.pitch = 0.05; fx.cullT = 0; busy = 0; exitT = performance.now(); btn.style.display = 'none'; }, 180);
  }
  function clearRoomState() {
    if (!cur) return false; cur = null; info.inside = null; g.visible = false; hidePass();
    if (fx.clear && enter._clr) { const i = fx.clear.indexOf(enter._clr); if (i >= 0) fx.clear.splice(i, 1); }
    btn.style.display = 'none'; busy = 0; exitT = performance.now(); fx.cullT = 0; return true;
  }
  const prevClear = fx.clearRoomState;
  fx.clearRoomState = () => { const a = clearRoomState(); const b = prevClear ? prevClear() : false; return a || b; };

  if (cyber) cyber.setExit(() => exit());
  if (cyber && info.v189crow) info.v189crow.setHatch(hp.x, hp.z);
  info.plan = cyber ? 'v189-cyber-hq' : info.plan;
  /* v189: ?office=1 deep link. Preview deploys + localhost land inside the Cyber Lounge; the live site only warps to the hatch and uses the normal gate. */
  /* v189d: ?invite=office guest link — always go to the hatch and use the normal password gate (never auto-enters, on any host). */
  if (/[?&]invite=office(&|$)/.test(location.search)) {
    let it = 0;
    const goInv = () => {
      if (!window.__worldReady && it++ < 120) { setTimeout(goInv, 250); return; }
      setTimeout(() => {
        info.deepLink = 'invite-hatch';
        P.pos.set(hp.x, 1.7, hp.z + 3.2); P.yaw = 0; P.pitch = 0.05;
        /* v189e: the welcome guide (z-index 2000) covers the password prompt (200); wait until the guide is closed. */
        const prompt = () => { if (!info.unlocked) showPass(); else enter(false); };
        const welOpen = () => { const w = document.querySelector('.wwel:not(#whelp-box)'); return !!((w && !w.hidden) || window.__welcomeOpen); };
        if (!welOpen()) prompt(); else { const iv = setInterval(() => { if (!welOpen()) { clearInterval(iv); setTimeout(prompt, 150); } }, 250); }
      }, 600);
    };
    setTimeout(goInv, 300);
  } else
  if (/[?&]office=1(&|$)/.test(location.search)) {
    const host = location.hostname;
    const previewHost = host.startsWith('deploy-preview-') || host === 'localhost' || host === '127.0.0.1';
    let tries = 0;
    const go = () => {
      if (!window.__worldReady && tries++ < 120) { setTimeout(go, 250); return; }
      setTimeout(() => {
        if (previewHost) {
          info.deepLink = 'preview-enter';
          try { sessionStorage.setItem('ie_office_role', /[?&]guest=1(&|$)/.test(location.search) ? 'guest' : 'operator'); } catch (_) {}
          enter(true);
        }
        else {
          info.deepLink = 'live-hatch';
          P.pos.set(hp.x, 1.7, hp.z + 3.2); P.yaw = 0; P.pitch = 0.05;
          if (!info.unlocked) showPass();
        }
      }, 600);
    };
    setTimeout(go, 300);
  }
  info.rooms.push('jhios-office'); info.ready = true; fx.v109oInfo = info;
  console.info('[IE] v117 underground office ready (trading-city, password-gated)', { hatch: [hatchE, hatchN] });

  let prevLx = null, prevLz = null, skyHidden = false;
  function syncSky(hide) {
    if (hide === skyHidden) return;
    skyHidden = hide;
    const sd = S && S.getObjectByName && S.getObjectByName('v188-hdri-sky');
    if (sd) sd.visible = !hide;
  }
  function update(t) {
    if (cyber) { try { cyber.update(t, !!cur); } catch (e) { console.warn('[IE] v189 update', e); cyber = null; } }
    if (cur && info.crowFly) { syncSky(false); prevLx = prevLz = null; btn.style.display = 'none'; return; } /* v189c: crow flight owns the camera */
    if (cur) {
      syncSky(true);
      const lx = P.pos.x - OX, lz = P.pos.z - OZ;
      const halfX = W / 2 - 0.7, halfZ = D / 2 - 0.7;
      const held = prevLx != null ? stepClampToUnion(prevLx, prevLz, lx, lz, (cyber && cyber.rects) || [], halfX, halfZ) : clampToUnion(lx, lz, (cyber && cyber.rects) || [], halfX, halfZ);
      prevLx = held.x; prevLz = held.z;
      P.pos.x = OX + held.x;
      P.pos.z = OZ + held.z;
      if (P.pos.y < FY + 1) P.pos.y = FY + 1.7;
      const nearExit = Math.hypot(P.pos.x - OX, P.pos.z - (OZ - 12.4)) < 3.6;
      if (nearExit) show('EXIT OFFICE — tap / Enter / F', exit); else btn.style.display = 'none';
      return;
    }
    syncSky(false); prevLx = prevLz = null;
    if (performance.now() - exitT < 1000) { btn.style.display = 'none'; return; }
    if (fx.v87Info && fx.v87Info.inside) { btn.style.display = 'none'; return; }
    const near = Math.hypot(P.pos.x - hp.x, P.pos.z - hp.z) < 4.5 && P.pos.y < 8;
    if (near) show(info.unlocked ? 'ENTER JHIOS OFFICE ↓ — tap / Enter / F' : 'JHIOS OFFICE ↓ — PASSWORD', () => enter(false));
    else btn.style.display = 'none';
  }
  return { info, update, enter, exit, clearRoomState };
}
