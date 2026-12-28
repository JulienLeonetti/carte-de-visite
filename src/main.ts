import type { Group, WebGLRenderer, Scene, PerspectiveCamera } from "three";
import "@fontsource/dm-sans/latin-500.css";

import { media, card, registry, timeline, newScanDelay } from "./config";
const feed = document.querySelector("video")!;
const get = (id: string) => document.getElementById(id)!;
const status = get("status"),
  sound = get("sound");
const preview = new URLSearchParams(location.search).has("demo");
let audio: AudioContext | undefined,
  enabled = false,
  active = false;
function syncAudio() {
  if (!audio) return;
  if (active && enabled) void audio.resume();
  else void audio.suspend();
}
sound.onclick = async () => {
  try {
    enabled = !enabled;
    sound.setAttribute("aria-pressed", String(enabled));
    sound.setAttribute("aria-label", enabled ? "Couper le son" : "Activer le son");
    if (audio) return syncAudio();
    audio = new AudioContext();
    await audio.resume();
    syncAudio();
    const gain = audio.createGain();
    gain.gain.value = media.volume;
    gain.connect(audio.destination);
    const source = audio.createBufferSource();
    source.buffer = await audio.decodeAudioData(await (await fetch(media.sound)).arrayBuffer());
    source.loop = true;
    source.connect(gain);
    source.start();
  } catch {
    sound.hidden = true;
  }
};
async function openCamera() {
  if (preview) {
    feed.remove();
    get("back").hidden = false;
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) throw Error("Caméra indisponible");
  feed.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
    audio: false,
  });
  await feed.play();
  status.textContent = "Initialisation du suivi…";
}

type Tracker = new (options: {
  container: HTMLElement;
  imageTargetSrc: string;
  maxTrack: number;
  uiLoading: string;
  uiError: string;
  uiScanning: string;
  missTolerance: number;
  warmupTolerance: number;
}) => {
  video: HTMLVideoElement;
  _startVideo(): Promise<void>;
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  addAnchor(index: number): {
    group: Group;
    onTargetFound: () => void;
    onTargetLost: () => void;
  };
  start(): Promise<void>;
  stop(): void;
};
async function createStage(track: (found: boolean) => void) {
  const container = get("stage");
  const density = Math.min(1.35, devicePixelRatio);
  if (!preview) {
    // @ts-expect-error MindAR 1.2.5 ne fournit pas de types. Tracker décrit la partie utilisée.
    const { MindARThree }: { MindARThree: Tracker } = await import("mind-ar/dist/mindar-image-three.prod.js");
    // MindAR 1.2.5 appelle ce crochet avant de calculer sa projection.
    // Réutiliser le flux déjà ouvert évite deux demandes de caméra sur iOS.
    class LiveTracker extends MindARThree {
      override async _startVideo() {
        this.video = feed;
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
  const {
    Scene,
    Group,
    Mesh,
    PlaneGeometry,
    MeshBasicMaterial,
    TextureLoader,
    SRGBColorSpace,
    OrthographicCamera,
    WebGLRenderer,
  } = await import("three");
  const { release } = await import("./elements/ARElement");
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

async function experience() {
  const { DirectionalLight, HemisphereLight } = await import("three");
  const { ease } = await import("./elements/ARElement");
  let elapsed = 0;
  let found = false,
    ready = false,
    last = 0;
  function sync() {
    if (!ready) return;
    active = found && !document.hidden;
    document.body.classList.toggle("active", active);
    syncAudio();
    if (!active)
      for (const track of tracks) {
        if (track.shown) track.element.hide();
        track.shown = false;
      }
    last = performance.now();

    status.textContent = found
      ? preview
        ? "Aperçu sans caméra"
        : "Carte détectée"
      : "Cadrez la carte de Julien";
    if (!active) renderer.clear();
  }
  let lostAt = 0;
  const { scene, camera, renderer, root, start, stop } = await createStage((value) => {
    if (!value) lostAt = performance.now();
    if (value && ready && lostAt && performance.now() - lostAt >= newScanDelay) elapsed = 0;
    found = value;
    sync();
  });
  const light = new DirectionalLight(0xfff2d5, 2.1);
  light.position.set(-2, 4, 5);
  scene.add(new HemisphereLight(0xfff9ea, 0xe1b783, 1.72), light);
  root.userData.camera = camera;

  const loading = timeline.map(async (cue) => {
    const Element = await registry[cue.type]();
    const element = new Element(root, cue);
    await element.load();
    return { element, cue, shown: false };
  });
  const [tracks] = await Promise.all([Promise.all(loading), start()]);

  ready = true;
  sync();
  document.addEventListener("visibilitychange", sync);
  let frameCount = 0,
    sample = 0;
  const debug = new URLSearchParams(location.search).has("fps");
  const counter = document.createElement("output");
  if (debug) get("stage").append(counter);
  renderer.setAnimationLoop(() => {
    if (!active) return;
    const now = performance.now(),
      dt = Math.max(0, (now - last) / 1000);
    last = now;

    elapsed += dt;
    for (const track of tracks) {
      const { element, cue } = track;
      if (elapsed < cue.start) continue;
      if (!track.shown) {
        element.show();
        track.shown = true;
      }
      element.update(ease((elapsed - cue.start) / cue.length), elapsed);
    }
    if (preview) {
      root.rotation.y = 0.11 * Math.sin(elapsed * 0.67);
      root.rotation.x = -0.14 + 0.065 * Math.cos(elapsed * 0.7);
    }

    renderer.render(scene, camera);
    if (debug) {
      frameCount++;
      sample += dt;
      if (sample >= 1) {
        counter.textContent =
          Math.round(frameCount / sample) + " i/s · " + renderer.info.render.calls + " appels";
        frameCount = sample = 0;
      }
    }
  });
  window.addEventListener(
    "pagehide",
    (e) => {
      if (e.persisted) return;
      ready = false;
      document.removeEventListener("visibilitychange", sync);
      renderer.setAnimationLoop(null);
      for (const track of tracks) track.element.dispose();
      stop();
      renderer.dispose();
      void audio?.close();
    },
    { once: true },
  );
}

async function launch() {
  try {
    await openCamera();
    await experience();
  } catch (error) {
    console.error(error);
    (feed.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
    document.body.className = "error";
    status.textContent = preview
      ? "WebGL indisponible sur ce navigateur."
      : error instanceof DOMException && error.name === "NotAllowedError"
        ? "Autorisez la caméra dans les réglages du site."
        : "Impossible de lancer la caméra ou le suivi.";
    get("fallback").hidden = false;
  }
}
void launch();
