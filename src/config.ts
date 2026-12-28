export const palette = { green: 0x054954, gold: 0xffd568, sky: 0xdbfffe };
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
  { type: "flowers", start: 0, length: 2.6, x: 0, y: 0, z: 0.003 },
  { type: "console", start: 1.55, length: 1.65, x: 0, y: 0, z: 0.007 },
  { type: "drift", start: 1, length: 1.2, x: 0, y: 0, z: 0, count: 84 },
  {
    type: "name",
    start: 2.2,
    length: 1.35,
    x: -0.236,
    y: 0.249,
    z: 0.021,
    label: "JULIEN LEONETTI",
  },
  { type: "film", start: 3.65, length: 1.55, x: -0.236, y: -0.133, z: 0.026 },
  { type: "model", start: 5.25, length: 1.65, x: 0.246, y: 0.069, z: 0.148 },
  { type: "links", start: 7, length: 2, x: 0.246, y: -0.229, z: 0.043 },
] as const;
export type Cue = (typeof timeline)[number];
