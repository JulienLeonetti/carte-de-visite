import { Mesh, MeshStandardMaterial } from "three";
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
      size: 0.04,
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
    geo.scale(0.4 / (box.max.x - box.min.x), 1, 1);
    this.node.add(
      new Mesh(geo, [
        new MeshStandardMaterial({ color: palette.sky }),
        new MeshStandardMaterial({ color: palette.green }),
      ]),
    );
  }
  update(p: number, t: number) {
    this.node.position.y = this.cue.y + 0.158 * p;
    this.node.position.z = this.cue.z * p;
    this.node.rotation.x = -0.19 * p + 0.04 * Math.sin(t);
    this.node.scale.setScalar(p);
  }
}
