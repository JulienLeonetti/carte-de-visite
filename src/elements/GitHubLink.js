import { siGithub } from "simple-icons";
import { githubLink } from "../config/projects";
import { ARElement } from "./ARElement";

export class GitHubLink extends ARElement {
  container = document.getElementById("github-link");
  link = document.createElement("a");

  async load() {
    const namespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(namespace, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS(namespace, "path");
    shape.setAttribute("d", siGithub.path);
    icon.append(shape);
    this.link.href = githubLink.url;
    this.link.target = "_blank";
    this.link.rel = "noopener noreferrer";
    this.link.append(icon, githubLink.label);
    this.container.append(this.link);
  }
  show() {
    super.show();
    this.container.style.visibility = "visible";
  }
  update(progress) {
    this.container.style.opacity = progress;
    this.container.style.transform = `translateY(${12 * (1 - progress)}px)`;
  }
  hide() {
    super.hide();
    this.container.style.visibility = "hidden";
  }
  dispose() {
    this.link.remove();
    super.dispose();
  }
}
