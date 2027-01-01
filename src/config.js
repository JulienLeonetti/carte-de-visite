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
export const timeline = [
  { type: "invasion", start: 0, length: invasion.end, x: 0, y: 0, z: 0.002 },
  { type: "links", start: invasion.end - 0.3, length: 0.8, x: 0, y: -0.43, z: 0.055 },
];
// Chargement différé pour ne pas retarder la demande de caméra.
export const registry = {
  invasion: () => import("./elements/FlowerInvasion").then((m) => m.FlowerInvasion),
  links: () => import("./elements/links").then((m) => m.Links),
};
