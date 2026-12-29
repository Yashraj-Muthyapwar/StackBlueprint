import {
  BufferGeometry,
  CanvasTexture,
  Color,
  InstancedMesh,
  Material,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  SRGBColorSpace,
} from "three";
import { clamp } from "@/components/journey/world/layout";

export const TONE = {
  bronze: "#b06a38",
  bronzeDark: "#4d3026",
  silver: "#b7c3cf",
  silverDark: "#4a5866",
  gold: "#eeb440",
  goldDark: "#7d5a1f",
  red: "#ff4b2f",
  orange: "#ff8a3c",
  amber: "#ffb52e",
  green: "#2bd49a",
  blue: "#69c9f5",
  dim: "#39434e",
  white: "#fff6e6",
} as const;

export type Tone = (typeof TONE)[keyof typeof TONE];

/** Each zone has a main metal and a darker one. */
export const METALS = [
  { main: TONE.bronze, dark: TONE.bronzeDark, light: TONE.orange },
  { main: TONE.silver, dark: TONE.silverDark, light: TONE.blue },
  { main: TONE.gold, dark: TONE.goldDark, light: TONE.white },
] as const;

export type Metal = (typeof METALS)[number];

export function createMaterials() {
  const metal = new MeshStandardMaterial({ vertexColors: true, metalness: 0.62, roughness: 0.38 });
  const matte = new MeshStandardMaterial({ vertexColors: true, metalness: 0.15, roughness: 0.75 });
  /** Data pieces. They give off part of their own colour, so they stay readable at night. */
  const data = new MeshStandardMaterial({ metalness: 0.25, roughness: 0.35 });
  data.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .22;",
    );
  };
  const glow = new MeshBasicMaterial({ toneMapped: false });
  return { metal, matte, data, glow };
}
export type Materials = ReturnType<typeof createMaterials>;

const helper = new Object3D();
const paint = new Color();
const cache = new Map<string, Color>();
export const tint = (name: string) => {
  let color = cache.get(name);
  if (!color) cache.set(name, (color = new Color(name)));
  return color;
};
const mixed = new Color();
/** A reused colour between two others. Copy it before the next call if you need to keep it. */
export const blend = (a: string, b: string, t: number) =>
  mixed.lerpColors(tint(a), tint(b), clamp(t));

type Size = number | readonly [number, number, number];

/** Many copies of one shape in a single draw call, posed one by one each frame. */
export class Pool {
  readonly mesh: InstancedMesh;
  /** Scales every copy. Machines use it to clear their data before a new cycle. */
  zoom = 1;
  constructor(parent: Object3D, geometry: BufferGeometry, material: Material, count: number) {
    this.mesh = new InstancedMesh(geometry, material, count);
    this.mesh.frustumCulled = false;
    this.mesh.userData.pool = this;
    for (let i = 0; i < count; i++) this.set(i, 0, 0, 0, 0, "#ffffff");
    this.commit();
    parent.add(this.mesh);
  }
  set(
    i: number,
    x: number,
    y: number,
    z: number,
    size: Size,
    color: string | Color,
    turn = 0,
    tilt = 0,
    roll = 0,
  ) {
    helper.position.set(x, y, z);
    helper.rotation.set(tilt, turn, roll);
    if (typeof size === "number") helper.scale.setScalar(Math.max(size, 0.0001));
    else helper.scale.set(...size);
    if (this.zoom !== 1) helper.scale.multiplyScalar(Math.max(this.zoom, 0.0001));
    helper.updateMatrix();
    this.mesh.setMatrixAt(i, helper.matrix);
    this.mesh.setColorAt(i, typeof color === "string" ? paint.copy(tint(color)) : color);
  }
  commit() {
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

/** Draws a small texture once. */
export function drawTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A name plate. The dark plate keeps it readable in front of any metal. */
export const label = (text: string, color = "#fff6e6", size = 56, width = 256) =>
  drawTexture(width, 96, (ctx, w, h) => {
    ctx.font = `700 ${size}px "Inter Variable", system-ui, sans-serif`;
    const plate = Math.min(w - 4, ctx.measureText(text).width + 36);
    ctx.fillStyle = "rgba(32, 20, 14, .86)";
    ctx.beginPath();
    ctx.roundRect((w - plate) / 2, 8, plate, h - 16, 18);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, h / 2 + 4);
  });

export type Stop = readonly [at: number, x: number, y: number, z: number, arc?: number];
const spot = { x: 0, y: 0, z: 0, moving: 0 };

/** Position along timed stops. A stop's `arc` lifts the move that leads to it. The result is reused. */
export function along(p: number, stops: readonly Stop[]) {
  const first = stops[0]!;
  let from = first;
  for (const stop of stops) {
    if (p < stop[0]) {
      const raw = (p - from[0]) / (stop[0] - from[0] || 1);
      const t = raw * raw * (3 - 2 * raw);
      spot.x = from[1] + (stop[1] - from[1]) * t;
      spot.y = from[2] + (stop[2] - from[2]) * t + Math.sin(t * Math.PI) * (stop[4] ?? 0);
      spot.z = from[3] + (stop[3] - from[3]) * t;
      const still = from[1] === stop[1] && from[2] === stop[2] && from[3] === stop[3];
      spot.moving = still || from === stop ? 0 : Math.sin(t * Math.PI);
      if (from === stop) [, spot.x, spot.y, spot.z] = stop as [number, number, number, number];
      return spot;
    }
    from = stop;
  }
  spot.x = from[1];
  spot.y = from[2];
  spot.z = from[3];
  spot.moving = 0;
  return spot;
}
