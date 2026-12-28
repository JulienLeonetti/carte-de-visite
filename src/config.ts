export const palette = { green: 0x173b2a, gold: 0xffcc53, sky: 0xfff3cf };
export const card = { image: "./carte-visite.jpg", target: "./carte.mind", ratio: 173 / 258 };
export const media = { video: "./projets.mp4", model: "./modele.glb", sound: "./jardin.mp3", volume: 0.14 };

// Centre imprimé, déplacement de la tige et rayon de la fleur (largeur de carte = 1000).
export const blooms = [
  [220, 543, -30, -16, 130],
  [481, 323, -61, 63, 78],
  [603, 100, -13, 20, 56],
  [818, 140, 96, 159, 115],
  [609, 258, 37, 48, 53],
  [749, 398, 38, 120, 99],
  [519, 562, 14, 34, 81],
  [838, 568, 60, 30, 65],
  [985, 483, 46, 89, 82],
  [994, 295, 58, 136, 54],
  [716, 639, 7, 30, 49],
  [11, 625, -34, 94, 58],
];
const modelStart = 6.4;
export const timeline = [
  { type: "flowers", start: 0, length: 2.8, x: 0, y: 0, z: 0.002 },
  { type: "drift", start: 1, length: 2, x: 0, y: 0, z: 0, count: 32 },
  { type: "name", start: 2.2, length: 1.3, x: 0, y: 0.382, z: 0.047, label: "Julien Leonetti" },
  { type: "film", start: 3.3, length: 1.2, x: 0, y: 0.618, z: 0.061 },
  { type: "model", start: modelStart, length: 1, x: 0, y: 0.618, z: 0.098 },
  { type: "links", start: 7, length: 2, x: 0, y: -0.43, z: 0.055 },
] as const;
export type Cue = (typeof timeline)[number];
// Le modèle prend la place du film, puis le film revient.
export function modelPhase(time: number) {
  const t = (time - modelStart) % 13;
  return Math.max(0, Math.min(1, t, 5 - t));
}

