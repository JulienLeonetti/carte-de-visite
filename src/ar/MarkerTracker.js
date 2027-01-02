import { Camera, Group, Matrix4 } from "three";
import { card } from "../config/card";

// AR.js suit les points caractéristiques de la carte (Natural Feature Tracking).
export async function createMarkerTracker(root, container, feed) {
  const { ArToolkitContext } = await import("@ar-js-org/ar.js/three.js/build/ar-threex.mjs");
  const camera = new Camera();
  const marker = new Group();
  marker.matrixAutoUpdate = false;
  marker.add(root);
  // NFT donne les coordonnées en millimètres depuis le coin inférieur gauche.
  root.scale.setScalar(card.widthMm);
  root.position.set(card.widthMm / 2, (card.widthMm * card.ratio) / 2, 0);
  const width = 480;
  const height = 360;
  const frame = document.createElement("canvas");
  frame.width = width;
  frame.height = height;
  const pixels = frame.getContext("2d", { willReadFrequently: true });
  const context = new ArToolkitContext({
    trackingBackend: "artoolkit",
    detectionMode: "mono",
    canvasWidth: width,
    canvasHeight: height,
    cameraParametersUrl: new URL(card.cameraParametersPath, location.href).href,
    maxDetectionRate: 60,
  });
  const flip = new Matrix4().makeRotationX(Math.PI);
  let lastFrame = -Infinity;
  let lastSeen = -Infinity;
  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    const scale = Math.min(w, h);
    camera.projectionMatrix
      .makeScale((scale * width) / height / w, scale / h, 1)
      .multiply(context.getProjectionMatrix());
    const near = 5;
    const far = 4000;
    camera.projectionMatrix.elements[10] = -(far + near) / (far - near);
    camera.projectionMatrix.elements[14] = (-2 * far * near) / (far - near);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  async function start() {
    await new Promise((resolve) => context.init(resolve));
    const controller = context.arController;
    const id = await controller.loadNFTMarker(new URL(card.markerPath, location.href).href);
    controller.trackNFTMarkerId(id);
    controller.addEventListener("getNFTMarker", (event) => {
      marker.matrix.fromArray(event.data.matrix).premultiply(flip);
      marker.matrixWorldNeedsUpdate = true;
      lastSeen = performance.now();
    });
    resize();
    window.addEventListener("resize", resize);
  }
  function detect() {
    const now = performance.now();
    if (now - lastFrame < 1000 / 24) return;
    lastFrame = now;
    const w = feed.videoWidth;
    const h = feed.videoHeight;
    if (!w || !h || feed.readyState < 2) return;
    // Même recadrage centré que la vidéo CSS en mode cover.
    const scale =
      (height / Math.min(container.clientWidth, container.clientHeight)) *
      Math.max(container.clientWidth / w, container.clientHeight / h);
    pixels.drawImage(feed, (width - w * scale) / 2, (height - h * scale) / 2, w * scale, h * scale);
    context.update(pixels.getImageData(0, 0, width, height));
  }
  function stop() {
    window.removeEventListener("resize", resize);
    if (context.arController) context.dispose();
  }
  return { camera, start, detect, stop, hasTracked: () => lastSeen !== -Infinity, isVisible: () => performance.now() - lastSeen < 400 };
}
