import type { Vector3 } from "three";
import { clamp, fbm, lerp, smooth } from "@/components/journey/world/layout";

/** Distance between two stations. */
export const STEP = 34;
/** Where the stations stand, beside the track. The camera travels on the other side. */
export const DECK = -9.4;
export const DECK_TOP = 0.7;
/** Where each merge gate stands, as a share of the way to the next station. */
export const GATE_AT = 0.63;
/** The river crosses the line between stations 4 and 5. */
export const RIVER = 3.34;

export const SWING = 14;
export const WAVE = (Math.PI * 2) / (STEP * 7);
const lineZ = (x: number) => SWING * Math.sin(x * WAVE);
const slope = (x: number) => SWING * WAVE * Math.cos(x * WAVE);

export type Line = ReturnType<typeof createLine>;

/**
 * The shape of the whole world. `u` is the distance along the line in stations, and `side` is
 * the distance from the track: positive towards the camera, negative towards the stations.
 */
export function createLine(regions: number[]) {
  const count = regions.length;
  const last = count - 1;
  const terminal = last + 1.35;

  const at = (u: number, side: number, y: number, out: Vector3) => {
    const x = u * STEP;
    const s = slope(x);
    const n = Math.hypot(1, s);
    return out.set(x - (s / n) * side, y, lineZ(x) + side / n);
  };
  /** Turns a model so that its +x runs along the line and its +z faces the camera. */
  const turn = (u: number) => -Math.atan(slope(u * STEP));
  const zoneAt = (u: number) => regions[clamp(Math.round(u), 0, last)]!;

  const HILLS = [0.7, 0.6, 0.2, 1.2];
  /** 0 in the middle of the river, 1 on dry land. */
  const bank = (x: number, z: number) =>
    smooth(5, 12, Math.abs(x - RIVER * STEP - 9 * Math.sin((z - lineZ(x)) * 0.03)));
  const ground = (x: number, z: number) => {
    const u = x / STEP;
    const side = z - lineZ(x);
    const from = Math.floor(u);
    const scale =
      lerp(HILLS[zoneAt(from)]!, HILLS[zoneAt(from + 1)]!, smooth(0, 1, u - from)) *
      (1 - smooth(last + 0.3, last + 1, u) * 0.75);
    const back = smooth(20, 85, -side) * (3 + fbm(x * 0.02 + 9, z * 0.02) * 30) * scale;
    const far = smooth(95, 180, -side) * (12 + fbm(x * 0.012, z * 0.012 + 4) * 46);
    const front = smooth(38, 90, side) * fbm(x * 0.03, z * 0.03) * 9;
    const rough = smooth(15, 24, Math.abs(side)) * (fbm(x * 0.11, z * 0.11) - 0.4) * 1.1;
    return lerp(-5, back + far + front + rough, bank(x, z));
  };

  return {
    count,
    last,
    terminal,
    at,
    turn,
    zoneAt,
    ground,
    bank,
    sideOf: (x: number, z: number) => z - lineZ(x),
  };
}
