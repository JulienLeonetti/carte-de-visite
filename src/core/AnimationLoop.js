import { ease } from "../elements/ARElement";

export function createAnimationLoop({ tracker, tracks, revealAt, projectCard, onError }) {
  let running = false;
  let elapsed = 0;
  let last;
  let frame;

  function update(now) {
    if (!running || document.hidden) return;
    try {
      tracker.detect();
      if (tracker.hasTracked()) {
        elapsed += last === undefined ? 0 : (now - last) / 1000;
        last = now;
        // Actualiser la carte avant les éléments.
        const view = elapsed >= revealAt ? projectCard(tracker.isVisible(), elapsed) : undefined;
        for (const track of tracks) {
          const { element, cue } = track;
          if (elapsed < cue.start || track.finished) continue;
          if (!track.shown) {
            element.show();
            track.shown = true;
          }
          const time = elapsed - cue.start;
          const cycle = cue.loop && cue.length > 0 ? time % cue.length : time;
          const progress = cue.length > 0 ? ease(cycle / cue.length) : 1;
          element.update(progress, elapsed, view);
          track.finished = !cue.loop && time >= cue.length;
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
