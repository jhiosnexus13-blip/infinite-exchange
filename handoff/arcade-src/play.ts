import { GAMES, writeBest, type GameId } from "./catalog";
import { payout } from "./credits";
import { claw, gallery, plinko, pusher, skee, wheel } from "./machines";
import { createStage, type Stage } from "./stage";
import { hands } from "./input";
import { air, derby, drive, punch, step } from "./uk";
import { sfx } from "./sound";

export type Session = {
  canvas: HTMLCanvasElement;
  alive: () => boolean;
  paused: () => boolean;
  onScore: (n: number) => void;
  onStatus: (s: string) => void;
  onClock?: (seconds: number | null) => void;
  onTogglePause?: () => void;
  /** Post-round tap: ask the modal to start a new paid play, same as Play again. */
  onReplay?: () => void;
};


export function startGame(id: GameId, s: Session): () => void {
  const map: Record<GameId, (s: Session) => () => void> = {
    derby,
    air,
    punch,
    drive,
    step,
    pusher,
    claw,
    skee,
    gallery,
    wheel,
    plinko,
    squeegee,
    hoops,
    signal,
    runner,
    pulse,
    memory,
    orbit,
    stack,
    bass,
  };
  return map[id](s);
}

/* ---------- Squeegee Shift ---------- */
function squeegee(s: Session) {
  const c = s.canvas;
  const view = createStage(c);
  type Mark = { px: number; py: number; r: number; life: number };
  type Drop = { px: number; py: number; vy: number; dead?: boolean };
  let marks: Mark[] = [];
  let drops: Drop[] = [];
  let blade = 0.5;
  let bladeY = 0.72;
  let dirty = 0;
  let score = 0;
  let time = 48;
  let started = false;
  let over = false;
  let wiping = false;
  let spawn = 0.4;
  let last = performance.now();
  let raf = 0;
  let shown = 0;
  const pad = hands(c, { x: 0.5, y: 0.72, onStart: () => s.onTogglePause?.() });

  const loop = (now: number) => {
    if (!s.alive()) return;
    const r = c.getBoundingClientRect();
    const w = Math.max(2, r.width);
    const h = Math.max(2, r.height);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const sample = pad.poll(dt);
    if (sample.act && over && !s.paused()) s.onReplay?.();
    else if (!s.paused()) {
      blade = Math.min(0.92, Math.max(0.08, sample.x));
      bladeY = Math.min(0.9, Math.max(0.12, sample.y));
      if (sample.held && !started) started = true;
      wiping = sample.held && started && !over;
    }
    view.begin();
    if (started && !over && !s.paused()) {
      time -= dt;
      s.onClock?.(Math.max(0, time));
      if (time <= 0) {
        over = true;
        const best = writeBest("squeegee", score);
        s.onStatus(`Shift over · best ${best}`);
        const pay = payout("squeegee", score);
        view.banner(pay > 0 ? "win" : "lose", pay > 0 ? "WIN" : "LOSS", pay > 0 ? `+${pay} credits` : "No credits back");
      }
      spawn -= dt;
      if (spawn <= 0) {
        if (Math.random() < 0.62) {
          marks.push({
            px: 0.16 + Math.random() * 0.68,
            py: 0.14 + Math.random() * 0.62,
            r: 0.028 + Math.random() * 0.02,
            life: 1,
          });
        } else {
          drops.push({ px: 0.16 + Math.random() * 0.68, py: -0.04, vy: 0.22 + Math.random() * 0.16 });
        }
        spawn = Math.max(0.35, 0.85 - score * 0.01) + Math.random() * 0.3;
      }
      for (const d of drops) d.py += d.vy * dt;
      for (const d of drops) {
        if (!d.dead && Math.hypot(d.px - blade, d.py - bladeY) < 0.055) {
          dirty = 2.4;
          d.dead = true;
        }
        if (d.py > 1.05) d.dead = true;
      }
      drops = drops.filter((d) => !d.dead);
      if (dirty > 0) {
        dirty -= dt;
        if (blade < 0.13 && bladeY > 0.78) dirty = 0;
      }
      if (wiping && dirty <= 0) {
        for (const m of marks) {
          if (Math.hypot(m.px - blade, m.py - bladeY) < m.r + 0.035) m.life -= dt * 1.6;
        }
        const before = marks.length;
        marks = marks.filter((m) => m.life > 0);
        if (marks.length !== before) {
          score += before - marks.length;
          s.onScore(score);
          view.win(before - marks.length, blade, bladeY);
        }
      }
    }
    view.box(0.06, 0.06, 0.88, 0.04, "#c8a15a", { d: 0.2, metal: 0.7 });
    view.box(0.06, 0.86, 0.88, 0.04, "#c8a15a", { d: 0.2, metal: 0.7 });
    view.box(0.06, 0.06, 0.04, 0.84, "#c8a15a", { d: 0.2, metal: 0.7 });
    view.box(0.9, 0.06, 0.04, 0.84, "#c8a15a", { d: 0.2, metal: 0.7 });
    view.box(0.1, 0.1, 0.8, 0.76, "#9fd4ea", { d: 0.04, glass: true, lift: 0.02 });
    view.box(0.02, 0.82, 0.1, 0.1, "#1c3a52", { d: 0.22 });
    for (const m of marks) view.box(m.px - m.r, m.py - m.r * 0.6, m.r * 2, m.r * 1.2, "#6a5030", { d: 0.04, lift: 0.12 });
    for (const d of drops) view.ball(d.px, d.py, 0.018, "#2a2418");
    view.box(blade - 0.08, bladeY - 0.012, 0.16, 0.024, dirty > 0 ? "#6a5030" : "#e8f4fb", { d: 0.06, lift: 0.2, metal: 0.4 });
    view.box(blade - 0.015, bladeY - 0.04, 0.03, 0.08, "#243044", { d: 0.08, lift: 0.16 });
    view.label(0.2, 0.04, `${Math.max(0, Math.ceil(time))}s`, "#f3ead8");
    view.label(0.8, 0.04, String(score), "#ffe08a");
    if (score !== shown && score < shown) view.lose();
    shown = score;
    if (!started) view.veil("Squeegee Shift", "Drag and hold to wipe");
    if (over) view.veil("Tap or Space", "Starts a new play, same as Play again");
    view.end(w, h, dt);
    raf = requestAnimationFrame(loop);
  };
  s.onStatus("Drag the blade. Hold to wipe.");
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    pad.dispose();
    view.dispose();
  };
}


