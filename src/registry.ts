import type { Group } from "three";
import type { Cue } from "./config";
import type { ARElement } from "./lifecycle";
import { Flowers, Drift } from "./elements/flowers";
import { Name } from "./elements/name";
import { Film } from "./elements/film";
import { Model } from "./elements/model";
import { Links } from "./elements/links";
import { ConsolePanel } from "./elements/panel";
export const registry = {
  console: ConsolePanel,
  flowers: Flowers,
  drift: Drift,
  name: Name,
  film: Film,
  model: Model,
  links: Links,
} satisfies Record<Cue["type"], new (parent: Group, cue: Cue) => ARElement>;
