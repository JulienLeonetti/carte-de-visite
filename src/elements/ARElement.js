import { Group, Line, Mesh, InstancedMesh, Texture, MathUtils } from "three";
export function release(root) {
  root.traverse((o) => {
    if (o instanceof Mesh || o instanceof Line) {
      o.geometry.dispose();
      if (o instanceof InstancedMesh) o.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        for (const value of Object.values(m)) if (value instanceof Texture) value.dispose();
        m.dispose();
      }
    }
  });
  root.removeFromParent();
}
export const ease = (v) => MathUtils.smoothstep(v, 0, 1);
export class ARElement {
  cue;
  node = new Group();
  constructor(parent, cue) {
    this.cue = cue;
    this.node.position.set(cue.x, cue.y, cue.z);
    this.node.visible = false;
    parent.add(this.node);
  }
  show() {
    this.node.visible = true;
  }
  hide() {
    this.node.visible = false;
  }
  async load() {}
  update() {}
  dispose() {
    this.hide();
    release(this.node);
  }
}