/* ---------- Hoop Line ---------- */
function hoops(s: Session) {
  const c = s.canvas;
  const view = createStage(c);
  let sweep = 0;
  let dir = 1;
  let score = 0;
  let streak = 0;
  let time = 50;
  let started = false;
  let over = false;
  let shot: { t: number; good: boolean } | null = null;
  let last = performance.now();
  let raf = 0;
  const speed = 0.55;
  const pad = hands(c, { onStart: () => s.onTogglePause?.() });
  const fire = () => {
    if (s.paused()) return;
    if (!started) {
      started = true;
      return;
    }
    if (over) {
      s.onReplay?.();
      return;
    }
    if (shot) return;
    const good = Math.abs(sweep - 0.5) < 0.07 || (Math.abs(sweep - 0.5) < 0.13 && Math.random() < 0.45);
    shot = { t: 0, good };
    if (good) {
      streak++;
      const add = streak >= 3 ? 3 : 1;
      score += add;
      s.onScore(score);
      view.win(add, sweep, 0.4);
    } else {
      streak = 0;
      view.lose(sweep, 0.4);
    }
  };
  const loop = (now: number) => {
    if (!s.alive()) return;
    const rect = c.getBoundingClientRect();
    const w = Math.max(2, rect.width);
    const h = Math.max(2, rect.height);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (pad.poll(dt).act) fire();
    view.begin();
    if (started && !over && !s.paused()) {
      time -= dt;
      s.onClock?.(Math.max(0, time));
      if (time <= 0) {
        over = true;
        writeBest("hoops", score);
        s.onStatus(`Shift over · best ${score}`);
        const pay = payout("hoops", score);
        view.banner(pay > 0 ? "win" : "lose", pay > 0 ? "WIN" : "LOSS", pay > 0 ? `+${pay} credits` : "No credits back");
      }
      if (!shot) {
        sweep += dir * speed * dt;
        if (sweep > 0.92) {
          sweep = 0.92;
          dir = -1;
        }
        if (sweep < 0.08) {
          sweep = 0.08;
          dir = 1;
        }
      } else {
        shot.t += dt;
        if (shot.t > 0.7) shot = null;
      }
    }
    view.prop("hoops", 0.5, 0.38, 7.2, 0, false, -0.35);
    view.box(0.42, 0.2, 0.16, 0.12, "#e7c27a", { d: 0.08, lift: 0.15, glow: 0.45 });
    view.box(sweep - 0.01, 0.2, 0.02, 0.12, "#fff6e8", { d: 0.06, lift: 0.25 });
    let bx = 0.5;
    let by = 0.72;
    if (shot) {
      const t = shot.t / 0.7;
      bx = 0.5 + (sweep - 0.5) * (1 - t);
      by = 0.72 - Math.sin(t * Math.PI) * 0.42;
    }
    view.ball(bx, by, 0.035, "#e07a2f");
    view.label(0.2, 0.05, `${Math.max(0, Math.ceil(time))}s`, "#f3ead8");
    view.label(0.8, 0.05, String(score), "#ffe08a");
    if (!started) view.veil("Hoop Line", "Tap the gold band");
    view.end(w, h, dt);
    raf = requestAnimationFrame(loop);
  };
  s.onStatus("Tap when the sweep sits in the gold band.");
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    pad.dispose();
    view.dispose();
  };
}

