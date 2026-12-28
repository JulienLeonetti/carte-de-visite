import { Mesh, MeshBasicMaterial, PlaneGeometry, TextureLoader, SRGBColorSpace } from "three";
import { card } from "../config";
import { Layer } from "../lifecycle";

export class ConsolePanel extends Layer {
  async load() {
    const map = await new TextureLoader().loadAsync("./panel.svg");
    map.colorSpace = SRGBColorSpace;
    this.node.add(new Mesh(new PlaneGeometry(1, card.ratio), new MeshBasicMaterial({ map, alphaTest: 0.5 })));
  }
  update(p: number) {
    this.node.scale.x = p;
    this.node.position.x = (1 - p) / 2;
  }
}
