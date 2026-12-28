import { siGithub, siLinkedin } from "simple-icons";
import { CanvasTexture, Mesh, MeshBasicMaterial, CircleGeometry, SRGBColorSpace } from "three";
import { Layer, ease } from "../lifecycle";
export class Links extends Layer {
  async load() {
    const paths = ["M2 5H8L10 7H22V20H2Z M4 10V18H20V10Z", siGithub.path, siLinkedin.path];
    paths.forEach((path, i) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 192;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#173b2a";
      ctx.fillRect(0, 0, 192, 192);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#ffe29b";
      ctx.beginPath();
      ctx.arc(96, 96, 92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.translate(36, 36);
      ctx.scale(5, 5);
      ctx.fillStyle = "#ffe29b";
      ctx.fill(new Path2D(path), "evenodd");
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      const icon = new Mesh(new CircleGeometry(0.046, 40), new MeshBasicMaterial({ map }));
      icon.position.x = (i - 1) * 0.144;
      this.node.add(icon);
    });
  }
  update(p: number, t: number) {
    this.node.children.forEach((icon, i) => {
      const u = ease((p - i * 0.21) / 0.58);
      icon.position.y = -0.026 * (1 - Math.abs(i - 1)) + 0.007 * Math.sin(t * 1.5 + i) + 0.12 * (1 - u);
      icon.scale.setScalar(u);
    });
  }
}
