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
  let game = null, invite = null;

  const css = document.createElement('style');
  css.textContent = '.mh-btn{position:fixed;z-index:30;left:calc(.6rem + env(safe-area-inset-left));bottom:calc(64px + 1rem);padding:10px 14px;font:700 13px ui-monospace,monospace;color:#ffe9a8;background:#0b0e12;border:1px solid #ffcc66;border-radius:8px;cursor:pointer}.mh-card{position:fixed;z-index:31;left:50%;top:18%;transform:translateX(-50%);width:min(420px,92vw);background:rgba(8,10,14,.94);color:#f4efe4;border:1px solid #ffcc66;border-radius:12px;padding:14px 16px;font:14px/1.45 Georgia,serif}.mh-card button{margin:6px 6px 0 0;padding:8px 12px;font:700 13px ui-monospace,monospace;background:#14181c;color:#ffe9a8;border:1px solid #ffcc66;border-radius:6px;cursor:pointer}.mh-hud{position:fixed;z-index:30;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);padding:6px 12px;background:rgba(8,10,14,.88);color:#ffe9a8;border:1px solid #ffcc66;border-radius:8px;font:600 13px ui-monospace,monospace}';
  document.head.appendChild(css);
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
      const mesh = new T.Mesh(new T.CapsuleGeometry(0.28, 1.1, 3, 6), new T.MeshBasicMaterial({ color: col }));
      const [x, z] = [e, -n]; mesh.position.set(x, gAt(x, z) + 0.9, z); S.add(mesh);
      return { role, e, n, mesh, out: false, seen: 0, ping: null };
    };
    /* fill so a solo player still has a hunt: one hunter side, three runner side, counting the player */
    const wantH = 1, wantR = 3;
    let h = opt.role === 'H' ? 1 : 0, r = opt.role === 'R' ? 1 : 0;
    while (h < wantH) { bots.push(mk('H', e0 + 8, n0, 0xc8102e)); h++; }
    while (r < wantR) { bots.push(mk('R', e0 + (r + 1) * 14, n0 + 10, 0x3a7d32)); r++; }
    }
    game = { id, mode: opt.mode, me: opt.role, host: !!opt.host, t0: performance.now(), bots, outSince: 0, pingAt: HEAD, over: false, log: [] };
    window.__mhG = 'M' + id + opt.role;
    info.state = opt.role; info.mode = opt.mode;
  }
  function stop() {
    if (game) for (const b of game.bots) b.mesh.removeFromParent();
    game = null; window.__mhG = ''; window.__mhBlind = null; hud.hidden = true; hideCard(); info.state = 'off';
  }

  window.__mhBlind = v => {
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
    game.over = true; window.__mhG = ''; hud.hidden = true;
    show('<b>' + text + '</b>', [['Done', stop]]);
    info.state = 'over';
  }

  const rings = [];
  function ping() {
    for (const r of rings) r.removeFromParent(); rings.length = 0;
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

  return { info, update(t, dt) {
    const p = player();
    if (!game && p) {
      const openInvite = othersIn().find(v => (v.g || '').length >= 4);
      if (openInvite && invite !== openInvite.g.slice(0, 3)) {
        invite = openInvite.g.slice(0, 3);
        show('<b>Manhunt</b><p>Someone here is hosting a round across the town. Join, or leave it.</p>', [
          ['Join as hunter', () => { begin({ mode: 'classic', role: 'H', host: false }); game.id = invite.slice(1); window.__mhG = invite + 'H'; }],
          ['Join as runner', () => { begin({ mode: 'classic', role: 'R', host: false }); game.id = invite.slice(1); window.__mhG = invite + 'R'; }],
          ['Not this time', () => { invite = 'no'; hideCard(); }]
        ]);
      }
      return;
    }
    if (!game || !p || game.over) return;
    const elapsed = (performance.now() - game.t0) / 1000;
    const [e, n] = enOf(p);
    if (game.host && game.bots.length) { const oth = fx.presence && fx.presence.others; let human = false; if (oth) for (const v of oth.values()) if ((v.g || '').startsWith('M' + game.id)) human = true; if (human) { for (const b of game.bots) b.mesh.removeFromParent(); game.bots = []; info.bots = 'stood down, people joined'; } }
    if (game.lockE == null) { game.lockE = e; game.lockN = n; }
    if (game.me === 'H' && elapsed < HEAD) {
      if (Math.hypot(e - game.lockE, n - game.lockN) > 12) { p.pos.x = game.lockE; p.pos.z = -game.lockN; }
    }
    if (!inside(e, n)) game.outSince += dt; else game.outSince = 0;
    if (game.me === 'R' && game.outSince > 120) { game.me = game.mode === 'infection' ? 'H' : 'O'; window.__mhG = 'M' + game.id + (game.me === 'H' ? 'H' : 'O'); }

    for (const b of game.bots) {
      if (b.out) { b.mesh.visible = game.me !== 'R'; continue; }
      const flee = b.role === 'R';
      let te = b.e + Math.sin(t * 0.3 + b.e) * 40, tn = b.n + Math.cos(t * 0.25 + b.n) * 40;
      if (!flee && elapsed > HEAD) { const runners = game.bots.filter(x => x.role === 'R' && !x.out); const target = runners[0]; if (target && target.ping) { te = target.ping[0]; tn = target.ping[1]; } else if (game.me === 'R') { te = e; tn = n; } }
      if (flee && elapsed > HEAD) { te = b.e + (b.e - e) * 0.15; tn = b.n + (b.n - n) * 0.15; }
      b.e += Math.max(-6, Math.min(6, te - b.e)) * dt * 0.8;
      b.n += Math.max(-6, Math.min(6, tn - b.n)) * dt * 0.8;
      b.e = Math.max(ZONE.e0, Math.min(ZONE.e1, b.e)); b.n = Math.max(ZONE.n0, Math.min(ZONE.n1, b.n));
      const [x, z] = [b.e, -b.n]; b.mesh.position.set(x, gAt(x, z) + 0.9, z);
      b.mesh.visible = !(game.me === 'R' && b.role === 'H') && !(game.me === 'H' && b.role === 'R');
      if (elapsed > HEAD && game.me === 'H' && b.role === 'R' && Math.hypot(e - b.e, n - b.n) < TAG) tagRunner(b);
      if (elapsed > HEAD && game.me === 'R' && b.role === 'H' && Math.hypot(e - b.e, n - b.n) < TAG) {
        game.me = game.mode === 'infection' ? 'H' : 'O'; window.__mhG = 'M' + game.id + (game.me === 'H' ? 'H' : 'O');
      }
    }
    if (elapsed > HEAD && game.me === 'H') {
      const oth = (fx.presence && fx.presence.others) || new Map();
      for (const v of oth.values()) if ((v.g || '') === 'M' + game.id + 'R' && Math.hypot(e - v.x, n - (-v.z)) < TAG) { /* they tag themselves when we are close; we cannot write their tag */ }
    }
    if (elapsed > HEAD && game.me === 'R') {
      const oth = (fx.presence && fx.presence.others) || new Map();
      for (const v of oth.values()) if ((v.g || '') === 'M' + game.id + 'H' && Math.hypot(e - v.x, n - (-v.z)) < TAG) {
        game.me = game.mode === 'infection' ? 'H' : 'O'; window.__mhG = 'M' + game.id + (game.me === 'H' ? 'H' : 'O');
      }
    }
    if (elapsed >= game.pingAt) { for (const b of game.bots) if (b.role === 'R') b.ping = [b.e, b.n]; ping(); game.pingAt += PING; }

    const runnersLeft = (game.me === 'R' ? 1 : 0) + game.bots.filter(b => b.role === 'R' && !b.out).length;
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
