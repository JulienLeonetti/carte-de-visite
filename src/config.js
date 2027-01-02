export const card = {
  target: "./carte",
  ratio: 173 / 258,
  widthMm: (774 * 25.4) / 230,
};
export const invasion = {
  motifs: ["./fleur-4.svg", "./fleur-5.svg"],
  background: "#0d3722",
  count: 220,
  density: 1.35,
  spread: 0.12,
  cover: 4,
  retreat: 5,
  end: 7,
  bounce: 0.12,
  twist: 0.21,
  growth: 0.56,
  shrink: 0.61,
  // Points de départ des fleurs animées sur la carte, en unités sur 1000.
  origins: [
    [220, 543],
    [481, 323],
    [603, 100],
    [818, 140],
    [609, 258],
    [749, 398],
    [519, 562],
    [838, 568],
    [985, 483],
    [994, 295],
    [716, 639],
    [11, 625],
  ],
};
export const presentation = {
  projects: [
    { title: "Affiche.", image: "./affiche-a3.webp", width: 1131, height: 1600, alt: "Affiche A3 sur l'oralité corse à l'ère du numérique" },
    { title: "Moodboard.", image: "./moodboard.webp", width: 1132, height: 1600, alt: "Moodboard streetwear, mode et culture urbaine" },
  ],
  rise: 1.2,
  soloHold: 2,
  transition: 1.2,
  pairHold: 0.4,
  github: {
    label: "JulienLeonetti",
    url: "https://github.com/JulienLeonetti",
    duration: 0.7,
  },
};
const presentationLength = presentation.rise + presentation.soloHold + presentation.transition;
export const timeline = [
  { type: "invasion", start: 0, length: invasion.end, x: 0, y: 0, z: 0.002 },
  { type: "presentation", start: invasion.end, length: presentationLength, x: 0, y: 0, z: 0.055 },
  { type: "links", start: invasion.end + presentationLength + presentation.pairHold, length: presentation.github.duration, x: 0, y: 0, z: 0.055 },
];
// Chargement différé pour ne pas retarder la demande de caméra.
export const registry = {
  invasion: () => import("./elements/FlowerInvasion").then((m) => m.FlowerInvasion),
  presentation: () => import("./elements/ProjectPresentation").then((m) => m.ProjectPresentation),
  links: () => import("./elements/links").then((m) => m.Links),
};
