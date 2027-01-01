import { Color } from "three";
import type { BiomeId } from "../types";

/** Ground and rock colours, the same by day and by night. */
export const GROUND: Record<BiomeId, { a: Color; b: Color; rock: Color; path: Color }> = {
  meadow: c4("#7fc857", "#57ab4c", "#a99b86", "#e6cf9d"),
  forest: c4("#4c9a50", "#2f7c4a", "#7d8580", "#c9ab7c"),
  canyon: c4("#e0a254", "#cf7f43", "#b9593a", "#f0cd92"),
  summit: c4("#f4f9ff", "#dbe8f6", "#7f8da3", "#c3cedd"),
};

function c4(a: string, b: string, rock: string, path: string) {
  return { a: new Color(a), b: new Color(b), rock: new Color(rock), path: new Color(path) };
}

export type Mood = {
  top: Color;
  horizon: Color;
  sun: Color;
  sunPower: number;
  sky: Color;
  bounce: Color;
  skyPower: number;
  sea: Color;
};

const mood = (
  top: string,
  horizon: string,
  sun: string,
  sunPower: number,
  sky: string,
  bounce: string,
  skyPower: number,
  sea: string,
): Mood => ({
  top: new Color(top),
  horizon: new Color(horizon),
  sun: new Color(sun),
  sunPower,
  sky: new Color(sky),
  bounce: new Color(bounce),
  skyPower,
  sea: new Color(sea),
});

export const DAY: Record<BiomeId, Mood> = {
  meadow: mood("#3d9be6", "#d3eefa", "#fff0cc", 3.1, "#d4ecff", "#8fb56a", 1.5, "#2fb0c4"),
  forest: mood("#4aa3cf", "#cfeadf", "#ffe9b8", 2.9, "#cfeeea", "#5f8f5a", 1.4, "#2b9d9a"),
  canyon: mood("#5b9fd8", "#fbdcb5", "#ffd59a", 3.3, "#ffe3c4", "#c98652", 1.35, "#3aa5ad"),
  summit: mood("#4f8fe0", "#e2eefb", "#fff6e6", 2.7, "#dcebff", "#a9bcd6", 1.45, "#5cb6d8"),
};

export const NIGHT: Record<BiomeId, Mood> = {
  meadow: mood("#0a1330", "#2a4a78", "#a9c4ff", 1.5, "#5474b8", "#1c3a34", 1.25, "#143f63"),
  forest: mood("#081428", "#1f4a5c", "#a4d0ee", 1.4, "#4a7f9c", "#143028", 1.2, "#12404f"),
  canyon: mood("#150f30", "#5a3a66", "#d6b4f0", 1.5, "#7a62a8", "#4a2a30", 1.2, "#2a3a68"),
  summit: mood("#070f2b", "#2d5080", "#bcd4ff", 1.6, "#5c80c0", "#2a3a5c", 1.3, "#1d4a78"),
};

export const newMood = (): Mood => mood("#000", "#000", "#000", 0, "#000", "#000", 0, "#000");

export function mixMood(out: Mood, a: Mood, b: Mood, t: number) {
  out.top.lerpColors(a.top, b.top, t);
  out.horizon.lerpColors(a.horizon, b.horizon, t);
  out.sun.lerpColors(a.sun, b.sun, t);
  out.sky.lerpColors(a.sky, b.sky, t);
  out.bounce.lerpColors(a.bounce, b.bounce, t);
  out.sea.lerpColors(a.sea, b.sea, t);
  out.sunPower = a.sunPower + (b.sunPower - a.sunPower) * t;
  out.skyPower = a.skyPower + (b.skyPower - a.skyPower) * t;
  return out;
}

/** Accents shared by checkpoints, the path and the explorer. */
export const ACCENT = {
  done: new Color("#12c48b"),
  current: new Color("#ffb020"),
  idle: new Color("#9fb0c3"),
  locked: new Color("#6b7688"),
};
