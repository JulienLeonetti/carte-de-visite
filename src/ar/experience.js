import { Group } from "three";
import { registry, timeline } from "../config";
import { stopCamera } from "./camera";
import { createTracker } from "./tracker";
import { renderCard } from "./cardView";
import { createAnimationLoop } from "./animationLoop";

export async function launchExperience(onError) {
  const container = document.getElementById("stage");
  const feed = document.getElementById("camera");
  const cardView = document.getElementById("card-view");
  const image = document.getElementById("card-image");
  const root = new Group();
  const tracks = timeline.map((cue) => ({ cue, element: null, shown: false }));
  let tracker;
  let loop;

  function dispose() {
    loop?.stop();
    try {
      tracker?.stop();
    } catch (error) {
      console.warn(error);
    } finally {
      stopCamera(feed);
    }
    for (const { element } of tracks) element?.dispose();
    cardView.hidden = true;
    window.removeEventListener("pagehide", pagehide);
  }

  function fail(error) {
    dispose();
    onError(error);
  }

  function pagehide(event) {
    if (!event.persisted) dispose();
  }

  try {
    tracker = await createTracker(root, container, feed);
    root.userData.camera = tracker.camera;
    const loading = tracks.map(async (track) => {
      const Element = await registry[track.cue.type]();
      track.element = new Element(root, track.cue);
      await track.element.load();
    });
    // Attendre tous les chargements pour pouvoir libérer les ressources en cas d'erreur.
    const results = await Promise.allSettled([...loading, tracker.start(), image.decode()]);
    const failed = results.find((result) => result.status === "rejected");
    if (failed) throw failed.reason;

    loop = createAnimationLoop({
      tracker,
      tracks,
      renderCard: (tracked) => renderCard(container, cardView, root, tracker.camera, tracked),
      onError: fail,
    });
    window.addEventListener("pagehide", pagehide);
    loop.start();
  } catch (error) {
    fail(error);
  }
}
