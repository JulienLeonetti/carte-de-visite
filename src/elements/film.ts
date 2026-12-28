import { Mesh, MeshBasicMaterial, PlaneGeometry, VideoTexture, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Layer } from "../lifecycle";
import { media } from "../config";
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
      new RoundedBoxGeometry(0.584, 0.335, 0.016, 2, 0.008),
      new MeshBasicMaterial({ color: 0xffedb9 }),
    );
    frame.position.z = -0.009;
    this.node.add(frame, new Mesh(new PlaneGeometry(0.57, 0.320625), new MeshBasicMaterial({ map })));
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
    this.node.scale.setScalar(p);
    this.node.position.y = this.cue.y - 0.19 * (1 - p);
    this.node.rotation.y = 0.08 * Math.sin(t);
  }
  dispose() {
    super.dispose();
    this.video.removeAttribute("src");
    this.video.load();
  }
}
