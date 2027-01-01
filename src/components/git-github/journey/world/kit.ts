import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  type Group,
  type IUniform,
  type Object3D,
  type Vector3,
} from "three";
import { drawTexture, type Pool } from "@/components/databricks/journey/world/kit";
import { smooth } from "@/components/journey/world/layout";
import type { Sculpt } from "@/components/journey/world/sculpt";

export { Pool, along, blend, tint } from "@/components/databricks/journey/world/kit";

export const TONE = {
  orange: "#f05033",
  orangeDark: "#9c2f1c",
  teal: "#19b7a0",
  blue: "#3b8fe8",
  violet: "#8c6cf0",
  green: "#2fbf71",
  red: "#e5383b",
  amber: "#ffb52e",
  cream: "#fff1d6",
  brick: "#b5563c",
  wood: "#8a5a3a",
  woodDark: "#54362a",
  stone: "#cbbfae",
  slate: "#4b5668",
  slateDark: "#252d3d",
  steel: "#9aa7b5",
  ghost: "#8b93a1",
  white: "#ffffff",
} as const;

/** The colour of each phase, used by its station, its track and its train cars. */
export const ZONES = [
  { main: TONE.orange, dark: TONE.brick },
  { main: TONE.teal, dark: "#1d6f6a" },
  { main: TONE.blue, dark: "#2b5792" },
  { main: TONE.violet, dark: "#54429c" },
] as const;
export type Zone = (typeof ZONES)[number];

export function createMaterials() {
  const matte = new MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.82 });
  const metal = new MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.4 });
  /** Commits and files. They give off part of their own colour, so they stay readable at night. */
  const data = new MeshStandardMaterial({ metalness: 0.05, roughness: 0.45 });
  data.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .26;",
    );
  };
  const glow = new MeshBasicMaterial({ toneMapped: false });
  /** Window panes: glass by day, lamplight by night. */
  const panes = new MeshBasicMaterial({ color: "#8fb4cc" });
  return { matte, metal, data, glow, panes };
}
export type Materials = ReturnType<typeof createMaterials>;

/** Darkens the foot of a model and its undersides, as if the ground kept some light away. */
export function grounded(geometry: BufferGeometry, height = 2.4) {
  const { position, normal, color } = geometry.attributes;
  for (let i = 0; i < position!.count; i++) {
    const low = 0.74 + 0.26 * smooth(-0.2, height, position!.getY(i));
    const under = 1 - 0.3 * Math.max(0, -normal!.getY(i));
    const k = position!.getY(i) < -0.05 ? 1 : low * under;
    color!.setXYZ(i, color!.getX(i) * k, color!.getY(i) * k, color!.getZ(i) * k);
  }
  return geometry;
}

/** Soft light around lamps and windows. All of them cost one draw call. */
export function createHalos(
  list: { at: Vector3; color: string; size: number }[],
  scale: IUniform<number>,
  night: IUniform<number>,
) {
  const geometry = new BufferGeometry();
  const colors = list.flatMap(({ color }) => new Color(color).toArray());
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(
      list.flatMap(({ at }) => at.toArray()),
      3,
    ),
  );
  geometry.setAttribute("aColor", new Float32BufferAttribute(colors, 3));
  geometry.setAttribute(
    "aSize",
    new Float32BufferAttribute(
      list.map(({ size }) => size),
      1,
    ),
  );
  const material = new ShaderMaterial({
    uniforms: { uScale: scale, uNight: night },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `attribute vec3 aColor; attribute float aSize; uniform float uScale; varying vec3 vC; varying float vFar;
      void main(){ vC = aColor; vec4 mv = modelViewMatrix * vec4(position, 1.); vFar = smoothstep(170., 60., -mv.z);
        gl_PointSize = aSize * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vFar; uniform float uNight;
      void main(){ float d = 1. - min(1., length(gl_PointCoord - .5) * 2.);
        gl_FragColor = vec4(vC, (d * d * .55 + pow(d, 6.) * .5) * vFar * uNight); }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 2;
  return points;
}

/** Adds baked props to a parent as one shadowed mesh. */
export function solid(parent: Object3D, sculpt: Sculpt, material: Materials["matte"]) {
  const mesh = new Mesh(grounded(sculpt.bake()), material);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** A gable roof. `y` is the height of its eaves. */
export function roof(
  s: Sculpt,
  [x, y, z]: [number, number, number],
  [w, h, d]: [number, number, number],
  color: string,
) {
  return s.tube(
    1,
    1,
    w,
    color,
    {
      at: [x, y + h / 3, z],
      rot: [-Math.PI / 2, 0, Math.PI / 2],
      scale: [d / Math.sqrt(3), 1, h / 1.5],
    },
    3,
  );
}

/** A name plate that always faces the camera. It is as wide as its text needs. */
export function sign(
  parent: Object3D,
  text: string,
  [x, y, z]: [number, number, number],
  color: string = TONE.slateDark,
  height = 0.52,
) {
  const pixels = Math.max(200, text.length * 34 + 60);
  const map = drawTexture(pixels, 96, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(4, 8, w - 8, h - 16, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = '700 50px "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, w / 2, h / 2 + 3, w - 40);
  });
  const material = new SpriteMaterial({ map, transparent: true, depthWrite: false });
  const sprite = new Sprite(material);
  sprite.position.set(x, y, z);
  sprite.scale.set((height * pixels) / 96, height, 1);
  sprite.renderOrder = 3;
  parent.add(sprite);
  return sprite;
}

/** `p` is the place in the station's demonstration, from 0 to 1. `power` dims idle stations. */
export type Station = {
  /** Where the demonstration rests when it does not play. */
  rest: number;
  pose: (p: number, time: number, power: number) => void;
};
export type Build = (parent: Group, zone: Zone, m: Materials) => Station;

export const cube = () => new BoxGeometry(1, 1, 1);
/** Every commit is a ball, in each demonstration and on the line itself. */
export const ball = () => new SphereGeometry(0.5, 20, 14);

/** A straight link between two commits, grown from the first one. */
export function link(
  pool: Pool,
  i: number,
  a: readonly [number, number],
  b: readonly [number, number],
  z: number,
  color: Parameters<Pool["set"]>[5],
  grow = 1,
  thick = 0.13,
) {
  const dx = (b[0] - a[0]) * grow;
  const dy = (b[1] - a[1]) * grow;
  const length = Math.hypot(dx, dy);
  pool.set(
    i,
    a[0] + dx / 2,
    a[1] + dy / 2,
    z,
    length > 0.02 ? [length, thick, thick] : 0,
    color,
    0,
    0,
    Math.atan2(dy, dx),
  );
}
