import { newScanDelay } from "./config";
import { DirectionalLight, HemisphereLight } from "three";
import { Engine } from "./engine";
import { createStage } from "./stage";

export async function experience(
  preview: boolean,
  container: HTMLElement,
  status: HTMLElement,
  onActive: (active: boolean) => void,
) {
  let found = false,
    ready = false,
    last = 0;
  function sync() {
    if (!ready) return;
    const active = found && !document.hidden;
    engine.setActive(active);
    onActive(active);
    last = performance.now();

    status.textContent = found
      ? preview
        ? "Aperçu sans caméra"
        : "Carte détectée"
      : "Cadrez la carte de Julien";
    if (!active) renderer.clear();
  }
  let lostAt = 0;
  const { scene, camera, renderer, root, start, stop } = await createStage(container, preview, (value) => {
    if (!value) lostAt = performance.now();
    if (value && ready && lostAt && performance.now() - lostAt >= newScanDelay) engine.elapsed = 0;
    found = value;
    sync();
  });
  const light = new DirectionalLight(0xfff2d5, 2.1);
  light.position.set(-2, 4, 5);
  scene.add(new HemisphereLight(0xfff9ea, 0xe1b783, 1.72), light);
  root.userData.camera = camera;
  const engine = new Engine(root);
  await Promise.all([engine.load(), start()]);
  ready = true;
  sync();
  document.addEventListener("visibilitychange", sync);
  let frameCount = 0,
    sample = 0;
  const debug = new URLSearchParams(location.search).has("fps");
  const counter = document.createElement("output");
  if (debug) container.append(counter);
  renderer.setAnimationLoop(() => {
    if (!found || document.hidden) return;
    const now = performance.now(),
      dt = Math.max(0, (now - last) / 1000);
    last = now;

    engine.tick(dt);
    if (preview) {
      root.rotation.y = 0.11 * Math.sin(engine.elapsed * 0.67);
      root.rotation.x = -0.14 + 0.065 * Math.cos(engine.elapsed * 0.7);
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
      engine.dispose();
      stop();
      renderer.dispose();
      onActive(false);
    },
    { once: true },
  );
}
