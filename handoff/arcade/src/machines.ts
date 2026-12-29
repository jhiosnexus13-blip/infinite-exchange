import { writeBest, type GameId } from "./catalog";
import { payout } from "./credits";
import { hands } from "./input";
import { createStage, type Stage } from "./stage";

type Session = {
  canvas: HTMLCanvasElement;
  alive: () => boolean;
  paused: () => boolean;
  onScore: (n: number) => void;
  onStatus: (s: string) => void;
  onClock?: (seconds: number | null) => void;
  onTogglePause?: () => void;
};

type Hit = { over?: boolean; score: number; bust?: boolean };

function loop(
  s: Session,
  id: GameId,
  title: string,
  hint: string,
  step: (dt: number, tap: { x: number; y: number } | null, w: number, h: number, view: Stage) => Hit,
) {
  const c = s.canvas;
  const view = createStage(c);
  let started = false;
  let over = false;
  let last = performance.now();
  let raf = 0;
  let tap: { x: number; y: number } | null = null;
  let shown = 0;
  const pad = hands(c, { y: 0.35, onStart: () => s.onTogglePause?.() });
  const size = () => {
    const r = c.getBoundingClientRect();
    return { w: Math.max(2, r.width), h: Math.max(2, r.height) };
  };
  const frame = (now: number) => {
    if (!s.alive()) return;
    const { w, h } = size();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const sample = pad.poll(dt);
    if (!s.paused() && sample.act) {
      tap = { x: sample.x, y: sample.y };
      started = true;
    } else if (s.paused()) tap = null;
    view.begin();
    const wasOver = over;
    if (started && !s.paused() && (!over || tap)) {
      const r = step(over ? 0 : dt, tap, w, h, view);
      tap = null;
      s.onScore(r.score);
      if (!wasOver) {
        if (r.score > shown) view.win(r.score - shown);
        else if (r.score < shown) view.lose();
      }
      shown = r.score;
      if (r.over) {
        if (!over) {
          over = true;
          const best = writeBest(id, r.score);
          s.onStatus(`Done · best ${best}`);
          const pay = payout(id, r.score);
          view.banner(pay > 0 ? "win" : "lose", pay > 0 ? "WIN" : "LOSS", pay > 0 ? `+${pay} credits` : "No credits back");
        }
      } else if (over && tap === null) {
        over = false;
        view.dismiss();
      }
    } else {
      step(0, null, w, h, view);
    }
    if (!started) view.veil(title, hint);
    if (over) view.veil("Tap to play again", "Restart is under the score");
    view.end(w, h, dt);
    raf = requestAnimationFrame(frame);
  };
  s.onStatus(hint);
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    pad.dispose();
    view.dispose();
  };
}

