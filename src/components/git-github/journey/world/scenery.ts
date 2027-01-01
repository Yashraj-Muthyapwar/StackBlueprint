import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { lerp, seeded } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import type { Uniforms } from "./land";
import { RIVER, type Line } from "./line";
import { createNature } from "./nature";
import { Pool, TONE, ZONES, cube, grounded, roof, solid, type Materials } from "./kit";

const WALLS = ["#f2e2c4", "#e8cfa8", "#d9dfe6"];
const TOWERS = ["#c9d3df", "#e6cdb4", "#a9bcd2", "#d8b7a8", "#8fa4c0"];

/** Everything beside the line that is not a station: trees, farms, freight, a city and a ridge. */
export function createScenery(line: Line, materials: Materials, shared: Uniforms, light: boolean) {
  const group = new Group();
  const random = seeded(41);
  const point = new Vector3();
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const spot = (u: number, side: number) => {
    line.at(u, side, 0, point);
    point.y = line.ground(point.x, point.z);
    return point;
  };
  const dry = (u: number, side: number) => {
    line.at(u, side, 0, point);
    return line.bank(point.x, point.z) > 0.98;
  };
  const lit = new MeshStandardMaterial({ roughness: 0.9, flatShading: true });
  const starts = [0, 1, 2, 3].map((zone) => {
    for (let i = 0; i < line.count; i++) if (line.zoneAt(i) === zone) return i - 0.5;
    return line.count;
  });
  const range = (zone: number) => [starts[zone]!, starts[zone + 1] ?? line.last + 0.6] as const;
  const within = (zone: number) => {
    const [from, to] = range(zone);
    return lerp(zone ? from : -3.4, to, random());
  };

  const nature = createNature(line, shared, light, within);
  group.add(nature.group);

  // Telegraph poles behind the stations give the trip its rhythm.
  const poles = new Sculpt();
  const wire: number[] = [];
  const tops: Vector3[][] = [];
  for (let u = -3; u < line.last + 0.8; u += 0.25) {
    const side = -17.4;
    if (Math.abs(u - RIVER) < 0.2) continue;
    const { x, y, z } = spot(u, side);
    const turn = line.turn(u);
    poles
      .tube(0.1, 0.14, 7, TONE.wood, { at: [x, y + 3.5, z] }, 6)
      .box(0.14, 0.14, 1.8, TONE.wood, { at: [x, y + 6.4, z], rot: [0, turn, 0] });
    tops.push([-0.75, 0.75].map((d) => line.at(u, side + d, y + 6.55, new Vector3()).clone()));
  }
  for (let i = 1; i < tops.length; i++)
    for (const k of [0, 1]) {
      const a = tops[i - 1]![k]!;
      const b = tops[i]![k]!;
      for (let j = 0; j < 6; j++)
        for (const t of [j / 6, (j + 1) / 6])
          wire.push(
            lerp(a.x, b.x, t),
            lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 0.7,
            lerp(a.z, b.z, t),
          );
    }
  solid(group, poles, materials.matte);
  const wires = new BufferGeometry();
  wires.setAttribute("position", new Float32BufferAttribute(wire, 3));
  group.add(new LineSegments(wires, new LineBasicMaterial({ color: TONE.slate })));

  const windows: {
    at: number;
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    turn: number;
  }[] = [];
  const pane = (u: number, x: number, y: number, z: number, w: number, h: number, out: number) => {
    const turn = line.turn(u);
    windows.push({
      at: windows.length,
      x: x + Math.sin(turn) * out,
      y,
      z: z + Math.cos(turn) * out,
      w,
      h,
      turn,
    });
  };

  // Maple Valley: farmhouses, hay bales and fences.
  const buildings: BufferGeometry[] = [];
  const farm = new Sculpt();
  for (let i = 0; i < 13; i++) {
    const u = -2.6 + i * 0.36 + random() * 0.14;
    if (u > range(0)[1]) break;
    const { x, y, z } = spot(u, -24 - random() * 30);
    const [w, h, d] = [4 + random() * 2, 2.6 + random(), 3.4];
    // The house is built around the origin and then moved, so its roof turns with its walls.
    const house = new Sculpt();
    house
      .box(w, h + 1, d, pick(WALLS), { at: [0, h / 2 - 0.5, 0] })
      .box(w + 0.3, 0.5, d + 0.3, TONE.stone, { at: [0, 0.1, 0] })
      .box(0.6, 1.8, 0.6, TONE.brick, { at: [w * 0.28, h + 1.4, 0] })
      .box(0.76, 0.16, 0.76, TONE.stone, { at: [w * 0.28, h + 2.3, 0] })
      .box(0.9, 1.6, 0.12, TONE.woodDark, { at: [0, 1, d / 2 + 0.02] })
      .box(1.5, 0.14, 0.9, TONE.wood, { at: [0, 2, d / 2 + 0.4] });
    for (const k of [-1, 1]) {
      house.box(1.06, 1.16, 0.06, TONE.white, { at: [k * w * 0.31, h * 0.55, d / 2 + 0.01] });
      for (const e of [-1, 1])
        house.box(0.28, 1.1, 0.1, i % 2 ? "#3f7d74" : "#a8452f", {
          at: [k * w * 0.31 + e * 0.68, h * 0.55, d / 2 + 0.04],
        });
    }
    roof(house, [0, h, 0], [w + 0.6, 2, d + 0.9], i % 3 ? TONE.brick : TONE.orangeDark);
    buildings.push(placed(house, x, y, z, line.turn(u)));
    for (const k of [-1, 1]) pane(u, x + k * w * 0.31, y + h * 0.55, z, 0.8, 0.9, d / 2 + 0.03);
  }
  for (let i = 0; i < 26; i++) {
    const u = within(0);
    const side = -19 - random() * 20;
    if (!dry(u, side)) continue;
    const { x, y, z } = spot(u, side);
    farm.tube(
      0.8,
      0.8,
      1.2,
      "#e6c15a",
      { at: [x, y + 0.7, z], rot: [Math.PI / 2, 0, random() * 3] },
      12,
    );
  }

  // Junction Yard: stacked freight, cranes and a water tower.
  const boxes = new Pool(group, cube(), lit, 90);
  const freight = ["#d8553a", "#2f8f86", "#3a73b8", "#e0a63a", "#8a94a0", "#7659c0"];
  let box = 0;
  for (let stack = 0; stack < 30; stack++) {
    const u = within(1);
    const side = -20 - random() * 26;
    if (!dry(u, side) || !dry(u + 0.1, side) || !dry(u - 0.1, side)) continue;
    const { x, y, z } = spot(u, side);
    const high = 1 + Math.floor(random() * 3);
    for (let k = 0; k < high; k++)
      boxes.set(box++, x, y + 0.9 + k * 1.95, z, [5.6, 1.9, 2.3], pick(freight), line.turn(u));
  }
  boxes.mesh.castShadow = true;
  boxes.commit();
  const yard = new Sculpt();
  for (const u of [starts[1]! + 0.45, starts[1]! + 2.5]) {
    const { x, y, z } = spot(u, -30);
    for (const [dx, dz] of [
      [-7, -3],
      [7, -3],
      [-7, 3],
      [7, 3],
    ] as const)
      yard.box(0.6, 15, 0.6, TONE.amber, { at: [x + dx, y + 7, z + dz] });
    yard
      .box(22, 1, 1, TONE.amber, { at: [x + 2, y + 14.6, z - 3] })
      .box(22, 1, 1, TONE.amber, { at: [x + 2, y + 14.6, z + 3] })
      .box(2.4, 1.6, 7, TONE.slate, { at: [x + 4, y + 14.2, z] })
      .box(0.1, 6, 0.1, TONE.slateDark, { at: [x + 4, y + 10.6, z] })
      .box(5.6, 1.9, 2.3, TONE.teal, { at: [x + 4, y + 7, z] });
  }
  {
    const { x, y, z } = spot(starts[1]! + 1.5, -25);
    yard
      .tube(2.4, 2.4, 3.4, TONE.brick, { at: [x, y + 9, z] }, 14)
      .cone(2.8, 1.6, TONE.slate, { at: [x, y + 11.5, z] }, 14);
    for (const [dx, dz] of [
      [-1.5, -1.5],
      [1.5, -1.5],
      [-1.5, 1.5],
      [1.5, 1.5],
    ] as const)
      yard.box(0.3, 8, 0.3, TONE.woodDark, { at: [x + dx, y + 3.6, z + dz] });
  }

  // Merge City and the streets around Grand Terminal.
  const blocks = light ? 70 : 120;
  const shaded = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const city = new Pool(group, tower(), shaded, blocks);
  // Every tower gets a cornice, a shop floor and something on its roof.
  const trims = new Pool(group, cube(), lit, blocks * 5);
  for (let i = 0; i < blocks; i++) {
    const end = i % 4 === 3;
    const u = end ? line.last + 0.55 + random() * 3.2 : within(2);
    const near = random();
    const side = (end ? -34 : -25) - near * 62;
    const { x, y, z } = spot(u, side);
    const w = 5 + random() * 5;
    const d = 5 + random() * 4;
    const h = 6 + random() ** 1.5 * lerp(14, 40, near);
    const color = pick(TOWERS);
    const turn = line.turn(u);
    const fx = Math.sin(turn);
    const fz = Math.cos(turn);
    city.set(i, x, y + h / 2 - 1, z, [w, h + 2, d], color, turn);
    const trim = (
      k: number,
      up: number,
      out: number,
      size: [number, number, number],
      tone: string,
    ) => trims.set(i * 5 + k, x + fx * out, y + up, z + fz * out, size, tone, turn);
    trim(0, h + 0.15, 0, [w + 0.5, 0.45, d + 0.5], TONE.cream);
    trim(1, h + 1, 0, [w * 0.55, 1.6, d * 0.55], TONE.slate);
    if (i % 3 === 0) trim(2, h + 3.4, 0, [0.14, 4.4, 0.14], TONE.steel);
    else trim(2, h + 2, 0, [w * 0.3, 0.6, d * 0.3], TONE.steel);
    if (near > 0.75) continue;
    trim(3, 1.1, d / 2, [w + 0.16, 2.3, 0.16], pick([TONE.slateDark, TONE.brick, "#2c5f6a"]));
    trim(4, 2.5, d / 2 + 0.5, [w * 0.86, 0.16, 1.1], pick(ZONES).main);
    const columns = Math.floor((w - 0.8) / 1.25);
    const rows = Math.min(10, Math.floor((h - 3.4) / 1.9));
    pane(u, x, y + 1.15, z, w * 0.72, 1.3, d / 2 + 0.1);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const across = (c - (columns - 1) / 2) * 1.25;
        pane(u, x + fz * across, y + 4 + r * 1.9, z - fx * across, 0.74, 1.15, d / 2 + 0.02);
      }
  }
  city.mesh.castShadow = city.mesh.receiveShadow = true;
  city.commit();
  trims.commit();

  // Signal Ridge: radio masts, server halls and wind turbines.
  const ridge = new Sculpt();
  const beacons: [number, number, number][] = [];
  const hubs: Group[] = [];
  const [r0, r1] = range(3);
  for (let i = 0; i < 9; i++) {
    const u = lerp(r0 + 0.1, r1 - 0.1, (i + random() * 0.6) / 9);
    const { x, y, z } = spot(u, -26 - random() * 34);
    const h = 13 + random() * 9;
    const wide = 1.4;
    for (const [dx, dz] of [
      [-1, -1],
      [1, -1],
      [0, 1],
    ] as const)
      ridge.tube(
        0.1,
        0.16,
        h,
        i % 2 ? TONE.white : TONE.red,
        {
          at: [x + dx * wide * 0.5, y + h / 2 - 1, z + dz * wide * 0.5],
          rot: [-dz * 0.045, 0, dx * 0.045],
        },
        5,
      );
    for (let k = 1; k < 7; k++)
      ridge.box(wide * (1.3 - k * 0.13), 0.12, wide * (1.3 - k * 0.13), TONE.steel, {
        at: [x, y + (h * k) / 7 - 1, z],
      });
    ridge.add(new SphereGeometry(1.5, 14, 8, 0, Math.PI * 2, 0, 1), TONE.white, {
      at: [x + 0.6, y + h * 0.62, z + 1.2],
      rot: [-1.9, 0, 0.3],
    });
    beacons.push([x, y + h - 0.6, z]);
  }
  for (let i = 0; i < 7; i++) {
    const u = lerp(r0 + 0.2, r1 - 0.3, (i + 0.5) / 7);
    const { x, y, z } = spot(u, -21.5 - (i % 2) * 5);
    const hall = new Sculpt();
    hall
      .box(8, 4, 4, TONE.slate, { at: [0, 1.4, 0] })
      .box(8.3, 0.4, 4.3, ZONES[3].main, { at: [0, 3.5, 0] });
    buildings.push(placed(hall, x, y, z, line.turn(u)));
    for (let k = 0; k < 5; k++) pane(u, x + (k - 2) * 1.5, y + 1.7, z, 1, 0.5, 2.06);
  }
  for (let i = 0; i < 5; i++) {
    const u = lerp(r0 + 0.3, r1, (i + 0.4) / 5);
    const { x, y, z } = spot(u, -62 - (i % 3) * 14);
    ridge
      .tube(0.28, 0.6, 20, TONE.white, { at: [x, y + 9, z] }, 10)
      .box(1, 1, 2, TONE.white, { at: [x, y + 19, z + 0.4] });
    const hub = new Group();
    hub.position.set(x, y + 19, z + 1.6);
    const blades = new Sculpt();
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      blades.box(0.5, 8.6, 0.12, TONE.white, {
        at: [Math.sin(a) * 4.3, Math.cos(a) * 4.3, 0],
        rot: [0, 0, -a],
      });
    }
    solid(hub, blades, materials.matte);
    hub.rotation.z = i;
    group.add(hub);
    hubs.push(hub);
  }
  [farm, yard, ridge].forEach((sculpt) => solid(group, sculpt, materials.matte));
  const houses = new Mesh(mergeGeometries(buildings)!, materials.matte);
  houses.castShadow = houses.receiveShadow = true;
  group.add(houses);
  const warnings = new Pool(group, new SphereGeometry(0.4, 10, 8), materials.glow, beacons.length);

  const glass = new Pool(group, new PlaneGeometry(1, 1), materials.panes, windows.length);
  // Some rooms are dark, so a tower at night does not look like a grid.
  const ROOMS = [TONE.white, "#8d99ae", "#ffe2b8", "#6f7d96", "#dfe9f2"];
  windows.forEach((w) => glass.set(w.at, w.x, w.y, w.z, [w.w, w.h, 1], pick(ROOMS), w.turn));
  glass.commit();

  return {
    group,
    beacons,
    update(time: number, u: number, night: number) {
      nature.update(time, u, night);
      if (u < r0 - 1.5) return;
      hubs.forEach((hub, i) => (hub.rotation.z = -time * (0.5 + i * 0.06) + i));
      beacons.forEach(([x, y, z], i) =>
        warnings.set(i, x, y, z, 0.6 + 0.5 * Math.max(0, Math.sin(time * 2.2 + i)), TONE.red),
      );
      warnings.commit();
    },
  };
}

/** A block with dark streets at its foot and a light top. */
function tower() {
  const geometry = new BoxGeometry(1, 1, 1, 1, 6, 1);
  const position = geometry.attributes.position!;
  const normal = geometry.attributes.normal!;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const wall = Math.abs(normal.getX(i)) > 0.5 ? 0.86 : 1;
    colors.fill(lerp(0.62, 1.05, position.getY(i) + 0.5) * wall, i * 3, i * 3 + 3);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

/** Bakes a small building and moves it to its place. */
function placed(sculpt: Sculpt, x: number, y: number, z: number, turn: number) {
  return grounded(sculpt.bake()).rotateY(turn).translate(x, y, z);
}
