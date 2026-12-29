import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  CircleDot,
  Coins,
  Drum,
  Car,
  Flag,
  Footprints,
  Gauge,
  Crosshair,
  Disc3,
  Droplets,
  Grab,
  Grid3x3,
  Layers,
  Music2,
  Orbit,
  PersonStanding,
  Radio,
  Spline,
  Target,
  type LucideIcon,
} from "lucide-react";
import { startMile, type MileHandle } from "@/game/mile";
import { GAMES, readBest, type GameId, type GameMeta } from "@/arcade/catalog";
import { addCredits, costOf, payText, payout, readCredits } from "@/arcade/credits";
import { CHANNEL, TRACKS, WORLD, alreadyDone, bumpStreak, claimRankBonus, inviteLink, markWelcomed, myCode, myVisitor, nextRank, payShare, rankFor, shareOut, streakBonus, welcomed } from "@/arcade/earn";
import { claimArrival, collectEarnings, earnBoard } from "@/arcade/earn.server";
import { startGame } from "@/arcade/play";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JHIOS Arcade" },
      { name: "description", content: "Seafront job games and cabinet apps for Infinite Exchange." },
    ],
  }),
  component: Home,
});

const ICONS: Record<GameId, LucideIcon> = {
  derby: Flag,
  air: Drum,
  punch: Gauge,
  drive: Car,
  step: Footprints,
  pusher: Coins,
  claw: Grab,
  skee: Target,
  gallery: Crosshair,
  wheel: Disc3,
  plinko: Spline,
  squeegee: Droplets,
  hoops: CircleDot,
  signal: Radio,
  runner: PersonStanding,
  pulse: Activity,
  memory: Grid3x3,
  orbit: Orbit,
  stack: Layers,
  bass: Music2,
};

