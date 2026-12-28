import {
  Mesh,
  MeshBasicMaterial,
  TorusGeometry,
  Group,
  InstancedMesh,
  Object3D,
  OctahedronGeometry,
} from "three";
import { blooms, palette, card } from "../config";
import { Layer, ease } from "../lifecycle";

// Un seul anneau elliptique répété autour de chaque centre imprimé.
export class Flowers extends Layer {
  async load() {
    const ring = new TorusGeometry(0.47, 0.018, 5, 32);
    const neon = new MeshBasicMaterial({ color: palette.gold });
    for (const [x, y, r, angle, count] of blooms) {
      const flower = new Group();
      flower.position.set(x / 1000 - 0.5, card.ratio / 2 - y / 1000, 0);
      flower.scale.setScalar(r / 1000);
      for (let i = 0; i < count; i++) {
        const a = (angle * Math.PI) / 180 + (i * 2 * Math.PI) / count;
        const petal = new Mesh(ring, neon);
        petal.scale.x = 0.74;
        petal.rotation.z = a;
        petal.position.set(-0.51 * Math.sin(a), 0.51 * Math.cos(a), 0);
        flower.add(petal);
      }
      this.node.add(flower);
    }
  }
  update(p: number) {
    const lift = Math.sin(p * Math.PI);
    this.node.position.z = 0.003 + 0.09 * lift;
    this.node.scale.setScalar(1 - ease((p - 0.64) / 0.36));
    this.node.visible = p < 1;
  }
}

export class Drift extends Layer {
  private sparks = new InstancedMesh(
    new OctahedronGeometry(0.004),
    new MeshBasicMaterial({ color: 0x74fff4 }),
    this.cue.type === "drift" ? this.cue.count : 0,
  );
  private point = new Object3D();
  async load() {
    this.sparks.frustumCulled = false;
    this.node.add(this.sparks);
  }
  update(p: number, t: number) {
    for (let i = 0; i < this.sparks.count; i++) {
      const phase = (i * 0.618 + t * 0.16) % 1;
      const a = i * 2.4 + t * 0.23;
      this.point.position.set(0.56 * Math.cos(a), 0.43 * Math.sin(a) + 0.11 * (phase - 0.5), phase * 0.12);
      this.point.scale.setScalar(p * Math.sin(phase * Math.PI));
      this.point.updateMatrix();
      this.sparks.setMatrixAt(i, this.point.matrix);
    }
    this.sparks.instanceMatrix.needsUpdate = true;
  }
}
