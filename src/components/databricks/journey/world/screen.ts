import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, type Object3D } from "three";
import { lerp } from "@/components/journey/world/layout";
import { drawTexture } from "./kit";

export const INK = {
  back: "#111a23",
  panel: "#1c2834",
  line: "#3a4b5c",
  text: "#f4f7fa",
  soft: "#a9b8c6",
  green: "#2bd49a",
  yellow: "#ffc53d",
  red: "#ff5a3c",
  blue: "#5cb8ff",
  idle: "#5a6a7a",
} as const;

export const SANS = '"Inter Variable", system-ui, sans-serif';
export const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';

type Draw = (ctx: CanvasRenderingContext2D, p: number, time: number) => void;
/** Canvas pixels for one unit of the scene. Text under 32 px is too small to read on a deck. */
const DENSITY = 160;

/** A display that draws a real tool's screen. It only redraws when its picture can have changed. */
export function createScreen(
  parent: Object3D,
  [width, height]: readonly [number, number],
  [x, y, z]: readonly [number, number, number],
  draw: Draw,
) {
  const [w, h] = [width * DENSITY, height * DENSITY];
  let ctx!: CanvasRenderingContext2D;
  const texture: CanvasTexture = drawTexture(w, h, (c) => (ctx = c));
  const material = new MeshBasicMaterial({ map: texture, toneMapped: false });
  const mesh = new Mesh(new PlaneGeometry(width, height), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  let drawn = "";
  return {
    update(p: number, time: number, power: number) {
      material.color.setScalar(lerp(0.6, 1, power));
      const key = `${Math.round(p * 240)} ${Math.floor(time * 12)}`;
      if (key === drawn) return;
      drawn = key;
      ctx.fillStyle = INK.back;
      ctx.fillRect(0, 0, w, h);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      draw(ctx, p, time);
      texture.needsUpdate = true;
    },
  };
}

export function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  size: number,
  color: string = INK.text,
  { mono = false, weight = 600, align = "left" as CanvasTextAlign } = {},
) {
  ctx.font = `${weight} ${size}px ${mono ? MONO : SANS}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

export function card(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  border?: string,
  radius = 14,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (!border) return;
  ctx.lineWidth = 5;
  ctx.strokeStyle = border;
  ctx.stroke();
}

export type Mark = "wait" | "run" | "retry" | "fail" | "ok";
export const MARK_COLOR: Record<Mark, string> = {
  wait: INK.idle,
  run: INK.blue,
  retry: INK.yellow,
  fail: INK.red,
  ok: INK.green,
};

/** A state icon. Shape and colour both change, so it does not depend on colour alone. */
export function mark(
  ctx: CanvasRenderingContext2D,
  kind: Mark,
  x: number,
  y: number,
  r: number,
  time: number,
) {
  const color = MARK_COLOR[kind];
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = r * 0.32;
  ctx.strokeStyle = color;
  ctx.beginPath();
  if (kind === "wait") {
    ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (kind === "run") {
    const a = time * 6;
    ctx.arc(x, y, r * 0.8, a, a + Math.PI * 1.4);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = color;
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK.back;
  ctx.beginPath();
  const k = r * 0.42;
  if (kind === "ok") {
    ctx.moveTo(x - k, y + k * 0.1);
    ctx.lineTo(x - k * 0.2, y + k * 0.8);
    ctx.lineTo(x + k * 1.1, y - k * 0.7);
  } else if (kind === "fail") {
    ctx.moveTo(x - k, y - k);
    ctx.lineTo(x + k, y + k);
    ctx.moveTo(x + k, y - k);
    ctx.lineTo(x - k, y + k);
  } else {
    // A small clock: waiting for the next try.
    ctx.moveTo(x, y - k * 1.1);
    ctx.lineTo(x, y);
    ctx.lineTo(x + k * 0.9, y + k * 0.4);
  }
  ctx.stroke();
}
