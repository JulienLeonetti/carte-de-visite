import { Camera, Group, Matrix4, OrthographicCamera } from "three";
import { card, invasion, registry, timeline } from "./config";
import { ease } from "./elements/ARElement";

const container = document.getElementById("stage");
const feed = document.getElementById("camera");
const cardView = document.getElementById("card-view");
const image = document.getElementById("card-image");
const params = new URLSearchParams(location.search);
// Le scan reste disponible sur mobile et via ?ar. ?demo affiche directement la carte.
const scan = !params.has("demo") && (params.has("ar") || matchMedia("(pointer: coarse)").matches);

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

function createPreview(root) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  root.removeFromParent();
  root.position.set(0, 0, 0);
  root.scale.setScalar(1);
  cardView.hidden = false;
  function resize() {
    const rect = image.getBoundingClientRect();
    const stage = container.getBoundingClientRect();
    const scale = rect.width;
    if (!scale) return;
    camera.left = -(camera.right = stage.width / (2 * scale));
    camera.bottom = -(camera.top = stage.height / (2 * scale));
    camera.position.set(
      (stage.width / 2 - (rect.left - stage.left + rect.width / 2)) / scale,
      ((rect.top - stage.top + rect.height / 2) - stage.height / 2) / scale,
      3,
    );
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  return { camera, stop: () => window.removeEventListener("resize", resize) };
}

async function launch() {
  const root = new Group();
  let tracker;
  let preview;
  let started = !scan;
  let revealed = false;
  let elapsed = 0;
  let last;
  let frame;
  let disposed = false;

  function closeTracker() {
    try {
      tracker?.stop();
    } finally {
      tracker = undefined;
      stopCamera();
    }
  }
  function showPreview() {
    closeTracker();
    preview ??= createPreview(root);
    root.userData.camera = preview.camera;
    started = true;
  }
  try {
    await image.decode();
    if (scan) {
      try {
        await openCamera();
        tracker = await createTracker(root, () => { started = true; });
        await tracker.start();
        root.userData.camera = tracker.camera;
      } catch (error) {
        console.warn("Aperçu de la carte", error);
        showPreview();
      }
    } else {
      showPreview();
    }

    const tracks = await Promise.all(timeline.map(async (cue) => {
      const Element = await registry[cue.type]();
      const element = new Element(root, cue);
      await element.load();
      return { element, cue, shown: false };
    }));
    const animationEnd = Math.max(...timeline.map(({ start, length }) => start + length));

    function update(now) {
      if (disposed || document.hidden) return;
      if (tracker) {
        try {
          tracker.detect();
        } catch (error) {
          console.warn("Aperçu de la carte", error);
          showPreview();
          for (const { element } of tracks) {
            if (element.camera) element.camera = preview.camera;
          }
        }
      }
      if (started) {
        elapsed += last === undefined ? 0 : (now - last) / 1000;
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
        // La carte numérique prend la place du flux sous la floraison opaque.
        if (!revealed && elapsed >= invasion.cover) {
          revealed = true;
          closeTracker();
          cardView.hidden = false;
        }
        if (elapsed >= animationEnd) return;
      }
      frame = requestAnimationFrame(update);
    }
    function visibility() {
      cancelAnimationFrame(frame);
      last = undefined;
      if (!document.hidden && elapsed < animationEnd) frame = requestAnimationFrame(update);
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", (event) => {
      if (event.persisted) return;
      disposed = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      closeTracker();
      preview?.stop();
      for (const { element } of tracks) element.dispose();
    });
    visibility();
  } catch (error) {
    console.error(error);
    closeTracker();
    cardView.hidden = false;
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
  return { camera, start, detect, stop };
}
