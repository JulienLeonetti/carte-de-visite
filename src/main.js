import "@fontsource/dm-sans/latin-500.css";
import { media, card, registry, timeline, newScanDelay } from "./config";
const feed = document.querySelector("video");
const get = (id) => document.getElementById(id);
const status = get("status"),
  sound = get("sound");
const preview = new URLSearchParams(location.search).has("demo");
let audio,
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
async function createStage(track) {
  const container = get("stage");
  const density = Math.min(1.35, devicePixelRatio);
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
    root = new Group();
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(density);
  container.append(renderer.domElement);
  if (!preview) return createTracker({ scene, root, renderer, container, track });
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  camera.position.z = 3;
  scene.add(root);
  const map = await new TextureLoader().loadAsync(card.image);
  map.colorSpace = SRGBColorSpace;
  root.add(new Mesh(new PlaneGeometry(1, card.ratio), new MeshBasicMaterial({ map })));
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
  const { scene, camera, renderer, root, start, stop, detect } = await createStage((value) => {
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
    if (!document.hidden) detect?.();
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
    feed.srcObject?.getTracks().forEach((t) => t.stop());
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

// AR.js suit les points caractéristiques de la carte (Natural Feature Tracking).
async function createTracker({ scene, root, renderer, container, track }) {
  const { ArToolkitContext } = await import("@ar-js-org/ar.js/three.js/build/ar-threex.mjs");
  const { Camera, Group, Matrix4 } = await import("three");
  const camera = new Camera(),
    marker = new Group();
  marker.matrixAutoUpdate = false;
  scene.add(marker);
  marker.add(root);
  // NFT donne les coordonnées en millimètres depuis le coin inférieur gauche.
  root.scale.setScalar(card.widthMm);
  root.position.set(card.widthMm / 2, (card.widthMm * card.ratio) / 2, 0);
  const width = 480,
    height = 360;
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
  let visible = false,
    lastSeen = -Infinity,
    lastFrame = -Infinity;
  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    renderer.setSize(w, h);
    const scale = Math.min(w, h);
    camera.projectionMatrix
      .makeScale((scale * width) / height / w, scale / h, 1)
      .multiply(context.getProjectionMatrix());
    // Profondeur adaptée aux millimètres pour éviter le scintillement des surfaces proches.
    const near = 5,
      far = 4000;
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
    });
    resize();
    window.addEventListener("resize", resize);
  }
  function detect() {
    const now = performance.now();
    if (now - lastFrame < 1000 / 24) return;
    lastFrame = now;
    const w = feed.videoWidth,
      h = feed.videoHeight;
    if (!w || !h || feed.readyState < 2) return;
    // Même recadrage centré que la vidéo CSS en mode cover.
    const scale =
      (height / Math.min(container.clientWidth, container.clientHeight)) *
      Math.max(container.clientWidth / w, container.clientHeight / h);
    pixels.drawImage(feed, (width - w * scale) / 2, (height - h * scale) / 2, w * scale, h * scale);
    context.update(pixels.getImageData(0, 0, width, height));
    const found = performance.now() - lastSeen < 250;
    if (visible !== found) {
      visible = found;
      track(found);
    }
  }
  function stop() {
    window.removeEventListener("resize", resize);
    context.dispose();
    feed.srcObject.getTracks().forEach((t) => t.stop());
  }
  return { scene, root, renderer, camera, start, detect, stop };
}