/* ---------- Signal Catch ---------- */
function signal(s: Session) {
  return simple(s, "signal", (st, dt, tap) => {
    st.left -= dt;
    s.onClock?.(Math.max(0, st.left));
    if (st.left <= 0) {
      st.over = true;
      return;
    }
    st.wait -= dt;
    if (st.wait <= 0 && st.phase !== "go") {
      st.phase = "go";
      st.go = 0.7 + Math.random() * 0.4;
    }
    if (st.phase === "go") {
      st.go -= dt;
      if (st.go <= 0) {
        st.phase = "miss";
        st.flash = "late";
        st.wait = 1.1;
      }
    }
    if (tap) {
      if (st.phase === "go") {
        st.score++;
        st.phase = "idle";
        st.wait = 0.7 + Math.random() * 0.8;
        st.flash = "clean";
      } else {
        st.score = Math.max(0, st.score - 1);
        st.flash = "early";
        st.phase = "idle";
        st.wait = 1;
      }
    }
  }, (view, st) => {
    const on = st.phase === "go";
    view.box(0.28, 0.22, 0.44, 0.5, "#121820", { d: 0.3, metal: 0.5 });
    view.ball(0.5, 0.42, 0.16, on ? "#3dffb0" : "#1a3a2a");
    view.box(0.34, 0.62, 0.32, 0.06, "#2a333c", { d: 0.16, metal: 0.6 });
    view.label(0.5, 0.44, on ? "TAP" : "WAIT", on ? "#042018" : "#d7ffe8");
  }, "Tap only on green.", () => ({ left: 40, phase: "idle", wait: 0.8, go: 0, flash: "" }));
}

