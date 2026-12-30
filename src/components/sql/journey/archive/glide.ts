/**
 * Exact critically damped motion in seconds. Keep velocity across wheel ticks
 * and retargets so each event doesn't restart an ease-in. Limit how far ahead
 * we aim when the map picker skips a whole district.
 */
export function glide(rate: number, reach = Infinity) {
  let speed = 0;
  return (from: number, to: number, dt: number, still: boolean) => {
    const distance = to - from;
    if (still || (Math.abs(distance) < 0.0002 && Math.abs(speed) < 0.005)) {
      speed = 0;
      return to;
    }
    const offset = Math.sign(distance) * Math.min(Math.abs(distance), reach);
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
