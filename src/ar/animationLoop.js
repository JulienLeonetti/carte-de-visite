import { invasion } from "../config";
import { ease } from "../elements/ARElement";

export function createAnimationLoop({ tracker, tracks, renderCard, onError }) {
  const animationEnd = Math.max(...tracks.map(({ cue }) => cue.start + cue.length));
  let running = false;
  let elapsed = 0;
  let last;
  let frame;

  function update(now) {
    if (!running || document.hidden) return;
    try {
      tracker.detect();
      if (tracker.hasTracked()) {
        const animating = elapsed < animationEnd;
        if (animating) {
          elapsed = Math.min(animationEnd, elapsed + (last === undefined ? 0 : (now - last) / 1000));
          last = now;
        }
        // La pose de la carte est actualisée avant que les éléments ne s'y ancrent.
        if (elapsed >= invasion.cover) renderCard(tracker.isVisible());
        if (animating) {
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
      }
    } catch (error) {
      stop();
      onError(error);
      return;
    }
    frame = requestAnimationFrame(update);
  }

  function visibility() {
    cancelAnimationFrame(frame);
    last = undefined;
    if (running && !document.hidden) frame = requestAnimationFrame(update);
  }

  function start() {
    running = true;
    document.addEventListener("visibilitychange", visibility);
    visibility();
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", visibility);
  }

  return { start, stop };
}