/* ---------- Penny Pusher ---------- */
export function pusher(s: Session) {
  type Coin = { x: number; y: number; vx: number; vy: number; r: number; gone?: boolean };
  const coins: Coin[] = [];
  for (let i = 0; i < 16; i++) {
    coins.push({
      x: 0.3 + (i % 4) * 0.1 + (Math.random() - 0.5) * 0.02,
      y: 0.48 + Math.floor(i / 4) * 0.07,
      vx: 0,
      vy: 0,
      r: 0.034,
    });
  }
  let hand = 10;
  let score = 0;
  let time = 42;
  let t = 0;
  let over = false;
  const reset = () => {
    coins.length = 0;
    for (let i = 0; i < 16; i++) {
      coins.push({
        x: 0.3 + (i % 4) * 0.1,
        y: 0.48 + Math.floor(i / 4) * 0.07,
        vx: 0,
        vy: 0,
        r: 0.034,
      });
    }
    hand = 10;
    score = 0;
    time = 42;
    over = false;
  };
  return loop(s, "pusher", "Penny Pusher", "Tap to drop a coin", (dt, tap, _w, _h, view) => {
    if (tap && over) reset();
    if (dt > 0 && !over) {
      t += dt;
      time -= dt;
      s.onClock?.(Math.max(0, time));
      if (time <= 0) over = true;
      const front = 0.3 + (Math.sin(t * 1.6) * 0.5 + 0.5) * 0.14;
      if (tap && hand > 0) {
        hand--;
        coins.push({ x: Math.min(0.8, Math.max(0.2, tap.x)), y: 0.16, vx: 0, vy: 0.05, r: 0.034 });
      }
      for (const c of coins) {
        c.vy += 1.4 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.x < 0.18) {
          c.x = 0.18;
          c.vx *= -0.4;
        }
        if (c.x > 0.82) {
          c.x = 0.82;
          c.vx *= -0.4;
        }
        if (c.y < front && c.x > 0.16 && c.x < 0.84) {
          c.y = front;
          c.vy = Math.max(c.vy, 0.35);
        }
        if (c.y > 0.74 && c.y < 0.8 && c.vy > 0) {
          c.y = 0.74;
          c.vy = 0;
          c.vx *= 0.8;
        }
        if (c.y > 0.8) {
          if (c.x > 0.32 && c.x < 0.68) {
            score++;
          } else view.lose(c.x, 0.86);
          c.gone = true;
        }
      }
      for (let i = 0; i < coins.length; i++) {
        for (let j = i + 1; j < coins.length; j++) {
          const a = coins[i];
          const b = coins[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const min = a.r + b.r;
          if (d < min) {
            const push = (min - d) / 2;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
          }
        }
      }
      for (let i = coins.length - 1; i >= 0; i--) if (coins[i].gone) coins.splice(i, 1);
    }
    const front = 0.3 + (Math.sin(t * 1.6) * 0.5 + 0.5) * 0.14;
    view.box(0.06, 0.14, 0.88, 0.06, "#c8a15a", { d: 0.4, metal: 0.75, glow: 0.12 });
    view.box(0.06, 0.18, 0.05, 0.66, "#2a2116", { d: 0.45, metal: 0.35 });
    view.box(0.89, 0.18, 0.05, 0.66, "#2a2116", { d: 0.45, metal: 0.35 });
    view.box(0.1, 0.26, 0.8, 0.48, "#6a4a22", { d: 0.08, rough: 0.6 });
    view.box(0.1, front - 0.02, 0.8, 0.07, "#d9d4c8", { d: 0.34, metal: 0.85 });
    view.box(0.16, 0.74, 0.68, 0.035, "#e7c27a", { d: 0.12, glow: 0.25 });
    view.box(0.1, 0.2, 0.8, 0.52, "#e8f7ff", { d: 0.04, lift: 0.7, glass: true });
    for (let i = 0; i < 6; i++) view.ball(0.18 + i * 0.12, 0.16, 0.012, i % 2 ? "#ffe08a" : "#ff5d7a");
    for (const c of coins) view.coin(c.x, c.y, c.r, "#ffd76a");
    view.label(0.22, 0.08, `${hand} coins`, "#f3ead8");
    view.label(0.78, 0.08, String(score), "#ffe08a");
    return { over, score };
  });
}

