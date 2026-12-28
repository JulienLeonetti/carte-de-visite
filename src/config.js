export const card = {
  image: "./carte-visite.jpg",
  target: "./carte",
  ratio: 173 / 258,
  widthMm: (774 * 25.4) / 230,
};
export const media = { sound: "./jardin.mp3", volume: 0.14 };
export const invasion = {
  motifs: ["./fleur-4.svg", "./fleur-5.svg"],
  background: "#213424",
  count: 220,
  density: 1.35,
  spread: 1,
  cover: 4,
  retreat: 5,
  end: 7,
  bounce: 0.12,
  twist: 0.21,
  growth: 0.56,
  shrink: 0.61,
  // x, y, largeur, rotation en degrés et motif. La carte mesure 1000 unités.
  printed: [
    [220, 543, 420, 0, 0],
    [481, 323, 265, -8, 0],
    [603, 100, 221, 85, 1],
    [818, 140, 365, -43, 0],
    [609, 258, 145, 50, 1],
    [749, 398, 290, 0, 1],
    [519, 562, 288, 11, 0],
    [838, 568, 182, 32, 1],
    [985, 483, 244, 36, 1],
    [994, 295, 218, -32, 1],
    [716, 639, 192, 50, 1],
    [11, 625, 210, -28, 1],
  ],
};
export const newScanDelay = 3000;
export const timeline = [
  { type: "invasion", start: 0, length: invasion.end, x: 0, y: 0, z: 0.002 },
  { type: "links", start: invasion.end - 0.6, length: 1.1, x: 0, y: -0.43, z: 0.055 },
];
// Chargement différé pour ne pas retarder la demande de caméra.
export const registry = {
  invasion: () => import("./elements/FlowerInvasion").then((m) => m.FlowerInvasion),
  links: () => import("./elements/links").then((m) => m.Links),
};
