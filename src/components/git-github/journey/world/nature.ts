/** Living things beside the line: trees, bushes, grass, flowers, falling leaves and birds. */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Vector3,
  type Material,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clamp, lerp, seeded, smooth } from "@/components/journey/world/layout";
import type { Uniforms } from "./land";
import { RIVER, STEP, type Line } from "./line";
import { Pool, TONE } from "./kit";
import { clearOfTracks } from "./track";

const LEAVES = ["#e07a2c", "#d4502c", "#eda93c", "#c23f30", "#b9a23c", "#e8933a"];
const PINES = ["#2f6b52", "#3b7c5c", "#28594a", "#4a8a5e"];
const PARK = ["#5a9a56", "#76ae60", "#8fbb62", "#e0a24c"];
const COLD = ["#3f6184", "#4d5a92", "#5f5596", "#48789a"];
const BUSH = [
  ["#a8a04a", "#c98a3a", "#7f9a4e"],
  ["#4d8260", "#6b9a68", "#3c6f58"],
  ["#5f9f58", "#82b365", "#4b8a55"],
  ["#55689c", "#7566a8", "#4a7f97"],
] as const;
const GRASS = [
  ["#b3ab4e", "#98a84c", "#c9b558"],
  ["#7fa562", "#94b06c", "#6b9560"],
  ["#82b05c", "#9cc06a", "#6fa25a"],
  ["#7888b4", "#8f86bd", "#6a8fae"],
] as const;
const FLOWERS = [
  ["#e5533a", "#ffd25e", "#fff3dc"],
  ["#fff3dc", "#f6c94c", "#8ecbe8"],
  ["#f49ab0", "#fff3f5", "#ffcf5c"],
  ["#d9c2ff", "#9ad4f5", "#ffffff"],
] as const;
const DRIFT = [
  ["#e07a2c", "#d4502c", "#eda93c"],
  ["#fff6d8", "#e8efc4", "#ffffff"],
  ["#ffc4d2", "#ffe3ea", "#ffd9a0"],
  ["#d9c2ff", "#b9d8ff", "#ffffff"],
] as const;