/* ---------- Neon Runner ---------- */
function runner(s: Session) {
  return simple(s, "runner", (st, dt, tap) => {
    st.t += dt;
    if (tap && st.y >= 0) {
      st.vy = -1.15;
      sfx.jump();
    }
    st.vy += 3.2 * dt;
    st.y += st.vy * dt;
    if (st.y > 0) {
      st.y = 0;
      st.vy = 0;
    }
    st.obs.forEach((o: { x: number }) => (o.x -= dt * (0.35 + st.score * 0.004)));
    if (tap) {
      /* jump already applied */
    }
    const hit = st.obs.find((o: { x: number }) => o.x < 0.22 && o.x > 0.12 && st.y > -0.08);
    if (hit) {
      st.over = true;
      st.bust = true;
      return;
    }
    const passed = st.obs.filter((o: { x: number; scored: boolean }) => o.x < 0.1 && !o.scored);
    passed.forEach((o: { scored: boolean }) => {
      o.scored = true;
      st.score++;
    });
    st.obs = st.obs.filter((o: { x: number }) => o.x > -0.1);
    st.spawn -= dt;
    if (st.spawn <= 0) {
      st.obs.push({ x: 1.1, scored: false });
      st.spawn = 1.1 + Math.random() * 0.6;
    }
  }, (view, st) => {
    // Side-on view: the old chase camera laid y flat onto the ground, which hid the token and crates.
    view.cam("face");
    const rect = s.canvas.getBoundingClientRect();
    const aspect = Math.max(0.3, rect.width / Math.max(1, rect.height));
    const halfW = 13.2 * Math.tan((34 * Math.PI) / 360) * aspect;
    const visL = Math.max(0, 0.5 - halfW / 8);
    const visR = Math.min(1, 0.5 + halfW / 8);
    const left = visL + 0.02;
    const right = visR - 0.02;
    const span = Math.max(0.2, right - left);
    // Game x runs 0..1.1; fit that whole run into the visible width so crates enter from the right edge.
    const sx = (x: number) => left + ((x + 0.05) / 1.15) * span;
    const ground = 0.7;
    view.box(visL, 0.12, visR - visL, 0.76, "#101a2c", { d: 0.02, rough: 0.9 });
    view.box(left, ground, span, 0.016, "#ff4fd8", { d: 0.1, glow: 0.9 });
    view.box(left, ground + 0.016, span, 0.06, "#22304a", { d: 0.08, rough: 0.8 });
    const scroll = (st.t * 0.35) % 0.12;
    for (let k = 0; k < 12; k++) {
      const dx = left + k * 0.12 * span * 1.4 - scroll * span;
      if (dx > left && dx < right - 0.02) view.box(dx, ground + 0.036, 0.03 * span * 1.4, 0.008, "#ffd24a", { d: 0.1, glow: 0.5 });
    }
    const hop = Math.max(0, -st.y);
    const R = Math.min(0.055, span * 0.11);
    const tx = sx(0.22);
    const ty = ground - (R * 8) / 10.6 - hop * 0.9;
    // Rolling gold-and-pink token in place of the old person model.
    view.token(tx, ty, R);
    const cw = Math.min(0.075, span * 0.15);
    const ch = 0.1;
    for (const o of st.obs) {
      const cx = sx(o.x);
      if (cx + cw / 2 < visL || cx - cw / 2 > visR) continue;
      view.box(cx - cw / 2, ground - ch, cw, ch, "#ff5a3c", { d: 0.2, glow: 0.45, metal: 0.3 });
      view.box(cx - cw / 2, ground - ch, cw, 0.02, "#ffd24a", { d: 0.22, glow: 0.8 });
    }
  }, "Tap to jump the crates.");
}

/* ---------- Pulse Match ---------- */
function pulse(s: Session) {
  return simple(s, "pulse", (st, dt, tap) => {
    st.left -= dt;
    s.onClock?.(Math.max(0, st.left));
    if (st.left <= 0) {
      st.over = true;
      return;
    }
    st.ang += dt * (1.4 + st.score * 0.02);
    const needle = (Math.sin(st.ang) + 1) / 2;
    if (tap) {
      if (needle > 0.42 && needle < 0.58) st.score++;
      else {
        st.score = Math.max(0, st.score - 1);
      }
    }
    st.needle = needle;
  }, (view, st) => {
    view.box(0.1, 0.4, 0.8, 0.12, "#1a160c", { d: 0.16, metal: 0.4 });
    view.box(0.34, 0.38, 0.32, 0.16, "#ffcc33", { d: 0.2, lift: 0.02, glow: 0.75 });
    for (let i = 0; i <= 10; i++) view.box(0.12 + i * 0.076, 0.36, 0.006, 0.04, "#f3ead8", { d: 0.04, lift: 0.2 });
    const n = st.needle || 0;
    view.box(0.1 + n * 0.74, 0.24, 0.02, 0.28, "#fff6e8", { d: 0.06, glow: 0.3 });
  }, "Tap inside the gold band.", () => ({ left: 40 }));
}

