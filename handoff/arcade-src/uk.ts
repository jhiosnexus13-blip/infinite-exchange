import { writeBest, type GameId } from "./catalog";
import { payout } from "./credits";
import { hands } from "./input";
import { createStage, type Stage } from "./stage";
import { sfx } from "./sound";

type Session = {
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
type Hit = { over?: boolean; score: number; bust?: boolean };

function run(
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
  const pad = hands(c, { onStart: () => s.onTogglePause?.() });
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
    (s as Session & { px?: number }).px = sample.x;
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
          writeBest(id, r.score);
          s.onStatus(`Done · best ${readBestSafe(id)}`);
          const pay = payout(id, r.score);
          view.banner(pay > 0 ? "win" : "lose", pay > 0 ? "WIN" : "LOSS", pay > 0 ? `+${pay} credits` : "No credits back");
        }
      } else if (over) {
        over = false;
        view.dismiss();
      }
    } else step(0, null, w, h, view);
    if (!started) view.veil(title, hint);
    if (over) view.veil("Tap to play again", "Starts a new play, same as Play again");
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

function readBestSafe(id: string) {
  try {
    return Number(localStorage.getItem(`jhios.arcade.${id}`) || 0) || 0;
  } catch {
    return 0;
  }
}

/* ---------- Pier Derby ---------- */
export function derby(s: Session) {
  const names = ["Bay", "Mile", "Pier", "Dune"];
  const pays = [1, 1, 2, 3];
  let pick = -1;
  let pos = [0, 0, 0, 0];
  // Each race every horse draws its own pace and rhythm, so no lane is favoured.
  let pace = [0, 0, 0, 0];
  let swing = [0, 0, 0, 0];
  let rate = [0, 0, 0, 0];
  let phase = [0, 0, 0, 0];
  let clock = 0;
  let hoof = 0;
  let racing = false;
  let score = 0;
  let over = false;
  const off = () => {
    for (let i = 0; i < 4; i++) {
      pace[i] = 0.2 + Math.random() * 0.05;
      swing[i] = 0.05 + Math.random() * 0.05;
      rate[i] = 1.6 + Math.random() * 2.2;
      phase[i] = Math.random() * Math.PI * 2;
    }
    racing = true;
    sfx.off();
  };
  return run(s, "derby", "Pier Derby", "Tap a lane, then the off", (dt, tap, w, h, view) => {
    if (tap && over) s.onReplay?.();
    if (dt > 0 && !over) {
      if (!racing && tap) {
        if (tap.y > 0.24 && tap.y < 0.82) {
          const row = Math.floor((tap.y - 0.24) / 0.14);
          if (row >= 0 && row < 4) {
            pick = row;
            sfx.tap();
          }
        }
        if (tap.y > 0.84 && pick >= 0) off();
      }
      if (racing) {
        clock += dt;
        for (let i = 0; i < 4; i++) {
          const spurt = Math.sin(clock * rate[i] + phase[i]) * swing[i] + (Math.random() - 0.5) * 0.06;
          pos[i] += dt * Math.max(0.08, pace[i] + spurt);
        }
        hoof -= dt;
        if (hoof <= 0) {
          sfx.hoof();
          hoof = 0.13 + Math.random() * 0.05;
        }
        const lead = Math.max(...pos);
        if (lead >= 1) {
          const winner = pos.indexOf(lead);
          score = winner === pick ? pays[pick] : 0;
          over = true;
          sfx.finish();
        }
      }
    }
    // Fit the whole track, horses and lane names inside the visible width on portrait phones.
    const aspect = Math.max(0.3, w / Math.max(1, h));
    const halfW = 12.8 * Math.tan((34 * Math.PI) / 360) * aspect;
    const visL = Math.max(0, 0.5 - halfW / 8);
    const visR = Math.min(1, 0.5 + halfW / 8);
    const left = visL + 0.03;
    const right = visR - 0.015;
    const labelX = right - 0.045;
    const finishX = labelX - 0.075;
    const startX = left + 0.005;
    const horseHalf = 0.075;
    const runFrom = startX + horseHalf + 0.005;
    const runTo = finishX - 0.035;
    view.box(startX, 0.2, 0.012, 0.62, "#f3ead8", { d: 0.16, metal: 0.2 });
    view.box(finishX, 0.2, 0.012, 0.62, "#fff6d0", { d: 0.2, glow: 0.25 });
    names.forEach((n, i) => {
      const y = 0.26 + i * 0.14;
      const on = pick === i;
      view.box(left, y, right - left, 0.1, on ? "#6a3a1a" : "#2a1a10", { d: 0.08, metal: 0.1, rough: 0.75 });
      view.box(left, y - 0.012, right - left, 0.012, "#c8a15a", { d: 0.06, lift: 0.1, metal: 0.7 });
      view.box(left, y + 0.1, right - left, 0.012, "#c8a15a", { d: 0.06, lift: 0.1, metal: 0.7 });
      const hx = runFrom + (runTo - runFrom) * Math.min(1, racing || over ? pos[i] : 0);
      const horse = view.prop("horse", hx, y + 0.05, 0.34, Math.PI, false, 0.4, racing || over ? "Gallop" : "Idle");
      if (!horse) view.ball(hx, y + 0.05, 0.03, "#e7c27a");
      view.label(labelX, y + 0.05, `${n} ${pays[i]}`, on ? "#ffe08a" : "#f3ead8");
    });
    const mid = (left + right) / 2;
    view.box(mid - 0.25, 0.84, 0.5, 0.08, pick >= 0 ? "#e7c27a" : "#2a2218", { d: 0.22, glow: pick >= 0 ? 0.4 : 0 });
    view.label(mid, 0.88, pick >= 0 ? "OFF" : "PICK A LANE", "#1a1408");
    return { over, score, bust: over && score <= 0 };
  });
}

