import { Matrix4, MathUtils } from "three";
import { card } from "../config/card";
import { projects } from "../config/projects";

// Projeter la carte avec la pose NFT.
const viewport = new Matrix4();
const local = new Matrix4();
const transform = new Matrix4();
const adjustment = new Matrix4();
let previousSide;

function projectedBounds(matrix, width, height) {
  const m = matrix.elements;
  const corners = [[0, 0], [width, 0], [0, height], [width, height]].map(([x, y]) => {
    const w = m[3] * x + m[7] * y + m[15];
    if (w <= 0) return null;
    return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
  });
  if (corners.some((point) => !point || !point.every(Number.isFinite))) return null;
  const left = Math.min(...corners.map(([x]) => x));
  const top = Math.min(...corners.map(([, y]) => y));
  const right = Math.max(...corners.map(([x]) => x));
  const bottom = Math.max(...corners.map(([, y]) => y));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

export function projectCard(container, cardView, root, camera, tracked, showcaseVisible) {
  cardView.hidden = false;
  const width = cardView.offsetWidth;
  const height = cardView.offsetHeight;
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (!width || !height || !w || !h) return;
  let anchor;

  if (tracked) {
    root.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    const size = 1.1;
    local.makeScale(size / width, -size / width, 1 / width);
    local.setPosition(-size / 2, card.ratio * size / 2, 0.018);
    viewport.set(
      w / 2, 0, 0, w / 2,
      0, -h / 2, 0, h / 2,
      0, 0, 1, 0,
      0, 0, 0, 1,
    );
    transform.copy(viewport)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
      .multiply(root.matrixWorld)
      .multiply(local);

    const perspective = transform.elements[15];
    tracked = Number.isFinite(perspective) && perspective > 0;
    // Normaliser la matrice CSS, y compris sur iOS.
    if (tracked) transform.multiplyScalar(1 / perspective);
    if (tracked && showcaseVisible) {
      anchor = projectedBounds(transform, width, height);
      tracked = !!anchor && anchor.width > 0 && anchor.height > 0;
    }
  }

  const layout = showcaseVisible ? planShowcase(container, tracked ? anchor : null, previousSide) : null;
  if (!tracked) {
    // Hors suivi, la carte reste visible dans la zone prévue pour elle.
    const slot = layout?.slot ?? { left: w * 0.03, top: h * 0.07, width: w * 0.94, height: h * 0.86 };
    const scale = Math.min(slot.width / width, slot.height / height, 2);
    transform.makeScale(scale, scale, 1);
    transform.setPosition(slot.left + (slot.width - width * scale) / 2, slot.top + (slot.height - height * scale) / 2, 0);
  } else if (layout?.slot) {
    // Ajuster la projection sans perdre son inclinaison.
    const slot = layout.slot;
    const scale = Math.min(layout.fitOnly ? 1 : Infinity, slot.width / anchor.width, slot.height / anchor.height);
    const halfWidth = anchor.width * scale / 2;
    const halfHeight = anchor.height * scale / 2;
    const centerX = anchor.left + anchor.width / 2;
    const centerY = anchor.top + anchor.height / 2;
    const x = MathUtils.clamp(centerX, slot.left + halfWidth, slot.right - halfWidth);
    const y = MathUtils.clamp(centerY, slot.top + halfHeight, slot.bottom - halfHeight);
    adjustment.makeScale(scale, scale, 1);
    adjustment.setPosition(x - scale * centerX, y - scale * centerY, 0);
    transform.premultiply(adjustment);
  }

  cardView.style.transition = tracked || showcaseVisible ? "" : "transform 300ms ease-out";
  cardView.style.transform = `matrix3d(${transform.elements.join(",")})`;
  if (layout) {
    previousSide = layout.space.side;
    return { space: layout.space, anchor: projectedBounds(transform, width, height) };
  }
  previousSide = undefined;
}

// Placement des projets dans l'espace libre autour de la carte.
const gap = 14;
const panelHorizontalPadding = 26;
const panelOverhead = 124; // Titre, marges et bouton GitHub.
const linkHeightWithGap = 60;
const ratios = projects.map(({ width, height }) => width / height);
const { clamp } = MathUtils;

function rect(left, top, width, height) {
  return { left, top, width, height, right: left + width, bottom: top + height };
}

function safeBounds(container) {
  const padding = getComputedStyle(document.getElementById("showcase"));
  const left = parseFloat(padding.paddingLeft);
  const top = parseFloat(padding.paddingTop);
  return rect(left, top,
    container.clientWidth - left - parseFloat(padding.paddingRight),
    container.clientHeight - top - parseFloat(padding.paddingBottom),
  );
}

function spacesAround(bounds, anchor) {
  return [
    { side: "top", ...rect(bounds.left, bounds.top, bounds.width, Math.max(0, anchor.top - bounds.top - gap)) },
    { side: "bottom", ...rect(bounds.left, anchor.bottom + gap, bounds.width, Math.max(0, bounds.bottom - anchor.bottom - gap)) },
    { side: "left", ...rect(bounds.left, bounds.top, Math.max(0, anchor.left - bounds.left - gap), bounds.height) },
    { side: "right", ...rect(anchor.right + gap, bounds.top, Math.max(0, bounds.right - anchor.right - gap), bounds.height) },
  ];
}

function panelSize(space, ratio) {
  const maxWidth = Math.min(space.width, 540);
  if (!ratio) return { width: Math.min(maxWidth, 170), height: Math.min(space.height, 48), score: Math.min(maxWidth / 170, space.height / 48) };
  const overhead = space.linkSpace ? panelOverhead - linkHeightWithGap : panelOverhead;
  const minWidth = space.linkSpace ? 120 : 170;
  const imageHeight = Math.max(0, Math.min((maxWidth - panelHorizontalPadding) / ratio, space.height - overhead));
  return {
    width: Math.min(maxWidth, Math.max(minWidth, imageHeight * ratio + panelHorizontalPadding)),
    height: Math.min(space.height, imageHeight + overhead),
    score: maxWidth >= minWidth ? imageHeight * Math.sqrt(ratio) : 0,
  };
}

function score(space) {
  // Évaluer la zone pour tous les formats.
  return Math.min(...(ratios.length ? ratios : [0]).map((ratio) => panelSize(space, ratio).score));
}

function bestSpace(bounds, anchor, previousSide) {
  const spaces = spacesAround(bounds, anchor);
  const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
  // Placer le bouton de l'autre côté si possible.
  const options = spaces.map((space) => {
    const linkSpace = spaces.find(({ side }) => side === opposite[space.side]);
    return ratios.length && linkSpace.width >= 170 && linkSpace.height >= 48
      ? { ...space, linkSpace }
      : space;
  });
  const best = options.reduce((a, b) => score(b) > score(a) ? b : a);
  const previous = options.find(({ side }) => side === previousSide);
  return previous && score(previous) >= score(best) * 0.9 ? previous : best;
}

function fitWithin(anchor, bounds) {
  const scale = Math.min(1, bounds.width / anchor.width, bounds.height / anchor.height);
  const width = anchor.width * scale;
  const height = anchor.height * scale;
  return rect(
    clamp(anchor.left + (anchor.width - width) / 2, bounds.left, bounds.right - width),
    clamp(anchor.top + (anchor.height - height) / 2, bounds.top, bounds.bottom - height),
    width, height,
  );
}

function reservedSpace(bounds, anchor, previousSide) {
  const landscape = bounds.width > bounds.height * 1.15;
  const sides = landscape ? ["left", "right"] : ["top", "bottom"];
  const center = anchor
    ? (landscape ? anchor.left + anchor.width / 2 : anchor.top + anchor.height / 2)
    : (landscape ? bounds.left : bounds.top);
  const middle = landscape ? bounds.left + bounds.width / 2 : bounds.top + bounds.height / 2;
  const nearMiddle = Math.abs(center - middle) < (landscape ? bounds.width : bounds.height) * 0.12;
  const side = sides.includes(previousSide) && (!anchor || nearMiddle)
    ? previousSide
    : sides[center <= middle ? 1 : 0];
  let slot;
  if (landscape) {
    const width = Math.min(bounds.width * 0.43, bounds.height / card.ratio);
    slot = rect(side === "right" ? bounds.left : bounds.right - width, bounds.top, width, bounds.height);
  } else {
    const height = Math.min(bounds.height * 0.36, bounds.width * card.ratio);
    slot = rect(bounds.left, side === "bottom" ? bounds.top : bounds.bottom - height, bounds.width, height);
  }
  return { slot, space: spacesAround(bounds, slot).find((space) => space.side === side) };
}

// Conserver la pose NFT ou réserver deux zones distinctes.
function planShowcase(container, anchor, previousSide) {
  const bounds = safeBounds(container);
  const reserved = reservedSpace(bounds, anchor, previousSide);
  if (anchor) {
    const fitted = fitWithin(anchor, bounds);
    // Éviter aussi la zone du marqueur physique.
    const left = Math.min(anchor.left, fitted.left);
    const top = Math.min(anchor.top, fitted.top);
    const occupied = rect(left, top, Math.max(anchor.right, fitted.right) - left, Math.max(anchor.bottom, fitted.bottom) - top);
    const space = bestSpace(bounds, occupied, previousSide);
    if (score(space) > 0 && score(space) >= score(reserved.space) * 0.45 &&
        fitted.width >= Math.min(150, reserved.slot.width * 0.6)) {
      const needsFit = anchor.left < bounds.left || anchor.top < bounds.top ||
        anchor.right > bounds.right || anchor.bottom > bounds.bottom;
      return { space, slot: needsFit ? bounds : null, fitOnly: true };
    }
  }
  return reserved;
}

// Aligner le panneau près de la carte.
export function placeShowcasePanel(space, anchor, ratio) {
  const { width, height } = panelSize(space, ratio);
  const centerX = anchor.left + anchor.width / 2;
  const centerY = anchor.top + anchor.height / 2;
  let left = clamp(centerX - width / 2, space.left, space.right - width);
  let top = clamp(centerY - height / 2, space.top, space.bottom - height);
  if (space.side === "left") left = space.right - width;
  if (space.side === "right") left = space.left;
  if (space.side === "top") top = space.bottom - height;
  if (space.side === "bottom") top = space.top;
  return rect(left, top, width, height);
}
