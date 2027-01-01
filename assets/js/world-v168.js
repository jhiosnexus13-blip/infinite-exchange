/* v168: Manhunt, played like Scram (hunters, runners, head start, delayed pings, tag up close).
   If other visitors are here they are asked. If nobody joins, you play the bots.
   IE_V168=false removes it. No payment. The real app's fee is not part of this. */
export function initV168({ T, S, warp, fx, P }) {
  const info = { state: 'off' }; window.__fx168 = info;
  if (window.IE_V168 === false) { info.off = true; return { info, update() {} }; }
  const gAt = (x, z) => { for (const f of window.__groundParts || []) { const v = f(x, z, 2); if (v != null) return v; } return 0; };
  const player = () => P || (window.__world && window.__world.player);
  const enOf = p => [p.pos.x, -p.pos.z];
  const ZONE = { e0: -1700, e1: 280, n0: -3900, n1: 3400 };
  const inside = (e, n) => e >= ZONE.e0 && e <= ZONE.e1 && n >= ZONE.n0 && n <= ZONE.n1;
  const HEAD = 60, PING = 90, ROUND = 8 * 60, TAG = 2.4;
  let game = null, invite = null, inviteMode = 'classic', inviteT0 = 0;

  const css = document.createElement('style');
  css.textContent = '.mh-btn{position:fixed;z-index:30;left:calc(.6rem + env(safe-area-inset-left));bottom:calc(64px + 1rem);min-height:44px;min-width:44px;padding:10px 14px;font:700 13px ui-monospace,monospace;color:#ffe9a8;background:#0b0e12;border:1px solid #ffcc66;border-radius:8px;cursor:pointer}.mh-card{position:fixed;z-index:31;left:50%;top:18%;transform:translateX(-50%);width:min(420px,92vw);background:rgba(8,10,14,.94);color:#f4efe4;border:1px solid #ffcc66;border-radius:12px;padding:14px 16px;font:14px/1.45 Georgia,serif}.mh-card button{margin:6px 6px 0 0;padding:8px 12px;font:700 13px ui-monospace,monospace;background:#14181c;color:#ffe9a8;border:1px solid #ffcc66;border-radius:6px;cursor:pointer}.mh-hud{position:fixed;z-index:30;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);padding:6px 12px;background:rgba(8,10,14,.88);color:#ffe9a8;border:1px solid #ffcc66;border-radius:8px;font:600 13px ui-monospace,monospace}';
  document.head.appendChild(css);
  const grp = new T.Group(); grp.name = 'v168-manhunt'; S.add(grp);
  const MUSTER = { e: -640, n: 610 };
  const person = color => {
    const g = new T.Group();
    const mat = new T.MeshStandardMaterial({ color, roughness: 0.78 });
    const limb = (geo, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
    limb(new T.CylinderGeometry(0.16, 0.18, 0.62, 8), 0, 1.15, 0);
    limb(new T.SphereGeometry(0.13, 8, 6), 0, 1.58, 0);
    const leg = new T.CylinderGeometry(0.07, 0.06, 0.72, 6);
    g.userData.legs = [limb(leg, -0.08, 0.36, 0), limb(leg, 0.08, 0.36, 0)];
    const arm = new T.CylinderGeometry(0.045, 0.04, 0.52, 6);
    g.userData.arms = [limb(arm, -0.26, 1.12, 0), limb(arm, 0.26, 1.12, 0)];
    return g;
  };
  const placePerson = (mesh, e, n) => { const [x, z] = [e, -n]; mesh.position.set(x, gAt(x, z), z); };
  /* the game lives in the Market Place, not only on a button */
  const stand = person(0x1a1a1a); placePerson(stand, MUSTER.e, MUSTER.n); grp.add(stand);
  const boardC = document.createElement('canvas'); boardC.width = 512; boardC.height = 320;
  const bg = boardC.getContext('2d'); bg.fillStyle = '#1a120c'; bg.fillRect(0, 0, 512, 320);
  bg.strokeStyle = '#ffcc66'; bg.lineWidth = 10; bg.strokeRect(12, 12, 488, 296);
  bg.fillStyle = '#ffe9a8'; bg.textAlign = 'center'; bg.font = 'bold 64px Georgia,serif'; bg.fillText('MANHUNT', 256, 78);
  bg.font = '28px Georgia,serif'; bg.fillStyle = '#f4efe4';
  ['The whole town is the zone.', 'Runners hide. Hunters get a ping', 'of where they were, not where', 'they are. Walk up and press F.'].forEach((l, i) => bg.fillText(l, 256, 140 + i * 38));
  const btex = new T.CanvasTexture(boardC); btex.colorSpace = T.SRGBColorSpace;
  const board = new T.Mesh(new T.PlaneGeometry(2.4, 1.5), new T.MeshBasicMaterial({ map: btex, side: T.DoubleSide }));
  { const [x, z] = [MUSTER.e, -MUSTER.n]; board.position.set(x, gAt(x, z) + 1.7, z + 1.2); }
  grp.add(board);
  const edge = new T.Mesh(new T.PlaneGeometry(16, 0.8), new T.MeshBasicMaterial({ color: 0xffcc66, transparent: true, opacity: 0.85, side: T.DoubleSide }));
  edge.rotation.x = -Math.PI / 2; edge.visible = false; grp.add(edge);
  const prompt = document.createElement('div'); prompt.className = 'mh-hud'; prompt.hidden = true; prompt.textContent = 'F  ·  start Manhunt';
  prompt.style.top = 'auto'; prompt.style.bottom = 'calc(72px + env(safe-area-inset-bottom))'; document.body.appendChild(prompt);
  const open = document.createElement('button'); open.className = 'mh-btn'; open.type = 'button'; open.textContent = 'MANHUNT';
  document.body.appendChild(open);
  const card = document.createElement('div'); card.className = 'mh-card'; card.hidden = true;
  const hud = document.createElement('div'); hud.className = 'mh-hud'; hud.hidden = true;
  document.body.append(card, hud);

  function show(html, buttons) {
    card.hidden = false; card.innerHTML = html;
    for (const [label, fn] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; card.appendChild(b); }
  }
  function hideCard() { card.hidden = true; card.innerHTML = ''; }

  open.onclick = () => {
    if (game) { show('<b>Manhunt is on.</b><p>You are a ' + game.me + '.</p>', [['Leave', stop], ['Close', hideCard]]); return; }
    show('<b>Manhunt</b><p>Same idea as Scram. Runners get a minute to hide. Every 90 seconds the hunters see where each runner was, not where they are. A tag is getting within a couple of metres. Hunters win if everyone is caught. Runners win if anyone is still free after 8 minutes.</p><p>Anyone else here is asked. If nobody joins, you play bots.</p>', [
      ['Host · Classic', () => host('classic')],
      ['Host · Infection', () => host('infection')],
      ['Close', hideCard]
    ]);
  };

  function code() { return Math.random().toString(36).slice(2, 4); }
  /* v187: round start as seconds mod 1000, base36, 2 chars, so joiners share the host clock */
  // Presence includes role, mode and shared clock suffix; compare the round and role,
  // not the whole string (which is longer than the original v168 tag).
  const taggedRole = (v, id, role) => typeof v.g === 'string' && v.g.startsWith('M' + id + role);
  const stamp = t0 => Math.round(((performance.timeOrigin || Date.now() - performance.now()) + t0) / 1000 % 1000).toString(36).padStart(2, '0');
  const unstamp = (s2, t0) => { const v = parseInt(s2, 36); if (!(v >= 0)) return t0; const nowS = ((performance.timeOrigin || Date.now() - performance.now()) + performance.now()) / 1000; let d = (nowS % 1000) - v; if (d < -500) d += 1000; if (d > 500) d -= 1000; return performance.now() - Math.max(0, d) * 1000; };
  function host(mode) {
    hideCard();
    show('<b>Your role</b>', [
      ['Hunter', () => begin({ mode, role: 'H', host: true })],
      ['Runner', () => begin({ mode, role: 'R', host: true })],
      ['Random', () => begin({ mode, role: Math.random() < 0.3 ? 'H' : 'R', host: true })]
    ]);
  }
  function begin(opt) {
    hideCard();
    const id = code();
    const bots = [];
    if (opt.host) {
    const p = player();
    const [e0, n0] = p ? enOf(p) : [0, 500];
    const mk = (role, e, n, col) => {
      const mesh = person(col); placePerson(mesh, e, n); grp.add(mesh);
      return { role, e, n, mesh, out: false, ping: null, goal: null };
    };
    /* fill so a solo player still has a hunt: one hunter side, three runner side, counting the player */
    const wantH = 1, wantR = 3;
    let h = opt.role === 'H' ? 1 : 0, r = opt.role === 'R' ? 1 : 0;
    while (h < wantH) { bots.push(mk('H', e0 + 8, n0, 0xc8102e)); h++; }
    while (r < wantR) { bots.push(mk('R', e0 + (r + 1) * 14, n0 + 10, 0x3a7d32)); r++; }
    }
    game = { id, mode: opt.mode, me: opt.role, host: !!opt.host, t0: performance.now(), bots, outSince: 0, pingAt: HEAD, over: false, log: [] };
    game.tag = () => 'M' + game.id + game.me + (game.mode === 'infection' ? 'I' : 'C') + stamp(game.t0);
    window.__mhG = game.tag(); window.__mhBlind = blind;
    info.state = opt.role; info.mode = opt.mode;
  }
  function stop() {
    if (game) for (const b of game.bots) b.mesh.removeFromParent();
    clearRings(); edge.visible = false; game = null; window.__mhG = ''; window.__mhBlind = null; hud.hidden = true; hideCard(); info.state = 'off';
  }

  const blind = v => {
    if (!game || game.over) return false;
    const g = v.g || '';
    if (!g.startsWith('M' + game.id)) return false;
    const role = g.slice(3, 4);
    if (game.me === 'R' && role === 'H') return true;
    if (game.me === 'H' && role === 'R') return true;
    return false;
  };

  function tagRunner(who) {
    if (game.mode === 'infection') who.role = 'H'; else who.out = true;
  }

  function end(text) {
    game.over = true; clearRings(); edge.visible = false; window.__mhG = ''; hud.hidden = true;
    show('<b>' + text + '</b>', [['Done', stop]]);
    info.state = 'over';
  }

  const rings = [];
  function clearRings() {
    for (const r of rings) { r.removeFromParent(); r.geometry.dispose(); r.material.dispose(); } rings.length = 0;
  }
  function ping() {
    clearRings();
    if (game.me !== 'H') return;
    const mark = (e, n) => {
      const ring = new T.Mesh(new T.RingGeometry(1.2, 1.7, 16), new T.MeshBasicMaterial({ color: 0xf2c14e, side: T.DoubleSide }));
      const [x, z] = [e, -n]; ring.position.set(x, gAt(x, z) + 0.2, z); ring.rotation.x = -Math.PI / 2; S.add(ring); rings.push(ring);
    };
    for (const b of game.bots) if (b.role === 'R' && !b.out) mark(b.e, b.n);
    const oth = (fx.presence && fx.presence.others) || new Map();
    for (const v of oth.values()) if ((v.g || '').startsWith('M' + game.id) && v.g.slice(3, 4) === 'R') mark(v.x, -v.z);
  }

  function othersIn() {
    const oth = (fx.presence && fx.presence.others) || new Map();
    const list = [];
    for (const v of oth.values()) if ((v.g || '').startsWith('M')) list.push(v);
    return list;
  }

  function roadPts() {
    if (info._roads) return info._roads;
    const D = fx.v121Data; if (!D || !D.roads) return null;
    const pts = [];
    for (const row of D.roads) { if (row[0] < 1) continue; const f = row[4]; for (let i = 0; i < f.length; i += 10) pts.push([f[i], f[i + 1]]); }
    info._roads = pts; return pts;
  }
  function roadStep(e, n, te, tn, away) {
    const pts = roadPts(); if (!pts || !pts.length) return [e + Math.max(-30, Math.min(30, te - e)), n + Math.max(-30, Math.min(30, tn - n))];
    let best = null, score = -1e18;
    for (let k = 0; k < 48; k++) {
      const p = pts[(Math.random() * pts.length) | 0];
      const d = Math.hypot(p[0] - e, p[1] - n); if (d < 18 || d > 70) continue;
      const toward = -Math.hypot(p[0] - te, p[1] - tn);
      const from = away ? Math.hypot(p[0] - away[0], p[1] - away[1]) : 0;
      const s = toward * 0.15 + from + d * 0.02;
      if (s > score) { score = s; best = p; }
    }
    return best || [te, tn];
  }
  addEventListener('keydown', ev => {
    if (ev.code !== 'KeyF' || window.__ieInside || game) return;
    const p = player(); if (!p) return;
    const [e, n] = enOf(p);
    if (Math.hypot(e - MUSTER.e, n - MUSTER.n) > 4) return;
    ev.preventDefault(); open.click();
  }, true);

  return { info, update(t, dt) {
    const p = player();
    if (p && window.__rideStops && !window.__rideStops.some(s => s.k === 'manhunt')) {
      info.listed = true;
      window.__rideStops.push({ k: 'manhunt', name: 'Manhunt · Market Place  (then press F)', go() {
        const q = player(); if (!q) return; q.pos.set(MUSTER.e, gAt(MUSTER.e, -MUSTER.n) + 1.7, -MUSTER.n + 3); q.yaw = Math.PI; if (fx) fx.cullT = 0;
      } });
    }
    if (p && !game) {
      const [pe, pn] = enOf(p);
      prompt.hidden = Math.hypot(pe - MUSTER.e, pn - MUSTER.n) > 4;
    } else prompt.hidden = true;
    if (!game && p) {
      const openInvite = othersIn().find(v => (v.g || '').length >= 4);
      if (!openInvite) invite = null;
      if (openInvite && invite !== openInvite.g.slice(0, 3)) {
        invite = openInvite.g.slice(0, 3);
        inviteMode = openInvite.g[4] === 'I' ? 'infection' : 'classic'; inviteT0 = openInvite.g.length >= 7 ? unstamp(openInvite.g.slice(5, 7), performance.now()) : performance.now(); /* v187 */
        show('<b>Manhunt</b><p>Someone here is hosting a round across the town. Join, or leave it.</p>', [
          ['Join as hunter', () => { begin({ mode: inviteMode, role: 'H', host: false }); game.id = invite.slice(1); game.t0 = inviteT0; window.__mhG = game.tag(); }],
          ['Join as runner', () => { begin({ mode: inviteMode, role: 'R', host: false }); game.id = invite.slice(1); game.t0 = inviteT0; window.__mhG = game.tag(); }],
          ['Not this time', hideCard]
        ]);
      }
      return;
    }
    if (!game || !p || game.over) return;
    const elapsed = (performance.now() - game.t0) / 1000;
    const [e, n] = enOf(p);
    if (game.host && game.bots.length && (game.humanR || game.humanH)) { /* v187: a joining person replaces a bot of the same role; the other side keeps its bots */
      for (const b of game.bots) { if (b.replaced) continue; if ((b.role === 'R' && game.humanR > 0) || (b.role === 'H' && game.humanH > 0)) { b.replaced = true; b.out = true; b.mesh.removeFromParent(); if (b.role === 'R') game.humanR--; else game.humanH--; } }
      game.bots = game.bots.filter(b => !b.replaced); info.bots = 'people joined, same-role bots stood down'; }
    if (game.lockE == null) { game.lockE = e; game.lockN = n; }
    if (game.me === 'H' && elapsed < HEAD) {
      if (Math.hypot(e - game.lockE, n - game.lockN) > 12) { p.pos.x = game.lockE; p.pos.z = -game.lockN; }
    }
    if (!inside(e, n)) game.outSince += dt; else game.outSince = 0;
    if (game.me === 'R' && game.outSince > 120) { game.me = game.mode === 'infection' ? 'H' : 'O'; window.__mhG = game.tag(); }

    for (const b of game.bots) {
      if (b.out) { b.mesh.visible = game.me !== 'R'; continue; }
      const hide = (game.me === 'R' && b.role === 'H') || (game.me === 'H' && b.role === 'R');
      b.mesh.visible = !hide;
      if (!(b.role === 'H' && elapsed < HEAD)) {
        if (!b.goal || Math.hypot(b.goal[0] - b.e, b.goal[1] - b.n) < 4) {
          if (b.role === 'H' && elapsed > HEAD) {
            const marked = game.bots.find(x => x.role === 'R' && x.ping);
            const target = marked ? marked.ping : [b.e + 30, b.n];
            b.goal = roadStep(b.e, b.n, target[0], target[1], null);
          } else b.goal = roadStep(b.e, b.n, b.e + 40, b.n + 40, game.me === 'H' ? [e, n] : null);
        }
        const de = b.goal[0] - b.e, dn = b.goal[1] - b.n, L = Math.hypot(de, dn) || 1;
        const spd = b.role === 'H' ? 2.3 : 1.6;
        b.e += de / L * spd * dt; b.n += dn / L * spd * dt;
        b.e = Math.max(ZONE.e0 + 8, Math.min(ZONE.e1 - 8, b.e));
        b.n = Math.max(ZONE.n0 + 8, Math.min(ZONE.n1 - 8, b.n));
        b.mesh.rotation.y = Math.atan2(de, -dn);
        const swing = Math.sin(t * spd * 3) * 0.4;
        if (b.mesh.userData.legs) { b.mesh.userData.legs[0].rotation.x = swing; b.mesh.userData.legs[1].rotation.x = -swing; }
        if (b.mesh.userData.arms) { b.mesh.userData.arms[0].rotation.x = -swing; b.mesh.userData.arms[1].rotation.x = swing; }
      }
      placePerson(b.mesh, b.e, b.n);
      if (elapsed > HEAD && game.me === 'H' && b.role === 'R' && Math.hypot(e - b.e, n - b.n) < TAG) tagRunner(b);
      if (elapsed > HEAD && game.me === 'R' && b.role === 'H' && Math.hypot(e - b.e, n - b.n) < TAG) {
        game.me = game.mode === 'infection' ? 'H' : 'O'; window.__mhG = game.tag();
      }
    }
    /* the zone edge only shows when you are standing on it */
    let edgeD = 1e9, side = 0, at = 0;
    const ds = [[e - ZONE.e0, 0, n], [ZONE.e1 - e, 1, n], [n - ZONE.n0, 2, e], [ZONE.n1 - n, 3, e]];
    for (const [d, s] of ds) if (d < edgeD) { edgeD = d; side = s; at = ds[s][2]; }
    if (edgeD < 28) {
      edge.visible = true;
      const ee = side === 0 ? ZONE.e0 : side === 1 ? ZONE.e1 : at;
      const nn = side >= 2 ? (side === 2 ? ZONE.n0 : ZONE.n1) : at;
      const [x, z] = [ee, -nn]; edge.position.set(x, gAt(x, z) + 0.08, z); edge.rotation.set(-Math.PI / 2, side < 2 ? Math.PI / 2 : 0, 0);
    } else edge.visible = false;
    if (elapsed > HEAD && game.me === 'R') {
      const oth = (fx.presence && fx.presence.others) || new Map();
      for (const v of oth.values()) if (taggedRole(v, game.id, 'H') && Math.hypot(e - v.x, n + v.z) < TAG) {
        game.me = game.mode === 'infection' ? 'H' : 'O'; window.__mhG = game.tag();
      }
    }
    if (elapsed >= game.pingAt) { for (const b of game.bots) if (b.role === 'R') b.ping = [b.e, b.n]; ping(); game.pingAt += PING; }

    let humanR = 0, humanH = 0; { const oth = (fx.presence && fx.presence.others) || new Map(); for (const v of oth.values()) { const g = v.g || ''; if (!g.startsWith('M' + game.id)) continue; if (g[3] === 'R') humanR++; else if (g[3] === 'H') humanH++; } }
    game.humanR = humanR; game.humanH = humanH;
    const runnersLeft = (game.me === 'R' ? 1 : 0) + humanR + game.bots.filter(b => b.role === 'R' && !b.out).length;
    if (game.me === 'O') { /* still watching */ }
    if (runnersLeft === 0 && elapsed > HEAD) return end(game.mode === 'infection' ? 'The hunters got everyone.' : 'Hunters win. Every runner was tagged.');
    if (elapsed > HEAD + ROUND && runnersLeft > 0) return end('Runners win. Time ran out with someone still free.');

    const left = Math.max(0, (elapsed < HEAD ? HEAD - elapsed : HEAD + ROUND - elapsed));
    const phase = elapsed < HEAD ? 'Head start ' + Math.ceil(HEAD - elapsed) + 's' : 'Ping in ' + Math.ceil(game.pingAt - elapsed) + 's';
    const role = game.me === 'H' ? 'HUNTER' : game.me === 'R' ? 'RUNNER' : 'OUT';
    const zone = game.outSince > 1 ? ' · OUT OF ZONE' : '';
    hud.hidden = false; hud.textContent = role + ' · ' + game.mode + ' · ' + phase + ' · ' + Math.ceil(left) + 's' + zone;
  } };
}
