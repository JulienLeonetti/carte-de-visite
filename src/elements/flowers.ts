import {
  MeshStandardMaterial,
  InstancedMesh,
  SphereGeometry,
  Object3D,
  DoubleSide,
  PlaneGeometry,
} from "three";
import { blooms, palette, card } from "../config";
import { Layer, ease } from "../lifecycle";
const tau = Math.PI * 2;
// Surface courbe effilée à la base et arrondie au bout.
function petals(count: number) {
  const geo = new PlaneGeometry(1, 1, 8, 10),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * 2,
      y = pos.getY(i) + 0.5;
    pos.setXYZ(
      i,
      x * Math.sqrt(1 - (2 * y - 1) ** 2) * (0.31 + 0.22 * y),
      y,
      0.13 * x * x * Math.sin(Math.PI * y) +
        0.17 * y * y -
        0.07 * Math.sin(Math.PI * y),
    );
  }
  geo.computeVertexNormals();
  const mesh = new InstancedMesh(
    geo,
    new MeshStandardMaterial({
      color: palette.gold,
      side: DoubleSide,
      roughness: 0.65,
    }),
    count,
  );
  mesh.frustumCulled = false;
  return mesh;
}
export class Flowers extends Layer {
  private leaves = petals(blooms.reduce((n, b) => n + b[4], 0));
  private cores = new InstancedMesh(
    new SphereGeometry(1, 16, 10),
    new MeshStandardMaterial({ color: palette.green }),
    blooms.length,
  );
  private obj = new Object3D();
  async load() {
    this.cores.frustumCulled = false;
    this.node.add(this.leaves, this.cores);
  }
  update(p: number, t: number) {
    let k = 0;
    const o = this.obj;
    blooms.forEach(([x, y, r, angle, n], i) => {
      const u = ease((p - (0.38 * i) / blooms.length) / 0.62),
        s = r * 0.001 * u;
      o.position.set(x * 0.001 - 0.5, card.ratio / 2 - y * 0.001, s * 0.12);
      o.rotation.set(0, 0, 0, "ZXY");
      o.scale.set(s * 0.23, s * 0.2, s * 0.185);
      o.updateMatrix();
      this.cores.setMatrixAt(i, o.matrix);
      o.scale.set(s, s, s);
      for (let j = 0; j < n; j++) {
        o.rotation.set(
          (1 - u) * 1.28 + 0.09 + 0.075 * Math.sin(t * 1.3 + i + j),
          0.1,
          (angle * Math.PI) / 180 + (j * tau) / n,
          "ZXY",
        );
        o.updateMatrix();
        this.leaves.setMatrixAt(k++, o.matrix);
      }
    });
    this.leaves.instanceMatrix.needsUpdate =
      this.cores.instanceMatrix.needsUpdate = true;
  }
}
export class Drift extends Layer {
  private mesh = petals(this.cue.type === "drift" ? this.cue.count : 0);
  private obj = new Object3D();
  async load() {
    this.node.add(this.mesh);
  }
  update(p: number, t: number) {
    for (let i = 0; i < this.mesh.count; i++) {
      const u = (i * 0.618 + t * (0.09 + 0.01 * (i % 6))) % 1,
        a = i * 2.4 + u * 2;
      const o = this.obj;
      o.position.set(
        (0.38 + 0.29 * u) * Math.cos(a),
        (0.28 + 0.33 * u) * Math.sin(a),
        0.045 + 0.15 * u,
      );
      o.rotation.set(t + i, a + t * 0.5, 2 * a);
      o.scale.setScalar(p * 0.036 * Math.sin(Math.PI * u));
      o.updateMatrix();
      this.mesh.setMatrixAt(i, o.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
