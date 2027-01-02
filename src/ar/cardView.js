import { Matrix4 } from "three";
import { card } from "../config";

// Reprojeter le plan de la carte dans le flux vidéo avec la pose NFT courante.
// La matrice homogène conserve la perspective et l'inclinaison de la carte physique.
const viewport = new Matrix4();
const local = new Matrix4();
const transform = new Matrix4();
export function renderCard(container, cardView, root, camera, tracked) {
  cardView.hidden = false;
  const width = cardView.offsetWidth;
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (!width || !w || !h) return;

  if (tracked) {
    root.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    const size = 1.1;
    local.makeScale(size / width, -size / width, 1 / width);
    local.setPosition(-size / 2, card.ratio * size / 2, 0.018);
    viewport.set(
      w / 2, 0, 0, w / 2,
      0, -h / 2, 0, h / 2,
      0, 0, 1, 0,
      0, 0, 0, 1,
    );
    transform.copy(viewport)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
      .multiply(root.matrixWorld)
      .multiply(local);

    const perspective = transform.elements[15];
    tracked = Number.isFinite(perspective) && perspective > 0;
    // Normaliser w pour une matrice CSS stable, y compris sur Safari mobile.
    if (tracked) transform.multiplyScalar(1 / perspective);
  }

  if (!tracked) {
    // Après le scan, la carte reste devant la caméra même sans le marqueur physique.
    const height = cardView.offsetHeight;
    const scale = Math.min(w * 0.94 / width, h * 0.86 / height, 2);
    transform.makeScale(scale, scale, 1);
    transform.setPosition((w - width * scale) / 2, (h - height * scale) / 2, 0);
  }

  cardView.style.transition = tracked ? "" : "transform 300ms ease-out";
  cardView.style.transform = `matrix3d(${transform.elements.join(",")})`;
}
