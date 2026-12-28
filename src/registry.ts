import type { Group } from "three";
import type { Cue } from "./config";
import type { ARElement } from "./lifecycle";
import { FlowerInvasion } from "./elements/FlowerInvasion";
import { Name } from "./elements/name";
import { Film } from "./elements/film";
import { Model } from "./elements/model";
import { Links } from "./elements/links";
export const registry = {
  invasion: FlowerInvasion,

  name: Name,
  film: Film,
  model: Model,
  links: Links,
} satisfies Record<Cue["type"], new (parent: Group, cue: Cue) => ARElement>;
