import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { lerp, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { gravel, type Uniforms } from "./land";
import { RIVER, STEP, type Line } from "./line";
import { Pool, TONE, ZONES, type Materials } from "./kit";

type Track = { from: number; to: number; side: number; color: string };

/**
 * Branches leave the main line and join it again, so the railway itself is a commit graph.
 * None of them crosses the river, where only the main line has a bridge.
 */
const BRANCHES: Track[] = [
  { from: 1.72, to: 2.86, side: 4.3, color: TONE.teal },
  { from: 2.02, to: 2.62, side: 8.2, color: TONE.violet },
  { from: 3.72, to: 4.84, side: 4.3, color: TONE.blue },
  { from: 4.02, to: 4.56, side: 8.2, color: TONE.teal },
  { from: 4.9, to: 5.86, side: 4.3, color: TONE.violet },
  { from: 5.92, to: 7.08, side: 4.3, color: TONE.teal },
  { from: 6.2, to: 6.84, side: 8.2, color: TONE.blue },
  { from: 7.16, to: 8.1, side: 4.3, color: TONE.violet },
  { from: 8.16, to: 9.36, side: 4.3, color: TONE.teal },
  { from: 8.48, to: 9.08, side: 8.2, color: TONE.blue },
  { from: 9.44, to: 10.5, side: 4.3, color: TONE.orange },
];
/** An outer branch starts from the inner one, not from the main line. */
const sideOf = (t: Track, u: number) => {
  const base = t.side > 5 ? 4.3 : 0;
  return lerp(base, t.side, smooth(t.from, t.from + 0.2, u) * smooth(t.to, t.to - 0.2, u));
};

/** True where nothing on the ground would stand on a track. */
export const clearOfTracks = (u: number, side: number) =>
  Math.abs(side) > 2.7 &&
  BRANCHES.every((t) => u < t.from || u > t.to || Math.abs(side - sideOf(t, u)) > 2.2);

const BALLAST: [number, number][] = [
  [-1.8, 0],
  [-1.25, 0.3],
  [1.25, 0.3],
  [1.8, 0],
];
const rail = (x: number): [number, number][] => [
  [x - 0.07, 0.38],
  [x - 0.07, 0.6],
  [x + 0.07, 0.6],
  [x + 0.07, 0.38],
];

/** The chassis, wheels and load of a work trolley: three commits on their way to the main line. */
function cart() {
  const s = new Sculpt();
  s.box(2.2, 0.16, 1.2, TONE.slateDark, { at: [0, -0.2, 0] })
    .box(1.96, 0.1, 1.36, TONE.cream, { at: [0, 0.5, 0] })
    .box(1.7, 0.06, 1.1, TONE.slateDark, { at: [0, 0.56, 0] });
  for (const x of [-0.58, 0, 0.58])
    s.add(new SphereGeometry(0.27, 12, 8), TONE.cream, { at: [x, 0.74, 0], smooth: true });
  for (const x of [-0.65, 0.65])
    for (const z of [-0.66, 0.66])
      s.tube(
        0.25,
        0.25,
        0.14,
        TONE.slateDark,
        { at: [x, -0.24, z], rot: [Math.PI / 2, 0, 0] },
        14,
      ).tube(0.11, 0.11, 0.18, TONE.amber, { at: [x, -0.24, z], rot: [Math.PI / 2, 0, 0] }, 8);
  return s.bake();
}

export function createTrack(line: Line, materials: Materials, shared: Uniforms, light: boolean) {
  const group = new Group();
  const point = new Vector3();
  const main: Track = { from: -5, to: line.terminal + 0.5, side: 0, color: TONE.orange };
  const tracks = [main, ...BRANCHES.filter((b) => b.to < line.count)];

  /** Pulls a flat profile along a track. */
  const pull = (track: Track, profile: [number, number][]) => {
    const steps = Math.ceil((track.to - track.from) * (light ? 14 : 24));
    const position: number[] = [];
    const along: number[] = [];
    const index: number[] = [];
    const n = profile.length;
    for (let i = 0; i <= steps; i++) {
      const u = lerp(track.from, track.to, i / steps);
      const side = sideOf(track, u);
      for (const [across, y] of profile) {
        line.at(u, side + across, y, point);
        position.push(point.x, point.y, point.z);
        along.push(u);
      }
      if (i === steps) continue;
      for (let k = 0; k < n - 1; k++) {
        const a = i * n + k;
        index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("aU", new BufferAttribute(new Float32Array(along), 1));
    geometry.setIndex(index);
    return geometry;
  };
  const merged = (profile: [number, number][][], color: string, metalness: number) => {
    const geometry = mergeGeometries(
      tracks.flatMap((track) => profile.map((shape) => pull(track, shape))),
    )!;
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({
        color,
        metalness,
        roughness: metalness ? 0.35 : 0.95,
        flatShading: true,
        side: DoubleSide,
      }),
    );
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh.material;
  };
  const stones = merged([BALLAST], "#a3988a", 0);
  stones.onBeforeCompile = (shader) => gravel(shader);
  merged([rail(-0.72), rail(0.72)], "#dfe5ea", 0.75);

  const sleepers: [number, number][] = [];
  tracks.forEach((track) => {
    const gap = (light ? 1.5 : 1) / STEP;
    for (let u = Math.max(track.from, -2.4); u < track.to; u += gap)
      sleepers.push([u, sideOf(track, u)]);
  });
  const ties = new Pool(
    group,
    new BoxGeometry(0.42, 0.12, 2.2),
    new MeshStandardMaterial({ roughness: 0.9 }),
    sleepers.length,
  );
  sleepers.forEach(([u, side], i) => {
    line.at(u, side, 0.33, point);
    ties.set(i, point.x, point.y, point.z, 1, TONE.woodDark, line.turn(u));
  });
  ties.commit();
  ties.mesh.receiveShadow = true;

  // A strip of light between the rails. It is bright as far as the learner has come.
  const strips = tracks.map((track) => {
    const geometry = pull(track, [
      [-0.2, 0.43],
      [0.2, 0.43],
    ]);
    const color = new Color(track.color);
    const list = new Float32Array(geometry.attributes.position!.count * 3);
    for (let i = 0; i < list.length; i += 3) color.toArray(list, i);
    geometry.setAttribute("aColor", new BufferAttribute(list, 3));
    return geometry;
  });
  const uniforms = { ...shared, uReach: { value: 0 } };
  const strip = new Mesh(
    mergeGeometries(strips)!,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: `attribute float aU; attribute vec3 aColor; varying float vU, vFar; varying vec3 vC;
        void main(){ vU = aU; vC = aColor; vec4 mv = modelViewMatrix * vec4(position, 1.); vFar = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vU, vFar; varying vec3 vC; uniform float uReach, uTime, uNight;
        void main(){
          float lit = 1. - smoothstep(uReach - .01, uReach + .01, vU);
          float pulse = pow(.5 + .5 * sin(vU * 30. - uTime * 3.), 6.);
          vec3 c = mix(vC, vec3(1.), lit * (.15 + pulse * .6));
          gl_FragColor = vec4(c, mix(.5, 1., lit) * smoothstep(240., 110., vFar));
          #include <colorspace_fragment>
        }`,
    }),
  );
  strip.frustumCulled = false;
  strip.renderOrder = 1;
  group.add(strip);

  // Commits on the line: a white rim with the colour of the branch.
  const stops = tracks.flatMap((track) => {
    const gap = track.side ? 0.14 : 0.2;
    const list: { u: number; side: number; color: string; main: boolean }[] = [];
    for (let u = Math.max(track.from + (track.side ? 0.2 : 0), -1); u < track.to - 0.15; u += gap)
      list.push({
        u,
        side: sideOf(track, u),
        color: track.side ? track.color : ZONES[line.zoneAt(u)]!.main,
        main: !track.side,
      });
    return list;
  });
  const disc = (r: number, h: number) => new CylinderGeometry(r, r, h, 20);
  const rims = new Pool(group, disc(0.56, 0.1), materials.data, stops.length);
  const cores = new Pool(group, disc(0.38, 0.14), materials.glow, stops.length);
  let painted = Infinity;
  const paint = (reach: number) => {
    stops.forEach((stop, i) => {
      line.at(stop.u, stop.side, 0.5, point);
      const lit = stop.u <= reach;
      rims.set(i, point.x, point.y, point.z, 1, TONE.white);
      cores.set(i, point.x, point.y + 0.02, point.z, 1, lit ? stop.color : TONE.ghost);
    });
    rims.commit();
    cores.commit();
  };

  // The bridge. Arches stand on the river bed and carry the main line.
  const bridge = new Sculpt();
  const bed = (u: number, side: number, y: number) => {
    line.at(u, side, y, point);
    return [point.x, point.y, point.z] as [number, number, number];
  };
  const span = 0.56;
  for (let i = 0; i < 14; i++) {
    const u = RIVER - span / 2 + ((i + 0.5) / 14) * span;
    const rot: [number, number, number] = [0, line.turn(u), 0];
    bridge.box((span * STEP) / 14 + 0.1, 0.6, 4.4, TONE.stone, { at: bed(u, 0, -0.28), rot });
    for (const side of [-2.15, 2.15])
      bridge.box((span * STEP) / 14 + 0.1, 0.5, 0.22, TONE.brick, { at: bed(u, side, 0.25), rot });
  }
  for (let i = 0; i < 4; i++) {
    const u = RIVER + (i - 1.5) * 0.145;
    const rot: [number, number, number] = [0, line.turn(u), 0];
    bridge.box(0.9, 5, 4, TONE.stone, { at: bed(u, 0, -3), rot });
    if (i < 3)
      for (const side of [-1.9, 1.9])
        bridge.ring(2.15, 0.34, TONE.brick, { at: bed(u + 0.0725, side, -2.75), rot }, Math.PI);
  }
  const arches = new Mesh(bridge.bake(), materials.matte);
  arches.castShadow = arches.receiveShadow = true;
  group.add(arches);

  // Small trolleys work on the branches, so parallel work is always visible.
  const branches = tracks.slice(1);
  const trolleys = new Pool(
    group,
    new RoundedBoxGeometry(1.9, 0.62, 1.3, 2, 0.1).translate(0, 0.2, 0),
    materials.data,
    branches.length,
  );
  const carts = new Pool(group, cart(), materials.matte, branches.length);
  trolleys.mesh.castShadow = carts.mesh.castShadow = true;

  return {
    group,
    update(time: number, reach: number) {
      uniforms.uReach.value = reach;
      const step = Math.floor(reach * 20);
      if (step !== painted) paint(reach);
      painted = step;
      branches.forEach((track, i) => {
        const t = (time * 0.045 + i * 0.37) % 1;
        const u = lerp(track.from, track.to, t);
        line.at(u, sideOf(track, u), 1.05, point);
        const ahead = (sideOf(track, u + 0.01) - sideOf(track, u)) / (0.01 * STEP);
        const size = smooth(0, 0.06, t) * smooth(1, 0.94, t);
        const turn = line.turn(u) - Math.atan(ahead);
        trolleys.set(i, point.x, point.y, point.z, size, track.color, turn);
        carts.set(i, point.x, point.y, point.z, size, TONE.white, turn);
      });
      carts.commit();
      trolleys.commit();
    },
  };
}
