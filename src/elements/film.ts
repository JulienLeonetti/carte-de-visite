import {
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  VideoTexture,
  SRGBColorSpace,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Layer } from "../lifecycle";
import { media, palette } from "../config";
export class Film extends Layer {
  private video = document.createElement("video");
  async load() {
    const v = this.video;
    v.muted = v.loop = v.playsInline = true;
    v.preload = "auto";
    v.src = media.video;
    const map = new VideoTexture(v);
    map.colorSpace = SRGBColorSpace;
    const frame = new Mesh(
      new RoundedBoxGeometry(0.46, 0.272, 0.024, 2, 0.012),
      new MeshBasicMaterial({ color: palette.gold }),
    );
    frame.position.z = -0.014;
    this.node.add(
      frame,
      new Mesh(new PlaneGeometry(0.44, 0.2475), new MeshBasicMaterial({ map })),
    );
  }
  show() {
    super.show();
    this.video.play().catch(console.warn);
  }
  hide() {
    super.hide();
    this.video.pause();
  }
  update(p: number, t: number) {
    super.update(p, t);
    this.node.position.y = 0.12 + (this.cue.y - 0.12) * p;
    this.node.rotation.y = 0.065 * Math.sin(t);
  }
  dispose() {
    super.dispose();
    this.video.removeAttribute("src");
    this.video.load();
  }
}
