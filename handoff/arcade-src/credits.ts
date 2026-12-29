const KEY = "jhios.arcade.credits";
const START = 24;

export function readCredits() {
  try {
    const n = localStorage.getItem(KEY);
    const v = Number(n);
    if (n === null || !Number.isFinite(v)) {
      localStorage.setItem(KEY, String(START));
      return START;
    }
    return Math.max(0, v);
  } catch {
    return START;
  }
}

export function addCredits(n: number) {
  const add = Number.isFinite(n) ? n : 0;
  const next = Math.max(0, readCredits() + add);
  try {
    localStorage.setItem(KEY, String(next));
  } catch {
    /* ignore */
  }
  return next;
}

/** Play-credit price to open. Redemption and sports cost more than a video credit. */
export const COST: Record<string, number> = {
  pusher: 2,
  claw: 2,
  wheel: 2,
  plinko: 2,
  derby: 2,
  punch: 2,
  hoops: 1,
  skee: 1,
  gallery: 1,
  air: 1,
  drive: 1,
  step: 1,
  squeegee: 1,
  signal: 1,
  runner: 1,
  pulse: 1,
  memory: 1,
  orbit: 1,
  stack: 1,
  bass: 1,
};

export function costOf(id: string) {
  return COST[id] ?? 1;
}

/** One line the player can read before they spend, and again while they play. */
export function payText(id: string) {
  const cost = costOf(id);
  const stake = `${cost} credit${cost === 1 ? "" : "s"} a play`;
  const how: Record<string, string> = {
    derby: "Your horse pays its odds. A loser pays 0.",
    air: "Win the match and it pays 2. A loss pays 0.",
    punch: "90 or more pays 3. 70 or more pays 1. Under 70 pays 0.",
    drive: "12 cars cleared pays 1. Fewer pays 0.",
    step: "12 hits pays 1. Fewer pays 0.",
    pusher: "Every coin in the tray pays 1.",
    claw: "Each prize pays 1, and it stops at 3.",
    skee: "80 or more pays 2. 40 or more pays 1. Under 40 pays 0.",
    gallery: "12 hits pays 1. Fewer pays 0.",
    wheel: "The wedge is paid in full. A 0 pays nothing.",
    plinko: "The slot is paid in full. A 0 pays nothing.",
    squeegee: "6 panes pays 1. Fewer pays 0.",
    hoops: "8 makes pays 2. 4 makes pays 1. Under 4 pays 0.",
    signal: "8 clean taps pays 1. Fewer pays 0.",
    runner: "12 crates cleared pays 1. Fewer pays 0.",
    pulse: "8 hits pays 1. Fewer pays 0.",
    memory: "A run of 8 pays 1. A miss before that pays 0.",
    orbit: "8 points pays 1. A fall before that pays 0.",
    stack: "8 plates pays 1. A miss pays 0.",
    bass: "12 notes pays 1. Fewer pays 0.",
  };
  return `${stake}. ${how[id] ?? "A clear round can pay 1."}`;
}

/**
 * What a finished round pays back. Tuned so the long-run return sits under the
 * stake: the house edge. Skill can still clear a single round.
 */
export function payout(id: string, score: number) {
  if (id === "derby") return score;
  if (id === "wheel" || id === "plinko" || id === "pusher") return Math.floor(score);
  if (id === "punch") return score >= 90 ? 3 : score >= 70 ? 1 : 0;
  if (id === "claw") return Math.min(3, score);
  if (id === "skee") return score >= 80 ? 2 : score >= 40 ? 1 : 0;
  if (id === "air") return score > 0 ? 2 : 0;
  if (id === "hoops") return score >= 8 ? 2 : score >= 4 ? 1 : 0;
  if (id === "gallery" || id === "step" || id === "drive" || id === "runner" || id === "bass")
    return score >= 12 ? 1 : 0;
  if (id === "signal" || id === "pulse" || id === "memory" || id === "stack" || id === "orbit")
    return score >= 8 ? 1 : 0;
  if (id === "squeegee") return score >= 6 ? 1 : 0;
  return 0;
}
