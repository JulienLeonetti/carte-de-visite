import { Group, Line, Mesh, InstancedMesh, Texture, MathUtils } from "three";
import type { Cue } from "./config";
export interface ARElement {
  load(): Promise<void>;
  show(): void;
  hide(): void;
  update(progress: number, time: number): void;
  dispose(): void;
}
export function release(root: Group) {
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
export const ease = (v: number) => MathUtils.smoothstep(v, 0, 1);
export abstract class Layer implements ARElement {
  protected node = new Group();
  constructor(
    parent: Group,
    protected cue: Cue,
  ) {
    this.node.position.set(cue.x, cue.y, cue.z);
    this.node.visible = false;
    parent.add(this.node);
  }
  abstract load(): Promise<void>;
  show() {
    this.node.visible = true;
  }
  hide() {
    this.node.visible = false;
  }
  update(p: number, _t: number) {
    this.node.scale.setScalar(p);
  }
  dispose() {
    this.hide();
    release(this.node);
  }
}
