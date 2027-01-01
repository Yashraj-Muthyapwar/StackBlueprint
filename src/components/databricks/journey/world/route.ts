import { Curve, Vector3 } from "three";
import { clamp, lerp, smooth } from "@/components/journey/world/layout";

/** Turn and climb between two levels. */
export const TURN = 0.9;
export const RISE = 11;
export const BASE = 9;
/** Distance from the spire to the middle of a machine, and to the pipe in front of it. */
export const RING = 17;
export const PIPE = 24.4;
/** Where each Data Quality Gate stands, as a share of the way to the next level. */
export const GATE_AT = 0.63;

export type Route = ReturnType<typeof createRoute>;

/** The spiral that every level, the pipe and the camera share. Positions are measured in levels. */
export function createRoute(count: number) {
  const last = count - 1;
  const deckY = (i: number) => BASE + i * RISE;
  const coreY = deckY(last) + 24;
  const angle = (u: number) => u * TURN;

  const lift = (u: number) => {
    if (u > last) return lerp(deckY(last), coreY, smooth(0.15, 0.75, u - last));
    const step = Math.floor(u);
    return BASE + RISE * (step + smooth(0.2, 0.8, u - step));
  };
  const onRing = (u: number, radius: number, y: number, out: Vector3) =>
    out.set(Math.sin(angle(u)) * radius, y, Math.cos(angle(u)) * radius);

  /** The pipe dips as it passes a machine, so it never stands in front of one. */
  const pipe = (u: number, out: Vector3) => {
    const level = Math.min(last, Math.max(0, Math.round(u)));
    const dip = 1 - smooth(0.12, 0.34, Math.abs(u - level));
    const radius = PIPE * (1 - smooth(0.5, 1, u - last));
    return onRing(u, radius, lift(u) + lerp(1.7, -0.3, dip), out);
  };

  return { count, last, deckY, coreY, angle, lift, onRing, pipe };
}

/** Part of the pipe as a curve whose parameter stays in step with the level numbers. */
export class PipeCurve extends Curve<Vector3> {
  constructor(
    private route: Route,
    private from: number,
    private to: number,
  ) {
    super();
  }
  override getPoint(t: number, target = new Vector3()) {
    return this.route.pipe(lerp(this.from, this.to, clamp(t)), target);
  }
  override getPointAt(t: number, target = new Vector3()) {
    return this.getPoint(t, target);
  }
  override getTangentAt(t: number, target = new Vector3()) {
    return this.getTangent(t, target);
  }
}
