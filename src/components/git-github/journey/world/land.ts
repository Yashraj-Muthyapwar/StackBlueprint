import {
  BackSide,
  Box3,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  Group,
  LinearFilter,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  Vector3,
  type IUniform,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { clamp, lerp, noise, seeded, smooth } from "@/components/journey/world/layout";
import { DECK, STEP, SWING, WAVE, type Line } from "./line";

export type Uniforms = { uTime: IUniform<number>; uNight: IUniform<number> };

export type Mood = {
  top: Color;
  horizon: Color;
  sun: Color;
  bounce: Color;
  water: Color;
  sunPower: number;
  fill: number;
};
const mood = (
  top: string,
  horizon: string,
  sun: string,
  bounce: string,
  water: string,
  sunPower: number,
  fill: number,
): Mood => ({
  top: new Color(top),
  horizon: new Color(horizon),
  sun: new Color(sun),
  bounce: new Color(bounce),
  water: new Color(water),
  sunPower,
  fill,
});

/** The trip lasts one day: morning in the valley, noon in the yard, then a gold and a violet evening. */
export const DAY = [
  mood("#5fa9e0", "#ffeccf", "#fff0d2", "#b98a5a", "#3f8fa8", 2.7, 1.25),
  mood("#4a98de", "#def0f8", "#ffffff", "#8a9488", "#3b86a6", 2.8, 1.2),
  mood("#6f8fd6", "#ffdcb0", "#ffdca6", "#a58a86", "#4a7ba0", 2.7, 1.15),
  mood("#6672c4", "#f9cfd6", "#ffdcc6", "#8a7ba6", "#54689c", 2.5, 1.15),
];
export const NIGHT = [
  mood("#0a1433", "#3a4f78", "#b9d0ff", "#3a3a4e", "#0d2036", 1.35, 0.7),
  mood("#071428", "#2a4f6c", "#c2e2ff", "#2c3c48", "#0a2233", 1.35, 0.7),
  mood("#100f30", "#5a4478", "#d6c8ff", "#3e3458", "#141a3a", 1.35, 0.72),
  mood("#0a0a26", "#3d4680", "#c6ccff", "#34345e", "#10163a", 1.35, 0.72),
];
export const newMood = () => mood("#000", "#000", "#000", "#000", "#000", 0, 0);
export function mixMood(out: Mood, a: Mood, b: Mood, t: number) {
  for (const key of ["top", "horizon", "sun", "bounce", "water"] as const)
    out[key].lerpColors(a[key], b[key], t);
  out.sunPower = lerp(a.sunPower, b.sunPower, t);
  out.fill = lerp(a.fill, b.fill, t);
}

const NOISE = `float hash2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + 1.), f.x), f.y); }`;

/** The same noise as above, read from a small texture. The ground needs it many times per pixel. */
const GRAIN = `uniform sampler2D uGrain;
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p);
    return texture2D(uGrain, (i + f * f * (3. - 2. * f) + .5) / 128.).r; }`;
function createGrain() {
  const random = seeded(7);
  const data = Uint8Array.from({ length: 128 * 128 }, () => random() * 256);
  const grain = new DataTexture(data, 128, 128, RedFormat);
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.magFilter = grain.minFilter = LinearFilter;
  grain.needsUpdate = true;
  return grain;
}
let grain: DataTexture | null = null;

/** Sky with slow clouds, a sun or a moon, and stars. */
export function createSky(shared: Uniforms) {
  const uniforms = {
    ...shared,
    uGrain: { value: (grain ??= createGrain()) },
    uTop: { value: new Color() },
    uHorizon: { value: new Color() },
    uSun: { value: new Color() },
    uSunDir: { value: new Vector3(0.5, 0.2, -1) },
  };
  const material = new ShaderMaterial({
    uniforms,
    side: BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uTop, uHorizon, uSun, uSunDir; uniform float uTime, uNight;
      float hash2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      ${GRAIN}
      void main(){
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.);
        vec3 c = mix(uHorizon, uTop, smoothstep(0., .5, h));
        float s = max(dot(d, normalize(uSunDir)), 0.);
        c += uSun * (pow(s, 6.) * .14 + pow(s, 50.) * .25) * (1. - uNight * .5);
        c = mix(c, uSun * 1.1, smoothstep(.9982, .9989, s));
        vec2 q = d.xz / (h + .14) * 1.3 + uTime * .006;
        float cloud = noise(q) * .55 + noise(q * 2.3 + 4.) * .3 + noise(q * 5.1) * .15;
        cloud = smoothstep(.52, .78, cloud) * smoothstep(.03, .16, h) * smoothstep(1., .35, h);
        c = mix(c, mix(vec3(1.), uHorizon * 1.25, uNight), cloud * mix(.8, .3, uNight));
        vec2 cell = floor(vec2(atan(d.z, d.x) * 90., h * 120.));
        float star = step(.992, hash2(cell));
        vec2 f = fract(vec2(atan(d.z, d.x) * 90., h * 120.)) - .5;
        c += star * smoothstep(.22, .02, length(f)) * uNight * smoothstep(.05, .25, h) * (1. - cloud);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(700, 32, 20), material);
  mesh.frustumCulled = false;
  // The sky and the ground are drawn last, so nothing is painted where a model covers them.
  mesh.renderOrder = 3;
  return { mesh, uniforms };
}

/** Two field colours, and the colour of steep ground, for each phase. */
const SOIL = [
  ["#a3a050", "#7c9549", "#a9744a"],
  ["#6d9160", "#8a9c6c", "#7d7a72"],
  ["#7da562", "#9aab78", "#908a86"],
  ["#6c84a6", "#7d72a6", "#6a6288"],
].map((set) => set.map((c) => new Color(c)) as [Color, Color, Color]);
const SAND = new Color("#d9c69a");

type Program = WebGLProgramParametersWithUniforms;
const WORLD = (shader: Program) => {
  shader.uniforms.uGrain = { value: (grain ??= createGrain()) };
  shader.vertexShader = `varying vec3 vPlace;\n${shader.vertexShader.replace(
    "#include <begin_vertex>",
    "#include <begin_vertex>\n vPlace = position;",
  )}`;
};
/** Small stones on the track bed. */
export function gravel(shader: Program) {
  WORLD(shader);
  shader.fragmentShader = `varying vec3 vPlace;\n${GRAIN}\n${shader.fragmentShader.replace(
    "#include <color_fragment>",
    `#include <color_fragment>
    float close = smoothstep(120., 40., length(vPlace - cameraPosition));
    diffuseColor.rgb *= mix(1., .72 + .5 * noise(vPlace.xz * 7.) * (.6 + .8 * noise(vPlace.xz * 2.1)), close);`,
  )}`;
}
/** Painted ground: soft tufts, ploughed fields, a worn edge at the track and at each platform. */
function meadow(shader: Program, shared: Uniforms, last: number) {
  WORLD(shader);
  shader.uniforms.uTime = shared.uTime;
  shader.fragmentShader = `varying vec3 vPlace; uniform float uTime;\n${GRAIN}\n${shader.fragmentShader.replace(
    "#include <color_fragment>",
    `#include <color_fragment>
    vec2 g = vPlace.xz;
    float side = g.y - ${SWING}. * sin(g.x * ${WAVE.toFixed(7)});
    float u = g.x / ${STEP}.;
    float close = smoothstep(110., 30., length(vPlace - cameraPosition));
    float fine = noise(g * vec2(5., 3.2)) * .6 + noise(g * 11.) * .4;
    float broad = noise(g * .32) * .6 + noise(g * .9 + 7.) * .4;
    vec3 tone = diffuseColor.rgb;
    tone *= .86 + .28 * broad;
    tone = mix(tone, tone * vec3(.8, .94, .7), smoothstep(.5, .72, noise(g * .17 + 3.)) * .55);
    tone *= mix(1., .82 + .36 * fine, close);
    float rows = smoothstep(19., 24., -side) * smoothstep(.52, .6, noise(g * .045 + 11.)) * smoothstep(5.2, 4., u);
    tone *= 1. - rows * .2 * smoothstep(-.2, .5, sin((g.x * .35 + g.y) * 2.4));
    vec3 earth = mix(vec3(.47, .38, .27), vec3(.6, .52, .4), fine);
    float edge = (noise(g * 1.3) - .5) * 1.7 + (noise(g * 4.) - .5) * .7;
    float worn = smoothstep(3.4, 2.5, abs(side) + edge);
    float stop = floor(u + .5);
    vec2 box = abs(vec2((u - stop) * ${STEP}., side - ${DECK.toFixed(1)})) - vec2(6.6, 4.5);
    float apron = length(max(box, 0.)) + edge * .6;
    worn = max(worn, smoothstep(1.3, .3, apron) * step(-.1, stop) * step(stop, ${last}.1));
    tone = mix(tone, earth, worn * .8);
    float cloud = smoothstep(.5, .74, noise(g * .02 + vec2(uTime * .016, 0.)));
    diffuseColor.rgb = tone * (1. - .2 * cloud);`,
  )}`;
}

/** The ground of the whole trip. */
export function createGround(line: Line, shared: Uniforms, light: boolean) {
  const cell = light ? 5.5 : 4;
  const [x0, x1, z0, z1] = [-300, line.terminal * STEP + 320, -230, 100];
  const geometry = new PlaneGeometry(
    x1 - x0,
    z1 - z0,
    Math.round((x1 - x0) / cell),
    Math.round((z1 - z0) / cell),
  );
  geometry.rotateX(-Math.PI / 2);
  geometry.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const position = geometry.attributes.position!;
  const colors = new Float32Array(position.count * 3);
  const color = new Color();
  const other = new Color();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const y = line.ground(x, z);
    position.setY(i, y);
    const u = x / STEP;
    const from = Math.floor(u);
    const t = smooth(0.3, 0.9, u - from);
    // Fields form large patches, like farmland seen from a train.
    const patch = smooth(0.42, 0.58, noise(x * 0.035 + 3, z * 0.05));
    const a = SOIL[line.zoneAt(from)]!;
    const b = SOIL[line.zoneAt(from + 1)]!;
    color.lerpColors(a[0], a[1], patch).lerp(other.lerpColors(b[0], b[1], patch), t);
    const steep = Math.hypot(line.ground(x + 2, z) - y, line.ground(x, z + 2) - y) / 2;
    color.lerp(other.lerpColors(a[2], b[2], t), smooth(0.35, 0.8, steep));
    color.lerp(SAND, (1 - line.bank(x, z)) * 0.9);
    color.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  material.onBeforeCompile = (shader) => meadow(shader, shared, line.last);

  // The ground is cut into strips that share their points, so strips out of view cost nothing.
  const STRIP = 70;
  const strips = new Map<number, number[]>();
  const index = geometry.index!;
  for (let i = 0; i < index.count; i += 3) {
    const key = Math.floor(position.getX(index.getX(i)) / STRIP);
    const list = strips.get(key) ?? [];
    list.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
    strips.set(key, list);
  }
  const group = new Group();
  const corner = new Vector3();
  strips.forEach((list) => {
    const strip = new BufferGeometry();
    for (const name of ["position", "normal", "color"])
      strip.setAttribute(name, geometry.attributes[name]!);
    strip.setIndex(list);
    const box = new Box3();
    for (const i of list) box.expandByPoint(corner.fromBufferAttribute(position, i));
    strip.boundingSphere = box.getBoundingSphere(new Sphere());
    const mesh = new Mesh(strip, material);
    mesh.renderOrder = 1;
    mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}

/** The river. It is only seen where the ground dips below its surface. */
export function createWater(shared: Uniforms) {
  const uniforms = {
    ...shared,
    uDeep: { value: new Color() },
    uHorizon: { value: new Color() },
    uFade: { value: 260 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 vWorld;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWorld; uniform vec3 uDeep, uHorizon; uniform float uTime, uNight, uFade;
      ${NOISE}
      void main(){
        vec2 p = vWorld.xz;
        float far = length(vWorld - cameraPosition);
        float a = noise(p * vec2(.5, .22) + vec2(0., uTime * .5)), b = noise(p * vec2(1.3, .6) + vec2(3., uTime * .8));
        vec3 c = mix(uDeep, uHorizon, .18 + a * .3);
        c += smoothstep(.72, .85, a * .5 + b * .5) * mix(.3, .14, uNight);
        c = mix(c, uHorizon, smoothstep(uFade * .3, uFade, far));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(90, 330), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  return { mesh, uniforms };
}

export const WATER_Y = -1.7;
export const overview = (view: number) => 1 - clamp(smooth(0, 1, view));