/* ---------- Air Hockey ---------- */
export function air(s: Session) {
  let puck = { x: 0.5, y: 0.5, vx: 0.35, vy: 0.4 };
  let me = 0.5;
  let ai = 0.5;
  let mine = 0;
  let theirs = 0;
  let over = false;
  let score = 0;
  return run(s, "air", "Air Hockey", "Drag the near paddle", (dt, tap, _w, _h, view) => {
    if (tap && over) s.onReplay?.();
    const px = (s as Session & { px?: number }).px;
    if (dt > 0 && !over) {
      if (typeof px === "number") me = Math.min(0.86, Math.max(0.14, px));
      ai += Math.max(-0.5, Math.min(0.5, puck.x - ai)) * dt * 3.2;
      puck.x += puck.vx * dt;
      puck.y += puck.vy * dt;
      if (puck.x < 0.08 || puck.x > 0.92) puck.vx *= -1;
      if (puck.y > 0.86 && Math.abs(puck.x - me) < 0.1) {
        puck.vy = -Math.abs(puck.vy);
        puck.vx += (puck.x - me) * 1.4;
      }
      if (puck.y < 0.14 && Math.abs(puck.x - ai) < 0.1) {
        puck.vy = Math.abs(puck.vy);
        puck.vx += (puck.x - ai) * 1.2;
      }
        if (puck.y > 0.96) {
        theirs++;
        view.lose(puck.x, 0.9);
        puck = { x: 0.5, y: 0.5, vx: 0.3, vy: -0.45 };
      }
      if (puck.y < 0.04) {
        mine++;
        view.win(1, puck.x, 0.12);
        puck = { x: 0.5, y: 0.5, vx: 0.3, vy: 0.45 };
      }
      if (mine >= 3 || theirs >= 3) {
        over = true;
        score = mine > theirs ? 1 : 0;
      }
    }
    const table = view.prop("air", 0.5, 0.5, 7.2, 0, true, 0);
    if (table) {
      const puckM = table.part("puck");
      const near = table.part("player-b");
      const far = table.part("player-a");
      if (puckM) puckM.position.set((puck.x - 0.5) * 0.82, 0.25, (0.5 - puck.y) * 0.52);
      if (near) near.position.set((me - 0.5) * 0.7, 0.25, -0.2);
      if (far) far.position.set((ai - 0.5) * 0.7, 0.25, 0.2);
    } else {
      view.box(0.06, 0.1, 0.88, 0.8, "#0c3a52", { d: 0.2, metal: 0.2, rough: 0.55 });
      view.box(0.08, 0.48, 0.84, 0.015, "#7ec8ff", { d: 0.05, lift: 0.22, glow: 0.5 });
      view.ball(0.5, 0.5, 0.04, "#7ec8ff");
      view.box(me - 0.08, 0.84, 0.16, 0.03, "#7ad4ff", { d: 0.16, lift: 0.16, glow: 0.35 });
      view.box(ai - 0.08, 0.12, 0.16, 0.03, "#ff8a3d", { d: 0.16, lift: 0.16, glow: 0.3 });
      view.ball(puck.x, puck.y, 0.028, "#f4f7fb");
    }
    view.label(0.16, 0.06, String(mine), "#7ad4ff");
    view.label(0.84, 0.06, String(theirs), "#ff8a3d");
    return { over, score, bust: over && score <= 0 };
  });
}

