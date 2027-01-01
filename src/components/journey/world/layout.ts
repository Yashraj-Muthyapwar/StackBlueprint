/**
 * The shape of the world: where levels sit, how the path winds and how high the
 * ground is. Everything is a pure function of position, so scenery, camera,
 * explorer and terrain always agree with each other.
 *
 * `u` is the distance along the journey in levels: 0 is level 1, 1 is level 2.
 */
import type { BiomeId, WorldLevel } from "../types";

export const STEP = 15;
export const SEA_LEVEL = -0.7;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Small deterministic generator, so the world looks the same on every visit. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(ix: number, iz: number) {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise(x: number, z: number) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  return lerp(
    lerp(hash(ix, iz), hash(ix + 1, iz), sx),
    lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), sx),
    sz,
  );
}

export const fbm = (x: number, z: number) =>
  noise(x, z) * 0.55 + noise(x * 2.1 + 7, z * 2.1 - 3) * 0.3 + noise(x * 4.3, z * 4.3 + 11) * 0.15;

const ROLL: Record<BiomeId, number> = { meadow: 2.2, forest: 3, canyon: 2.4, summit: 3.4 };

function flankHeight(biome: BiomeId, x: number, z: number) {
  const n = fbm(x * 0.055 + 20, z * 0.055);
  switch (biome) {
    case "meadow":
      return n * 5;
    case "forest":
      return n * 13;
    case "canyon": {
      // Flat-topped mesas: quantise the noise, but keep a little slope on each side.
      const v = n * 5;
      const step = Math.floor(v);
      return (step + smooth(0.55, 0.95, v - step)) * 4.4;
    }
    case "summit": {
      const ridge = 1 - Math.abs(noise(x * 0.07, z * 0.07 + 40) * 2 - 1);
      return 4 + ridge * ridge * 21;
    }
  }
}

export type River = { u: number; z: number; y: number };
export type WorldLayout = ReturnType<typeof createLayout>;

