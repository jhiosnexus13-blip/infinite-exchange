const CODE_KEY = "jhios.earn.code";
const VISITOR_KEY = "jhios.earn.visitor";
const DAY_KEY = "jhios.earn.day";
const DONE_KEY = "jhios.earn.done";
const WELCOMED_KEY = "jhios.earn.welcomed";

export const WORLD = "https://www.infiniteexchange.online";
export const CHANNEL = "https://www.youtube.com/@scr3wfac3gang";

export const TRACKS = [
  { id: "weride", title: "JHIOS We Ride", url: "https://www.youtube.com/watch?v=_-9UG6XI2k8" },
  { id: "madone", title: "Mad One", url: "https://www.youtube.com/watch?v=igAnXRMLAYM" },
  { id: "waiting", title: "Waiting for Nothing", url: "https://www.youtube.com/watch?v=G9ukGmBhsV0" },
  { id: "siren", title: "Masked Siren", url: "https://www.youtube.com/watch?v=zLQ-uioK5aI" },
];

function rand(len: number) {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < len; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

export function myCode() {
  try {
    let c = localStorage.getItem(CODE_KEY);
    if (!c) {
      c = rand(6);
      localStorage.setItem(CODE_KEY, c);
    }
    return c;
  } catch {
    return "local";
  }
}

export function myVisitor() {
  try {
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v) {
      v = rand(12);
      localStorage.setItem(VISITOR_KEY, v);
    }
    return v;
  } catch {
    return "visitor";
  }
}

export function inviteLink() {
  const url = new URL(window.location.href);
  url.searchParams.set("ref", myCode());
  return url.toString();
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function doneSet() {
  try {
    if (localStorage.getItem(DAY_KEY) !== today()) {
      localStorage.setItem(DAY_KEY, today());
      localStorage.setItem(DONE_KEY, "[]");
      return new Set<string>();
    }
    return new Set<string>(JSON.parse(localStorage.getItem(DONE_KEY) || "[]"));
  } catch {
    return new Set<string>();
  }
}

function markDone(id: string) {
  const set = doneSet();
  set.add(id);
  try {
    localStorage.setItem(DAY_KEY, today());
    localStorage.setItem(DONE_KEY, JSON.stringify([...set]));
  } catch {
    /* ignore */
  }
}

export function alreadyDone(id: string) {
  return doneSet().has(id);
}

export async function shareOut(title: string, text: string, url: string) {
  if (navigator.share) {
    await navigator.share({ title, text, url });
    return "shared" as const;
  }
  await navigator.clipboard.writeText(`${text}\n${url}`);
  return "copied" as const;
}

/** Pay for a real share action, once a day. Returns credits added. */
export function payShare(id: string, amount = 2) {
  if (alreadyDone(id)) return 0;
  markDone(id);
  return amount;
}

export function welcomed() {
  try {
    return localStorage.getItem(WELCOMED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markWelcomed() {
  try {
    localStorage.setItem(WELCOMED_KEY, "1");
  } catch {
    /* ignore */
  }
}

const STREAK_KEY = "jhios.earn.streak";
const STREAK_DAY = "jhios.earn.streakday";
const RANK_KEY = "jhios.earn.ranks";

export const RANKS = [
  { at: 0, name: "Visitor", bonus: 0 },
  { at: 1, name: "On the pier", bonus: 5 },
  { at: 3, name: "Regular", bonus: 10 },
  { at: 8, name: "Promoter", bonus: 20 },
  { at: 20, name: "Pier boss", bonus: 40 },
];

export function rankFor(n: number) {
  return [...RANKS].reverse().find((r) => n >= r.at) || RANKS[0];
}

export function nextRank(n: number) {
  return RANKS.find((r) => r.at > n) || null;
}

export function claimRankBonus(referrals: number) {
  let got: string[] = [];
  try { got = JSON.parse(localStorage.getItem(RANK_KEY) || "[]"); } catch { got = []; }
  const due = RANKS.filter((r) => r.at > 0 && referrals >= r.at && !got.includes(r.name));
  if (!due.length) return 0;
  const pay = due.reduce((s, r) => s + r.bonus, 0);
  try { localStorage.setItem(RANK_KEY, JSON.stringify([...got, ...due.map((r) => r.name)])); } catch { /* ignore */ }
  return pay;
}

export function bumpStreak() {
  const day = new Date().toISOString().slice(0, 10);
  let last = "";
  let n = 0;
  try {
    last = localStorage.getItem(STREAK_DAY) || "";
    n = Number(localStorage.getItem(STREAK_KEY) || 0) || 0;
  } catch { /* ignore */ }
  if (last === day) return n;
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  n = last === y ? n + 1 : 1;
  try {
    localStorage.setItem(STREAK_DAY, day);
    localStorage.setItem(STREAK_KEY, String(n));
  } catch { /* ignore */ }
  return n;
}

export function streakBonus(n: number) {
  if (n === 3) return 5;
  if (n === 7) return 10;
  return 0;
}