/* ---------- Punch Meter ---------- */
export function punch(s: Session) {
  let marker = 0;
  let dir = 1;
  let stopped = false;
  let score = 0;
  let over = false;
  return run(s, "punch", "Punch Meter", "Tap on the gold band", (dt, tap, _w, _h, view) => {
    if (tap && over) s.onReplay?.();
    if (dt > 0 && !over) {
      if (!stopped) {
        marker += dir * dt * 0.85;
        if (marker > 1) {
          marker = 1;
          dir = -1;
        }
        if (marker < 0) {
          marker = 0;
          dir = 1;
        }
        if (tap) {
          stopped = true;
          const band = Math.abs(marker - 0.82);
          score = band < 0.05 ? 95 : band < 0.12 ? 75 : Math.round((1 - band) * 40);
          over = true;
        }
      }
    }
    view.box(0.42, 0.08, 0.16, 0.55, "#c23a4a", { d: 0.42, metal: 0.15, rough: 0.55 });
    view.ball(0.5, 0.1, 0.045, "#8a2030");
    view.box(0.49, 0.04, 0.02, 0.08, "#d7d2c8", { d: 0.04, metal: 0.8 });
    view.box(0.12, 0.7, 0.76, 0.1, "#1a1018", { d: 0.18, metal: 0.4 });
    for (let i = 0; i <= 8; i++) view.box(0.14 + i * 0.088, 0.68, 0.008, 0.03, "#f3ead8", { d: 0.04, lift: 0.2 });
    view.box(0.12 + 0.76 * 0.74, 0.7, 0.76 * 0.12, 0.1, "#e7c27a", { d: 0.22, lift: 0.02, glow: 0.8 });
    view.ball(0.12 + 0.76 * marker, 0.75, 0.028, "#fff6e8");
    view.label(0.5, 0.88, stopped ? String(score) : "GOLD BAND", stopped ? "#ffe08a" : "#f3ead8");
    return { over, score, bust: over && score < 70 };
  });
}

