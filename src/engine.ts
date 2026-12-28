import type { Group } from "three";
import { timeline } from "./config";
import { registry } from "./registry";
import { ease, type ARElement } from "./lifecycle";
export class Engine {
  private tracks;
  private elapsed = 0;
  private playing = false;
  constructor(root: Group) {
    this.tracks = timeline.map((cue) => {
      const element: ARElement = new registry[cue.type](root, cue);
      return { cue, element, shown: false };
    });
  }
  async load() {
    await Promise.all(this.tracks.map((t) => t.element.load()));
  }
  setActive(value: boolean) {
    this.playing = value;
    if (!value)
      for (const track of this.tracks) {
        if (track.shown) track.element.hide();
        track.shown = false;
      }
  }
  tick(delta: number) {
    if (!this.playing) return;
    this.elapsed += delta;
    for (const track of this.tracks) {
      const { element, cue } = track;
      if (this.elapsed < cue.start) continue;
      if (!track.shown) {
        element.show();
        track.shown = true;
      }
      element.update(
        ease((this.elapsed - cue.start) / cue.length),
        this.elapsed,
      );
    }
  }
  dispose() {
    for (const t of this.tracks) t.element.dispose();
  }
}
