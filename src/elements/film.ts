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
      new RoundedBoxGeometry(0.446, 0.253, 0.009, 2, 0.004),
      new MeshBasicMaterial({ color: 0x59ddda }),
    );
    frame.position.z = -0.005;
    this.node.add(frame, new Mesh(new PlaneGeometry(0.44, 0.2475), new MeshBasicMaterial({ map })));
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
    this.node.scale.set(1, p, 1);
    this.node.position.y = this.cue.y + 0.124 * (1 - p);
    this.node.rotation.y = 0.018 * Math.sin(t);
  }
  dispose() {
    super.dispose();
    this.video.removeAttribute("src");
    this.video.load();
  }
}
