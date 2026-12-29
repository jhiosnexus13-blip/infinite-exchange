type Ctx = CanvasRenderingContext2D;

export function night(x: Ctx, w: number, h: number, top: string, mid: string, bottom: string) {
  const g = x.createLinearGradient(0, 0, w * 0.15, h);
  g.addColorStop(0, top);
  g.addColorStop(0.48, mid);
  g.addColorStop(1, bottom);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  const v = x.createRadialGradient(w * 0.5, h * 0.38, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  v.addColorStop(0, "rgba(255,255,255,0.06)");
  v.addColorStop(1, "rgba(0,0,0,0.5)");
  x.fillStyle = v;
  x.fillRect(0, 0, w, h);
}

export function plate(
  x: Ctx,
  a: number,
  b: number,
  w: number,
  h: number,
  fill: string,
  edge: string,
  r = 12,
) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  x.beginPath();
  x.moveTo(a + rr, b);
  x.arcTo(a + w, b, a + w, b + h, rr);
  x.arcTo(a + w, b + h, a, b + h, rr);
  x.arcTo(a, b + h, a, b, rr);
  x.arcTo(a, b, a + w, b, rr);
  x.closePath();
  x.fillStyle = fill;
  x.fill();
  x.lineWidth = 2;
  x.strokeStyle = edge;
  x.stroke();
}

export function disc(x: Ctx, cx: number, cy: number, r: number, light: string, mid: string, dark: string) {
  const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
  g.addColorStop(0, light);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, dark);
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
  x.fillStyle = g;
  x.fill();
  x.beginPath();
  x.arc(cx, cy, Math.max(1, r * 0.42), 0, Math.PI * 2);
  x.strokeStyle = "rgba(255,255,255,0.3)";
  x.lineWidth = Math.max(1, r * 0.08);
  x.stroke();
}
