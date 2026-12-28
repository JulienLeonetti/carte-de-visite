import { Mesh, MeshBasicMaterial, PlaneGeometry, VideoTexture, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Layer, ease } from "../lifecycle";
import { media, modelPhase } from "../config";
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
      new RoundedBoxGeometry(0.615, 0.352, 0.016, 2, 0.008),
      new MeshBasicMaterial({ color: 0xffedb9 }),
    );
    frame.position.z = -0.009;
    this.node.add(frame, new Mesh(new PlaneGeometry(0.6, 0.3375), new MeshBasicMaterial({ map })));
  }

  show() {
    // La lecture démarre au premier instant visible, y compris après une perte de suivi.
    this.node.visible = false;
  }
  hide() {
    super.hide();
    this.video.pause();
  }
  update(p: number, t: number) {
    const s = p * (1 - ease(modelPhase(t) * 2));
    if (s === 0 && this.node.visible) this.video.pause();
    if (s > 0 && !this.node.visible) this.video.play().catch(console.warn);
    this.node.visible = s > 0;
    this.node.scale.setScalar(s);
    this.node.position.y = this.cue.y - 0.19 * (1 - s);
    this.node.rotation.y = 0.08 * Math.sin(t);
  }
  dispose() {
    super.dispose();
    this.video.removeAttribute("src");
    this.video.load();
  }
}