/** Colours that get a gradient from the geometry, and that move in the wind. */
function foliage(shared: Uniforms, sway: number, flat: boolean) {
  const material = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: flat,
    roughness: 0.92,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = `uniform float uTime;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vec2 root = instanceMatrix[3].xz;
      float gust = sin(uTime * 1.2 + root.x * .11 + root.y * .08) + .4 * sin(uTime * 2.9 + root.x * .9);
      transformed.x += gust * ${sway.toFixed(3)} * max(position.y, 0.);`,
    )}`;
  };
  material.customProgramCacheKey = () => `git-foliage-${sway}`;
  return material;
}

/** Paints a shape from dark at its foot to light at its top. */
function shade(geometry: BufferGeometry, low: number, high: number, dark = 0.55, pale = 1.12) {
  const position = geometry.attributes.position!;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++)
    colors.fill(lerp(dark, pale, smooth(low, high, position.getY(i))), i * 3, i * 3 + 3);
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

/** Drops the faces that lie inside another mass, because nobody can see them. */
function withoutHidden(source: BufferGeometry, blobs: readonly (readonly number[])[]) {
  const position = source.attributes.position!;
  const normal = source.attributes.normal!;
  const hidden = (i: number) =>
    blobs.some(
      ([x, y, z, r]) =>
        Math.hypot(position.getX(i) - x!, (position.getY(i) - y!) / 0.92, position.getZ(i) - z!) <
        r! * 0.9,
    );
  const places: number[] = [];
  const normals: number[] = [];
  for (let i = 0; i < position.count; i += 3) {
    if (hidden(i) && hidden(i + 1) && hidden(i + 2)) continue;
    for (let k = i; k < i + 3; k++) {
      places.push(position.getX(k), position.getY(k), position.getZ(k));
      normals.push(normal.getX(k), normal.getY(k), normal.getZ(k));
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(places, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  return geometry;
}

/** A crown made of several soft masses, so no tree looks like one ball. */
function crown(blobs: readonly (readonly number[])[], detail: number) {
  const parts = blobs.map(([x, y, z, r]) => {
    const part = new IcosahedronGeometry(r, detail);
    const position = part.attributes.position!;
    for (let i = 0; i < position.count; i++) {
      const [a, b, c] = [position.getX(i), position.getY(i), position.getZ(i)];
      const bump = 1 + 0.07 * Math.sin(a * 9 + x! * 7) * Math.cos(b * 8 + c * 7);
      position.setXYZ(i, a * bump + x!, b * bump * 0.92 + y!, c * bump + z!);
    }
    return part;
  });
  return shade(withoutHidden(mergeGeometries(parts)!, blobs), -0.5, 1.5);
}
const ROUND = [
  [0, 0.45, 0, 0.82],
  [0.62, 0.1, 0.2, 0.58],
  [-0.6, 0.16, 0.24, 0.6],
  [0.05, 0.02, -0.6, 0.6],
  [0.12, 1, 0.05, 0.56],
];
const LOW = [
  [0, 0.25, 0, 0.6],
  [0.62, 0.12, 0.1, 0.46],
  [-0.58, 0.14, 0.12, 0.48],
];

function pine(tiers: number, sides: number) {
  const parts = Array.from({ length: tiers }, (_, i) => {
    const t = i / tiers;
    const part = new ConeGeometry(lerp(1, 0.48, t), 1.25, sides)
      .toNonIndexed()
      .rotateY(i * 0.7)
      .translate(0, 0.3 + t * 2.1, 0);
    return shade(part, -0.3 + t * 2.1, 0.95 + t * 2.1, 0.5, 1.15);
  });
  return mergeGeometries(parts)!;
}

/** A clump of blades. Their normals point up, so the clump takes the light of the ground. */
function clump() {
  const position: number[] = [];
  const color: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = i * 0.8 + 0.3;
    const out = 0.08 + (i % 3) * 0.1;
    const [x, z] = [Math.cos(a) * out, Math.sin(a) * out];
    const [dx, dz] = [Math.sin(a) * 0.055, -Math.cos(a) * 0.055];
    const h = 0.34 + (i % 4) * 0.08;
    const foot = [x - dx, 0, z - dz];
    const heel = [x + dx, 0, z + dz];
    const tip = [x * 2.1, h, z * 2.1];
    // Both sides are real faces, so the back of a blade is as bright as its front.
    position.push(...foot, ...heel, ...tip, ...heel, ...foot, ...tip);
    const [low, high] = [Array<number>(6).fill(0.8), Array<number>(3).fill(1.22)];
    color.push(...low, ...high, ...low, ...high);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
  const up = position.map((_, i) => (i % 3 === 1 ? 1 : 0));
  geometry.setAttribute("normal", new Float32BufferAttribute(up, 3));
  return geometry;
}

/** Two wings that meet in the middle. Scaling its height makes them beat. */
function bird() {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(
      [0, 0, 0.16, 0, 0, -0.16, 0.9, 0.5, 0, 0, 0, -0.16, 0, 0, 0.16, -0.9, 0.5, 0],
      3,
    ),
  );
  geometry.computeVertexNormals();
  return geometry;
}

type Place = [
  u: number,
  ...(Parameters<Pool["set"]> extends [number, ...infer Rest] ? Rest : never),
];

/**
 * Many copies of one shape, kept in sections along the line. The renderer skips each section
 * that is out of view, and small plants are also hidden when they are too far away to see.
 */
function createSections(parent: Group) {
  const reaches: { mesh: Pool["mesh"]; at: number; reach: number }[] = [];
  return {
    make(geometry: BufferGeometry, material: Material, shadow: boolean, reach = Infinity) {
      const sections = new Map<number, Place[]>();
      return {
        add(...place: Place) {
          const key = Math.round(place[0]);
          const list = sections.get(key);
          if (list) list.push(place);
          else sections.set(key, [place]);
        },
        commit() {
          sections.forEach((list, at) => {
            const pool = new Pool(parent, geometry, material, list.length);
            list.forEach(([, ...place], i) => pool.set(i, ...place));
            pool.commit();
            pool.mesh.computeBoundingSphere();
            pool.mesh.frustumCulled = true;
            pool.mesh.castShadow = pool.mesh.receiveShadow = shadow;
            if (reach < Infinity) reaches.push({ mesh: pool.mesh, at, reach });
          });
        },
      };
    },
    show(view: number) {
      reaches.forEach(({ mesh, at, reach }) => (mesh.visible = Math.abs(at - view) < reach));
    },
  };
}

export function createNature(
  line: Line,
  shared: Uniforms,
  light: boolean,
  inside: (zone: number) => number,
) {
  const group = new Group();
  const random = seeded(97);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const point = new Vector3();
  const spot = (u: number, side: number) => {
    line.at(u, side, 0, point);
    point.y = line.ground(point.x, point.z);
    return point;
  };
  const dry = (u: number, side: number) => {
    line.at(u, side, 0, point);
    return line.bank(point.x, point.z) > 0.97;
  };
  /** True where a station stands. */
  const taken = (u: number, side: number) => {
    const i = Math.round(u);
    return i >= 0 && i <= line.last && Math.abs(u - i) < 0.235 && side < -3 && side > -15;
  };
  const sections = createSections(group);
  const leafy = foliage(shared, 0.018, true);
  const wavy = foliage(shared, 0.16, false);
  const plain = new MeshStandardMaterial({ roughness: 0.95, flatShading: true });

  // Trees near the line are detailed and cast shadows. Trees on the hills are simple.
  const trees = light ? 250 : 560;
  const near = Math.round(trees * 0.42);
  const sets = [false, true].map((far) => ({
    trunks: sections.make(new CylinderGeometry(0.1, 0.2, 1, 5), plain, !far && !light),
    crowns: sections.make(
      crown(far ? ROUND.slice(0, 3) : ROUND, far ? 0 : 1),
      leafy,
      !far && !light,
    ),
    pines: sections.make(pine(far ? 2 : 4, far ? 6 : 8), leafy, !far && !light),
  }));
  for (let i = 0; i < trees; i++) {
    const far = i >= near;
    const share = random();
    const zone = share < 0.46 ? 0 : share < 0.68 ? 1 : share < 0.82 ? 2 : 3;
    const u = inside(zone);
    const side = far ? -44 - random() ** 1.4 * 80 : -18.6 - random() ** 1.3 * 26;
    if (!dry(u, side)) continue;
    const { x, y, z } = spot(u, side);
    const size = (far ? 1.5 : 1.2) + random() * 1.5;
    const set = sets[far ? 1 : 0]!;
    const needle = random() < (zone === 1 || zone === 3 ? 0.78 : 0.2);
    const birch = zone === 0 && !needle && random() < 0.25;
    set.trunks.add(
      u,
      x,
      y + size * 0.55,
      z,
      [size * (birch ? 0.6 : 0.9), size * 1.5, size * (birch ? 0.6 : 0.9)],
      birch ? "#e9e0d0" : TONE.woodDark,
    );
    const turn = random() * 6;
    if (needle)
      set.pines.add(
        u,
        x,
        y + size * 0.75,
        z,
        [size * 0.92, size * 1.05, size * 0.92],
        pick(zone === 3 ? COLD : PINES),
        turn,
      );
    else
      set.crowns.add(
        u,
        x,
        y + size * 1.45,
        z,
        [size * 0.95, size * (birch ? 1.3 : 1), size * 0.95],
        pick(zone === 2 ? PARK : zone === 3 ? COLD : LEAVES),
        turn,
      );
  }
  sets.forEach((set) => Object.values(set).forEach((list) => list.commit()));

  // Bushes stand around the platforms and along the fence.
  const bushes = sections.make(crown(LOW, 1), leafy, !light, 3.6);
  for (let i = 0; i < (light ? 90 : 210); i++) {
    const station = Math.floor(random() * line.count);
    const close = random() < 0.55;
    const u = close
      ? station + (random() < 0.5 ? -1 : 1) * (0.245 + random() * 0.05)
      : lerp(-2, line.last + 0.6, random());
    const side = close ? -6 - random() * 8 : -14.8 - random() * 2.6;
    if (!dry(u, side) || taken(u, side)) continue;
    const { x, y, z } = spot(u, side);
    const size = 0.55 + random() * 0.65;
    bushes.add(u, x, y + size * 0.2, z, size, pick(BUSH[line.zoneAt(u)]!), random() * 6);
  }
  bushes.commit();

  // Grass grows in patches on both sides of the track.
  const open = (i: number): [number, number] | null => {
    const u = lerp(-1.7, line.last + 0.75, random());
    const side = i % 3 ? -3.2 - random() * 13.5 : 3 + random() * 11;
    return dry(u, side) && !taken(u, side) && clearOfTracks(u, side) ? [u, side] : null;
  };
  const blades = sections.make(clump(), wavy, false, 1.9);
  let patch: [number, number] | null = null;
  for (let i = 0; i < (light ? 2600 : 9000); i++) {
    if (i % 9 === 0) patch = open(i);
    if (!patch) continue;
    const u = patch[0] + ((random() - 0.5) * 3.4) / STEP;
    const side = patch[1] + (random() - 0.5) * 2.6;
    if (taken(u, side) || !clearOfTracks(u, side)) continue;
    const { x, y, z } = spot(u, side);
    const size = 0.85 + random() * 0.95;
    blades.add(u, x, y - 0.03, z, size, pick(GRASS[line.zoneAt(u)]!), random() * 6);
  }
  blades.commit();

  const bloom = shade(new IcosahedronGeometry(0.13, 0), -0.1, 0.1, 0.8, 1.1);
  const petals = sections.make(bloom, wavy, false, 2.6);
  for (let i = 0; i < (light ? 260 : 820); i++) {
    if (i % 11 === 0) patch = open(i);
    if (!patch) continue;
    const u = patch[0] + ((random() - 0.5) * 3) / STEP;
    const side = patch[1] + (random() - 0.5) * 2.2;
    if (taken(u, side) || !clearOfTracks(u, side)) continue;
    const { x, y, z } = spot(u, side);
    const colors = FLOWERS[line.zoneAt(u)]!;
    petals.add(u, x, y + 0.35 + random() * 0.25, z, 0.8 + random() * 0.7, colors[i % 3]!);
  }
  petals.commit();

  // Rocks lie on the river banks and on the ridge.
  const rocks = sections.make(new DodecahedronGeometry(0.6, 0), plain, !light, 3.6);
  for (let i = 0; i < (light ? 60 : 130); i++) {
    const river = i % 2 === 0;
    const u = river
      ? RIVER + (random() < 0.5 ? -1 : 1) * (0.27 + random() * 0.13)
      : lerp(-1, line.last + 0.6, random());
    const side = river
      ? 12 - random() * 50
      : random() < 0.7
        ? -15 - random() * 8
        : 11 + random() * 5;
    if (taken(u, side) || !clearOfTracks(u, side)) continue;
    const { x, y, z } = spot(u, side);
    const size = 0.35 + random() ** 2 * 1.5;
    rocks.add(
      u,
      x,
      y + size * 0.15,
      z,
      [size * 1.3, size * 0.85, size],
      pick(line.zoneAt(u) === 3 ? ["#7d7fa0", "#9793b4"] : ["#a59c8e", "#bdb3a2", "#8d8880"]),
      random() * 6,
      random() * 0.5,
    );
  }
  rocks.commit();

  // A fence follows the whole line behind the stations.
  const FENCE = ["#a9764a", "#8b97a3", "#f0e6d2", "#7a6fb0"];
  const gap = 2.6 / STEP;
  const posts: number[] = [];
  for (let u = -2.6; u < line.last + 0.6; u += gap) posts.push(u);
  const bars = sections.make(new BoxGeometry(1, 1, 1), plain, !light);
  posts.forEach((u) => {
    if (!dry(u, -15.9) || !dry(u + gap, -15.9)) return;
    const { x, y, z } = spot(u, -15.9);
    const color = FENCE[line.zoneAt(u)]!;
    bars.add(u, x, y + 0.5, z, [0.2, 1.3, 0.2], color, line.turn(u));
    const from = point.clone();
    const to = spot(u + gap, -15.9);
    for (const k of [1, 2])
      bars.add(
        u,
        (from.x + to.x) / 2,
        (from.y + to.y) / 2 + 0.1 + k * 0.4,
        (from.z + to.z) / 2,
        [from.distanceTo(to) + 0.1, 0.13, 0.08],
        color,
        line.turn(u + gap / 2),
        0,
        Math.atan2(to.y - from.y, 2.6),
      );
  });
  bars.commit();

  // Leaves, seeds and petals drift around the place the learner looks at.
  const COUNT = light ? 36 : 90;
  const flake = new BoxGeometry(0.2, 0.02, 0.13);
  const drift = new Pool(group, flake, new MeshStandardMaterial({ roughness: 0.8 }), COUNT);
  const seeds = Array.from({ length: COUNT }, () => [random(), random(), random(), random()]);
  const WIDE = 1.7;
  const flock = new Pool(
    group,
    bird(),
    new MeshStandardMaterial({ color: "#3b4458", roughness: 1, side: DoubleSide }),
    light ? 6 : 11,
  );

  return {
    group,
    update(time: number, view: number, night: number) {
      sections.show(view);
      seeds.forEach(([a, b, c, d], i) => {
        const raw = a! * WIDE + time * (0.008 + d! * 0.008) - view;
        const u = view - WIDE / 2 + (((raw % WIDE) + WIDE) % WIDE);
        const fall = (b! + time * (0.03 + c! * 0.025)) % 1;
        const side = lerp(-17, 11, c!) + Math.sin(time * 0.7 + i) * 0.9;
        line.at(u, side, lerp(9.5, 0.2, fall), point);
        const edge = smooth(0, 0.1, fall) * smooth(1, 0.94, fall);
        const ends = smooth(WIDE / 2, WIDE / 2 - 0.15, Math.abs(u - view));
        drift.set(
          i,
          point.x,
          point.y,
          point.z,
          edge * ends * (0.7 + d! * 0.7) * lerp(1, 0.75, night),
          DRIFT[line.zoneAt(clamp(u, 0, line.last))]![i % 3]!,
          time * (0.6 + d!) + i,
          time * (1 + c!) + i,
          Math.sin(time + i),
        );
      });
      drift.commit();
      for (let i = 0; i < flock.mesh.count; i++) {
        const row = (i % 2 ? 1 : -1) * Math.ceil(i / 2);
        const t = (((time * 0.012) % 1) + 1) % 1;
        const u = view - 1.5 + t * 3 - Math.abs(row) * 0.035;
        line.at(u, -38 + row * 1.5, 17 + Math.sin(time * 0.5 + i) * 0.5, point);
        const beat = Math.sin(time * 7 + i * 1.3);
        flock.set(
          i,
          point.x,
          point.y,
          point.z,
          [0.9, 0.3 + beat * 0.9 || 0.01, 0.9].map((v) => v * (1 - night)) as [
            number,
            number,
            number,
          ],
          TONE.white,
          line.turn(u) + Math.PI / 2,
        );
      }
      flock.commit();
    },
  };
}
