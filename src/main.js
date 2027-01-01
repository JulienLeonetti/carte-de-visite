import { Camera, Group, Matrix4 } from "three";
import { card, invasion, registry, timeline } from "./config";
import { ease } from "./elements/ARElement";

const container = document.getElementById("stage");
const feed = document.getElementById("camera");
const cardView = document.getElementById("card-view");
const image = document.getElementById("card-image");
const status = document.getElementById("status");

function stopCamera() {
  feed.srcObject?.getTracks().forEach((track) => track.stop());
  feed.srcObject = null;
  feed.hidden = true;
}

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) throw Error("Caméra indisponible");
  feed.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
    audio: false,
  });
  cardView.hidden = true;
  feed.hidden = false;
  await feed.play();
}

// Reprojeter le plan de la carte dans le flux vidéo avec la pose NFT courante.
// La matrice homogène conserve la perspective et l'inclinaison de la carte physique.
const viewport = new Matrix4();
const local = new Matrix4();
const transform = new Matrix4();
function renderCard(root, camera, tracked) {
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

async function launch() {
  const root = new Group();
  let tracker;
  let tracks = [];
  let started = false;
  let elapsed = 0;
  let last;
  let frame;
  let disposed = false;

  function closeTracker() {
    try {
      tracker?.stop();
    } catch (error) {
      console.warn(error);
    } finally {
      tracker = undefined;
      stopCamera();
    }
  }
  function fail(error) {
    console.error(error);
    disposed = true;
    cancelAnimationFrame(frame);
    closeTracker();
    cardView.hidden = true;
    for (const { element } of tracks) element.hide();
    status.textContent = error.name === "NotAllowedError"
      ? "Autorise la caméra dans les réglages du site, puis recharge la page."
      : "Impossible de lancer le scan. Vérifie que la caméra est disponible, puis recharge la page.";
    status.hidden = false;
  }
  try {
    await openCamera();
    tracker = await createTracker(root, () => { started = true; });
    root.userData.camera = tracker.camera;
    const loading = timeline.map(async (cue) => {
      const Element = await registry[cue.type]();
      const element = new Element(root, cue);
      await element.load();
      return { element, cue, shown: false };
    });
    [tracks] = await Promise.all([Promise.all(loading), tracker.start(), image.decode()]);
    const animationEnd = Math.max(...timeline.map(({ start, length }) => start + length));

    function update(now) {
      if (disposed || document.hidden) return;
      if (tracker) {
        try {
          tracker.detect();
        } catch (error) {
          fail(error);
          return;
        }
      }
      if (started && elapsed < animationEnd) {
        elapsed = Math.min(animationEnd, elapsed + (last === undefined ? 0 : (now - last) / 1000));
        last = now;
        for (const track of tracks) {
          const { element, cue } = track;
          if (elapsed < cue.start) continue;
          if (!track.shown) {
            element.show();
            track.shown = true;
          }
          element.update(ease((elapsed - cue.start) / cue.length), elapsed);
        }
      }
      // Révéler la carte HD pendant le retrait des fleurs, puis suivre sa pose en continu.
      if (started && elapsed >= invasion.cover) {
        renderCard(root, tracker.camera, tracker.isVisible());
      }
      frame = requestAnimationFrame(update);
    }
    function visibility() {
      cancelAnimationFrame(frame);
      last = undefined;
      if (!disposed && !document.hidden) frame = requestAnimationFrame(update);
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", (event) => {
      if (event.persisted) return;
      disposed = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      closeTracker();
      for (const { element } of tracks) element.dispose();
    });
    visibility();
  } catch (error) {
    fail(error);
  }
}
void launch();

// AR.js suit les points caractéristiques de la carte (Natural Feature Tracking).
async function createTracker(root, track) {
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
    cameraParametersUrl: new URL("./camera_para.dat", location.href).href,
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
    const id = await controller.loadNFTMarker(new URL(card.target, location.href).href);
    controller.trackNFTMarkerId(id);
    controller.addEventListener("getNFTMarker", (event) => {
      marker.matrix.fromArray(event.data.matrix).premultiply(flip);
      marker.matrixWorldNeedsUpdate = true;
      lastSeen = performance.now();
      track();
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
  return { camera, start, detect, stop, isVisible: () => performance.now() - lastSeen < 400 };
}
