/* JHIOS Arcade — standalone phone screen for /arcade/ (adapted from Grok Build's sandbox UI, no React, no server).
   Play credits are local to this browser, have no cash value and cannot be bought or redeemed. */
import { GAMES, readBest, type GameId, type GameMeta } from "./catalog";
import { addCredits, costOf, payText, payout, readCredits } from "./credits";
import { startGame } from "./play";
import { quietInput } from "./input";
import { armSound, onSoundChange, setSound, sfx, shutdownSound, soundIsOn } from "./sound";

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const inFrame = (() => { try { return window.parent !== window; } catch { return true; } })();

const root = $("#app");
root.innerHTML = `
<main class="arcade">
  <header class="arcade-top">
    <div class="mark">JHIOS<strong>Arcade</strong></div>
    <nav class="tabs" aria-label="Arcade sections">
      <button type="button" data-tab="store" class="on">Games</button>
      <button type="button" data-tab="machines">Machines</button>
    </nav>
    <div class="wallet" title="Play credits stay in this browser. No cash value."><b id="cred">0</b> <span>play credits</span></div>
    <button type="button" class="quiet" id="soundBtn" aria-pressed="true">Sound on</button>
    <button type="button" class="quiet" id="back">← Back to world</button>
  </header>
  <section class="store" id="store"></section>
  <section class="machines" id="machines" hidden></section>
  <p class="lede note">Play credits are just for fun: they stay in this browser, have no cash value and cannot be bought, sold or redeemed.</p>
</main>
<div id="phoneHost"></div>`;

const credEl = $("#cred");
const showCredits = () => { credEl.textContent = String(readCredits()); };
showCredits();

const floors: [GameMeta["floor"], string][] = [["redemption", "Seaside redemption"], ["sports", "Sports and skill"], ["video", "Video cabinets"]];
$("#store").innerHTML = `<p class="lede">Original seafront jobs, plus the cabinets already in the world.</p>` + floors.map(([f, name]) => `
  <h2 class="floor">${name}</h2><div class="cards">${GAMES.filter((g) => g.floor === f).map((g) => `
    <article class="card">
      <div class="icon" style="background:${g.accent};color:${g.ink}">${esc(g.tag.slice(0, 2).toUpperCase())}</div>
      <div class="card-body">
        <div class="card-title"><strong>${esc(g.title)}</strong><span>${esc(g.tag)}</span></div>
        <p>${esc(g.blurb)}</p>
        <small class="price">${costOf(g.id)} play credit${costOf(g.id) === 1 ? "" : "s"} to play</small>
        <small>${esc(payText(g.id))}</small>
      </div>
      <button type="button" class="open" data-game="${g.id}">Play · ${costOf(g.id)}</button>
    </article>`).join("")}</div>`).join("");
$("#machines").innerHTML = `<p class="lede">Pick a machine to play.</p><div class="machine-grid">${GAMES.map((g) => `
  <button type="button" class="machine" data-game="${g.id}" style="border-color:${g.accent}">
    <span class="icon" style="background:${g.accent};color:${g.ink};margin:10px auto">${esc(g.tag.slice(0, 2).toUpperCase())}</span>
    <strong>${esc(g.title)}</strong><span>${costOf(g.id)} play credit${costOf(g.id) === 1 ? "" : "s"} · ${g.kind === "job" ? "Seafront job" : "In the world"}</span>
  </button>`).join("")}</div>`;

root.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
  if (!t) return;
  if (t.id !== "soundBtn") { if (t.dataset.game) sfx.start(); else sfx.tap(); }
  if (t.dataset.tab) {
    for (const b of root.querySelectorAll<HTMLButtonElement>("[data-tab]")) b.classList.toggle("on", b === t);
    $("#store").hidden = t.dataset.tab !== "store";
    $("#machines").hidden = t.dataset.tab !== "machines";
  } else if (t.dataset.game) openGame(t.dataset.game as GameId);
});

const soundBtn = $<HTMLButtonElement>("#soundBtn");
const paintSound = (v: boolean) => { soundBtn.textContent = v ? "Sound on" : "Sound off"; soundBtn.setAttribute("aria-pressed", String(v)); soundBtn.classList.toggle("off", !v); };
paintSound(soundIsOn());
onSoundChange(paintSound);
soundBtn.onclick = () => setSound(!soundIsOn());
armSound();

$("#back").onclick = () => {
  closePhone();
  shutdownSound();
  if (inFrame) window.parent.postMessage({ type: "jhios-arcade-close" }, location.origin);
  else location.href = "/world";
};

/* ---------- phone (one game at a time) ---------- */
let stop: (() => void) | null = null;
let current: GameMeta | null = null;
let dropGameSound: (() => void) | null = null;
let lastReplayAt = -1e9;
function closePhone() {
  if (dropGameSound) { dropGameSound(); dropGameSound = null; }
  if (stop) { try { stop(); } catch { /* ignore */ } stop = null; }
  current = null;
  $("#phoneHost").innerHTML = "";
  showCredits();
}

function shortCredits(g: GameMeta) {
  $("#phoneHost").innerHTML = `<div class="phone-back" id="shortBack"><div class="phone short">
    <div class="phone-head"><strong>Not enough play credits</strong><button type="button" class="quiet" id="shortClose">Close</button></div>
    <p class="lede">${esc(g.title)} costs ${costOf(g.id)}. You have ${readCredits()}. Play credits are free and just for fun.</p>
    <div class="phone-foot"><button type="button" id="refill">Top up free play credits</button></div></div></div>`;
  $("#shortClose").onclick = closePhone;
  $("#refill").onclick = () => { addCredits(24); showCredits(); closePhone(); };
}