/* ---------- Memory Grid ---------- */
function memory(s: Session) {
  const c = s.canvas;
  const view = createStage(c);
  let seq: number[] = [];
  let step = 0;
  let show = 0;
  let playing = false;
  let score = 0;
  let started = false;
  let over = false;
  let lit = -1;
  let cursor = 0;
  let last = performance.now();
  let raf = 0;
  const next = () => {
    seq.push(Math.floor(Math.random() * 4));
    step = 0;
    show = 0;
    playing = false;
  };
  const choose = (i: number) => {
    if (!started) {
      started = true;
      next();
      return;
    }
    if (over) {
      s.onReplay?.();
      return;
    }
    if (!playing || s.paused()) return;
    if (i === seq[step]) {
      step++;
      lit = i;
      if (step >= seq.length) {
        score++;
        s.onScore(score);
        view.win(1);
        playing = false;
        setTimeout(() => s.alive() && next(), 400);
      }
    } else {
      over = true;
      writeBest("memory", score);
      view.lose();
      const pay = payout("memory", score);
      view.banner(pay > 0 ? "win" : "lose", pay > 0 ? "WIN" : "LOSS", pay > 0 ? `+${pay} credits` : "No credits back");
      s.onStatus(`Done · best ${score}`);
    }
  };
  const pad = hands(c, { x: 0.28, y: 0.32, onStart: () => s.onTogglePause?.() });
  const loop = (now: number) => {
    if (!s.alive()) return;
    const rect = c.getBoundingClientRect();
    const w = Math.max(2, rect.width);
    const h = Math.max(2, rect.height);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const sample = pad.poll(dt);
    cursor = (sample.y < 0.5 ? 0 : 2) + (sample.x < 0.5 ? 0 : 1);
    if (sample.act && !s.paused()) choose(cursor);
    view.begin();
    if (started && !over && !s.paused() && !playing) {
      show += dt;
      const idx = Math.floor(show / 0.45);
      lit = idx < seq.length ? seq[idx] : -1;
      if (idx >= seq.length) playing = true;
    }
    view.box(0.04, 0.1, 0.92, 0.76, "#1a1010", { d: 0.08 });
    const cols = ["#ff6b4a", "#ffb199", "#c4452f", "#ffd2c4"];
    for (let i = 0; i < 4; i++) {
      const cx = (i % 2) * 0.44 + 0.08;
      const cy = Math.floor(i / 2) * 0.36 + 0.16;
      view.box(cx, cy, 0.38, 0.3, lit === i ? cols[i] : "#3a1814", { d: lit === i ? 0.32 : 0.14, glow: lit === i ? 0.6 : 0.05, metal: 0.2 });
      if (i === cursor) view.box(cx + 0.04, cy + 0.04, 0.3, 0.04, "#e7c27a", { d: 0.08, lift: 0.2, glow: 0.4 });
    }
    if (!started) view.veil("Memory Grid", "Tap a tile, or aim and Space");
    view.end(w, h, dt);
    raf = requestAnimationFrame(loop);
  };
  s.onStatus("Watch, then tap the tiles. Arrows aim, Space confirms.");
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    pad.dispose();
    view.dispose();
  };
}