function Home() {
  const [tab, setTab] = useState<"store" | "machines" | "earn">("store");
  const [open, setOpen] = useState<GameMeta | null>(null);
  const [walk, setWalk] = useState(false);
  const [credits, setCredits] = useState(0);
  const [short, setShort] = useState<GameMeta | null>(null);
  useEffect(() => {
    setCredits(readCredits());
    const code = myCode();
    collectEarnings({ data: { code } }).then((r) => {
      if (r.pay) setCredits(addCredits(r.pay));
    }).catch(() => {});
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref && ref !== code && !welcomed()) {
      claimArrival({ data: { code: ref, visitor: myVisitor() } }).then((r) => {
        if (r.ok) {
          markWelcomed();
          setCredits(addCredits(5));
        }
      }).catch(() => {});
    }
  }, []);
  const openGame = (g: GameMeta) => {
    const cost = costOf(g.id);
    if (readCredits() < cost) {
      setShort(g);
      return;
    }
    setCredits(addCredits(-cost));
    setOpen(g);
  };

  if (walk) {
    return (
      <>
        <Walk onBack={() => setWalk(false)} onOpen={openGame} />
        {open && <Phone game={open} onClose={() => { setOpen(null); setCredits(readCredits()); }} />}
        {short && (
          <div className="phone-back" onClick={() => setShort(null)}>
            <div className="phone short" onClick={(e) => e.stopPropagation()}>
              <div className="phone-head">
                <strong>Not enough play credits</strong>
                <button type="button" className="quiet" onClick={() => setShort(null)}>Close</button>
              </div>
              <p className="lede">{short.title} costs {costOf(short.id)}. You have {credits}. Add demo credits from the cashier, or wait until buying is live.</p>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <main className="arcade">
      <header className="arcade-top">
        <div className="mark">
          JHIOS
          <strong>Arcade</strong>
        </div>
        <nav className="tabs">
          <button type="button" className={tab === "store" ? "on" : ""} onClick={() => setTab("store")}>
            Store
          </button>
          <button type="button" className={tab === "machines" ? "on" : ""} onClick={() => setTab("machines")}>
            Machines
          </button>
          <button type="button" className={tab === "earn" ? "on" : ""} onClick={() => setTab("earn")}>
            Earn
          </button>
        </nav>
        <button type="button" className="quiet" onClick={() => setWalk(true)}>
          Golden Mile walk
        </button>
      </header>
      <div className="cashier">
        <span>
          {credits}
          <small>play credits</small>
        </span>
        <p>Play credits only. Not cash. The house edge is built into the payouts. Buying credits is not live.</p>
        <button type="button" onClick={() => setCredits(addCredits(10))}>
          Add 10 demo credits
        </button>
      </div>

      {tab === "earn" ? (
        <Earn onCredit={(n) => setCredits(addCredits(n))} />
      ) : tab === "store" ? (
        <section className="store">
          <p className="lede">
            Original seafront jobs, plus the seven cabinets already in the world. Inspired by the handheld city-sim
            shifts — a window round and a hoop — not a port of any of them.
          </p>
          {(["redemption", "sports", "video"] as const).map((floor) => (
            <div key={floor}>
              <h2 className="floor">{floor === "redemption" ? "Seaside redemption" : floor === "sports" ? "Sports and skill" : "Video cabinets"}</h2>
              <div className="cards">
                {GAMES.filter((g) => g.floor === floor).map((g) => (
                  <article key={g.id} className="card">
                    <div className="icon" style={{ background: g.accent, color: g.ink }}>
                      <Icon id={g.id} />
                    </div>
                    <div className="card-body">
                      <div className="card-title">
                        <strong>{g.title}</strong>
                        <span>{g.tag}</span>
                      </div>
                      <p>{g.blurb}</p>
                      <small className="price">{costOf(g.id)} credits to play</small>
                      <small>{payText(g.id)}</small>
                    </div>
                    <button type="button" className="open" onClick={() => openGame(g)}>
                      Play · {costOf(g.id)}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      ) : (
        <Machines onOpen={openGame} />
      )}

      {open && <Phone game={open} onClose={() => { setOpen(null); setCredits(readCredits()); }} />}
      {short && (
        <div className="phone-back" onClick={() => setShort(null)}>
          <div className="phone short" onClick={(e) => e.stopPropagation()}>
            <div className="phone-head">
              <strong>Not enough play credits</strong>
              <button type="button" className="quiet" onClick={() => setShort(null)}>Close</button>
            </div>
            <p className="lede">{short.title} costs {costOf(short.id)}. You have {credits}. Add demo credits from the cashier, or wait until buying is live.</p>
          </div>
        </div>
      )}
    </main>
  );
}

function Icon({ id }: { id: GameId }) {
  const I = ICONS[id];
  return <I size={26} strokeWidth={1.75} />;
}

function Phone({ game, onClose }: { game: GameMeta; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState("");
  const [paused, setPaused] = useState(false);
  const [clock, setClock] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const cost = costOf(game.id);
  const pausedRef = useRef(false);
  const scoreRef = useRef(0);
  pausedRef.current = paused;

  useEffect(() => {
    setScore(0);
    setBest(readBest(game.id));
    setPaused(false);
    setClock(null);
    setResult(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dead = false;
    const stop = startGame(game.id, {
      canvas,
      alive: () => !dead,
      paused: () => pausedRef.current,
      onScore: (n) => {
        scoreRef.current = n;
        setScore(n);
        setBest(readBest(game.id));
      },
      onClock: (n) => setClock(n),
      onTogglePause: () => setPaused((p) => !p),
      onStatus: (msg) => {
        setStatus(msg);
        setBest(readBest(game.id));
        if (msg.startsWith("Done") || msg.startsWith("Shift over")) {
          const pay = payout(game.id, scoreRef.current);
          if (pay) addCredits(pay);
          setResult(pay ? `PAID +${pay} CREDITS` : `NO PAYOUT · this play cost ${cost}`);
        }
      },
    });
    return () => {
      dead = true;
      stop();
    };
  }, [game.id, round]);

  return (
    <div className="phone-back" onClick={onClose}>
      <div className="phone" onClick={(e) => e.stopPropagation()} style={{ ["--accent" as string]: game.accent }}>
        <div className="phone-bar">
          <span>JHIOS</span>
          <span>{game.tag}</span>
        </div>
        <div className="phone-head">
          <div className="icon sm" style={{ background: game.accent, color: game.ink }}>
            <Icon id={game.id} />
          </div>
          <div>
            <strong>{game.title}</strong>
            <em>{status || game.how}</em>
          </div>
          <button type="button" className="quiet" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="play-wrap"><canvas ref={canvasRef} className="play" /></div>
        <div className={`stake ${result ? (result.startsWith("PAID") ? "won" : "lost") : ""}`}>
          <strong>{cost} credit{cost === 1 ? "" : "s"}</strong>
          <span>this play</span>
          <em>{result ?? payText(game.id)}</em>
        </div>
        <div className="phone-foot">
          <span>
            {score}
            <small>score</small>
          </span>
          <span>
            {best}
            <small>best</small>
          </span>
          {clock !== null && (
            <span>
              {Math.max(0, Math.ceil(clock))}
              <small>time</small>
            </span>
          )}
          <button type="button" onClick={() => setPaused((p) => !p)}>
            {paused ? "Resume" : "Pause"}
          </button>
          <button type="button" onClick={() => { setPaused(false); setRound((n) => n + 1); }}>
            Restart
          </button>
        </div>
        <p className="controls">Finger, mouse, keys or a pad. Stick and arrows aim. A tap, Space or the bottom button acts. Start pauses.</p>
      </div>
    </div>
  );
}

function Earn({ onCredit }: { onCredit: (n: number) => void }) {
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [brought, setBrought] = useState(0);
  const [board, setBoard] = useState<{ code: string; referrals: number }[]>([]);
  const [streak, setStreak] = useState(0);
  useEffect(() => {
    setLink(inviteLink());
    collectEarnings({ data: { code: myCode() } }).then((r) => {
      setBrought(r.referrals);
      if (r.pay) onCredit(r.pay);
      const bonus = claimRankBonus(r.referrals);
      if (bonus) onCredit(bonus);
    }).catch(() => {});
    earnBoard().then(setBoard).catch(() => {});
  }, []);
  const act = async (id: string, title: string, text: string, url: string) => {
    if (alreadyDone(id)) {
      setNote("Already earned for that today.");
      return;
    }
    try {
      const how = await shareOut(title, text, url);
      const pay = payShare(id);
      const n = bumpStreak();
      setStreak(n);
      const extra = streakBonus(n);
      if (pay || extra) onCredit(pay + extra);
      setNote(
        (how === "shared" ? `Shared. +${pay}` : `Link copied. +${pay}`) +
          (extra ? ` and a ${n}-day streak bonus +${extra}.` : " play credits.")
      );
    } catch {
      setNote("Share cancelled.");
    }
  };
  const rank = rankFor(brought);
  const nxt = nextRank(brought);
  return (
    <section className="store">
      <p className="lede">
        Play credits, not cash. You earn them by putting the world and the music in front of someone. A friend who opens your link pays you when you next collect. We cannot see a post, so a post alone does not pay.
      </p>
      <div className="earn-card">
        <strong>{rank.name}</strong>
        <p>{brought} friends opened your link.{nxt ? ` ${nxt.at - brought} more to ${nxt.name}.` : " Top rank."}{streak ? ` Streak ${streak}.` : ""}</p>
        <div className="bar"><i style={{ width: nxt ? `${Math.min(100, (brought / nxt.at) * 100)}%` : "100%" }} /></div>
      </div>
      <div className="earn-card">
        <strong>Your invite link</strong>
        <p>A friend who opens it pays both of you. Rank bonuses pay once.</p>
        <code>{link || "…"}</code>
        <button type="button" onClick={() => act("invite", "Infinite Exchange", "Walk Great Yarmouth. Play the seafront arcade.", link)}>
          Share the arcade · 2
        </button>
      </div>
      <div className="earn-card">
        <strong>The world</strong>
        <p>infiniteexchange.online</p>
        <button type="button" onClick={() => act("world", "Infinite Exchange", "The Great Yarmouth world.", WORLD)}>
          Share the site · 2
        </button>
      </div>
      <div className="earn-card">
        <strong>The channel</strong>
        <p>SCR3WFAC3 on YouTube</p>
        <button type="button" onClick={() => act("channel", "SCR3WFAC3", "SCR3WFAC3 — JHIOS music.", CHANNEL)}>
          Share the channel · 2
        </button>
      </div>
      <h2 className="floor">Share a track</h2>
      <div className="cards">
        {TRACKS.map((tr) => (
          <article key={tr.id} className="card">
            <div className="card-body">
              <div className="card-title"><strong>{tr.title}</strong><span>SCR3WFAC3</span></div>
              <small>2 credits, once a day</small>
            </div>
            <button type="button" className="open" onClick={() => act("track-" + tr.id, tr.title, `${tr.title} — SCR3WFAC3`, tr.url)}>
              Share
            </button>
          </article>
        ))}
      </div>
      {note && <p className="lede">{note}</p>}
      <h2 className="floor">Who is bringing people</h2>
      <div className="board">
        {board.length === 0 && <p className="lede">No one has brought a friend yet.</p>}
        {board.map((row, i) => (
          <div key={row.code} className="board-row">
            <span>{i + 1}</span>
            <code>{row.code}</code>
            <em>{row.referrals}</em>
          </div>
        ))}
      </div>
    </section>
  );
}

function Machines({ onOpen }: { onOpen: (g: GameMeta) => void }) {
  return (
    <section className="machines">
      <p className="lede">
        These are the spots, not the old box cabinets. A scaffold for the window round, a street hoop, and a distinct
        machine for each of the seven already in the world.
      </p>
      <div className="machine-grid">
        {GAMES.map((g) => (
          <button key={g.id} type="button" className="machine" onClick={() => onOpen(g)}>
            <Cabinet game={g} />
            <strong>{g.title}</strong>
            <span>{costOf(g.id)} credits · {g.kind === "job" ? "New spot" : "In the world"}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Cabinet({ game }: { game: GameMeta }) {
  if (game.id === "pusher") {
    return (
      <svg viewBox="0 0 120 150" className="cab" aria-hidden>
        <rect x="20" y="36" width="80" height="78" rx="4" fill="#2a2214" stroke="#e7c27a" strokeWidth="3" />
        <rect x="28" y="48" width="64" height="10" rx="2" fill="#e7c27a" />
        <circle cx="42" cy="78" r="7" fill="#e7c27a" />
        <circle cx="58" cy="80" r="7" fill="#e7c27a" />
        <circle cx="74" cy="76" r="7" fill="#e7c27a" />
        <rect x="36" y="108" width="48" height="10" rx="2" fill="#3a3020" />
      </svg>
    );
  }
  if (game.id === "claw") {
    return (
      <svg viewBox="0 0 120 150" className="cab" aria-hidden>
        <rect x="18" y="24" width="84" height="100" rx="6" fill="#14060c" stroke="#ff5d7a" strokeWidth="3" />
        <line x1="60" y1="34" x2="60" y2="62" stroke="#ff5d7a" strokeWidth="3" />
        <rect x="46" y="62" width="28" height="8" rx="2" fill="#ff5d7a" />
        <rect x="30" y="96" width="16" height="12" fill="#ffd0d8" />
        <rect x="52" y="96" width="16" height="12" fill="#ffd0d8" />
        <rect x="74" y="96" width="16" height="12" fill="#ffd0d8" />
      </svg>
    );
  }
  if (game.id === "squeegee") {
    return (
      <svg viewBox="0 0 120 150" className="cab" aria-hidden>
        <rect x="18" y="18" width="84" height="100" rx="4" fill="#163044" stroke="#c8d4de" strokeWidth="3" />
        <rect x="28" y="28" width="28" height="80" fill="rgba(180,220,255,0.18)" />
        <rect x="8" y="108" width="22" height="18" rx="3" fill="#1c3a52" />
        <rect x="40" y="96" width="36" height="6" rx="2" fill="#d7e6f2" />
        <rect x="56" y="100" width="4" height="16" fill="#8aa0b0" />
      </svg>
    );
  }
  if (game.id === "hoops") {
    return (
      <svg viewBox="0 0 120 150" className="cab" aria-hidden>
        <rect x="56" y="40" width="8" height="90" fill="#6a5038" />
        <rect x="28" y="22" width="64" height="36" rx="3" fill="#e7e2d6" />
        <rect x="46" y="30" width="28" height="14" fill="none" stroke="#c45a2a" strokeWidth="2" />
        <ellipse cx="60" cy="62" rx="16" ry="5" fill="none" stroke="#ff8a3d" strokeWidth="3" />
        <circle cx="60" cy="118" r="8" fill="#e07a2f" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 150" className="cab" aria-hidden>
      <rect x="22" y="28" width="76" height="96" rx="6" fill="#121820" stroke={game.accent} strokeWidth="3" />
      <rect x="30" y="14" width="60" height="16" rx="3" fill={game.accent} />
      <rect x="32" y="42" width="56" height="40" rx="3" fill="#0c1218" />
      <rect x="40" y="108" width="40" height="8" rx="2" fill={game.accent} opacity="0.7" />
    </svg>
  );
}

function Walk({ onBack, onOpen }: { onBack: () => void; onOpen: (g: GameMeta) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [walking, setWalking] = useState(false);
  const [place, setPlace] = useState("");
  const [gameSpot, setGameSpot] = useState("");
  const [picker, setPicker] = useState(false);
  const handle = useRef<MileHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dead = false;
    startMile(canvas, (name, game) => {
      setPlace(name);
      setGameSpot(game);
      if (!game) setPicker(false);
    }).then((h) => {
      if (dead) {
        h.dispose();
        return;
      }
      handle.current = h;
      setReady(true);
    });
    return () => {
      dead = true;
      handle.current?.dispose();
    };
  }, []);

  return (
    <main className="mile">
      <canvas ref={canvasRef} />
      <div className="hud">
        <div className="hud-top">
          <div className="mark">
            Great Yarmouth
            <strong>Golden Mile</strong>
          </div>
          <div className="place">{gameSpot || place}</div>
        </div>
        <div className="hud-bottom">
          <span className="keys">WASD move · drag to look · shift run</span>
          <button type="button" className="quiet" style={{ pointerEvents: "auto" }} onClick={onBack}>
            Back to arcade
          </button>
        </div>
        {walking && gameSpot && (
          <button type="button" className="play-spot" onClick={() => setPicker(true)}>
            Play the arcade
            <small>{gameSpot}</small>
          </button>
        )}
        {!walking && (
          <div className="gate">
            <div>
              <button
                type="button"
                disabled={!ready}
                onClick={() => {
                  setWalking(true);
                  handle.current?.setLook(true);
                  canvasRef.current?.requestPointerLock?.();
                }}
              >
                {ready ? "Walk the strip" : "Loading the street"}
              </button>
            </div>
          </div>
        )}
        {picker && (
          <div className="spot-sheet" onClick={() => setPicker(false)}>
            <div onClick={(e) => e.stopPropagation()}>
              <strong>Every cabinet at {gameSpot}</strong>
              <div className="spot-list">
                {GAMES.map((g) => (
                  <button key={g.id} type="button" onClick={() => { setPicker(false); onOpen(g); }}>
                    <span style={{ background: g.accent }} />
                    {g.title}
                    <small>{costOf(g.id)} credits</small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
