import { DirectionalLight, HemisphereLight } from "three";
import { Engine } from "./engine";
import { createStage } from "./stage";
import { duration } from "./config";
export async function experience(
  preview: boolean,
  container: HTMLElement,
  status: HTMLElement,
  audio?: AudioContext,
) {
  let found = false,
    ready = false,
    last = 0,
    elapsed = 0;
  function sync() {
    if (!ready) return;
    const active = found && !document.hidden;
    engine.setActive(active);
    if (active) void audio?.resume();
    else void audio?.suspend();
    last = performance.now();
    container.classList.toggle("scanning", !found);
    status.textContent = found
      ? preview
        ? "Aperçu sans caméra"
        : "Carte détectée"
      : "Cadrez la carte de Julien";
    if (!active) renderer.clear();
  }
  const { scene, camera, renderer, root, start, stop } = await createStage(
    container,
    preview,
    (value) => {
      found = value;
      sync();
    },
  );
  const engine = new Engine(root);
  const light = new DirectionalLight(0xfff8eb, 2.1);
  light.position.set(-2, 4, 5);
  scene.add(new HemisphereLight(0xffffff, 0xcca678, 1.8), light);
  await engine.load();
  await start();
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
    elapsed += dt;
    engine.tick(dt);
    if (preview) {
      root.rotation.y = 0.11 * Math.sin(elapsed * 0.67);
      root.rotation.x = -0.14 + 0.065 * Math.cos(elapsed * 0.7);
    }
    container.style.setProperty(
      "--progress",
      String(Math.min(elapsed / duration, 1)),
    );
    renderer.render(scene, camera);
    if (debug) {
      frameCount++;
      sample += dt;
      if (sample >= 1) {
        counter.textContent =
          Math.round(frameCount / sample) +
          " i/s · " +
          renderer.info.render.calls +
          " appels";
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
      void audio?.close();
    },
    { once: true },
  );
}