/* ---------- Orbit Deflect ---------- */
function orbit(s: Session) {
  return simple(s, "orbit", (st, dt, _tap, px) => {
    st.pad = px;
    st.bx += st.vx * dt;
    st.by += st.vy * dt;
    if (st.bx < 0.04 || st.bx > 0.96) st.vx *= -1;
    if (st.by < 0.06) st.vy = Math.abs(st.vy);
    if (st.by > 0.9 && Math.abs(st.bx - st.pad) < 0.1) {
      st.vy = -Math.abs(st.vy);
      st.vx += (st.bx - st.pad) * 1.4;
      st.by = 0.9;
    } else if (st.by > 1) {
      st.lives--;
      st.bx = 0.5;
      st.by = 0.4;
      st.vy = 0.55;
      if (st.lives <= 0) st.over = true;
    }
    for (const b of st.bricks) {
      if (b.on && st.bx > b.x && st.bx < b.x + 0.1 && st.by > b.y && st.by < b.y + 0.04) {
        b.on = false;
        st.vy *= -1;
        st.score += 10;
      }
    }
    if (st.bricks.every((b: { on: boolean }) => !b.on)) {
      st.bricks.forEach((b: { on: boolean }) => (b.on = true));
      st.score += 40;
    }
  }, (view, st) => {
    view.mood("space");
    view.box(0.02, 0.08, 0.96, 0.02, "#7ec8ff", { d: 0.06, glow: 0.4 });
    view.box(0.02, 0.86, 0.96, 0.02, "#7ec8ff", { d: 0.06, glow: 0.3 });
    for (const b of st.bricks) if (b.on) view.box(b.x, b.y, 0.09, 0.03, "#4db8ff", { d: 0.14, glow: 0.3, metal: 0.3 });
    view.box(st.pad - 0.09, 0.9, 0.18, 0.03, "#c8f0ff", { d: 0.14, glow: 0.35, metal: 0.5 });
    view.ball(st.bx, st.by, 0.02, "#ffffff");
  }, "Slide to keep the spark up.", () => ({
    bx: 0.5,
    by: 0.4,
    vx: 0.35,
    vy: 0.5,
    pad: 0.5,
    lives: 3,
    bricks: Array.from({ length: 24 }, (_, i) => ({
      x: 0.06 + (i % 8) * 0.11,
      y: 0.1 + Math.floor(i / 8) * 0.06,
      on: true,
    })),
  }));
}

/* ---------- Screw Stack ---------- */
function stack(s: Session) {
  return simple(s, "stack", (st, dt, tap) => {
    if (tap) {
      const top = st.stack[st.stack.length - 1];
      const l = Math.max(top.x, st.cur);
      const r = Math.min(top.x + top.w, st.cur + top.w);
      if (r - l <= 0.02) {
        st.over = true;
        return;
      }
      st.stack.push({ x: l, w: r - l });
      st.score++;
      st.cur = st.dir > 0 ? 0 : 1 - (r - l);
      st.sp = Math.min(0.9, st.sp + 0.03);
    }
    st.cur += st.dir * st.sp * dt;
    const w = st.stack[st.stack.length - 1].w;
    if (st.cur + w > 1) {
      st.cur = 1 - w;
      st.dir = -1;
    }
    if (st.cur < 0) {
      st.cur = 0;
      st.dir = 1;
    }
  }, (view, st) => {
    view.box(0.08, 0.86, 0.84, 0.04, "#3a2a18", { d: 0.2, metal: 0.3 });
    const seen = Math.max(0, st.stack.length - 8);
    st.stack.forEach((p: { x: number; w: number }, i: number) => {
      if (i < seen) return;
      view.box(p.x, 0.82 - (i - seen) * 0.07, p.w, 0.06, i % 2 ? "#ff9a3c" : "#ffd2ad", { d: 0.22, glow: 0.1 });
    });
    const top = st.stack[st.stack.length - 1];
    view.box(st.cur, 0.82 - (st.stack.length - seen) * 0.07, top.w, 0.06, "#f3ead8", { d: 0.22, glow: 0.35 });
  }, "Tap to drop the plate square.", () => ({ stack: [{ x: 0.2, w: 0.6 }], cur: 0, dir: 1, sp: 0.35 }));
}

