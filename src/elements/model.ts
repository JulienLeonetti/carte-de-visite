import {
  Box3,
  SphereGeometry,
  InstancedMesh,
  Object3D,
  Group,
  Vector3,
  Mesh,
  MeshStandardMaterial,
  CylinderGeometry,
  TorusGeometry,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Layer } from "../lifecycle";
import { media, palette } from "../config";
export class Model extends Layer {
  private pivot = new Group();
  async load() {
    const { scene } = await new GLTFLoader().loadAsync(media.model);
    const box = new Box3().setFromObject(scene);
    scene.position.sub(box.getCenter(new Vector3()));
    const size = box.getSize(new Vector3());
    this.pivot.scale.setScalar(0.236 / Math.max(size.x, size.y, size.z));
    this.pivot.add(scene);
    const base = new Mesh(
      new CylinderGeometry(0.139, 0.115, 0.029, 40),
      new MeshStandardMaterial({ color: palette.green }),
    );
    base.rotation.x = 0.37;
    base.position.y = -0.115;
    const rim = new Mesh(
      new TorusGeometry(0.136, 0.006, 6, 48),
      new MeshStandardMaterial({ color: palette.gold }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.015;
    base.add(rim);
    const petals = new InstancedMesh(
      new SphereGeometry(1, 12, 8),
      rim.material,
      14,
    );
    const petal = new Object3D();
    for (let i = 0; i < petals.count; i++) {
      const angle = (2 * Math.PI * i) / petals.count;
      petal.position.set(0.131 * Math.cos(angle), 0, 0.131 * Math.sin(angle));
      petal.scale.set(0.044, 0.014, 0.028);
      petal.rotation.y = -angle;
      petal.updateMatrix();
      petals.setMatrixAt(i, petal.matrix);
    }
    base.add(petals);
    this.node.add(this.pivot, base);
  }
  update(p: number, t: number) {
    super.update(p, t);
    this.pivot.rotation.y = (p - 1) * Math.PI * 2 + 0.55 * Math.sin(t);
    this.pivot.position.y = 0.012 * Math.sin(2 * t);
  }
}
