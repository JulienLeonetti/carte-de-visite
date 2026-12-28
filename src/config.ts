export const palette = { green: 0x173b2a, sky: 0xfff3cf };
export const card = { image: "./carte-visite.jpg", target: "./carte.mind", ratio: 173 / 258 };
export const media = { video: "./projets.mp4", model: "./modele.glb", sound: "./jardin.mp3", volume: 0.14 };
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
  { type: "name", start: 5, length: 0.9, x: 0, y: 0.382, z: 0.047, label: "Julien Leonetti" },
  { type: "film", start: 5, length: 1.2, x: -0.167, y: 0.618, z: 0.061 },
  { type: "model", start: 5.2, length: 1, x: 0.325, y: 0.618, z: 0.098 },
  { type: "links", start: 5.1, length: 1.4, x: 0, y: -0.43, z: 0.055 },
] as const;
export type Cue = (typeof timeline)[number];

// Chargement différé pour ne pas retarder la demande de caméra.
export const registry = {
  invasion: () => import("./elements/FlowerInvasion").then((m) => m.FlowerInvasion),
  name: () => import("./elements/name").then((m) => m.Name),
  film: () => import("./elements/film").then((m) => m.Film),
  model: () => import("./elements/model").then((m) => m.Model),
  links: () => import("./elements/links").then((m) => m.Links),
} satisfies Record<
  Cue["type"],
  () => Promise<new (parent: import("three").Group, cue: Cue) => import("./elements/ARElement").ARElement>
>;