/* ---------- Bass Drop ---------- */
function bass(s: Session) {
  return simple(s, "bass", (st, dt, tap, px) => {
    st.spawn -= dt;
    if (st.spawn <= 0) {
      st.notes.push({ lane: Math.floor(Math.random() * 3), y: -0.05 });
      st.spawn = Math.max(0.35, 0.8 - st.score * 0.008);
    }
    const sp = 0.35 + Math.min(0.3, st.score * 0.004);
    for (const n of st.notes) n.y += sp * dt;
    if (tap) {
      const lanes = [0.21, 0.49, 0.77];
      let lane = 0;
      for (let i = 1; i < lanes.length; i++) if (Math.abs(lanes[i] - px) < Math.abs(lanes[lane] - px)) lane = i;
      const hit = st.notes.find((n: { lane: number; y: number; dead?: boolean }) => n.lane === lane && Math.abs(n.y - 0.8) < 0.07);
      if (hit) {
        hit.dead = true;
        st.score++;
      }
    }
    for (const n of st.notes) if (n.y > 0.95) st.miss++;
    st.notes = st.notes.filter((n: { dead?: boolean; y: number }) => !n.dead && n.y < 0.95);
    if (st.miss >= 8) st.over = true;
  }, (view, st) => {
    view.prop("cabinet", 0.5, 0.4, 5.5, 0, false, -1.4);
    for (let i = 0; i < 3; i++) {
      view.box(0.1 + i * 0.28, 0.1, 0.22, 0.74, "#1a081c", { d: 0.06 });
      view.box(0.1 + i * 0.28, 0.78, 0.22, 0.04, "#ff4db8", { d: 0.08, lift: 0.1, glow: 0.85 });
    }
    for (const n of st.notes) view.coin(0.21 + n.lane * 0.28, n.y, 0.026, "#ffc8f3");
  }, "Tap the lane on the line.", () => ({ notes: [], spawn: 0.6, miss: 0 }));
}

/* shared simple loop */
function simple(
  s: Session,
  id: GameId,
  step: (st: any, dt: number, tap: boolean, px: number) => void,
  draw: (view: Stage, st: any) => void,
  hint: string,
  extra?: () => Record<string, unknown>,
) {
  const c = s.canvas;
  const view = createStage(c);
  const st: any = { score: 0, started: false, over: false, wait: 0.8, phase: "idle", go: 0, flash: "", t: 0, y: 0, vy: 0, obs: [], spawn: 1, ang: 0, needle: 0.5, ...(extra ? extra() : {}) };
  let last = performance.now();
  let raf = 0;
  let tap = false;
  let px = 0.5;
  let shown = 0;
  const pad = hands(c, { jump: id === "runner", onStart: () => s.onTogglePause?.() });
  const loop = (now: number) => {
    if (!s.alive()) return;
    const rect = c.getBoundingClientRect();
    const w = Math.max(2, rect.width);
    const h = Math.max(2, rect.height);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const sample = pad.poll(dt);
    px = sample.x;
    if (s.paused()) tap = false;
    else if (sample.act) {
      if (st.over) s.onReplay?.();
      else {
        st.started = true;
        tap = true;
      }
    }
    view.begin();
    if (s.paused()) tap = false;
    if (st.started && !st.over && !s.paused()) {
      const prev = st.score;
      step(st, dt, tap, px);
      tap = false;
      if (st.score > prev) view.win(st.score - prev, px, 0.45);
      else if (st.score < prev) view.lose(px, 0.45);
      if (st.score !== prev) s.onScore(st.score);
      shown = st.score;
      if (st.over) {
        const best = writeBest(id, st.score);
        s.onStatus(`Done · best ${best}`);
        const pay = payout(id, st.score);
        view.banner(pay > 0 ? "win" : "lose", pay > 0 ? "WIN" : "LOSS", pay > 0 ? `+${pay} credits` : "No credits back");
      }
    }
    draw(view, st);
    view.label(0.82, 0.06, String(st.score), "#ffe08a");
    if (!st.started) view.veil(GAMES.find((g) => g.id === id)?.title || id, hint);
    view.end(w, h, dt);
    raf = requestAnimationFrame(loop);
  };
  s.onStatus(hint);
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    pad.dispose();
    view.dispose();
  };
}
