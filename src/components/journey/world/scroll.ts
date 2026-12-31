/**
 * How every 3D roadmap turns page scrolling into movement, so all tracks feel the same.
 * Positions are measured in levels.
 */

/** Scroll distance between two levels, as a share of the stage height. */
export const PACE = 0.75;

/**
 * Exact critically damped motion in seconds. Keep velocity across wheel ticks
 * and retargets so each event doesn't restart an ease-in. `reach` limits how far
 * ahead we aim, which sets a top speed. Only a jump across many levels goes faster.
 */
export function glide(rate: number, reach = Infinity) {
  let speed = 0;
  return (from: number, to: number, dt: number, still: boolean) => {
    const distance = to - from;
    if (still || (Math.abs(distance) < 0.0002 && Math.abs(speed) < 0.005)) {
      speed = 0;
      return to;
    }
    const offset =
      Math.sign(distance) * Math.min(Math.abs(distance), Math.max(reach, Math.abs(distance) / 3));
    const decay = Math.exp(-rate * dt);
    const drift = (speed - rate * offset) * dt;
    const change = offset * (1 - decay) + drift * decay;
    speed = (speed - rate * drift) * decay;
    if (distance === 0 || change / distance >= 1) {
      speed = 0;
      return to;
    }
    return from + change;
  };
}

/** The camera's own glide: it eases into a move as well as out of it, and has a top speed. */
export const follow = () => glide(5.5, 1.1);

/** Slows the camera a little near a level, so each one gets its moment. */
export const dwell = (s: number) => s - (Math.sin((s % 1) * Math.PI * 2) / (Math.PI * 2)) * 0.12;

/**
 * Eases the page onto a level when a scroll ends close to it. A learner who has just left
 * a level is never pulled back to it. Returns a function that stops listening.
 */
export function settleNear(at: () => number, go: (level: number) => void, busy: () => boolean) {
  const near = (gap: number) => Math.abs(gap) < 0.01;
  let rest = near(at() - Math.round(at())) ? Math.round(at()) : null;
  const settle = () => {
    if (busy()) return;
    const place = at();
    const level = Math.round(place);
    const gap = Math.abs(place - level);
    if (gap > 0.25) rest = null;
    else if (near(gap)) rest = level;
    else if (level !== rest) {
      rest = level;
      go(level);
    }
  };
  window.addEventListener("scrollend", settle);
  return () => window.removeEventListener("scrollend", settle);
}
