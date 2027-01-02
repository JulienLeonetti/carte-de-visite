import { flowers } from "./flowers";
import { projects, projectDuration, githubLink } from "./projects";

export const cardRevealAt = flowers.cover;
export const showcaseStart = flowers.end;

export const timeline = [
  { type: "flowerBloom", start: 0, length: flowers.end, position: [0, 0, 0.002] },
  { type: "projectShowcase", start: showcaseStart, length: projects.length * projectDuration, loop: true },
  { type: "githubLink", start: showcaseStart, length: githubLink.duration },
];