function openGame(id: GameId) {
  const g = GAMES.find((x) => x.id === id);
  if (!g) return;
  closePhone();
  const cost = costOf(id);
  if (readCredits() < cost) { shortCredits(g); return; }
  addCredits(-cost);
  showCredits();
  current = g;
  $("#phoneHost").innerHTML = `<div class="phone-back" id="phoneBack"><div class="phone" style="--accent:${g.accent}">
    <div class="phone-bar"><span>JHIOS</span><span>${esc(g.tag)}</span></div>
    <div class="phone-head">
      <div class="icon sm" style="background:${g.accent};color:${g.ink}">${esc(g.tag.slice(0, 2).toUpperCase())}</div>
      <div><strong>${esc(g.title)}</strong><em id="status">${esc(g.how)}</em></div>
      <button type="button" class="quiet snd" id="soundGame" aria-pressed="true">Sound on</button>
      <button type="button" class="quiet" id="closeGame">Close</button>
    </div>
    <div class="play-wrap"><canvas class="play" id="play"></canvas></div>
    <div class="stake" id="stake"><strong>${cost} play credit${cost === 1 ? "" : "s"}</strong><span>this play</span><em>${esc(payText(id))}</em></div>
    <div class="phone-foot">
      <span><b id="score">0</b><small>score</small></span>
      <span><b id="best">${readBest(id)}</b><small>best</small></span>
      <span id="clockWrap" hidden><b id="clock"></b><small>time</small></span>
      <button type="button" id="pauseBtn">Pause</button>
      <button type="button" id="restartBtn">Play again · ${cost}</button>
    </div>
    <p class="controls">Finger, mouse, keys or a pad. Stick and arrows aim. A tap, Space or the bottom button acts. Start pauses.</p>
  </div></div>`;
  $("#closeGame").onclick = closePhone;
  const sg = $<HTMLButtonElement>("#soundGame");
  const paintSg = (v: boolean) => { sg.textContent = v ? "Sound on" : "Sound off"; sg.setAttribute("aria-pressed", String(v)); sg.classList.toggle("off", !v); };
  paintSg(soundIsOn());
  dropGameSound = onSoundChange(paintSg);
  sg.onclick = () => setSound(!soundIsOn());
  $("#phoneBack").onclick = (e) => { if (e.target === e.currentTarget) closePhone(); };
  let paused = false;
  const pauseBtn = $<HTMLButtonElement>("#pauseBtn");
  const setPaused = (p: boolean) => { paused = p; pauseBtn.textContent = p ? "Resume" : "Pause"; };
  pauseBtn.onclick = () => setPaused(!paused);
  let endedAt = 0;
  let replayed = false;
  // Every restart (Play again button, or a tap/Space/pad press after the round) comes through here once:
  // one new play, one debit, one result. A second press within 0.8 s is ignored.
  const replay = (fromCanvas: boolean) => {
    const now = performance.now();
    if (replayed || current !== g) return;
    if (fromCanvas && (!endedAt || now - endedAt < 800)) return;
    if (now - lastReplayAt < 800) return;
    lastReplayAt = now;
    replayed = true;
    sfx.start();
    quietInput(600);
    openGame(id);
  };
  $("#restartBtn").onclick = () => replay(false);
  let round = 0;
  const startRound = () => {
    if (stop) { try { stop(); } catch { /* ignore */ } stop = null; }
    const my = ++round;
    let score = 0, paid = false;
    $("#score").textContent = "0";
    const canvas = $<HTMLCanvasElement>("#play");
    stop = startGame(id, {
      canvas,
      alive: () => my === round && current === g,
      onReplay: () => replay(true),
      paused: () => paused,
      onScore: (n) => { score = n; $("#score").textContent = String(n); $("#best").textContent = String(readBest(id)); },
      onClock: (n) => { const w = $("#clockWrap"); if (n === null) { w.hidden = true; } else { w.hidden = false; $("#clock").textContent = String(Math.max(0, Math.ceil(n))); } },
      onTogglePause: () => setPaused(!paused),
      onStatus: (msg) => {
        $("#status").textContent = msg;
        $("#best").textContent = String(readBest(id));
        if (!paid && (msg.startsWith("Done") || msg.startsWith("Shift over"))) {
          paid = true;
          endedAt = performance.now();
          const pay = payout(id, score);
          if (pay) addCredits(pay);
          showCredits();
          const st = $("#stake");
          st.classList.toggle("won", !!pay); st.classList.toggle("lost", !pay);
          st.querySelector("em")!.textContent = pay ? `PAID +${pay} PLAY CREDITS` : `NO PAYOUT · this play cost ${cost}`;
        }
      },
    });
  };
  startRound();
}

addEventListener("keydown", (e) => { if (e.key === "Escape" && current) closePhone(); });
addEventListener("pagehide", () => { closePhone(); shutdownSound(); });

/* Deep link from a world cabinet: /arcade/?game=derby */
const want = new URLSearchParams(location.search).get("game") as GameId | null;
if (want && GAMES.some((g) => g.id === want)) openGame(want);
(window as any).__arcadeReady = true;
