import { Vector3 } from "three";
import { ARElement, ease } from "./ARElement";
import { card, invasion as cfg } from "../config";
const mix = (a, b, p) => a + (b - a) * p;
function makeField() {
  const columns = Math.ceil(Math.sqrt(cfg.count * innerWidth / innerHeight));
  const rows = Math.ceil(cfg.count / columns);
  const field = Array.from({ length: columns * rows }, (_, i) => ({
    x: (i % columns + Math.random()) / columns,
    y: (Math.floor(i / columns) + Math.random()) / rows,
    angle: Math.random() * Math.PI * 2,
    source: Math.floor(Math.random() * cfg.printed.length),
    start: Math.random(),
    exit: Math.random(),
    size: mix(1.85, 3.3, Math.random()),
    motif: Math.floor(Math.random() * cfg.motifs.length),
  }));
  // Mélanger aussi l'ordre de superposition pour éviter des rangées visibles.
  for (let i = field.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [field[i], field[j]] = [field[j], field[i]];
  }
  return field;
}
// Chaque motif est rasterisé une seule fois, même lorsque 220 fleurs sont visibles.
async function sprite(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const tile = document.createElement("canvas");
  tile.width = tile.height = 480;
  tile.getContext("2d").drawImage(image, 0, 0, 480, 480);
  return tile;
}
export class FlowerInvasion extends ARElement {
  canvas = document.createElement("canvas");
  ctx = this.canvas.getContext("2d");
  motifs = [];
  origins = cfg.printed.map(() => new Vector3());
  camera;
  field = makeField();
  async load() {
    this.camera = this.node.parent.userData.camera;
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
  draw(index, x, y, size, angle) {
    if (size < 1) return;
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.drawImage(this.motifs[index], -size / 2, -size / 2, size, size);
    c.restore();
  }
  update(_progress, t) {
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
      const project = (x, y) => new Vector3(x, y, 0).applyMatrix4(this.node.matrixWorld).project(this.camera);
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
    this.field.forEach((flower) => {
      const { x, y, angle, source, motif } = flower;
      const start = cfg.spread + Math.sqrt(flower.start) * (cfg.cover - cfg.spread - cfg.growth);
      if (t < start) return;
      const enter = ease((t - start) / cfg.growth);
      const exit = ease((t - cfg.retreat - flower.exit * (cfg.end - cfg.retreat - cfg.shrink)) / cfg.shrink);
      if (exit === 1) return;
      const bounce =
        enter < 0.73
          ? (1 + cfg.bounce) * ease(enter / 0.73)
          : 1 + cfg.bounce * (1 - ease((enter - 0.73) / 0.27));
      const origin = this.origins[source];
      const size = unit * flower.size * bounce * (1 - exit);
      this.draw(
        motif,
        mix(origin.x, x * (w + unit) - unit / 2, enter),
        mix(origin.y, y * (h + unit) - unit / 2, enter),
        size,
        angle + cfg.twist * (enter - exit),
      );
    });
  }
}
