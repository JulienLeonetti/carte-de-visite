import { Group, MathUtils } from "three";
export const ease = (v) => MathUtils.smoothstep(v, 0, 1);
export class ARElement {
  cue;
  node = new Group();
  constructor(parent, cue) {
    this.cue = cue;
    if (cue.position) this.node.position.fromArray(cue.position);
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
    this.node.removeFromParent();
  }
}
