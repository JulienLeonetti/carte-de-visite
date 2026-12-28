import {
  Color,
  DoubleSide,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { blooms, card } from "../config";
import { Layer, ease } from "../lifecycle";

// Le pétale est plié sur les côtés, avec un dégradé du cœur vers le bord.
function petals(count: number) {
  const geo = new PlaneGeometry(1, 1, 6, 9);
  const pos = geo.attributes.position;
  geo.setAttribute("color", pos.clone());
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * 2,
      y = pos.getY(i) + 0.5;
    const width = 0.31 * Math.pow(Math.sin(Math.PI * y), 0.52) * (0.66 + 0.7 * y);
    pos.setXYZ(i, x * width, y, 0.105 * x * x + 0.15 * y * y - 0.1 * Math.sin(y * 4));
    geo.attributes.color.setXYZ(i, 1, 0.19 + 0.64 * y, 0.012 + 0.21 * y * y);
  }
  geo.computeVertexNormals();
  return new InstancedMesh(geo, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide }), count);
}
const ball = new SphereGeometry(1, 8, 6);
const buds = () => new MeshStandardMaterial({ color: 0xffffff });
export class Flowers extends Layer {
  private petals = petals(blooms.length * 18);
  private foliage = new InstancedMesh(ball, buds(), blooms.length * 3);
  private seeds = new InstancedMesh(ball, buds(), blooms.length * 32);
  private part = new Object3D();
  async load() {
    this.node.add(this.petals, this.foliage, this.seeds);
    for (const mesh of [this.petals, this.foliage, this.seeds]) mesh.frustumCulled = false;
    // Les couleurs des feuilles et du pollen restent constantes.
    for (let i = 0; i < blooms.length; i++) {
      for (let j = 0; j < 3; j++)
        this.foliage.setColorAt(i * 3 + j, new Color([0x4c7a32, 0x83a635, 0x487834][j]));
      for (let j = 0; j < 32; j++)
        this.seeds.setColorAt(i * 32 + j, new Color(j === 0 ? 0x52250f : j < 14 ? 0x883b10 : 0xff9f10));
    }
  }
  update(p: number, t: number) {
    const o = this.part;
    blooms.forEach(([u, v, dx, dy, r], i) => {
      const growth = ease(p * 1.6 - i * 0.046);
      const x = u / 1000 - 0.5,
        y = card.ratio / 2 - v / 1000;
      const radius = (r / 1000) * growth;
      const a = (dx / 1000) * growth + 0.006 * growth * Math.sin(t + i),
        b = (dy / 1000) * growth,
        h = radius * 0.87;
      // Tige et feuilles
      for (let j = 0; j < 3; j++) {
        const f = 0.5 - j * 0.1;
        o.position.set(x + a * f, y + b * f, h * f);
        o.rotation.set(0, 0, 0);
        if (j === 0) {
          o.scale.set(0.004 * growth, Math.hypot(a, b, h) / 2, 0.004 * growth);
          o.rotation.set(Math.atan2(h, Math.hypot(a, b)), 0, -Math.atan2(a, b), "ZXY");
        } else {
          const side = j === 1 ? 1 : -1;
          o.rotation.z = side * (0.95 + 0.24 * Math.sin(i));
          o.position.x -= side * radius * 0.44;
          o.position.y += radius * 0.25;
          o.scale.set(radius * 0.21, radius * 0.6, radius * 0.066);
        }
        o.updateMatrix();
        this.foliage.setMatrixAt(i * 3 + j, o.matrix);
      }
      o.position.set(x + a, y + b, h);
      // Deux couronnes s'ouvrent progressivement autour du cœur.
      for (let j = 0; j < 18; j++) {
        const inner = j >= 9;
        o.rotation.set(
          (1 - growth) * 1.3 + (inner ? 0.29 : 0.04) + 0.09 * Math.sin(j * 4 + t + i),
          0.13,
          i + (j * Math.PI * 2) / 9 + (inner ? 0.35 : 0),
          "ZXY",
        );
        o.scale.setScalar(radius * (inner ? 0.77 : 1));
        o.updateMatrix();
        this.petals.setMatrixAt(i * 18 + j, o.matrix);
      }
      for (let j = 0; j < 32; j++) {
        const d = radius * 0.041 * Math.sqrt(j);
        o.position.set(
          x + a + d * Math.cos(2.4 * j),
          y + b + d * Math.sin(2.4 * j),
          h + radius * (0.15 - j * 0.002),
        );
        o.scale.setScalar(radius * (j === 0 ? 0.225 : 0.047));
        if (!j) {
          o.position.z = h + 0.045 * radius;
          o.scale.z = radius * 0.13;
          o.rotation.set(0, 0, 0);
        }
        o.updateMatrix();
        this.seeds.setMatrixAt(i * 32 + j, o.matrix);
      }
    });
    for (const mesh of [this.petals, this.foliage, this.seeds]) mesh.instanceMatrix.needsUpdate = true;
  }
}
export class Drift extends Layer {
  private falling = petals(this.cue.type === "drift" ? this.cue.count : 0);
  private part = new Object3D();
  async load() {
    this.falling.frustumCulled = false;
    this.node.add(this.falling);
  }
  update(p: number, t: number) {
    for (let i = 0; i < this.falling.count; i++) {
      const u = (i * 0.618 + t * 0.1) % 1,
        a = i * 2.4 + u * 1.8;
      const o = this.part;
      o.position.set(0.56 * Math.cos(a), 0.58 * Math.sin(a) + 0.11, 0.04 + 0.18 * u);
      o.rotation.set(i + t * 2, t + i, a);
      o.scale.setScalar(0.032 * Math.sin(Math.PI * u) * p);
      o.updateMatrix();
      this.falling.setMatrixAt(i, o.matrix);
    }
    this.falling.instanceMatrix.needsUpdate = true;
  }
}
