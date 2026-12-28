export const palette = { green: 0x213424, gold: 0xfdd065, sky: 0xb5deec };
export const card = {
  image: "./carte-visite.jpg",
  target: "./carte.mind",
  ratio: 173 / 258,
};
export const media = {
  video: "./projets.mp4",
  model: "./modele.glb",
  sound: "./jardin.mp3",
  volume: 0.14,
};
export const duration = 9;
// Centre, rayon et orientation relevés sur une grille de largeur 1000, origine en haut à gauche.
export const blooms = [
  [220, 543, 191, -25, 4],
  [481, 323, 123, -22, 4],
  [603, 100, 103, -14, 5],
  [818, 140, 166, -58, 4],
  [609, 258, 71, 34, 5],
  [749, 398, 139, -33, 5],
  [519, 562, 134, -29, 4],
  [838, 568, 85, 10, 5],
  [985, 483, 114, 16, 5],
  [994, 295, 95, 14, 5],
  [716, 639, 87, 8, 5],
  [11, 625, 94, -10, 5],
];
export const timeline = [
  { type: "flowers", start: 0, length: 2.1, x: 0, y: 0, z: 0 },
  { type: "drift", start: 1, length: 1.2, x: 0, y: 0, z: 0, count: 40 },
  {
    type: "name",
    start: 2.2,
    length: 1.35,
    x: -0.31,
    y: 0.26,
    z: 0.055,
    label: "Julien Leonetti",
  },
  { type: "film", start: 3.65, length: 1.55, x: 0.21, y: 0.34, z: 0.11 },
  { type: "model", start: 5.25, length: 1.65, x: 0.225, y: -0.055, z: 0.162 },
  { type: "links", start: 7, length: 2, x: -0.21, y: -0.422, z: 0.145 },
] as const;
export type Cue = (typeof timeline)[number];
