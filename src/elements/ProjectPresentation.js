import { MathUtils } from "three";
import { presentation as cfg } from "../config";
import { ARElement, ease } from "./ARElement";

export class ProjectPresentation extends ARElement {
  container = document.getElementById("presentation");
  row = document.getElementById("projects");
  cardImage = document.getElementById("card-image");
  panels = [];
  time = 0;
  layout;

  async load() {
    const panels = await Promise.all(cfg.projects.map(async (project) => {
      const panel = document.createElement("article");
      panel.className = "project";
      const title = document.createElement("h2");
      title.textContent = project.title;
      const image = new Image(project.width, project.height);
      image.alt = project.alt;
      image.src = project.image;
      await image.decode();
      panel.append(title, image);
      return panel;
    }));
    this.panels = panels;
    this.row.append(...panels);
  }

  show() {
    super.show();
    this.container.hidden = false;
    this.resize();
    window.addEventListener("resize", this.resize);
  }

  // Le départ est obtenu depuis la carte projetée, puis la composition
  // se stabilise dans le plan de l'écran pour rester lisible.
  resize = () => {
    const poster = this.panels[0];
    const stage = this.container.getBoundingClientRect();
    const row = this.row.getBoundingClientRect();
    const card = this.cardImage.getBoundingClientRect();
    const centerX = row.left + poster.offsetLeft + poster.offsetWidth / 2;
    const centerY = row.top + poster.offsetTop + poster.offsetHeight / 2;
    const padding = getComputedStyle(this.container);
    const availableHeight = 2 * Math.min(
      centerY - stage.top - parseFloat(padding.paddingTop),
      stage.bottom - parseFloat(padding.paddingBottom) - centerY,
    );
    const { clamp } = MathUtils;
    this.layout = {
      anchorX: clamp(card.left + card.width / 2, stage.left, stage.right) - centerX,
      anchorY: clamp(card.top + card.height * 0.65, stage.top, stage.bottom) - centerY,
      soloX: row.width / 2 - (poster.offsetLeft + poster.offsetWidth / 2),
      soloScale: Math.max(1, Math.min(1.85, row.width / poster.offsetWidth, availableHeight / poster.offsetHeight)),
    };
    this.paint();
  };

  update(_progress, elapsed) {
    this.time = elapsed - this.cue.start;
    this.paint();
  }

  paint() {
    const { anchorX, anchorY, soloX, soloScale } = this.layout;
    const rise = ease(this.time / cfg.rise);
    const pair = ease((this.time - cfg.rise - cfg.soloHold) / cfg.transition);
    const { lerp } = MathUtils;
    const x = lerp(lerp(anchorX, soloX, rise), 0, pair);
    const y = lerp(anchorY, 0, rise);
    const scale = lerp(lerp(0.18, soloScale, rise), 1, pair);
    const [poster, moodboard] = this.panels;
    poster.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    poster.style.opacity = rise;
    moodboard.style.visibility = pair > 0 ? "visible" : "hidden";
    moodboard.style.transform = `translate3d(${36 * (1 - pair)}px, ${24 * (1 - pair)}px, 0) scale(${lerp(0.84, 1, pair)})`;
    moodboard.style.opacity = pair;
  }

  hide() {
    super.hide();
    this.container.hidden = true;
    window.removeEventListener("resize", this.resize);
  }

  dispose() {
    for (const panel of this.panels) panel.remove();
    super.dispose();
  }
}
