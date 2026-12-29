export type GameId =
  | "derby"
  | "air"
  | "punch"
  | "drive"
  | "step"
  | "pusher"
  | "claw"
  | "skee"
  | "gallery"
  | "wheel"
  | "plinko"
  | "squeegee"
  | "hoops"
  | "signal"
  | "runner"
  | "pulse"
  | "memory"
  | "orbit"
  | "stack"
  | "bass";

export type GameMeta = {
  id: GameId;
  title: string;
  tag: string;
  blurb: string;
  how: string;
  accent: string;
  ink: string;
  spot: string;
  kind: "job" | "cabinet";
  floor: "redemption" | "sports" | "video";
};

export const GAMES: GameMeta[] = [
  {
    id: "derby",
    title: "Pier Derby",
    tag: "Race",
    blurb: "Four mechanical horses. Pick a lane. The favourite wins more often than it pays.",
    how: "Tap a lane, then the off. The odds are on the board.",
    accent: "#c45a2a",
    ink: "#1a0c04",
    spot: "Proposed: a derby rail on Britannia Pier and one at Pleasure Beach.",
    kind: "job",
    floor: "redemption",
  },
  {
    id: "air",
    title: "Air Hockey",
    tag: "Table",
    blurb: "A table, a puck, a paddle. First to three. The far end plays back.",
    how: "Drag your paddle. Don't let the puck in your goal.",
    accent: "#4db8ff",
    ink: "#041018",
    spot: "Proposed: Joyland yard and a table by the bowling apron.",
    kind: "job",
    floor: "sports",
  },
  {
    id: "punch",
    title: "Punch Meter",
    tag: "Strength",
    blurb: "The marker sweeps the bag. Hit the gold band.",
    how: "Tap when the marker is in the gold.",
    accent: "#ff5d7a",
    ink: "#18060c",
    spot: "Proposed: a bag by the Market Gates apron.",
    kind: "job",
    floor: "sports",
  },
  {
    id: "drive",
    title: "Coast Drive",
    tag: "Drive",
    blurb: "Three lanes on the parade. Move over. Don't clip a car.",
    how: "Tap left or right of the car to change lane.",
    accent: "#ff8a3d",
    ink: "#1a0c04",
    spot: "Proposed: a sit-down cab on Marine Parade.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "step",
    title: "Step Floor",
    tag: "Dance",
    blurb: "Arrows land on the bar. Step the one that matches.",
    how: "Tap the arrow as it hits the line.",
    accent: "#ff4db8",
    ink: "#14031a",
    spot: "Proposed: a dance stage at the plaza edge.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "pusher",
    title: "Penny Pusher",
    tag: "Coin pusher",
    blurb: "Drop a coin. The bar shoves the shelf. Only the ones that clear the lip pay.",
    how: "Tap to drop a coin. The pusher does the rest.",
    accent: "#e7c27a",
    ink: "#1a1408",
    spot: "Proposed: Pleasure Beach arcade row, and a dozer inside Joyland.",
    kind: "job",
    floor: "redemption",
  },
  {
    id: "claw",
    title: "Claw",
    tag: "Crane",
    blurb: "The claw patrols. Drop it on a prize. A clean line picks it up.",
    how: "Tap to drop the claw. Misses cost a try.",
    accent: "#ff5d7a",
    ink: "#18060c",
    spot: "Proposed: Market Gates and the Wellington Pier deck.",
    kind: "job",
    floor: "redemption",
  },
  {
    id: "skee",
    title: "Skee Roll",
    tag: "Alley",
    blurb: "A power bar cycles. Release it up the alley into a scoring hole.",
    how: "Tap to launch on the current power.",
    accent: "#7ec8ff",
    ink: "#041018",
    spot: "Proposed: Britannia Pier and the bowling apron.",
    kind: "job",
    floor: "sports",
  },
  {
    id: "gallery",
    title: "Target Gallery",
    tag: "Shoot",
    blurb: "Targets pop in the windows. Hit them before they drop.",
    how: "Tap a target. Empty taps are misses.",
    accent: "#ff6b4a",
    ink: "#1a0806",
    spot: "Proposed: a stall on the Golden Mile and one at the plaza edge.",
    kind: "job",
    floor: "sports",
  },
  {
    id: "wheel",
    title: "Prize Wheel",
    tag: "Spin",
    blurb: "One shove. It slows. You take the wedge it lands on.",
    how: "Tap to spin. Wait for it to stop.",
    accent: "#d7b15a",
    ink: "#1a1408",
    spot: "Proposed: Cash Casino apron and Magic City.",
    kind: "job",
    floor: "redemption",
  },
  {
    id: "plinko",
    title: "Plinko Drop",
    tag: "Drop",
    blurb: "Choose a slot. The chip rattles down the pegs into a tray.",
    how: "Tap where to drop. The pegs decide the rest.",
    accent: "#5dcaa5",
    ink: "#04140e",
    spot: "Proposed: Leisureland and the North Drive pavement.",
    kind: "job",
    floor: "redemption",
  },
  {
    id: "squeegee",
    title: "Squeegee Shift",
    tag: "Window job",
    blurb: "Wipe the pane before the next drop lands. A soiled blade has to go in the bucket.",
    how: "Drag the blade. Hold to wipe. Droppings soil it — clean it on the bucket.",
    accent: "#7ec8ff",
    ink: "#041018",
    spot: "Proposed: tower glass on Marine Parade, and the tall blocks by Britannia.",
    kind: "job",
    floor: "video",
  },
  {
    id: "hoops",
    title: "Hoop Line",
    tag: "Street job",
    blurb: "A reticle sweeps the ring. Release on the line. Three clean makes light the bonus ball.",
    how: "Tap when the sweep sits in the gold band. Misses break the streak.",
    accent: "#ff8a3d",
    ink: "#1a0c04",
    spot: "Proposed: a hoop by Newtown park steps, and one at the Youth Centre forecourt.",
    kind: "job",
    floor: "sports",
  },
  {
    id: "signal",
    title: "Signal Catch",
    tag: "Reaction",
    blurb: "The ring is red until it isn't. Tap the green, never the red.",
    how: "Wait. Tap only on green. Early is a miss.",
    accent: "#3dffb0",
    ink: "#04140c",
    spot: "Pleasure Beach strip, Cash Casino apron, Venetian Waterways.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "runner",
    title: "Neon Runner",
    tag: "Jump",
    blurb: "The strip keeps throwing crates. Clear them.",
    how: "Tap to jump. Don't clip a crate.",
    accent: "#ff5d7a",
    ink: "#18060c",
    spot: "Pleasure Beach strip, Joyland yard, Newtown park path.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "pulse",
    title: "Pulse Match",
    tag: "Timing",
    blurb: "The needle sweeps. Hit it inside the band.",
    how: "Tap while the needle is in the gold band.",
    accent: "#ffcc33",
    ink: "#1a1404",
    spot: "Pleasure Beach, Magic City, Market Gates apron.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "memory",
    title: "Memory Grid",
    tag: "Sequence",
    blurb: "The tiles flash a pattern. Play it back.",
    how: "Watch, then tap the tiles in order.",
    accent: "#ff6b4a",
    ink: "#1a0806",
    spot: "Leisureland, the plaza, Wellington Pier deck.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "orbit",
    title: "Orbit Deflect",
    tag: "Break",
    blurb: "Keep the spark off the floor. Clear the row.",
    how: "Slide to move the paddle. Don't let the spark fall.",
    accent: "#4db8ff",
    ink: "#041018",
    spot: "Gold Rush, the plaza, Newtown park path.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "stack",
    title: "Screw Stack",
    tag: "Drop",
    blurb: "Drop each plate square. Overhang gets cut.",
    how: "Tap to drop the sliding plate onto the stack.",
    accent: "#ff9a3c",
    ink: "#180c02",
    spot: "Britannia Pier, Wellington Pier, North Drive by the Iron Duke.",
    kind: "cabinet",
    floor: "video",
  },
  {
    id: "bass",
    title: "Bass Drop",
    tag: "Lanes",
    blurb: "Three lanes. Hit the note on the line.",
    how: "Tap the lane as the note crosses the line.",
    accent: "#ff4db8",
    ink: "#14031a",
    spot: "Britannia Pier deck, Youth Centre forecourt.",
    kind: "cabinet",
    floor: "video",
  },
];

export const BEST_KEY = (id: string) => `jhios.arcade.${id}`;

export function readBest(id: string) {
  try {
    return Number(localStorage.getItem(BEST_KEY(id)) || 0) || 0;
  } catch {
    return 0;
  }
}

export function writeBest(id: string, n: number) {
  try {
    const cur = readBest(id);
    if (n > cur) localStorage.setItem(BEST_KEY(id), String(n));
    return Math.max(cur, n);
  } catch {
    return n;
  }
}