/* ---------- Claw ---------- */
export function claw(s: Session) {
  type Prize = { x: number; got?: boolean };
  let prizes: Prize[] = [0.22, 0.36, 0.5, 0.64, 0.78].map((x) => ({ x }));
  let clawX = 0.2;
  let dir = 1;
  let drop: { y: number; back: boolean; grabbed: number } | null = null;
  let tries = 8;
  let score = 0;
  let over = false;
  const reset = () => {
    prizes = [0.22, 0.36, 0.5, 0.64, 0.78].map((x) => ({ x }));
    tries = 8;
    score = 0;
    drop = null;
    over = false;
  };
  return loop(s, "claw", "Claw", "Tap to drop the claw", (dt, tap, _w, _h, view) => {
    if (tap && over) reset();
    if (dt > 0 && !over) {
      if (!drop) {
        clawX += dir * 0.28 * dt;
        if (clawX > 0.84) dir = -1;
        if (clawX < 0.16) dir = 1;
        if (tap) {
          tries--;
          drop = { y: 0.16, back: false, grabbed: -1 };
        }
      } else {
        if (!drop.back) {
          drop.y += 0.7 * dt;
          if (drop.y > 0.72) {
            drop.back = true;
            const i = prizes.findIndex((p) => !p.got && Math.abs(p.x - clawX) < 0.06);
            if (i >= 0) {
              prizes[i].got = true;
              drop.grabbed = i;
              score++;
            } else view.lose(clawX, drop.y);
          }
        } else {
          drop.y -= 0.7 * dt;
          if (drop.y <= 0.16) {
            if (drop.grabbed >= 0) prizes = prizes.filter((_, i) => i !== drop!.grabbed);
            drop = null;
            if (tries <= 0 || prizes.every((p) => p.got)) over = true;
          }
        }
      }
    }
    const cy = drop ? drop.y : 0.16;
    const machine = view.prop("claw", 0.5, 0.46, 8, 0, false, 0);
    if (machine) {
      const head = machine.part("rotate-y");
      if (head) {
        head.position.x = (clawX - 0.5) * 0.55;
        head.position.y = 0.62 - Math.max(0, (cy - 0.16) * 0.55);
      }
    } else {
      view.box(0.08, 0.08, 0.84, 0.78, "#2a1018", { d: 0.08 });
      view.box(clawX - 0.01, 0.08, 0.02, Math.max(0.04, cy - 0.08), "#ffd0d8", { d: 0.04, glow: 0.3 });
      view.box(clawX - 0.04, cy, 0.08, 0.04, "#ff5d7a", { d: 0.2, glow: 0.35 });
      view.box(0.08, 0.74, 0.84, 0.12, "#4a1824", { d: 0.16 });
    }
    prizes.forEach((p) => {
      if (!p.got) view.ball(p.x, 0.72, 0.04, "#ff8aa0");
    });
    view.label(0.22, 0.05, `${tries} tries`, "#f3ead8");
    view.label(0.78, 0.05, String(score), "#ffe08a");
    return { over, score };
  });
}

/* ---------- Skee Roll ---------- */
export function skee(s: Session) {
  const holes = [
    { x: 0.18, v: 10 },
    { x: 0.34, v: 20 },
    { x: 0.5, v: 50 },
    { x: 0.66, v: 30 },
    { x: 0.82, v: 10 },
  ];
  let power = 0;
  let pup = true;
  let ball: { t: number; p: number } | null = null;
  let score = 0;
  let rolls = 8;
  let over = false;
  const reset = () => {
    score = 0;
    rolls = 8;
    ball = null;
    over = false;
  };
  return loop(s, "skee", "Skee Roll", "Tap to launch on the power", (dt, tap, _w, _h, view) => {
    if (tap && over) reset();
    if (dt > 0 && !over) {
      if (!ball) {
        power += (pup ? 1 : -1) * dt * 0.8;
        if (power > 1) {
          power = 1;
          pup = false;
        }
        if (power < 0) {
          power = 0;
          pup = true;
        }
        if (tap) {
          rolls--;
          ball = { t: 0, p: power };
        }
      } else {
        ball.t += dt;
        if (ball.t > 0.9) {
          const land = 0.18 + ball.p * 0.64;
          const hole = holes.reduce((a, b) => (Math.abs(b.x - land) < Math.abs(a.x - land) ? b : a));
          score += hole.v;
          ball = null;
          if (rolls <= 0) over = true;
        }
      }
    }
    view.box(0.18, 0.12, 0.64, 0.7, "#163044", { d: 0.1, metal: 0.25, rough: 0.45 });
    view.box(0.16, 0.1, 0.02, 0.74, "#c8a15a", { d: 0.16, metal: 0.7 });
    view.box(0.82, 0.1, 0.02, 0.74, "#c8a15a", { d: 0.16, metal: 0.7 });
    holes.forEach((hole) => {
      view.ball(hole.x, 0.22, 0.03, "#041820");
      view.label(hole.x, 0.3, String(hole.v), "#7ec8ff");
    });
    view.box(0.18, 0.84, 0.64, 0.035, "#10202c", { d: 0.08 });
    view.box(0.18, 0.84, 0.64 * power, 0.035, "#7ec8ff", { d: 0.12, lift: 0.02, glow: 0.7 });
    const by = ball ? 0.8 - ball.t * 0.58 : 0.8;
    const bx = ball ? 0.5 + (ball.p - 0.5) * ball.t * 0.3 : 0.5;
    view.ball(bx, by, 0.028, "#f4f7fb");
    view.label(0.22, 0.06, `${rolls} rolls`, "#f3ead8");
    view.label(0.78, 0.06, String(score), "#ffe08a");
    return { over, score };
  });
}

