export type Sample = { x: number; y: number; act: boolean; held: boolean };

let quietUntil = 0;
/** After a replay, swallow presses for a moment so the second tap of a double tap cannot play the new round. */
export function quietInput(ms: number) { quietUntil = performance.now() + ms; }
const quiet = () => performance.now() < quietUntil;

const STEER = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"]);

function clamp(n: number) {
  return Math.min(0.96, Math.max(0.04, n));
}

/** One aim and one action for a finger, a mouse, the keyboard and a standard pad. */
export function hands(
  el: HTMLElement,
  opt?: { jump?: boolean; onStart?: () => void; x?: number; y?: number },
) {
  const aim = { x: opt?.x ?? 0.5, y: opt?.y ?? 0.5 };
  let act = false;
  let held = false;
  let pid: number | null = null;
  const keys = new Set<string>();
  const seen = { south: false, up: false, start: false };

  const at = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    aim.x = clamp((e.clientX - b.left) / Math.max(1, b.width));
    aim.y = clamp((e.clientY - b.top) / Math.max(1, b.height));
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (quiet()) { e.preventDefault(); return; }
    e.preventDefault();
    pid = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    at(e);
    held = true;
    act = true;
  };
  const move = (e: PointerEvent) => {
    if (pid !== e.pointerId) return;
    at(e);
  };
  const up = (e: PointerEvent) => {
    if (pid !== e.pointerId) return;
    pid = null;
    held = keys.has("Space") || keys.has("Enter") || keys.has("KeyZ") || keys.has("KeyX");
  };
  const bump = (code: string) => {
    if (code === "ArrowLeft" || code === "KeyA") aim.x = clamp(aim.x - 0.2);
    if (code === "ArrowRight" || code === "KeyD") aim.x = clamp(aim.x + 0.2);
    if (!opt?.jump && (code === "ArrowUp" || code === "KeyW")) aim.y = clamp(aim.y - 0.16);
    if (code === "ArrowDown" || code === "KeyS") aim.y = clamp(aim.y + 0.16);
  };
  const onKey = (e: KeyboardEvent) => {
    const jump = !!opt?.jump && (e.code === "ArrowUp" || e.code === "KeyW");
    const action = e.code === "Space" || e.code === "Enter" || e.code === "KeyZ" || e.code === "KeyX" || jump;
    if (!STEER.has(e.code) && !action) return;
    e.preventDefault();
    if (e.type === "keydown") {
      const fresh = !keys.has(e.code);
      keys.add(e.code);
      if (fresh && STEER.has(e.code)) bump(e.code);
      if (fresh && action && !quiet()) {
        act = true;
        held = true;
      }
    } else {
      keys.delete(e.code);
      held = pid !== null || keys.has("Space") || keys.has("Enter") || keys.has("KeyZ") || keys.has("KeyX");
    }
  };

  el.addEventListener("pointerdown", down);
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  addEventListener("keydown", onKey);
  addEventListener("keyup", onKey);

  return {
    poll(dt: number): Sample {
      const step = Math.min(0.05, dt) * 0.85;
      if (keys.has("ArrowLeft") || keys.has("KeyA")) aim.x = clamp(aim.x - step);
      if (keys.has("ArrowRight") || keys.has("KeyD")) aim.x = clamp(aim.x + step);
      if (!opt?.jump && (keys.has("ArrowUp") || keys.has("KeyW"))) aim.y = clamp(aim.y - step);
      if (keys.has("ArrowDown") || keys.has("KeyS")) aim.y = clamp(aim.y + step);
      const pads = navigator.getGamepads?.();
      let pad: Gamepad | null = null;
      if (pads) for (const g of pads) if (g?.connected) pad = g;
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.2) aim.x = clamp(aim.x + ax * step * 1.6);
        if (Math.abs(ay) > 0.2 && !opt?.jump) aim.y = clamp(aim.y + ay * step * 1.6);
        const pressed = (i: number) => {
          const b = pad!.buttons[i];
          return !!b && (b.pressed || b.value > 0.45);
        };
        if (pressed(14)) aim.x = clamp(aim.x - step);
        if (pressed(15)) aim.x = clamp(aim.x + step);
        if (pressed(12) && !opt?.jump) aim.y = clamp(aim.y - step);
        if (pressed(13)) aim.y = clamp(aim.y + step);
        const south = pressed(0) || pressed(7);
        if (south && !seen.south && !quiet()) act = true;
        seen.south = south;
        const upPad = pressed(12);
        if (opt?.jump && upPad && !seen.up && !quiet()) act = true;
        seen.up = upPad;
        const start = pressed(9);
        if (start && !seen.start) opt?.onStart?.();
        seen.start = start;
        if (pressed(14) && !keys.has("padL")) {
          keys.add("padL");
          aim.x = clamp(aim.x - 0.2);
        }
        if (!pressed(14)) keys.delete("padL");
        if (pressed(15) && !keys.has("padR")) {
          keys.add("padR");
          aim.x = clamp(aim.x + 0.2);
        }
        if (!pressed(15)) keys.delete("padR");
        if (!opt?.jump && pressed(12) && !keys.has("padU")) {
          keys.add("padU");
          aim.y = clamp(aim.y - 0.16);
        }
        if (!pressed(12)) keys.delete("padU");
        if (pressed(13) && !keys.has("padD")) {
          keys.add("padD");
          aim.y = clamp(aim.y + 0.16);
        }
        if (!pressed(13)) keys.delete("padD");
        held = pid !== null || south || keys.has("Space") || keys.has("Enter") || keys.has("KeyZ") || keys.has("KeyX");
      }
      if (quiet()) { act = false; held = false; }
      const out = { x: aim.x, y: aim.y, act, held };
      act = false;
      return out;
    },
    dispose() {
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("keydown", onKey);
      removeEventListener("keyup", onKey);
    },
  };
}