export function createLayout(levels: WorldLevel[], biomes: BiomeId[]) {
  const count = levels.length;
  const last = count - 1;
  const xs = levels.map((_, i) => (i % 2 ? 1 : -1) * (6.2 + (hash(i, 9) - 0.5) * 1.6));
  const ys: number[] = [];
  const rivers: River[] = [];

  levels.forEach((level, i) => {
    if (i === 0) return ys.push(1.5);
    const crossing = level.region !== levels[i - 1]!.region;
    ys.push(ys[i - 1]! + (crossing ? 2.8 : 0.9));
    if (crossing) {
      const u = i - 1 + 0.36;
      rivers.push({ u, z: -u * STEP, y: ys[i - 1]! });
    }
  });

  const crossesAfter = (i: number) => i < last && levels[i]!.region !== levels[i + 1]!.region;

  const castleU = last + 2.5;
  const castleY = ys[last]! + 9;

  function elevation(u: number) {
    if (u <= 0) return lerp(ys[0]!, 0.1, smooth(0.15, 1.1, -u));
    if (u >= last) return lerp(ys[last]!, castleY, smooth(0.35, 1.8, u - last));
    const i = Math.floor(u);
    const t = u - i;
    return lerp(
      ys[i]!,
      ys[i + 1]!,
      crossesAfter(i) ? smooth(0.52, 0.96, t) : smooth(0.15, 0.85, t),
    );
  }

  function pathX(u: number) {
    if (u <= 0) return lerp(xs[0]!, 1.5, smooth(0, 1.1, -u));
    if (u >= last) return lerp(xs[last]!, 0, smooth(0, 1.1, u - last));
    const i = Math.floor(u);
    return lerp(xs[i]!, xs[i + 1]!, smooth(0, 1, u - i));
  }

  /** Height the explorer walks at, including bridges and checkpoint platforms. */
  function walkY(u: number) {
    let y = elevation(u);
    for (const river of rivers) {
      const d = Math.abs(u - river.u) * STEP;
      if (d < 3.8) y += 0.14 + 0.6 * (1 - (d / 3.8) ** 2);
    }
    const near = Math.round(u);
    if (near >= 0 && near < count) y += 0.62 * (1 - smooth(1.5, 2.3, Math.abs(u - near) * STEP));
    return y;
  }

  /** Distance from a point to the centre of the path. */
  function pathDistance(x: number, z: number) {
    const u = -z / STEP;
    const slope = (pathX(u + 0.01) - pathX(u - 0.01)) / (0.02 * STEP);
    return Math.abs(x - pathX(u)) / Math.hypot(1, slope);
  }

  /** True where a tree would stand between the camera and a platform. */
  function blocksView(x: number, z: number) {
    const u = -z / STEP;
    if (u < 0.1) return Math.abs(x) < 17;
    for (let i = Math.max(0, Math.floor(u)); i <= Math.min(last, Math.ceil(u)); i++) {
      const front = z + i * STEP;
      if (front > -1 && front < 12 && Math.abs(x - xs[i]! * (1 - front * 0.02)) < 5.2) return true;
    }
    return Math.abs(x) < 3;
  }

  function biomeAt(u: number): { from: BiomeId; to: BiomeId; t: number } {
    for (let r = 0; r < rivers.length; r++) {
      const edge = rivers[r]!.u;
      if (u < edge - 0.4) return { from: biomes[r]!, to: biomes[r]!, t: 0 };
      if (u < edge + 0.4) {
        return { from: biomes[r]!, to: biomes[r + 1]!, t: smooth(edge - 0.4, edge + 0.4, u) };
      }
    }
    const end = biomes[rivers.length]!;
    return { from: end, to: end, t: 0 };
  }

  const landmarks = levels.map((_, i) => {
    const side = Math.sign(xs[i]!);
    return { x: xs[i]! + side * 5.4, y: ys[i]!, z: -i * STEP - 2.2, side };
  });

  const riverCentre = (river: River, x: number) =>
    river.z + Math.sin(x * 0.13 + river.u) * 3 * smooth(6, 22, Math.abs(x - pathX(river.u)));

  function height(x: number, z: number) {
    const u = -z / STEP;
    const ax = Math.abs(x);
    const base = elevation(u);
    const away = smooth(2.6, 10, pathDistance(x, z));
    const { from, to, t } = biomeAt(u);

    let h = base + away * (fbm(x * 0.1, z * 0.1) - 0.45) * lerp(ROLL[from], ROLL[to], t);

    const flank = smooth(14, 34, ax);
    if (flank > 0) {
      const a = flankHeight(from, x, z);
      h += flank * (t ? lerp(a, flankHeight(to, x, z), t) : a);
    }

    // Level ground under each landmark.
    const i = Math.round(-(z + 2.2) / STEP);
    const mark = landmarks[i];
    if (mark) {
      h = lerp(mark.y, h, smooth(2.8, 5.6, Math.hypot(x - mark.x, z - mark.z)));
    }
    if (u > last + 1) {
      const c = Math.hypot(x, z + castleU * STEP);
      h = lerp(castleY, h, smooth(11, 24, c));
    }

    for (const river of rivers) {
      const w = Math.abs(z - riverCentre(river, x));
      if (w < 9) h = lerp(river.y - 1.7, h, smooth(1.7, 3.5 + flank * 5, w));
    }

    // Coastline: open sea around the start, solid mountains further in.
    const ragged = (noise(x * 0.12, z * 0.12) - 0.5) * 9;
    const coast = lerp(21, 74, smooth(0.6, 3.4, u));
    h = lerp(h, -5, smooth(coast, coast + 11, ax + ragged));
    h = lerp(h, -5, smooth(11, 21, z + ragged * 0.5));
    return h;
  }

  return {
    count,
    last,
    xs,
    ys,
    rivers,
    landmarks,
    castleU,
    castleY,
    elevation,
    pathX,
    walkY,
    pathDistance,
    blocksView,
    biomeAt,
    riverCentre,
    height,
  };
}
