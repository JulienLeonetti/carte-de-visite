import { projects, projectTiming, projectDuration } from "../config/projects";
import { placeShowcasePanel } from "../ar/CardProjector";
import { ARElement, ease } from "./ARElement";

export class ProjectShowcase extends ARElement {
  container = document.getElementById("showcase");
  content = this.container.querySelector(".showcase-content");
  projectList = document.getElementById("projects");
  githubContainer = document.getElementById("github-link");
  panels = [];
  activeIndex = -1;

  async load() {
    this.panels = await Promise.all(projects.map(async (project) => {
      const panel = document.createElement("article");
      panel.className = "project";
      panel.hidden = true;
      const title = document.createElement("h2");
      title.textContent = project.title;
      const image = new Image(project.width, project.height);
      image.alt = project.alt;
      image.src = project.image;
      await image.decode();
      panel.append(title, image);
      return panel;
    }));
    this.projectList.append(...this.panels);
    this.projectList.hidden = this.panels.length === 0;
  }

  show() {
    super.show();
    this.container.hidden = false;
  }

  update(_progress, elapsed, view) {
    if (!view?.anchor) return;
    const count = this.panels.length;
    let ratio = 0;
    if (count) {
      const time = elapsed - this.cue.start;
      const cycle = time % this.cue.length;
      const index = Math.min(count - 1, Math.floor(cycle / projectDuration));
      const phase = count === 1 ? time : cycle - index * projectDuration;
      if (index !== this.activeIndex) {
        if (this.activeIndex >= 0) this.panels[this.activeIndex].hidden = true;
        this.panels[index].hidden = false;
        this.activeIndex = index;
      }
      const enter = ease(phase / projectTiming.enter);
      const exit = count === 1 ? 1 : 1 - ease((phase - projectTiming.enter - projectTiming.hold) / projectTiming.exit);
      const opacity = enter * exit;
      const panel = this.panels[index];
      panel.style.opacity = opacity;
      panel.style.transform = `scale(${0.96 + 0.04 * opacity})`;
      const { width, height } = projects[index];
      ratio = width / height;
    }

    const bounds = placeShowcasePanel(view.space, view.anchor, ratio);
    this.content.style.left = `${bounds.left}px`;
    this.content.style.top = `${bounds.top}px`;
    this.content.style.width = `${bounds.width}px`;
    this.content.style.height = `${bounds.height}px`;
    const linkSpace = view.space.linkSpace;
    this.content.classList.toggle("separate-link", !!linkSpace);
    if (linkSpace) {
      const link = placeShowcasePanel(linkSpace, view.anchor, 0);
      this.githubContainer.style.left = `${link.left - bounds.left}px`;
      this.githubContainer.style.top = `${link.top - bounds.top}px`;
    } else {
      this.githubContainer.style.removeProperty("left");
      this.githubContainer.style.removeProperty("top");
    }
  }

  hide() {
    super.hide();
    this.container.hidden = true;
  }

  dispose() {
    for (const panel of this.panels) panel.remove();
    super.dispose();
  }
}
