import {
  AdditiveBlending,
  Group,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  Sprite,
  SpriteMaterial,
  SphereGeometry,
  Vector3,
  type Texture,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { lerp, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { STEP, type Line } from "./line";
import { Pool, TONE, ZONES, cube, grounded, sign, solid, type Materials } from "./kit";

/** Distance between two cars, in stations. */
const GAP = 0.122;
const FIRST = 0.15;
const PUFFS = 16;
const SIDE: [number, number, number] = [Math.PI / 2, 0, 0];
const LONG: [number, number, number] = [0, 0, Math.PI / 2];

/** The locomotive, seen from its side. It drives towards +x. */
function locomotive() {
  const s = new Sculpt();
  s.box(5, 0.36, 1.7, TONE.slateDark, { at: [0, 0.78, 0] })
    .tube(0.82, 0.82, 3, TONE.orange, { at: [0.75, 1.82, 0], rot: LONG }, 20)
    .tube(0.9, 0.9, 0.22, TONE.cream, { at: [0.1, 1.82, 0], rot: LONG }, 20)
    .tube(0.9, 0.9, 0.22, TONE.cream, { at: [1.5, 1.82, 0], rot: LONG }, 20)
    .tube(0.72, 0.84, 0.3, TONE.slateDark, { at: [2.35, 1.82, 0], rot: [0, 0, -Math.PI / 2] }, 20)
    .tube(0.34, 0.22, 0.95, TONE.slateDark, { at: [1.75, 2.95, 0] }, 14)
    .tube(0.42, 0.42, 0.16, TONE.amber, { at: [1.75, 3.42, 0] }, 14)
    .orb(0.34, TONE.amber, { at: [0.75, 2.66, 0] })
    .box(1.7, 1.5, 1.8, TONE.orange, { at: [-1.55, 1.7, 0] })
    .box(1.72, 0.2, 1.82, TONE.cream, { at: [-1.55, 1.35, 0] })
    .box(0.22, 0.95, 1.8, TONE.orange, { at: [-2.3, 2.75, 0] })
    .box(0.22, 0.95, 1.8, TONE.orange, { at: [-0.82, 2.75, 0] })
    .box(2.2, 0.2, 2.2, TONE.slateDark, { at: [-1.55, 3.3, 0] })
    .box(0.5, 0.5, 1.9, TONE.orangeDark, { at: [2.6, 0.72, 0], rot: [0, 0, 0.5] })
    .box(2.6, 0.1, 0.1, TONE.steel, { at: [0.3, 0.62, 0.95] })
    .box(2.6, 0.1, 0.1, TONE.steel, { at: [0.3, 0.62, -0.95] });
  // Brass, rivets, a smokebox door with its lamp, buffers and the plough.
  for (const x of [-0.55, 0.45, 1.15, 2.1])
    s.tube(0.845, 0.845, 0.05, TONE.amber, { at: [x, 1.82, 0], rot: LONG }, 24);
  s.orb(0.3, TONE.slate, { at: [2.42, 1.82, 0], scale: [0.5, 1, 1] })
    .tube(0.3, 0.34, 0.34, TONE.amber, { at: [2.5, 2.55, 0], rot: LONG }, 14)
    .tube(0.24, 0.24, 0.06, TONE.white, { at: [2.7, 2.55, 0], rot: LONG }, 14)
    .tube(0.07, 0.07, 0.34, TONE.slateDark, { at: [0.1, 2.75, 0] })
    .cone(0.2, 0.26, TONE.amber, { at: [0.1, 2.98, 0] }, 12)
    .box(2.5, 0.12, 2.46, TONE.orangeDark, { at: [-1.55, 3.43, 0] })
    .box(1.2, 0.14, 1.2, TONE.slate, { at: [-1.55, 3.55, 0] })
    .box(3.1, 0.1, 2, TONE.brick, { at: [0.8, 1.04, 0] })
    .box(1.5, 0.06, 0.04, TONE.amber, { at: [-1.55, 2.3, 0.92] })
    .box(1.5, 0.06, 0.04, TONE.amber, { at: [-1.55, 1.1, 0.92] });
  for (const z of [-0.62, 0.62])
    s.tube(0.07, 0.07, 2.6, TONE.steel, { at: [0.9, 2.45, z], rot: LONG }, 8)
      .tube(0.2, 0.2, 0.1, TONE.steel, { at: [2.98, 1, z], rot: LONG }, 12)
      .tube(0.08, 0.08, 0.4, TONE.slate, { at: [2.78, 1, z], rot: LONG }, 8);
  for (let i = 0; i < 6; i++)
    s.box(0.62, 0.07, 0.07, TONE.cream, {
      at: [2.86, 0.55, (i - 2.5) * 0.3],
      rot: [0, 0, -0.75],
    });
  return s.bake();
}

/** Wheels with spokes, so they are seen to turn. */
const WHEELS = [
  [-1.5, 0.56],
  [-0.2, 0.56],
  [1.1, 0.56],
  [2, 0.36],
] as const;
function wheel() {
  const s = new Sculpt();
  s.ring(0.88, 0.13, TONE.slateDark).tube(0.24, 0.24, 0.3, TONE.amber, { rot: SIDE }, 12);
  for (let i = 0; i < 4; i++) s.box(1.7, 0.13, 0.12, TONE.red, { rot: [0, 0, (i * Math.PI) / 4] });
  return s.bake();
}

function wagon() {
  const s = new Sculpt();
  s.box(3.6, 0.26, 1.7, TONE.slateDark, { at: [0, 0.8, 0] })
    .box(0.9, 0.14, 0.2, TONE.steel, { at: [2, 0.78, 0] })
    .box(3.3, 0.14, 0.06, TONE.amber, { at: [0, 0.8, 0.88] });
  for (const z of [-0.8, 0.8])
    for (const x of [-1.1, 1.1])
      s.tube(0.4, 0.4, 0.16, TONE.slateDark, { at: [x, 0.43, z], rot: SIDE }, 16)
        .tube(0.27, 0.27, 0.2, TONE.steel, { at: [x, 0.43, z], rot: SIDE }, 12)
        .tube(0.1, 0.1, 0.26, TONE.amber, { at: [x, 0.43, z], rot: SIDE }, 8);
  return s.bake();
}

/** Posts on the side of a car and the ridge of its roof. */
function frame() {
  const s = new Sculpt();
  for (const x of [-1.5, -0.75, 0.75, 1.5])
    s.box(0.1, 1.36, 0.06, TONE.cream, { at: [x, 0, 0.83] });
  s.box(3.3, 0.14, 1.78, TONE.cream, { at: [0, 0.7, 0] })
    .box(3.1, 0.16, 1.3, TONE.slate, { at: [0, 0.84, 0] })
    .box(2.9, 0.1, 0.5, TONE.steel, { at: [0, 0.96, 0] })
    .tube(0.52, 0.52, 0.06, TONE.slateDark, { at: [0, 0, 0.83], rot: SIDE }, 24);
  return s.bake();
}

/**
 * The learner's train. The locomotive is HEAD, and each car behind it is a commit. Clearing a
 * level couples one more car to the train.
 */
export function createTrain(line: Line, materials: Materials, glow: Texture) {
  const group = new Group();
  const engine = new Group();
  const body = new Mesh(grounded(locomotive(), 1.6), materials.metal);
  body.castShadow = true;
  engine.add(body);
  const shape = wheel();
  const wheels = [-0.82, 0.82].flatMap((z) =>
    WHEELS.map(([x, size]) => {
      const mesh = new Mesh(shape, materials.metal);
      mesh.position.set(x, size + 0.05, z);
      mesh.scale.set(size, size, size * 0.8);
      engine.add(mesh);
      return { mesh, size };
    }),
  );
  // The rod joins the three driving wheels and follows their turn.
  const rods = [-1.02, 1.02].map((z) => {
    const rod = new Sculpt();
    rod.box(2.9, 0.13, 0.09, TONE.steel);
    for (const x of [-1.3, 0, 1.3])
      rod.tube(0.14, 0.14, 0.14, TONE.amber, { at: [x, 0, 0], rot: SIDE }, 10);
    const mesh = solid(engine, rod, materials.metal);
    mesh.position.z = z;
    return mesh;
  });
  const cab = new Pool(engine, cube(), materials.panes, 3);
  cab.set(0, -1.55, 2.78, 0.84, [1.2, 0.78, 0.05], TONE.white);
  cab.set(1, -1.55, 2.78, -0.84, [1.2, 0.78, 0.05], TONE.white);
  cab.set(2, -0.69, 2.85, 0, [0.05, 0.6, 1.3], TONE.white);
  cab.commit();
  const head = sign(engine, "HEAD", [-0.1, 4.55, 0], TONE.orangeDark, 0.85);
  group.add(engine);

  const most = line.count + 1;
  const wagons = new Pool(group, wagon(), materials.metal, most);
  const loads = new Pool(
    group,
    new RoundedBoxGeometry(3.1, 1.4, 1.6, 2, 0.12),
    materials.data,
    most,
  );
  const bands = new Pool(group, frame(), materials.matte, most);
  const marks = new Pool(group, new SphereGeometry(0.36, 18, 12), materials.glow, most);
  wagons.mesh.castShadow = loads.mesh.castShadow = true;

  const smoke = new Pool(
    group,
    new SphereGeometry(0.5, 10, 8),
    new MeshStandardMaterial({ transparent: true, opacity: 0.62, roughness: 1, depthWrite: false }),
    PUFFS,
  );
  const beamMaterial = new SpriteMaterial({
    map: glow,
    color: "#ffe2a0",
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const beam = new Sprite(beamMaterial);
  beam.position.set(2.85, 2.55, 0);
  engine.add(beam);
  const lamp = new PointLight("#ffd58a", 0, 16, 1.6);
  lamp.position.set(4, 2.4, 1);
  engine.add(lamp);

  const point = new Vector3();
  const sizes = new Float32Array(most);
  let speed = 0;
  let before = 0;
  let bounce = 0;

  return {
    group,
    /** Where the locomotive is, for effects. */
    spot: engine.position,
    /** A short jump after a gate opens. */
    cheer() {
      bounce = 1;
    },
    /** `u` is the place on the line, and `commits` is how many levels are clear. */
    update(time: number, dt: number, u: number, commits: number, night: number, still: boolean) {
      const pace = dt > 0 ? Math.min(1, Math.abs(u - before) / dt / 0.3) : 0;
      before = u;
      speed += (pace - speed) * (1 - Math.exp(-dt * 3));
      bounce = still ? 0 : Math.max(0, bounce - dt * 0.8);
      const shake =
        Math.sin(time * 15) * 0.03 * speed + Math.abs(Math.sin(bounce * 9)) * bounce * 0.5;
      line.at(u, 0, 0.56 + shake, engine.position);
      engine.rotation.y = line.turn(u);
      const way = u * STEP;
      wheels.forEach(({ mesh, size }) => (mesh.rotation.z = -way / size));
      const turned = -way / 0.56;
      rods.forEach((rod, i) =>
        rod.position.set(
          -0.2 + Math.cos(turned + i * 1.57) * 0.26,
          0.61 + Math.sin(turned + i * 1.57) * 0.26,
          rod.position.z,
        ),
      );
      head.position.y = 4.55 + Math.sin(time * 1.6) * 0.08;

      for (let i = 0; i < most; i++) {
        const wanted = i <= commits ? 1 : 0;
        sizes[i]! += (wanted - sizes[i]!) * (still ? 1 : 1 - Math.exp(-dt * 3));
        const size = sizes[i]!;
        const at = u - FIRST - i * GAP;
        const turn = line.turn(at);
        line.at(at, 0, 0.56, point);
        // Car 0 is the first commit. The others take the colour of the level they come from.
        const color = ZONES[line.zoneAt(Math.max(0, i - 1))]!.main;
        const jolt = Math.sin(time * 13 + i) * 0.03 * speed;
        wagons.set(i, point.x, point.y, point.z, size, TONE.white, turn);
        loads.set(i, point.x, point.y + 1.62 + jolt, point.z, size, i ? color : TONE.slate, turn);
        bands.set(i, point.x, point.y + 1.62 + jolt, point.z, size, TONE.white, turn);
        line.at(at, 0.72, 2.18 + jolt, point);
        marks.set(i, point.x, point.y, point.z, size, TONE.white);
      }
      [wagons, loads, bands, marks].forEach((pool) => pool.commit());

      for (let i = 0; i < PUFFS; i++) {
        const age = (time * 0.32 + i / PUFFS) % 1;
        line.at(
          u + (1.75 - age * lerp(1.6, 7, speed)) / 34,
          Math.sin(i * 5) * 0.3 * age,
          4 + age * 3.6,
          point,
        );
        const size = (0.35 + age * 1.5) * smooth(0, 0.12, age) * smooth(1, 0.55, age);
        smoke.set(
          i,
          point.x,
          point.y,
          point.z,
          size * lerp(0.55, 1.1, speed),
          night > 0.5 ? "#8c98b8" : TONE.white,
        );
      }
      smoke.commit();
      beamMaterial.opacity = lerp(0.25, 0.95, night);
      beam.scale.setScalar(lerp(1.4, 3.6, night));
      lamp.intensity = night * 46;
    },
  };
}
