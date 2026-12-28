import { Camera, Vector3 } from "three";
import { Layer, ease } from "../lifecycle";
import { card, invasion as cfg } from "../config";

const fraction = (n: number) => n - Math.floor(n);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// Chaque motif est rasterisé une seule fois, même lorsque 220 fleurs sont visibles.
async function sprite(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const tile = document.createElement("canvas");
  tile.width = tile.height = 480;
  tile.getContext("2d")!.drawImage(image, 0, 0, 480, 480);
  return tile;
}
export class FlowerInvasion extends Layer {
  private canvas = document.createElement("canvas");
  private ctx = this.canvas.getContext("2d")!;
  private motifs: HTMLCanvasElement[] = [];
  private origins = cfg.printed.map(() => new Vector3());
  private camera!: Camera;
  private field = Array.from({ length: Math.min(cfg.count, 300 - cfg.printed.length) }, (_, i) => {
    // Répartition régulière sans grille visible, stable à la reprise.
    const x = fraction(0.5 + i * 0.754877666),
      y = fraction(0.5 + i * 0.569840296);
    const edge = 2 * Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5));
    return { x, y, edge, angle: i * 2.4, source: i % cfg.printed.length };
  });
  async load() {
    this.camera = this.node.parent!.userData.camera;
    this.motifs = await Promise.all(cfg.motifs.map(sprite));
    this.canvas.id = "invasion";
    this.canvas.hidden = true;
    document.body.append(this.canvas);
  }
  hide() {
    super.hide();
    this.canvas.hidden = true;
  }
  dispose() {
    this.canvas.remove();
    super.dispose();
  }

  private draw(index: number, x: number, y: number, size: number, angle: number) {
    if (size < 1) return;
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.drawImage(this.motifs[index], -size / 2, -size / 2, size, size);
    c.restore();
  }
  update(_progress: number, t: number) {
    const canvas = this.canvas,
      c = this.ctx;
    if (t >= cfg.end) {
      if (!canvas.hidden) {
        canvas.hidden = true;
        canvas.width = 1;
        canvas.height = 1;
      }
      return;
    }
    canvas.hidden = false;
    const dpr = Math.min(devicePixelRatio, cfg.density);
    const w = Math.round(canvas.clientWidth * dpr),
      h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    c.clearRect(0, 0, w, h);
    // Fond opaque de sécurité entre 4 et 5 secondes, y compris dans les angles.
    const cover = ease((t - cfg.cover + 0.36) / 0.36) * (1 - ease((t - cfg.retreat) / 0.19));
    if (cover > 0) {
      c.globalAlpha = cover;
      c.fillStyle = cfg.background;
      c.fillRect(0, 0, w, h);
      c.globalAlpha = 1;
    }

    // Projection des repères papier vers les pixels de l'écran.
    if (t < cfg.cover) {
      this.camera.updateMatrixWorld();
      this.node.updateWorldMatrix(true, false);
      const project = (x: number, y: number) =>
        new Vector3(x, y, 0).applyMatrix4(this.node.matrixWorld).project(this.camera);
      cfg.printed.forEach(([u, v, size, angle, motif], i) => {
        const pos = project(u / 1000 - 0.5, card.ratio / 2 - v / 1000);
        const origin = this.origins[i].set(((pos.x + 1) * w) / 2, ((1 - pos.y) * h) / 2, 0);
        const beat = Math.sin(Math.PI * ease((t - i * 0.032) / 0.65));
        const scale = (1 + beat * cfg.bounce) * (1 - ease((t - cfg.cover + 0.5) / 0.5));
        // Projeter aussi les deux axes pour suivre une carte inclinée.
        const axisX = project(u / 1000 - 0.49, card.ratio / 2 - v / 1000);
        const axisY = project(u / 1000 - 0.5, card.ratio / 2 - v / 1000 - 0.01);
        c.setTransform(
          (axisX.x - pos.x) * w * 50,
          (pos.y - axisX.y) * h * 50,
          (axisY.x - pos.x) * w * 50,
          (pos.y - axisY.y) * h * 50,
          origin.x,
          origin.y,
        );
        const angleRad = (angle * Math.PI) / 180 + beat * cfg.twist * 0.5;
        c.rotate(angleRad);
        const width = (size / 1000) * scale;
        c.drawImage(this.motifs[motif], -width / 2, -width / 2, width, width);
        c.resetTransform();
      });
    }
    if (t < cfg.spread) return;
    const unit = Math.sqrt((w * h) / this.field.length);
    this.field.forEach(({ x, y, edge, angle, source }, i) => {
      const rank = i / this.field.length;
      const start = cfg.spread + Math.sqrt(rank) * (cfg.cover - cfg.spread - cfg.growth);
      if (t < start) return;
      const enter = ease((t - start) / cfg.growth);
      const exit = ease((t - cfg.retreat - (1 - edge) * (cfg.end - cfg.retreat - cfg.shrink)) / cfg.shrink);
      if (exit === 1) return;
      const bounce =
        enter < 0.73
          ? (1 + cfg.bounce) * ease(enter / 0.73)
          : 1 + cfg.bounce * (1 - ease((enter - 0.73) / 0.27));
      const origin = this.origins[source];
      const size = unit * (1.15 + rank * 1.6) * bounce * (1 - exit);
      this.draw(
        i % this.motifs.length,
        mix(origin.x, x * w, enter),
        mix(origin.y, y * h, enter),
        size,
        angle + cfg.twist * (enter - exit),
      );
    });
  }
}
