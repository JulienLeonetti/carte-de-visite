import { siGithub } from "simple-icons";
import { presentation } from "../config";
import { ARElement } from "./ARElement";

export class Links extends ARElement {
  container = document.getElementById("socials");
  link = document.createElement("a");

  async load() {
    const namespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(namespace, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS(namespace, "path");
    shape.setAttribute("d", siGithub.path);
    icon.append(shape);
    this.link.href = presentation.github.url;
    this.link.target = "_blank";
    this.link.rel = "noopener noreferrer";
    this.link.append(icon, presentation.github.label);
    this.container.append(this.link);
  }
  show() {
    super.show();
    this.container.style.visibility = "visible";
  }
  update(p) {
    this.container.style.opacity = p;
    this.container.style.transform = `translateY(${12 * (1 - p)}px)`;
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