/* ---------- Target Gallery ---------- */
export function gallery(s: Session) {
  type Tgt = { x: number; y: number; life: number };
  let targets: Tgt[] = [];
  let score = 0;
  let misses = 0;
  let time = 36;
  let spawn = 0.4;
  let over = false;
  const reset = () => {
    targets = [];
    score = 0;
    misses = 0;
    time = 36;
    over = false;
  };
  return loop(s, "gallery", "Target Gallery", "Tap the targets", (dt, tap, _w, _h, view) => {
    if (tap && over) reset();
    if (dt > 0 && !over) {
      time -= dt;
      s.onClock?.(Math.max(0, time));
      if (time <= 0 || misses >= 8) over = true;
      spawn -= dt;
      if (spawn <= 0) {
        targets.push({ x: 0.18 + Math.random() * 0.64, y: 0.22 + Math.random() * 0.5, life: 1.1 });
        spawn = Math.max(0.35, 0.8 - score * 0.01);
      }
      for (const t of targets) t.life -= dt;
      if (tap) {
        const hit = targets.find((t) => Math.hypot(t.x - tap.x, t.y - tap.y) < 0.07);
        if (hit) {
          hit.life = 0;
          score++;
        } else {
          misses++;
          view.lose(tap.x, tap.y);
        }
      }
      targets = targets.filter((t) => t.life > 0);
    }
    for (let i = 0; i < 3; i++) {
      view.box(0.08 + i * 0.3, 0.14, 0.24, 0.62, "#2a120c", { d: 0.1, metal: 0.2 });
      view.box(0.08 + i * 0.3, 0.14, 0.24, 0.03, "#e7c27a", { d: 0.12, metal: 0.6, glow: 0.2 });
    }
    for (const t of targets) view.ball(t.x, t.y, 0.04, "#ff6b4a");
    view.label(0.22, 0.06, `${Math.max(0, Math.ceil(time))}s`, "#f3ead8");
    view.label(0.78, 0.06, String(score), "#ffe08a");
    return { over, score };
  });
}

