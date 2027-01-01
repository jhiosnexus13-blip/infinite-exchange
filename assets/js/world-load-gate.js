/* v198-load: real percentage gate. Navigation stays locked until terrain, roads,
   buildings, sea and a handful of drawn frames exist. The look is picked at random
   from the public JHIOS / SCR3WFAC3 / Luce Aether terminal language. */
(() => {
  window.__ieNavLock = true;
  const STYLES = ['terminal', 'chain', 'bubbles', 'mirror', 'tide', 'thirteen'];
  const style = STYLES[(Math.random() * STYLES.length) | 0];
  const LORE = {
    terminal: ['JHIOS // INFINITE EXCHANGE', 'The archive is still forming.'],
    chain: ['THE CHAIN', 'Link by link, the town comes online.'],
    bubbles: ['NOTHING · SOMETHING · EVERYTHING', 'Out of nothing, the first point.'],
    mirror: ['ONENESS · DUALITY · TRINITY', 'Two signals. One picture.'],
    tide: ['GREAT YARMOUTH // SEAFRONT', 'The tide draws the map in.'],
    thirteen: ['SCR3WFAC3 · LUCE AETHER', 'Thirteen lamps along the mile.']
  };
  const css = document.createElement('style');
  css.textContent = `
.ielo{position:fixed;inset:0;z-index:2600;display:flex;align-items:center;justify-content:center;overflow:hidden;
  padding:calc(1rem + env(safe-area-inset-top)) 1rem calc(1rem + env(safe-area-inset-bottom));
  background:#020806;color:#d7fff0;font-family:ui-monospace,Menlo,Consolas,monospace}
.ielo[hidden]{display:none}
.ielo-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0 2px,rgba(0,0,0,.18) 2px 3px);mix-blend-mode:multiply}
.ielo-glow{position:absolute;width:140%;height:46%;left:-20%;bottom:-8%;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,255,157,.16),transparent 68%);animation:ieloPulse 3.2s ease-in-out infinite}
@keyframes ieloPulse{50%{opacity:.45;transform:translateY(8px)}}
.ielo-box{position:relative;width:min(460px,100%)}
.ielo-kicker{margin:0 0 .35rem;font-size:.68rem;letter-spacing:.22em;color:#7dffd0}
.ielo h1{margin:0;font-size:clamp(1.05rem,4.2vw,1.35rem);letter-spacing:.12em;color:#eafff6;
  text-shadow:2px 0 #ff2e4d,-2px 0 #00e5ff;animation:ieloGlitch 2.8s steps(2,end) infinite}
@keyframes ieloGlitch{0%,88%,100%{transform:none}90%{transform:translate(-1px,0)}94%{transform:translate(1px,0)}}
.ielo-sub{margin:.45rem 0 1rem;color:#8fb8a8;font-size:.78rem;min-height:1.2em}
.ielo-pct{margin:0 0 .55rem;font-size:clamp(3.2rem,14vw,5.2rem);line-height:.9;letter-spacing:-.04em;color:#00ff9d;font-weight:700}
.ielo-pct b{font-size:.42em;letter-spacing:.08em;color:#7dffd0}
.ielo-track{position:relative;height:18px;border:1px solid #1d6b4b;border-radius:99px;overflow:hidden;background:#04140f}
.ielo-bar{height:100%;width:0;background:linear-gradient(90deg,#00e5ff,#00ff9d);box-shadow:0 0 16px #00ff9d}
.ielo-bar::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);transform:translateX(-100%);animation:ieloSheen 1.6s linear infinite}
@keyframes ieloSheen{to{transform:translateX(100%)}}
.ielo.chain .ielo-track{display:flex;gap:3px;height:22px;border-radius:6px;padding:3px;background:#04140f}
.ielo.chain .ielo-bar{display:none}
.ielo-link{flex:1;border-radius:3px;background:#0c241c;box-shadow:inset 0 0 0 1px #14382c}
.ielo-link.on{background:#00ff9d;box-shadow:0 0 8px #00ff9d}
.ielo.mirror .ielo-track{background:transparent;border:0;height:22px;display:flex;gap:6px}
.ielo.mirror .ielo-bar{display:none}
.ielo-half{flex:1;height:100%;border:1px solid #1d6b4b;border-radius:99px;overflow:hidden;background:#04140f;position:relative}
.ielo-half i{display:block;height:100%;width:0}
.ielo-half.l i{margin-left:auto;background:#ff2e4d;box-shadow:0 0 12px #ff2e4d}
.ielo-half.r i{background:#00e5ff;box-shadow:0 0 12px #00e5ff}
.ielo.thirteen .ielo-track{display:flex;gap:6px;height:28px;border:0;background:transparent;overflow:visible}
.ielo.thirteen .ielo-bar{display:none}
.ielo-lamp{flex:1;border-radius:50%;background:#0c241c;box-shadow:inset 0 0 0 1px #1d6b4b}
.ielo-lamp.on{background:#00ff9d;box-shadow:0 0 10px #00ff9d}
.ielo-cv{display:block;width:100%;height:92px;margin:0 0 .7rem;border-radius:8px;background:#03110d}
.ielo.terminal .ielo-cv,.ielo.chain .ielo-cv,.ielo.mirror .ielo-cv,.ielo.thirteen .ielo-cv{display:none}
.ielo-stat{margin:.6rem 0 0;min-height:2.4em;font-size:.75rem;color:#cfeee2}
.ielo-go{display:none;width:100%;min-height:48px;margin-top:.85rem;border:0;border-radius:24px;background:#00ff9d;color:#001a10;font:700 .85rem ui-monospace,monospace;letter-spacing:.08em;cursor:pointer}
.ielo-go.on{display:block}`;
  document.head.appendChild(css);

  const [title, sub] = LORE[style];
  const el = document.createElement('div');
  el.className = 'ielo ' + style;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'ielo-t');
  const chain = Array.from({ length: 13 }, () => '<span class="ielo-link"></span>').join('');
  const lamps = Array.from({ length: 13 }, () => '<span class="ielo-lamp"></span>').join('');
  el.innerHTML = `<div class="ielo-scan"></div><div class="ielo-glow"></div>
<div class="ielo-box">
  <p class="ielo-kicker">JHIOS // INFINITE EXCHANGE</p>
  <h1 id="ielo-t">${title}</h1>
  <p class="ielo-sub">${sub}</p>
  <canvas class="ielo-cv" width="640" height="160" aria-hidden="true"></canvas>
  <p class="ielo-pct" aria-hidden="true">0<b>%</b></p>
  <div class="ielo-track" aria-hidden="true">
    <div class="ielo-bar"></div>
    ${style === 'chain' ? chain : ''}
    ${style === 'mirror' ? '<span class="ielo-half l"><i></i></span><span class="ielo-half r"><i></i></span>' : ''}
    ${style === 'thirteen' ? lamps : ''}
  </div>
  <p class="ielo-stat" role="status" aria-live="polite">Starting graphics… 0%</p>
  <button type="button" class="ielo-go">ENTER ANYWAY</button>
</div>`;
  document.body.appendChild(el);

  const bar = el.querySelector('.ielo-bar');
  const pctEl = el.querySelector('.ielo-pct');
  const stat = el.querySelector('.ielo-stat');
  const go = el.querySelector('.ielo-go');
  const cv = el.querySelector('.ielo-cv');
  const ctx = cv.getContext('2d');
  const links = [...el.querySelectorAll('.ielo-link')];
  const bulbs = [...el.querySelectorAll('.ielo-lamp')];
  const halfL = el.querySelector('.ielo-half.l i');
  const halfR = el.querySelector('.ielo-half.r i');
  const t0 = performance.now();
  let settleAt = 0, prewarmed = false, done = false, shown = 0;
  const bubbles = Array.from({ length: 28 }, (_, i) => ({
    x: Math.random(), r: 4 + Math.random() * 14, s: 0.15 + Math.random() * 0.45, p: Math.random(), hue: i % 3
  }));

  const has = (name) => {
    const s = window.__ieS;
    return !!(s && typeof s.getObjectByName === 'function' && s.getObjectByName(name));
  };
  const core = [
    { name: 'graphics', w: 12, test: () => !!window.__worldReady },
    { name: 'terrain', w: 22, test: () => has('v114-terrain') || !!(window.__ieFx && window.__ieFx.earth && window.__ieFx.earth.info && window.__ieFx.earth.info.ready) },
    { name: 'roads', w: 22, test: () => has('v121-roads') },
    { name: 'buildings', w: 22, test: () => !!(window.__ieFx && window.__ieFx.geo && window.__ieFx.geo.done) },
    { name: 'sea', w: 10, test: () => has('fx-sea-waves') }
  ];
  const realPct = () => {
    let p = 0;
    const waiting = [];
    for (const s of core) {
      s.ok = !!s.test();
      if (s.ok) p += s.w;
      else waiting.push(s.name);
    }
    let framePart = 0;
    if (core.every(s => s.ok)) {
      if (!prewarmed && typeof window.__iePrewarm === 'function') {
        prewarmed = true;
        try { window.__iePrewarm(); } catch (_) {}
      }
      if (!settleAt) settleAt = window.__ieFrames || 0;
      framePart = Math.min(1, ((window.__ieFrames || 0) - settleAt) / 24);
      p += 12 * framePart;
      if (framePart < 1) waiting.push('first frames');
    }
    return { p: Math.max(0, Math.min(100, p)), waiting, ready: p >= 100 };
  };

  const paint = (p, now) => {
    const t = now / 1000;
    if (style === 'terminal' || style === 'chain' || style === 'thirteen') {
      bar.style.width = p + '%';
    }
    if (style === 'chain') {
      const n = Math.round(p / 100 * links.length);
      links.forEach((nEl, i) => nEl.classList.toggle('on', i < n));
    }
    if (style === 'thirteen') {
      const n = Math.round(p / 100 * bulbs.length);
      bulbs.forEach((nEl, i) => nEl.classList.toggle('on', i < n));
    }
    if (style === 'mirror' && halfL && halfR) {
      halfL.style.width = p + '%';
      halfR.style.width = p + '%';
    }
    if (style !== 'bubbles' && style !== 'tide') return;
    const w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    if (style === 'bubbles') {
      const line = h - (p / 100) * (h - 8);
      ctx.fillStyle = 'rgba(0,255,157,.08)';
      ctx.fillRect(0, line, w, h - line);
      for (const b of bubbles) {
        const y = ((b.p + t * b.s) % 1);
        const py = h - y * (h - line + 20);
        if (py > h) continue;
        ctx.beginPath();
        ctx.arc(b.x * w, py, b.r, 0, 6.283);
        ctx.strokeStyle = b.hue === 0 ? '#00ff9d' : b.hue === 1 ? '#00e5ff' : '#ff2e4d';
        ctx.globalAlpha = py < line ? 0.9 : 0.25;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      const line = h - 8 - (p / 100) * (h - 16);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y = line + Math.sin(x * 0.04 + t * 2.2) * 6 + Math.sin(x * 0.015 - t) * 3;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, line, 0, h);
      g.addColorStop(0, 'rgba(0,229,255,.85)');
      g.addColorStop(1, 'rgba(0,255,157,.25)');
      ctx.fillStyle = g;
      ctx.fill();
    }
  };

  const stop = (e) => {
    if (!window.__ieNavLock) return;
    if (el.contains(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  addEventListener('keydown', stop, true);
  addEventListener('keyup', stop, true);
  addEventListener('pointerdown', stop, true);
  addEventListener('pointermove', stop, true);
  addEventListener('wheel', stop, { capture: true, passive: false });

  const finish = (forced) => {
    if (done) return;
    done = true;
    window.__ieNavLock = false;
    window.__ieLoadState = { ready: true, forced: !!forced, style, ms: Math.round(performance.now() - t0) };
    el.hidden = true;
  };
  go.addEventListener('click', () => finish(true));

  const tick = (now) => {
    if (done) return;
    const { p, waiting, ready } = realPct();
    shown = p;
    const n = Math.round(shown);
    pctEl.firstChild.textContent = String(n);
    const sec = Math.round((now - t0) / 1000);
    stat.textContent = waiting.length
      ? 'Drawing ' + waiting[0] + '… ' + n + '%'
      : 'Map ready. ' + n + '%';
    if (sec > 0 && waiting.length) stat.textContent += ' · ' + sec + 's';
    paint(shown, now);
    if (now - t0 > 90000 && window.__worldReady) go.classList.add('on');
    if (ready) finish(false);
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
