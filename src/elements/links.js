import { siGithub, siInstagram, siLinkedin } from "simple-icons";
import { ARElement, ease } from "./ARElement";

export class Links extends ARElement {
  icons = [];
  container = document.getElementById("socials");
  async load() {
    const namespace = "http://www.w3.org/2000/svg";
    for (const { path, title } of [siGithub, siInstagram, siLinkedin]) {
      const icon = document.createElementNS(namespace, "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("role", "img");
      icon.setAttribute("aria-label", title);
      const shape = document.createElementNS(namespace, "path");
      shape.setAttribute("d", path);
      icon.append(shape);
      this.container.append(icon);
      this.icons.push(icon);
    }
  }
  update(p) {
    this.container.style.opacity = ease(p / 0.45);
    this.icons.forEach((icon, i) => {
      const u = ease((p - i * 0.21) / 0.58);
      icon.style.opacity = u;
      icon.style.transform = `translateY(${10 * (1 - u)}px) scale(${0.8 + 0.2 * u})`;
    });
  }
  dispose() {
    this.icons.forEach((icon) => icon.remove());
    super.dispose();
  }
}
