import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type IUniform,
} from "three";
import { lerp, seeded, smooth } from "@/components/journey/world/layout";
import { Sculpt } from "@/components/journey/world/sculpt";
import { RAW_FILES, drawFile } from "./files";
import { METALS, Pool, TONE, type Materials } from "./kit";
import { BASE, PipeCurve, RISE, type Route } from "./route";

export type Uniforms = { uTime: IUniform<number>; uNight: IUniform<number> };

/** Colours of the air in each zone, by day and by night. */
export type Mood = {
  top: Color;
  horizon: Color;
  sun: Color;
  bounce: Color;
  lake: Color;
  sunPower: number;
  fill: number;
  reflect: number;
};
const mood = (
  top: string,
  horizon: string,
  sun: string,
  bounce: string,
  lake: string,
  sunPower: number,
  fill: number,
  reflect: number,
): Mood => ({
  top: new Color(top),
  horizon: new Color(horizon),
  sun: new Color(sun),
  bounce: new Color(bounce),
  lake: new Color(lake),
  sunPower,
  fill,
  reflect,
});
export const DAY = [
  mood("#6f9fcf", "#fbe0c3", "#fff1dc", "#7a5a4e", "#14505f", 2.9, 1.15, 0.8),
  mood("#7698b9", "#dbe4ec", "#ffffff", "#54677a", "#22303c", 2.6, 1.05, 0.75),
  mood("#bba5be", "#fbe2ae", "#fff1ce", "#8a693e", "#3d3538", 2.7, 1.0, 0.7),
];
export const NIGHT = [
  mood("#0f0908", "#4a2718", "#ffb27a", "#3c1f14", "#0a0605", 1.5, 0.55, 0.28),
  mood("#0a111a", "#2f4153", "#c9e2ff", "#26323e", "#070c12", 1.6, 0.6, 0.34),
  mood("#150d06", "#6d4617", "#ffd88f", "#4a3112", "#0c0804", 1.7, 0.6, 0.38),
];
export const newMood = () => mood("#000", "#000", "#000", "#000", "#000", 0, 0, 0);
export function mixMood(out: Mood, a: Mood, b: Mood, t: number) {
  for (const key of ["top", "horizon", "sun", "bounce", "lake"] as const)
    out[key].lerpColors(a[key], b[key], t);
  for (const key of ["sunPower", "fill", "reflect"] as const) out[key] = lerp(a[key], b[key], t);
}

export function createSky(shared: Uniforms) {
  const uniforms = {
    ...shared,
    uTop: { value: new Color() },
    uHorizon: { value: new Color() },
    uSun: { value: new Color() },
    uSunDir: { value: new Vector3(0, 0.2, -1) },
  };
  const material = new ShaderMaterial({
    uniforms,
    side: BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uTop, uHorizon, uSun, uSunDir; uniform float uTime, uNight;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.54); }
      void main(){
        vec3 d = normalize(vDir);
        vec3 c = mix(uHorizon, uTop, smoothstep(-.02, .62, abs(d.y)));
        float s = max(dot(d, normalize(uSunDir)), 0.);
        c += uSun * (pow(s, 5.) * .16 + pow(s, 60.) * .3) * mix(.55, 1., uNight);
        vec3 cell = floor(d * 150.);
        float star = step(.9965, hash(cell)) * (1. - smoothstep(.1, .5, length(fract(d * 150.) - .5)));
        c = mix(c, uSun * 1.05, smoothstep(.9986, .9992, s) * (1. - uNight * .65));
        c += star * uNight * smoothstep(.1, .5, d.y) * (.55 + .45 * sin(uTime * 1.4 + hash(cell + 1.) * 40.));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(700, 32, 20), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, uniforms };
}

