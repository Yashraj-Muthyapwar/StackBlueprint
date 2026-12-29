/**
 * Builds props from simple shapes and bakes them into one geometry with vertex
 * colours, so a whole windmill or castle costs a single draw call.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  IcosahedronGeometry,
  Matrix4,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Vec = [number, number, number];
type Place = { at?: Vec; rot?: Vec; scale?: Vec | number; smooth?: boolean };

export class Sculpt {
  private parts: BufferGeometry[] = [];

  add(source: BufferGeometry, color: string, { at, rot, scale, smooth }: Place = {}) {
    const geometry = source.index ? source.toNonIndexed() : source.clone();
    source.dispose();
    const s =
      scale === undefined ? [1, 1, 1] : typeof scale === "number" ? [scale, scale, scale] : scale;
    geometry.applyMatrix4(
      new Matrix4().compose(
        new Vector3(...(at ?? [0, 0, 0])),
        new Quaternion().setFromEuler(new Euler(...(rot ?? [0, 0, 0]))),
        new Vector3(...(s as Vec)),
      ),
    );
    if (!smooth) geometry.computeVertexNormals();
    const { r, g, b } = new Color(color);
    const colors = new Float32Array(geometry.attributes.position!.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    geometry.deleteAttribute("uv");
    this.parts.push(geometry);
    return this;
  }

  box(w: number, h: number, d: number, color: string, place?: Place) {
    return this.add(new BoxGeometry(w, h, d), color, place);
  }
  tube(top: number, bottom: number, h: number, color: string, place?: Place, sides = 8) {
    return this.add(new CylinderGeometry(top, bottom, h, sides), color, place);
  }
  cone(r: number, h: number, color: string, place?: Place, sides = 7) {
    return this.add(new ConeGeometry(r, h, sides), color, place);
  }
  ball(r: number, color: string, place?: Place, detail = 1) {
    return this.add(new IcosahedronGeometry(r, detail), color, place);
  }
  orb(r: number, color: string, place?: Place) {
    return this.add(new SphereGeometry(r, 20, 14), color, { smooth: true, ...place });
  }
  ring(r: number, thickness: number, color: string, place?: Place, arc = Math.PI * 2) {
    return this.add(new TorusGeometry(r, thickness, 6, 24, arc), color, place);
  }

  bake() {
    const merged = mergeGeometries(this.parts)!;
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    return merged;
  }
}

/** A leaf emblem, one unit tall in each direction. */
export function leafGeometry(depth = 0.14) {
  const shape = new Shape();
  shape.moveTo(0, -1);
  shape.bezierCurveTo(0.75, -0.55, 0.78, 0.25, 0, 1.15);
  shape.bezierCurveTo(-0.78, 0.25, -0.75, -0.55, 0, -1);
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.1,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}
