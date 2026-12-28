import {
  Group,
  Scene,
  Mesh,
  PlaneGeometry,
  MeshBasicMaterial,
  TextureLoader,
  SRGBColorSpace,
  OrthographicCamera,
  WebGLRenderer,
} from "three";
import { card } from "./config";
import { release } from "./lifecycle";
export async function createStage(container: HTMLElement, preview: boolean, track: (found: boolean) => void) {
  const density = Math.min(1.35, devicePixelRatio);
  if (!preview) {
    if (!navigator.mediaDevices?.getUserMedia)
      throw Error("Caméra indisponible. Utilisez HTTPS ou localhost.");
    const { MindARThree } = await import("mind-ar/dist/mindar-image-three.prod.js");
    // MindAR 1.2.5 appelle ce crochet avant de calculer sa projection.
    // Réutiliser le flux déjà ouvert évite deux demandes de caméra sur iOS.
    class LiveTracker extends MindARThree {
      override async _startVideo() {
        this.video = document.querySelector<HTMLVideoElement>("#camera")!;
        this.video.width = this.video.videoWidth;
        this.video.height = this.video.videoHeight;
      }
    }
    const ar = new LiveTracker({
      container,
      imageTargetSrc: card.target,
      maxTrack: 1,
      uiLoading: "no",
      uiScanning: "no",
      uiError: "no",
      missTolerance: 4,
      warmupTolerance: 2,
    });
    ar.renderer.setPixelRatio(density);
    const anchor = ar.addAnchor(0);
    anchor.onTargetFound = () => track(true);
    anchor.onTargetLost = () => track(false);
    return {
      root: anchor.group,
      scene: ar.scene,
      camera: ar.camera,
      renderer: ar.renderer,
      start: () => ar.start(),
      stop: () => ar.stop(),
    };
  }
  const scene = new Scene(),
    root = new Group(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  camera.position.z = 3;
  scene.add(root);
  const map = await new TextureLoader().loadAsync(card.image);
  map.colorSpace = SRGBColorSpace;
  root.add(new Mesh(new PlaneGeometry(1, card.ratio), new MeshBasicMaterial({ map })));
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(density);
  container.append(renderer.domElement);
  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    const scale = Math.min(w / 1.22, h / 1.64);
    camera.left = -(camera.right = w / (2 * scale));
    camera.bottom = -(camera.top = h / (2 * scale));
    camera.position.y = 0.15;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  resize();
  window.addEventListener("resize", resize);
  return {
    root,
    scene,
    camera,
    renderer,
    start: async () => track(true),
    stop: () => {
      window.removeEventListener("resize", resize);
      release(root);
    },
  };
}
