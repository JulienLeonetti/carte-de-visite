import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Mesh, MeshBasicMaterial } from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import fontUrl from "three/examples/fonts/helvetiker_bold.typeface.json?url";
import { Layer } from "../lifecycle";
import { palette } from "../config";
export class Name extends Layer {
  async load() {
    if (this.cue.type !== "name") return;
    const font = await new FontLoader().loadAsync(fontUrl);
    const geo = new TextGeometry(this.cue.label, {
      font,
      size: 0.044,
      height: 0.009,
      curveSegments: 4,
      bevelEnabled: true,
      bevelThickness: 0.0006,
      bevelSize: 0.0005,
      bevelSegments: 1,
    });
    geo.center();
    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    geo.scale(0.436 / (box.max.x - box.min.x), 1, 1);
    const ribbon = new Mesh(
      new RoundedBoxGeometry(0.59, 0.094, 0.018, 2, 0.009),
      new MeshBasicMaterial({ color: palette.green }),
    );
    ribbon.position.z = -0.015;
    this.node.add(
      ribbon,
      new Mesh(geo, [
        new MeshBasicMaterial({ color: palette.sky }),
        new MeshBasicMaterial({ color: palette.green }),
      ]),
    );
  }
  update(p: number, t: number) {
    this.node.position.y = this.cue.y - 0.124 * (1 - p);
    this.node.position.z = this.cue.z * p;
    this.node.rotation.x = -0.19 * p + 0.04 * Math.sin(t);
    this.node.scale.set(1, p, 1);
  }
}
