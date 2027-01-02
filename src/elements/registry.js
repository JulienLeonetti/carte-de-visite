// Charger les éléments à la demande.
export const registry = {
  flowerBloom: () => import("./FlowerBloom").then((module) => module.FlowerBloom),
  projectShowcase: () => import("./ProjectShowcase").then((module) => module.ProjectShowcase),
  githubLink: () => import("./GitHubLink").then((module) => module.GitHubLink),
};
