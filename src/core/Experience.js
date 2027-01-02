import { Group } from "three";
import { cardRevealAt, showcaseStart, timeline } from "../config/timeline";
import { registry } from "../elements/registry";
import { stopCameraStream } from "../ar/CameraStream";
import { createMarkerTracker } from "../ar/MarkerTracker";
import { projectCard } from "../ar/CardProjector";
import { createAnimationLoop } from "./AnimationLoop";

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
      stopCameraStream(feed);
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
    tracker = await createMarkerTracker(root, container, feed);
    root.userData.camera = tracker.camera;
    const loading = tracks.map(async (track) => {
      const Element = await registry[track.cue.type]();
      track.element = new Element(root, track.cue);
      await track.element.load();
    });
    // Attendre les chargements avant de gérer une erreur.
    const results = await Promise.allSettled([...loading, tracker.start(), image.decode()]);
    const failed = results.find((result) => result.status === "rejected");
    if (failed) throw failed.reason;

    loop = createAnimationLoop({
      tracker,
      tracks,
      revealAt: cardRevealAt,
      projectCard: (tracked, elapsed) => projectCard(container, cardView, root, tracker.camera, tracked, elapsed >= showcaseStart),
      onError: fail,
    });
    window.addEventListener("pagehide", pagehide);
    loop.start();
  } catch (error) {
    fail(error);
  }
}
