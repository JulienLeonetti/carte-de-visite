import {
  Box3,
  Group,
  Vector3,
  Mesh,
  MeshBasicMaterial,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  TorusGeometry,
} from "three";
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
    this.pivot.scale.setScalar(0.273 / Math.max(size.x, size.y, size.z));
    this.pivot.add(scene);
    const neon = new LineBasicMaterial({ color: 0x75fff9 });
    scene.traverse((part) => {
      if (part instanceof Mesh) {
        part.add(new LineSegments(new EdgesGeometry(part.geometry, 19), neon));
        part.material = new MeshBasicMaterial({ color: 0x075674, transparent: true, opacity: 0.58 });
      }
    });
    this.node.add(this.pivot);
    for (const radius of [0.11, 0.146, 0.159]) {
      const ring = new Mesh(
        new TorusGeometry(radius, 0.0018, 6, 64),
        new MeshBasicMaterial({ color: 0x67fff0 }),
      );
      ring.rotation.x = 1.34;
      ring.position.y = -0.125;
      this.node.add(ring);
    }
  }
  update(p: number, t: number) {
    this.node.scale.setScalar(p);
    this.pivot.rotation.y = (1 - p) * 3 + 0.69 * Math.sin(t * 0.92);
    this.pivot.position.y = 0.016 * Math.sin(2 * t);
  }
}
