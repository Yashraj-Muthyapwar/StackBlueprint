import * as T from "three";
import { Model, group, pi } from "./model";
import { skiff } from "./harbor";
import { step } from "./city";

/**
 * The land and open sea that only the final flyover sees. Each terrace is a slab made for its
 * close-up, so from above the town needs a hillside under it and water that reaches the horizon.
 */
export function vista(m: Model, g: T.Group) {
  const { random, pick } = m;
  const water = new T.Mesh(
    new T.PlaneGeometry(24000, 24000),
    new T.MeshBasicMaterial({ color: m.night ? 0x20566b : 0x36b3be }),
  );
  water.rotation.x = -pi / 2;
  water.position.set(128, -0.62, 0);
  g.add(water);
  const grass = [0x7e963f, 0x668e46, 0x779743, 0x87a341];
  for (let i = 1; i <= 17; i++) {
    const x = step.x * i + 4,
      top = step.y * Math.min(i, 16),
      z = step.z * i;
    // Rock under the slab and the houses, then grass that falls to the shore.
    m.box(g, 0xa27c5e, x, top / 2 - 3, z - 0.2, 15.6, top + 4, 14.8);
    m.put(g, "ball", pick(grass), x, -1, z - 25, 34, top * 2 + 6, 62);
    for (let j = 0; j < 5; j++) {
      const out = random();
      m.put(
        g,
        "ball",
        pick(grass),
        x - 8 + random() * 16,
        -1,
        z + 5 + out * (6 + top * 0.5),
        15 + random() * 9,
        (top * 1.75 + 2) * (1 - out * 0.72),
        15 + random() * 9,
      );
    }
  }
  const foam = m.night ? [0x416e92, 0x4d97a2] : [0x95e9e5, 0x5dcad4, 0x3096b3];
  for (let i = 0; i < 900; i++)
    m.box(
      g,
      pick(foam),
      -160 + random() * 560,
      -0.55,
      -230 + random() * 400,
      2 + random() * 6,
      0.02,
      0.3 + random() * 0.4,
    );
  for (const [x, z, s] of [
    [30, 34, 2],
    [84, 24, 1.7],
    [122, 40, 2.1],
    [196, 0, 1.8],
  ])
    skiff(m, group(g), x!, z!, s!, s! > 1.9);
}

/**
 * Where to stand, looking along `forward`, so that every point fits inside a part of the screen.
 * The frame is [left, right, bottom, top] from -1 to 1, and `tan` is half the view's height.
 */
export function standBack(
  points: readonly T.Vector3[],
  forward: T.Vector3,
  tan: number,
  aspect: number,
  [left, right, bottom, top]: readonly [number, number, number, number],
) {
  const across = new T.Vector3().crossVectors(forward, new T.Vector3(0, 1, 0)).normalize();
  const up = new T.Vector3().crossVectors(across, forward);
  const fit = (axis: T.Vector3, low: number, high: number) => {
    const edge = (k: number) => points.map((p) => p.dot(axis) - k * p.dot(forward));
    const a = Math.max(...edge(high)),
      b = Math.min(...edge(low));
    return {
      depth: (a - b) / (low - high),
      at: (depth: number) => (a + high * depth + b + low * depth) / 2,
    };
  };
  const h = fit(across, left * tan * aspect, right * tan * aspect),
    v = fit(up, bottom * tan, top * tan);
  const depth = Math.min(h.depth, v.depth);
  return new T.Vector3()
    .addScaledVector(across, h.at(depth))
    .addScaledVector(up, v.at(depth))
    .addScaledVector(forward, depth);
}