/* ---------- Coast Drive ---------- */
export function drive(s: Session) {
  let lane = 1;
  let cars: { lane: number; y: number }[] = [];
  let spawn = 0.8;
  let score = 0;
  let over = false;
  let t = 0;
  let bust = false;
  return run(s, "drive", "Coast Drive", "Drag or the arrows change lane", (dt, tap, _w, _h, view) => {
    if (tap && over) s.onReplay?.();
    if (dt > 0 && !over) {
      t += dt;
      const px = (s as Session & { px?: number }).px;
      if (typeof px === "number") lane = px < 0.34 ? 0 : px > 0.66 ? 2 : 1;
      spawn -= dt;
      if (spawn <= 0) {
        cars.push({ lane: Math.floor(Math.random() * 3), y: -0.1 });
        spawn = Math.max(0.45, 0.9 - score * 0.01);
      }
      const sp = 0.35 + Math.min(0.25, score * 0.005);
      for (const c of cars) c.y += sp * dt;
      if (cars.some((c) => c.lane === lane && c.y > 0.78 && c.y < 0.9)) {
        over = true;
        bust = true;
        view.lose(0.15 + lane * 0.26, 0.84);
      }
      const passed = cars.filter((c) => c.y > 1).length;
      cars = cars.filter((c) => c.y <= 1);
      score += passed;
    }
    view.cam("chase");
    view.mood("coast");
    for (let i = 0; i < 3; i++) view.prop("street", 0.5, 0.2 + i * 0.32, 3.4);
    view.prop("lamp", 0.06, 0.22, 1.15);
    view.prop("lamp", 0.94, 0.62, 1.15);
    for (let i = 0; i < 4; i++) view.prop("road", 0.5, 0.15 + i * 0.28, 4.2);
    for (let i = 0; i < 5; i++) {
      view.prop("barrier", 0.08, 0.1 + i * 0.2, 2.2);
      view.prop("barrier", 0.92, 0.1 + i * 0.2, 2.2);
    }
    const keys = ["carOrange", "carRed", "carGreen"] as const;
    cars.forEach((c, i) => {
      const placed = view.prop(keys[i % 3], 0.23 + c.lane * 0.26, c.y, 2.4, Math.PI);
      if (!placed) view.box(0.15 + c.lane * 0.26, c.y, 0.16, 0.08, "#ff8a3d", { d: 0.45, glow: 0.15 });
    });
    const you = view.prop("carWhite", 0.23 + lane * 0.26, 0.82, 2.6, 0);
    if (!you) view.box(0.15 + lane * 0.26, 0.8, 0.16, 0.08, "#7ad4ff", { d: 0.5, glow: 0.25 });
    view.label(0.5, 0.08, String(score), "#f3ead8");
    return { over, score, bust };
  });
}

/* ---------- Step Floor ---------- */
export function step(s: Session) {
  type Note = { dir: number; y: number; dead?: boolean };
  let notes: Note[] = [];
  let spawn = 0.5;
  let score = 0;
  let misses = 0;
  let over = false;
  return run(s, "step", "Step Floor", "Tap a lane. Arrows aim, Space steps", (dt, tap, _w, _h, view) => {
    if (tap && over) s.onReplay?.();
    if (dt > 0 && !over) {
      spawn -= dt;
      if (spawn <= 0) {
        notes.push({ dir: Math.floor(Math.random() * 4), y: -0.05 });
        spawn = Math.max(0.4, 0.75 - score * 0.008);
      }
      for (const n of notes) n.y += 0.4 * dt;
      if (tap) {
        const lanes = [0.17, 0.39, 0.61, 0.83];
        let dir = 0;
        for (let i = 1; i < lanes.length; i++) if (Math.abs(lanes[i] - tap.x) < Math.abs(lanes[dir] - tap.x)) dir = i;
        const hit = notes.find((n) => n.dir === dir && Math.abs(n.y - 0.78) < 0.07);
        if (hit) {
          hit.dead = true;
          score++;
        } else {
          misses++;
          view.lose(tap.x, 0.82);
        }
      }
      for (const n of notes) if (n.y > 0.94) misses++;
      notes = notes.filter((n) => !n.dead && n.y < 0.94);
      if (misses >= 8) over = true;
    }
    view.prop("dance", 0.5, 0.46, 6.6, 0, false, -1.1);
    const arrows = ["<", "^", "v", ">"];
    for (let i = 0; i < 4; i++) {
      view.box(0.08 + i * 0.22, 0.12, 0.18, 0.68, "#140814", { d: 0.06, metal: 0.2, rough: 0.6 });
      view.box(0.08 + i * 0.22, 0.76, 0.18, 0.05, "#ff4db8", { d: 0.1, lift: 0.08, glow: 0.9 });
      view.label(0.17 + i * 0.22, 0.785, arrows[i], "#fff0fb");
    }
    for (const n of notes) view.coin(0.17 + n.dir * 0.22, n.y, 0.026, "#ff4db8");
    view.label(0.5, 0.05, String(score), "#f3ead8");
    return { over, score, bust: over };
  });
}
