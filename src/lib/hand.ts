// Geometry for the hand-drawn layer: loops, rings, underlines and arrows that
// look pen-drawn. Every generator is seeded, so a mark differs from its
// neighbours but renders identically on every build and page load.

type Point = [number, number];

export function rng(seed: number): () => number {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function toPath(points: Point[]): string {
  return points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
}

// Point and outward normal at distance `s` along a rounded rectangle's edge.
function roundedRectPoint(
  x: number, y: number, w: number, h: number, r: number, s: number,
): [number, number, number, number] {
  const a = w - 2 * r;
  const b = h - 2 * r;
  const q = (Math.PI * r) / 2;
  const total = 2 * a + 2 * b + 4 * q;
  s = ((s % total) + total) % total;
  const arc = (cx: number, cy: number, t0: number, d: number) => {
    const t = t0 + d / r;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t), Math.cos(t), Math.sin(t)] as [number, number, number, number];
  };
  if (s < a) return [x + r + s, y, 0, -1];
  s -= a;
  if (s < q) return arc(x + w - r, y + r, -Math.PI / 2, s);
  s -= q;
  if (s < b) return [x + w, y + r + s, 1, 0];
  s -= b;
  if (s < q) return arc(x + w - r, y + h - r, 0, s);
  s -= q;
  if (s < a) return [x + w - r - s, y + h, 0, 1];
  s -= a;
  if (s < q) return arc(x + r, y + h - r, Math.PI / 2, s);
  s -= q;
  if (s < b) return [x, y + h - r - s, -1, 0];
  s -= b;
  return arc(x + r, y + r, Math.PI, s);
}

/** A rounded-rectangle loop that wobbles and overshoots where it started. */
export function roughLoop(
  x: number, y: number, w: number, h: number,
  radius: number, seed: number, amplitude: number,
): string {
  const rand = rng(seed);
  const r = Math.max(1, Math.min(radius, w / 2 - 1, h / 2 - 1));
  const perimeter = 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r;
  const start = rand() * perimeter;
  const length = perimeter * (1.06 + rand() * 0.06);
  const p1 = rand() * 6.28, p2 = rand() * 6.28;
  const f1 = 2 + rand() * 2, f2 = 5 + rand() * 3;
  const steps = Math.max(60, Math.round(length / 5));
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = start + (length * i) / steps;
    const u = (s / perimeter) * 2 * Math.PI;
    // Low-frequency wobble, plus a drift outward so the overshoot doesn't retrace the start.
    const offset =
      amplitude * (0.6 * Math.sin(f1 * u + p1) + 0.4 * Math.sin(f2 * u + p2)) +
      amplitude * 1.4 * (i / steps);
    const [px, py, nx, ny] = roundedRectPoint(x, y, w, h, r, s);
    points.push([px + nx * offset, py + ny * offset]);
  }
  return toPath(points);
}

/** An ellipse drawn in one stroke, slightly tilted and overshooting. */
export function ring(cx: number, cy: number, rx: number, ry: number, seed: number): string {
  const rand = rng(seed);
  const tilt = (rand() - 0.5) * 0.3;
  const phase = rand() * 6.28;
  const start = rand() * 6.28;
  const turns = 1.1 + rand() * 0.1;
  const n = 80;
  const points: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = start + (i / n) * turns * 2 * Math.PI;
    const grow = 1 + 0.08 * (i / n);
    const wobble = 1 + 0.04 * Math.sin(3 * t + phase);
    const px = rx * grow * wobble * Math.cos(t);
    const py = ry * grow * wobble * Math.sin(t);
    points.push([
      cx + px * Math.cos(tilt) - py * Math.sin(tilt),
      cy + px * Math.sin(tilt) + py * Math.cos(tilt),
    ]);
  }
  return toPath(points);
}

/** A slightly rising, wavering underline across a 400×18 box. */
export function underline(): string {
  const points: Point[] = [];
  for (let i = 0; i <= 40; i++) {
    points.push([i * 10, 10 + Math.sin(i * 0.55) * 2.2 - (i / 40) * 4]);
  }
  return toPath(points);
}

/** A cubic Bézier re-traced with a faint tremor. */
export function shakyCurve(p0: Point, p1: Point, p2: Point, p3: Point, seed: number): string {
  const phase = rng(seed)() * 6;
  const points: Point[] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    // Taper the tremor to zero at both ends so the curve meets its boxes cleanly.
    const j = Math.sin(t * 9 + phase) * 1.1 * Math.sin(Math.PI * t);
    points.push([x + j, y + j * 0.6]);
  }
  return toPath(points);
}

/** A small curved arrow pointing left, for margin notes (40×22 box). */
export function arrowLeft(seed: number): string {
  const rand = rng(seed);
  const startY = 12 + rand() * 4;
  const bend = 4 + rand() * 6;
  return `M38 ${startY.toFixed(1)} Q 20 ${bend.toFixed(1)} 4 14 M4 14 L 10 8 M4 14 L 11 18`;
}