/** Dark water with slow ripples and the warm glow of the refinery on it. */
export function createLake(shared: Uniforms) {
  const uniforms = {
    ...shared,
    uDeep: { value: new Color() },
    uGlow: { value: new Color(TONE.orange) },
    uHorizon: { value: new Color() },
    uFade: { value: 260 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 vWorld;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWorld; uniform vec3 uDeep, uGlow, uHorizon; uniform float uTime, uNight, uFade;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main(){
        vec2 p = vWorld.xz;
        float far = length(vWorld - cameraPosition);
        float detail = exp(-far * .011);
        float a = noise(p * .32 + uTime * vec2(.16, .1)), b = noise(p * .75 - uTime * vec2(.12, .2));
        vec3 n = normalize(vec3((a - .5) * .5 * detail, 1., (b - .5) * .5 * detail));
        vec3 view = normalize(cameraPosition - vWorld);
        float fresnel = pow(1. - max(dot(n, view), 0.), 3.);
        vec3 c = mix(uDeep, uHorizon, fresnel * .42);
        float r = length(p);
        float pool = exp(-r * .028);
        float ripple = pow(max(0., sin(r * .55 - uTime * .9 + a * 4.)), 10.) * exp(-r * .02);
        float glint = pow(max(0., sin((p.y + a * 5.) * 1.5 + b * 3.)), 14.) * smoothstep(.45, .8, b) * detail;
        c += uGlow * (pool * (.05 + .14 * uNight) + ripple * .08 + glint * (.12 + pool * .42));
        c = mix(c, uHorizon, smoothstep(uFade * .3, uFade, far));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new CircleGeometry(680, 64), material);
  mesh.rotation.x = -Math.PI / 2;
  return { mesh, uniforms };
}

const ZONE_GLSL = `vec3 zone(float u, vec3 a, vec3 b, vec3 c){ return mix(mix(a, b, smoothstep(2.4, 3.2, u)), c, smoothstep(5.4, 6.2, u)); }`;

/** The glowing pipeline: rails and hoops, with a stream that is bright as far as the data has come. */
export function createPipe(route: Route, zones: number[], shared: Uniforms, light: boolean) {
  const group = new Group();
  const from = -0.92;
  const to = route.count - 0.1;
  const curve = new PipeCurve(route, from, to);
  const uniforms = {
    ...shared,
    uReach: { value: 0 },
    uFrom: { value: from },
    uTo: { value: to },
    uA: { value: new Color("#ff7a2a") },
    uB: { value: new Color("#9fdcff") },
    uC: { value: new Color("#ffc53d") },
  };
  const segments = light ? 420 : 760;
  const stream = (radius: number, halo: boolean) => {
    const material = new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: halo ? AdditiveBlending : NormalBlending,
      vertexShader: `varying float vU; varying float vRim; uniform float uFrom, uTo;
        void main(){ vU = mix(uFrom, uTo, uv.x); vec4 mv = modelViewMatrix * vec4(position, 1.);
          vRim = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vU; varying float vRim; uniform float uReach, uTime, uNight; uniform vec3 uA, uB, uC;
        ${ZONE_GLSL}
        void main(){
          float lit = 1. - smoothstep(uReach - .02, uReach + .02, vU);
          vec3 c = zone(vU, uA, uB, uC);
          float pulse = pow(.5 + .5 * sin(vU * 34. - uTime * 3.4), 5.);
          ${
            halo
              ? "float a = pow(vRim, 2.2) * lit * (.2 + pulse * .28) * (.6 + uNight * .5);"
              : "c = mix(c, vec3(1.), pulse * .7 * lit); float a = mix(.1, .95, lit);"
          }
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new Mesh(new TubeGeometry(curve, segments, radius, 10), material);
    mesh.renderOrder = halo ? 3 : 2;
    mesh.frustumCulled = false;
    group.add(mesh);
  };
  stream(0.18, false);
  stream(0.48, true);

  // Packets only travel on the earned section of the pipeline.
  const packetCount = light ? 18 : 34;
  const packets = new Pool(
    group,
    new BoxGeometry(0.24, 0.24, 0.6),
    new MeshBasicMaterial({ toneMapped: false }),
    packetCount,
  );
  const packetAt = new Vector3();
  const packetAhead = new Vector3();

  // Three thin rails run through hoops, so the stream stays in the open and easy to see.
  const per = 5;
  const hoops: number[] = [];
  for (let i = Math.ceil(from * per); i <= to * per; i++) {
    const u = i / per;
    const gate = u - Math.floor(u);
    const beside = Math.abs(u - Math.min(route.last, Math.max(0, Math.round(u))));
    if ((gate < 0.55 || gate > 0.71) && beside > 0.24) hoops.push(u);
  }
  const hoopMesh = new InstancedMesh(
    new TorusGeometry(2.05, 0.05, 8, 40),
    new MeshStandardMaterial({ metalness: 0.7, roughness: 0.32 }),
    hoops.length,
  );
  const helper = new Object3D();
  const ahead = new Vector3();
  const color = new Color();
  hoops.forEach((u, i) => {
    route.pipe(u, helper.position);
    route.pipe(u + 0.01, ahead);
    helper.lookAt(ahead);
    helper.updateMatrix();
    hoopMesh.setMatrixAt(i, helper.matrix);
    const zone = zones[Math.min(zones.length - 1, Math.max(0, Math.floor(u + 0.2)))]!;
    hoopMesh.setColorAt(i, color.set(METALS[zone]!.main));
  });
  hoopMesh.frustumCulled = false;
  group.add(hoopMesh);

  const railMaterial = new MeshStandardMaterial({
    color: "#8a7f78",
    metalness: 0.75,
    roughness: 0.35,
  });
  const point = new Vector3();
  class Rail extends PipeCurve {
    constructor(
      private lift: number,
      private side: number,
    ) {
      super(route, from, to);
    }
    override getPoint(t: number, target = new Vector3()) {
      super.getPoint(t, target);
      const r = Math.hypot(target.x, target.z) || 1;
      return target.add(
        point.set((target.x / r) * this.side, this.lift, (target.z / r) * this.side),
      );
    }
  }
  for (const [lift, side] of [
    [-2.05, 0],
    [1.02, 1.78],
    [1.02, -1.78],
  ] as const) {
    const rail = new Mesh(new TubeGeometry(new Rail(lift, side), segments, 0.05, 5), railMaterial);
    rail.frustumCulled = false;
    group.add(rail);
  }
  return {
    group,
    uniforms,
    update(time: number, reach: number) {
      const extent = Math.max(0, Math.min(to, reach) - from);
      for (let i = 0; i < packetCount; i++) {
        const u = from + ((time * 0.13 + i * 0.25) % Math.max(0.01, extent));
        const fade = Math.min(1, extent * 4, (u - from) * 12, (reach - u) * 12);
        route.pipe(u, packetAt);
        route.pipe(u + 0.012, packetAhead);
        packetAhead.sub(packetAt);
        const yaw = Math.atan2(packetAhead.x, packetAhead.z);
        const pitch = -Math.atan2(packetAhead.y, Math.hypot(packetAhead.x, packetAhead.z));
        const z = zones[Math.min(zones.length - 1, Math.max(0, Math.floor(u + 0.2)))]!;
        packets.set(
          i,
          packetAt.x,
          packetAt.y,
          packetAt.z,
          Math.max(0, fade),
          METALS[z]!.light,
          yaw,
          pitch,
        );
      }
      packets.commit();
    },
  };
}

/** Everything around the spiral: the spire, its moving parts, and what is far away. */
export function createScenery(route: Route, zones: number[], materials: Materials, light: boolean) {
  const group = new Group();
  const random = seeded(23);
  const zoneTop = [0, 1, 2].map((z) => BASE + (zones.lastIndexOf(z) + 0.55) * RISE);
  const summit = route.coreY - 9;
  const bands = [
    { from: -4, to: zoneTop[0]! },
    { from: zoneTop[0]!, to: zoneTop[1]! },
    { from: zoneTop[1]!, to: summit },
  ];
  const windows: { x: number; y: number; z: number; a: number; zone: number }[] = [];

  bands.forEach((band, zone) => {
    const metal = METALS[zone]!;
    const s = new Sculpt();
    const height = band.to - band.from;
    const mid = (band.from + band.to) / 2;
    const [low, high] = [
      [5.2, 4.6],
      [4.6, 4],
      [3.6, 1.6],
    ][zone] as [number, number];
    s.tube(high, low, height, metal.dark, { at: [0, mid, 0] }, zone === 2 ? 8 : 16);
    for (let y = band.from + 2; y < band.to; y += zone === 2 ? 5.5 : 3.6) {
      const r = lerp(low, high, (y - band.from) / height);
      s.tube(r + 0.32, r + 0.32, 0.42, metal.main, { at: [0, y, 0] }, zone === 2 ? 8 : 16);
      for (let k = 0; k < 7; k++) {
        const a = random() * Math.PI * 2;
        windows.push({
          x: Math.sin(a) * (r + 0.02),
          y: y + 1.7,
          z: Math.cos(a) * (r + 0.02),
          a,
          zone,
        });
      }
    }
    if (zone === 0) {
      // Legs and braces that carry the refinery over the water.
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        s.tube(0.4, 0.6, 15, metal.main, {
          at: [Math.sin(a) * 7.6, 3, Math.cos(a) * 7.6],
          rot: [-Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36],
        });
      }
      for (let i = 0; i < 9; i++) {
        const a = random() * Math.PI * 2;
        s.tube(0.28, 0.28, 8 + random() * 14, metal.main, {
          at: [Math.sin(a) * 5.4, 9 + random() * 16, Math.cos(a) * 5.4],
        });
      }
    } else if (zone === 1) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + random();
        const y = lerp(band.from + 3, band.to - 4, random());
        const x = Math.sin(a) * 5.6;
        const z = Math.cos(a) * 5.6;
        if (i % 2) {
          s.tube(1.25, 1.25, 3.4, metal.main, { at: [x, y, z] }, 14)
            .orb(1.25, metal.main, { at: [x, y + 1.7, z], scale: [1, 0.5, 1] })
            .tube(1.32, 1.32, 0.2, metal.dark, { at: [x, y, z] }, 14);
        } else {
          s.tube(1.5, 0.35, 1.8, metal.main, { at: [x, y, z] }, 14).tube(
            0.32,
            0.32,
            3,
            metal.dark,
            { at: [x, y - 2.2, z] },
            10,
          );
        }
      }
    } else {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        s.box(0.16, height * 0.92, 0.7, metal.main, {
          at: [Math.sin(a) * 2.9, mid, Math.cos(a) * 2.9],
          rot: [-Math.cos(a) * 0.037, a, Math.sin(a) * 0.037],
        });
      }
    }
    const mesh = new Mesh(s.bake(), materials.metal);
    mesh.receiveShadow = true;
    group.add(mesh);
  });
  const panes = new Pool(group, new BoxGeometry(0.34, 0.85, 0.08), materials.glow, windows.length);
  windows.forEach((w, i) =>
    panes.set(i, w.x, w.y, w.z, 1, [TONE.orange, TONE.blue, TONE.white][w.zone]!, w.a),
  );
  panes.commit();

  // Refinery: a conveyor winds around the spire, gears turn, and drops rise through clear pipes.
  const beltFrom = zoneTop[0]! + 1;
  const beltTo = zoneTop[1]! - 1;
  const belt = (t: number, out: Vector3) => {
    const a = -t * Math.PI * 7;
    return out.set(Math.sin(a) * 7.4, lerp(beltFrom, beltTo, t), Math.cos(a) * 7.4);
  };
  const beltSculpt = new Sculpt();
  const at = new Vector3();
  const next = new Vector3();
  const plates = light ? 90 : 150;
  for (let i = 0; i < plates; i++) {
    belt(i / plates, at);
    belt((i + 1) / plates, next);
    const yaw = Math.atan2(next.x - at.x, next.z - at.z);
    beltSculpt.box(1.3, 0.12, at.distanceTo(next) * 0.86, i % 6 ? TONE.silverDark : TONE.silver, {
      at: [at.x, at.y, at.z],
      rot: [0, yaw, 0],
    });
  }
  group.add(new Mesh(beltSculpt.bake(), materials.metal));
  const crates = new Pool(group, new BoxGeometry(0.75, 0.75, 0.75), materials.data, 34);
  const gears = [0.18, 0.5, 0.82].map((t, i) => {
    const s = new Sculpt();
    const r = 1.7 + (i % 2) * 0.5;
    s.tube(r, r, 0.4, TONE.silver, { rot: [Math.PI / 2, 0, 0] }, 20).tube(
      0.5,
      0.5,
      0.6,
      TONE.silverDark,
      { rot: [Math.PI / 2, 0, 0] },
      10,
    );
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      s.box(0.42, 0.6, 0.4, TONE.silver, {
        at: [Math.sin(a) * (r + 0.2), Math.cos(a) * (r + 0.2), 0],
        rot: [0, 0, -a],
      });
    }
    const holder = new Group();
    const a = route.angle(3 + i) + 0.3;
    holder.position.set(Math.sin(a) * 5, lerp(beltFrom, beltTo, t), Math.cos(a) * 5);
    holder.rotation.y = a;
    const gear = new Mesh(s.bake(), materials.metal);
    holder.add(gear);
    group.add(holder);
    return gear;
  });
  const drops = new Pool(group, new CylinderGeometry(0.16, 0.16, 1.3, 8), materials.glow, 40);

  // Summit: thin rings that turn at exact, different speeds, and floating gold solids.
  const halos = [0, 1, 2, 3].map((i) => {
    const s = new Sculpt();
    const r = 7.5 + (i % 2) * 1.8;
    s.ring(r, 0.09, i % 2 ? TONE.white : TONE.gold, { rot: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      s.box(0.5, 0.5, 0.5, TONE.gold, {
        at: [Math.sin(a) * r, 0, Math.cos(a) * r],
        rot: [0.6, a, 0.6],
      });
    }
    const ring = new Mesh(s.bake(), materials.metal);
    ring.position.y = lerp(zoneTop[1]! + 3, summit - 2, i / 3);
    group.add(ring);
    return ring;
  });

  // Raw files. On the opening view they stream over the lake into the pipeline. Around the first
  // machine they float beside the deck, and they shrink away as the learner moves on. They always face the camera, so they can be read.
  const STREAM = 3;
  const cards = RAW_FILES.map((format) => {
    const pool = new Pool(
      group,
      new PlaneGeometry(1.6, 2),
      new MeshBasicMaterial({
        map: drawFile(format),
        transparent: true,
        alphaTest: 0.5,
        toneMapped: false,
      }),
      STREAM,
    );
    return pool;
  });
  const streamFrom = new Vector3();
  const streamBend = new Vector3();
  const streamTo = new Vector3();
  route.pipe(-0.4, streamTo);

  // Far towers give the climb its scale.
  const far = new InstancedMesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: "#7c6a60", roughness: 0.8 }),
    light ? 40 : 70,
  );
  const helper = new Object3D();
  for (let i = 0; i < far.count; i++) {
    const a = random() * Math.PI * 2;
    const r = 85 + random() * 120;
    const h = 8 + random() ** 2 * 120;
    helper.position.set(Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r);
    helper.rotation.y = random() * 3;
    helper.scale.set(4 + random() * 7, h, 4 + random() * 7);
    helper.updateMatrix();
    far.setMatrixAt(i, helper.matrix);
  }
  far.frustumCulled = false;
  group.add(far);

  return {
    group,
    farMaterial: far.material as MeshStandardMaterial,
    update(time: number, u: number, eye: Vector3, tall: number) {
      const raw = u < -0.3;
      cards.forEach((pool) => (pool.mesh.visible = raw));
      if (raw) {
        const opening = 1 - smooth(-0.75, -0.3, u);
        streamFrom.set(lerp(-42, -21, tall), lerp(10.5, 30, tall), lerp(60, 58, tall));
        streamBend.set(lerp(-20, -11, tall), lerp(15, 26, tall), lerp(56, 46, tall));
        // A narrow screen has room for fewer files.
        const rows = tall > 0.5 ? 2 : STREAM;
        cards.forEach((pool, f) => {
          for (let i = 0; i < STREAM; i++) {
            const t = (time * 0.034 + (i * 3 + f) / (rows * 3)) % 1;
            const k = 1 - t;
            const x = streamFrom.x * k * k + streamBend.x * 2 * k * t + streamTo.x * t * t;
            const y = streamFrom.y * k * k + streamBend.y * 2 * k * t + streamTo.y * t * t;
            const z = streamFrom.z * k * k + streamBend.z * 2 * k * t + streamTo.z * t * t;
            const size = smooth(0, 0.08, t) * smooth(1, 0.9, t) * (i < rows ? opening : 0);
            const face = Math.atan2(eye.x - x, eye.z - z);
            const sway = Math.sin(time * 0.7 + i * 2 + f);
            pool.set(
              i,
              x,
              y + sway * 0.35,
              z,
              size * lerp(1.9, 1.5, t),
              "#ffffff",
              face + sway * 0.16,
              0,
              Math.sin(time * 0.5 + i + f * 2) * 0.09,
            );
          }
          pool.commit();
        });
      }
      if (u > 1.4 && u < 6.8) {
        for (let i = 0; i < 34; i++) {
          const t = (time * 0.012 + i / 34) % 1;
          belt(t, at);
          crates.set(
            i,
            at.x,
            at.y + 0.44,
            at.z,
            1,
            i % 3 ? TONE.silver : TONE.orange,
            -t * Math.PI * 7,
          );
        }
        crates.commit();
        for (let i = 0; i < 40; i++) {
          const a = (i % 5) * 1.257 + 0.5;
          const t = (time * 0.07 + Math.floor(i / 5) / 8 + (i % 5) * 0.07) % 1;
          drops.set(
            i,
            Math.sin(a) * 4.95,
            lerp(beltFrom, beltTo, t),
            Math.cos(a) * 4.95,
            1,
            TONE.blue,
          );
        }
        drops.commit();
        gears.forEach((gear, i) => (gear.rotation.z = time * (i % 2 ? -0.5 : 0.4)));
      }
      halos.forEach((ring, i) => (ring.rotation.y = time * (0.1 + i * 0.06) * (i % 2 ? -1 : 1)));
    },
  };
}