/* ---------- Prize Wheel ---------- */
export function wheel(s: Session) {
  const values = [5, 10, 20, 50, 10, 0, 25, 100];
  let rot = 0;
  let vel = 0;
  let score = 0;
  let spins = 5;
  let over = false;
  let pending = false;
  const reset = () => {
    rot = 0;
    vel = 0;
    score = 0;
    spins = 5;
    over = false;
    pending = false;
  };
  return loop(s, "wheel", "Prize Wheel", "Tap to spin", (dt, tap, _w, _h, view) => {
    if (tap && over) reset();
    if (dt > 0 && !over) {
      if (tap && vel < 0.4 && spins > 0 && !pending) {
        vel = 7 + Math.random() * 3;
        spins--;
        pending = true;
      }
      rot += vel * dt;
      vel = Math.max(0, vel - dt * 1.8);
      if (pending && vel === 0) {
        const top = -Math.PI / 2;
        const a = (((top - rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const seg = Math.floor(a / (Math.PI / 4)) % 8;
        score += values[seg];
        if (values[seg] <= 0) view.lose(0.5, 0.3);
        pending = false;
        if (spins <= 0) over = true;
      }
    }
    const spun = view.prop("wheel", 0.5, 0.46, 7.4, 0, false, 0.1);
    if (spun) {
      const disc = spun.part("rotate-z");
      if (disc) disc.rotation.z = rot;
    }
    view.box(0.46, 0.16, 0.08, 0.045, "#ff5d7a", { d: 0.16, glow: 0.7 });
    view.label(0.22, 0.06, `${spins} spins`, "#f3ead8");
    view.label(0.78, 0.06, String(score), "#ffe08a");
    for (let i = 0; i < 8; i++) {
      const a = rot + (i + 0.5) * (Math.PI / 4) - Math.PI / 2;
      const wx = 0.5 + Math.cos(a) * 0.28;
      const wy = 0.46 + Math.sin(a) * 0.22;
      view.label(wx, wy, String(values[i]), i % 2 ? "#ffe08a" : "#fff6d0");
    }
    {
      const top = -Math.PI / 2;
      const a = (((top - rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const seg = Math.floor(a / (Math.PI / 4)) % 8;
      view.box(0.34, 0.8, 0.32, 0.1, "#1a1408", { d: 0.18, metal: 0.4, glow: 0.15 });
      view.label(0.5, 0.85, String(values[seg]), "#ffe08a");
    }
    return { over, score };
  });
}

/* ---------- Plinko ---------- */
export function plinko(s: Session) {
  const slots = [0, 10, 25, 50, 100, 50, 25, 10, 0];
  type Chip = { x: number; y: number; row: number; vx: number };
  let chip: Chip | null = null;
  let score = 0;
  let left = 8;
  let over = false;
  const reset = () => {
    chip = null;
    score = 0;
    left = 8;
    over = false;
  };
  return loop(s, "plinko", "Plinko Drop", "Tap a column to drop", (dt, tap, _w, _h, view) => {
    if (tap && over) reset();
    if (dt > 0 && !over) {
      if (!chip && tap && left > 0) {
        left--;
        chip = { x: Math.min(0.86, Math.max(0.14, tap.x)), y: 0.12, row: 0, vx: 0 };
      }
      if (chip) {
        chip.y += 0.55 * dt;
        chip.x += chip.vx * dt;
        const rowY = 0.22 + chip.row * 0.07;
        if (chip.y > rowY && chip.row < 8) {
          chip.vx = Math.random() < 0.5 ? -0.35 : 0.35;
          chip.row++;
        }
        if (chip.y > 0.84) {
          const i = Math.min(8, Math.max(0, Math.floor((chip.x - 0.1) / 0.09)));
          score += slots[i];
          if (slots[i] <= 0) view.lose(chip.x, 0.86);
          chip = null;
          if (left <= 0) over = true;
        }
      }
    }
    view.box(0.06, 0.14, 0.88, 0.66, "#0a241c", { d: 0.08 });
    view.box(0.06, 0.14, 0.03, 0.66, "#e7c27a", { d: 0.14, metal: 0.6 });
    view.box(0.91, 0.14, 0.03, 0.66, "#e7c27a", { d: 0.14, metal: 0.6 });
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) view.ball(0.18 + c * 0.09, 0.22 + r * 0.07, 0.012, "#5dcaa5");
    }
    slots.forEach((v, i) => {
      view.box(0.1 + i * 0.09, 0.84, 0.08, 0.08, v >= 100 ? "#1c6a50" : "#0c241c", { d: 0.16, glow: v >= 100 ? 0.45 : 0.1 });
      view.label(0.14 + i * 0.09, 0.88, String(v), "#f3ead8");
    });
    if (chip) view.coin(chip.x, chip.y, 0.02, "#b8ffe4");
    view.label(0.2, 0.06, `${left} chips`, "#f3ead8");
    view.label(0.8, 0.06, String(score), "#ffe08a");
    return { over, score };
  });
}
