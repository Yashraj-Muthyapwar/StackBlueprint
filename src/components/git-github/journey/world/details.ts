/**
 * Small parts that the stations share: tiled roofs, framed boards, windows, railings and the
 * things people leave on a platform. Each one adds to a Sculpt, so it costs no extra draw call.
 */
import type { Sculpt } from "@/components/journey/world/sculpt";
import { TONE, roof } from "./kit";

type Vec = [number, number, number];
export const FLAT: Vec = [Math.PI / 2, 0, 0];
const LONG: Vec = [0, 0, Math.PI / 2];

/** A gable roof with rows of tiles, a ridge and white edge boards. */
export function tiled(s: Sculpt, [x, y, z]: Vec, [w, h, d]: Vec, color: string, row: string) {
  roof(s, [x, y, z], [w, h, d], color);
  const pitch = Math.atan2(h, d / 2);
  const length = Math.hypot(h, d / 2);
  const rows = Math.max(3, Math.round(length / 0.34));
  for (const side of [1, -1]) {
    const rot: Vec = [pitch * side, 0, 0];
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.15) / rows;
      s.box(w + 0.04, 0.05, 0.1, row, {
        at: [x, y + h * t + 0.03, z + side * (d / 2) * (1 - t)],
        rot,
      });
    }
    for (const end of [-1, 1])
      s.box(0.1, 0.16, length + 0.1, TONE.cream, {
        at: [x + end * (w / 2 + 0.04), y + h / 2 + 0.02, z + side * (d / 4)],
        rot,
      });
  }
  s.box(w + 0.16, 0.14, 0.22, row, { at: [x, y + h + 0.03, z] });
}

/** The frame, bolts and faint grid of a board. `z` is the front face of its panel. */
export function board(
  s: Sculpt,
  [x, y, z]: Vec,
  [w, h]: [number, number],
  frame: string,
  grid = true,
) {
  const t = 0.16;
  for (const k of [-1, 1]) {
    s.box(w + t, t, 0.2, frame, { at: [x, y + (k * h) / 2, z + 0.03] });
    s.box(t, h + t, 0.2, frame, { at: [x + (k * w) / 2, y, z + 0.03] });
    for (const e of [-1, 1])
      s.tube(0.06, 0.06, 0.06, TONE.amber, {
        at: [x + (k * w) / 2, y + (e * h) / 2, z + 0.15],
        rot: FLAT,
      });
  }
  if (!grid) return;
  const columns = Math.round(w / 0.9);
  const rows = Math.round(h / 0.9);
  for (let i = 1; i < columns; i++)
    s.box(0.018, h - t, 0.012, "#35415a", { at: [x + (i / columns - 0.5) * w, y, z + 0.008] });
  for (let i = 1; i < rows; i++)
    s.box(w - t, 0.018, 0.012, "#35415a", { at: [x, y + (i / rows - 0.5) * h, z + 0.008] });
}

/** A window frame with a cross and a sill. The pane itself is drawn by the station. */
export function sash(s: Sculpt, [x, y, z]: Vec, w: number, h: number, color: string = TONE.white) {
  for (const k of [-1, 1]) {
    s.box(w + 0.16, 0.09, 0.12, color, { at: [x, y + (k * h) / 2, z] });
    s.box(0.09, h + 0.1, 0.12, color, { at: [x + (k * w) / 2, y, z] });
  }
  s.box(0.05, h, 0.08, color, { at: [x, y, z + 0.02] })
    .box(w, 0.05, 0.08, color, { at: [x, y, z + 0.02] })
    .box(w + 0.34, 0.08, 0.24, TONE.stone, { at: [x, y - h / 2 - 0.08, z + 0.06] });
}

/** Lines of brick or stone across a wall that faces the camera. */
export function courses(
  s: Sculpt,
  [x, y, z]: Vec,
  [w, h]: [number, number],
  color: string,
  gap = 0.42,
) {
  for (let up = gap, i = 0; up < h - 0.1; up += gap, i++) {
    s.box(w + 0.02, 0.035, 0.03, color, { at: [x, y + up, z] });
    const bricks = Math.max(2, Math.round(w / 0.8));
    for (let k = 0; k < bricks; k++) {
      const across = ((k + (i % 2 ? 0.75 : 0.25)) / bricks - 0.5) * w;
      if (up + gap < h) s.box(0.035, gap, 0.03, color, { at: [x + across, y + up + gap / 2, z] });
    }
  }
}

