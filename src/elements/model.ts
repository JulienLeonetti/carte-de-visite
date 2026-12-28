import { Box3, Group, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Layer } from "../lifecycle";
import { media } from "../config";
export class Model extends Layer {
  private pivot = new Group();
  async load() {
    const { scene } = await new GLTFLoader().loadAsync(media.model);
    const box = new Box3().setFromObject(scene);
    scene.position.sub(box.getCenter(new Vector3()));
    const size = box.getSize(new Vector3());
    this.pivot.scale.setScalar(0.308 / Math.max(size.x, size.y, size.z));
    this.pivot.add(scene);
    this.node.add(this.pivot);
  }
  update(p: number, t: number) {
    this.node.scale.setScalar(p);
    this.pivot.rotation.y = (1 - p) * 1.6 + 0.64 * Math.sin(t * 1.5);
    this.pivot.rotation.z = 0.09 * Math.cos(t * 1.4);
    this.pivot.position.y = 0.018 * Math.sin(t * 2);
  }
}
