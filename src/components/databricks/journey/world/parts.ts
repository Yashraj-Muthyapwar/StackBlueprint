import { BoxGeometry, Mesh, Sprite, SpriteMaterial, type Group, type Object3D } from "three";
import { lerp } from "@/components/journey/world/layout";
import type { Sculpt } from "@/components/journey/world/sculpt";
import { TONE, blend, label, type Materials, type Metal } from "./kit";

/** `p` is the place in the machine's short animation, from 0 to 1. `power` dims idle machines. */
export type Pose = (p: number, time: number, power: number) => void;
export type Machine = {
  /** Where the animation rests when it is not playing. */
  rest: number;
  /** How long one full run takes. The longer stories need more time to read. */
  seconds?: number;
  pose: Pose;
};
export type Build = (parent: Group, metal: Metal, m: Materials) => Machine;

export const cube = () => new BoxGeometry(1, 1, 1);
export const FLAT: [number, number, number] = [Math.PI / 2, 0, 0];
/** A dark panel behind the action, so the tower never shows through it. */
export const BACK = "#1b242e";
export const KEYS = [TONE.red, TONE.amber, TONE.blue, TONE.green];

export function solid(parent: Object3D, s: Sculpt, m: Materials) {
  const mesh = new Mesh(s.bake(), m.metal);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function sign(
  parent: Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  size = 1.5,
  pixels = 256,
) {
  const material = new SpriteMaterial({
    map: label(text, undefined, undefined, pixels),
    transparent: true,
    depthWrite: false,
  });
  const sprite = new Sprite(material);
  sprite.position.set(x, y, z);
  sprite.scale.set(size, (size * 96) / pixels, 1);
  parent.add(sprite);
  return sprite;
}
export const lamp = (on: number, power: number, color: string = TONE.amber) =>
  blend(TONE.dim, color, on * lerp(0.35, 1, power));