export function railing(s: Sculpt, [x, y, z]: Vec, w: number, color: string, turn = 0) {
  const [c, n] = [Math.cos(turn), Math.sin(turn)];
  const posts = Math.max(2, Math.round(w / 0.55) + 1);
  for (let i = 0; i < posts; i++) {
    const a = (i / (posts - 1) - 0.5) * w;
    s.box(0.06, 0.6, 0.06, color, { at: [x + a * c, y + 0.3, z - a * n] });
  }
  for (const up of [0.32, 0.6])
    s.box(w + 0.06, 0.06, 0.07, color, { at: [x, y + up, z], rot: [0, turn, 0] });
}

export function ladder(s: Sculpt, [x, y, z]: Vec, h: number, color: string = TONE.steel) {
  for (const k of [-0.2, 0.2]) s.box(0.06, h, 0.06, color, { at: [x + k, y + h / 2, z] });
  for (let up = 0.3; up < h; up += 0.36) s.box(0.4, 0.05, 0.05, color, { at: [x, y + up, z] });
}

export function crate(
  s: Sculpt,
  [x, y, z]: Vec,
  size: number,
  color: string = TONE.wood,
  turn = 0,
) {
  const rot: Vec = [0, turn, 0];
  s.box(size, size, size, color, { at: [x, y + size / 2, z], rot });
  for (const up of [0.1, 0.9])
    s.box(size * 1.06, size * 0.14, size * 1.06, TONE.woodDark, {
      at: [x, y + size * up, z],
      rot,
    });
}

export function barrel(s: Sculpt, [x, y, z]: Vec, color: string = TONE.wood) {
  s.tube(0.25, 0.25, 0.7, color, { at: [x, y + 0.35, z] }, 12);
  for (const up of [0.12, 0.35, 0.58])
    s.tube(0.275, 0.275, 0.06, TONE.slateDark, { at: [x, y + up, z] }, 12);
}

/** A flower box. */
export function planter(s: Sculpt, [x, y, z]: Vec, w: number, bloom: string) {
  s.box(w, 0.3, 0.4, TONE.woodDark, { at: [x, y + 0.15, z] });
  const count = Math.max(2, Math.round(w / 0.28));
  for (let i = 0; i < count; i++) {
    const across = ((i + 0.5) / count - 0.5) * (w - 0.1);
    s.ball(0.18, i % 2 ? "#4f8f52" : "#6fab5c", { at: [x + across, y + 0.38, z] });
    s.ball(0.085, i % 3 ? bloom : TONE.cream, { at: [x + across, y + 0.55, z + 0.08] }, 0);
  }
}

export function bench(s: Sculpt, [x, y, z]: Vec, w: number, back = true) {
  for (const k of [-0.16, 0, 0.16]) s.box(w, 0.07, 0.13, TONE.wood, { at: [x, y + 0.5, z + k] });
  if (back)
    for (const up of [0.76, 0.96])
      s.box(w, 0.13, 0.06, TONE.wood, { at: [x, y + up, z - 0.3], rot: [-0.14, 0, 0] });
  for (const k of [-1, 1]) {
    const at = x + k * (w / 2 - 0.18);
    s.box(0.09, 0.5, 0.5, TONE.slateDark, { at: [at, y + 0.25, z] });
    if (back) s.box(0.07, 0.62, 0.07, TONE.slateDark, { at: [at, y + 0.76, z - 0.35] });
  }
}

/** A pole with a pennant. */
export function flag(s: Sculpt, [x, y, z]: Vec, h: number, color: string) {
  s.tube(0.04, 0.05, h, TONE.steel, { at: [x, y + h / 2, z] }, 6)
    .orb(0.09, TONE.amber, { at: [x, y + h + 0.05, z] })
    .box(0.9, 0.5, 0.04, color, { at: [x + 0.48, y + h - 0.3, z], rot: [0, 0.25, 0] })
    .box(0.9, 0.12, 0.05, TONE.cream, { at: [x + 0.48, y + h - 0.3, z], rot: [0, 0.25, 0] });
}

/** A raised edge around a tray or a pad. */
export function rim(s: Sculpt, [x, y, z]: Vec, [w, d]: [number, number], color: string) {
  for (const k of [-1, 1]) {
    s.box(w + 0.12, 0.12, 0.1, color, { at: [x, y, z + (k * d) / 2] });
    s.box(0.1, 0.12, d + 0.12, color, { at: [x + (k * w) / 2, y, z] });
  }
}

/** A pipe that runs along the platform, with its joints. */
export function pipe(s: Sculpt, [x, y, z]: Vec, w: number, color: string, r = 0.1) {
  s.tube(r, r, w, color, { at: [x, y, z], rot: LONG }, 10);
  for (const k of [-0.5, 0, 0.5])
    s.tube(r * 1.4, r * 1.4, 0.12, TONE.steel, { at: [x + k * w * 0.94, y, z], rot: LONG }, 10);
}
