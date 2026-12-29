// About Me as a jigsaw. Clicking About Me sends its letter tiles flying, one
// after another, to the About card. Each tile becomes one pastel piece of
// the card and uncovers the text under it. When the last piece lands the
// seams fade and the card reads as one. The close button flies them back.
// Uses anime.js (MIT): https://animejs.com
// Without JavaScript the button is still a normal link to the About page.
import { animate, stagger, createSpring } from "./lib/anime.esm.min.js";

const copy = document.querySelector(".portfolio-intro__copy");
const button = document.querySelector(".portfolio-intro__about-button");
const about = document.getElementById("about-me");
const piecesLayer = about?.querySelector(".about-card__pieces");
const text = about?.querySelector(".about-card__text");
const closeButton = about?.querySelector(".about-card__close");
const name = copy?.querySelector(".portfolio-intro__name");
const heading = copy?.querySelector("h1");
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

const FLIGHT = 800; // ms for one tile to fly into place
const STEP = 160; // ms between one tile leaving and the next
const TOP_ROW = 4; // A B O U on top, T M E below

let state = "closed"; // closed | opening | open | closing
let pieces = []; // { tile, wrapper, letter, cell, path, tint, tilt }
const landed = new Set();

if (copy && button && about && piecesLayer && text && closeButton) {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    if (state === "closed") open();
  });
  closeButton.addEventListener("click", () => {
    if (state === "open") close();
  });
  new ResizeObserver(() => {
    if (state === "open") layout();
  }).observe(about);
}

/* ---------- open and close ---------- */

function open() {
  state = "opening";
  button.setAttribute("aria-expanded", "true");
  copy.classList.add("is-about-open");
  glideHeading(() => (about.hidden = false));
  build();
  // Move focus so screen readers read the text straight away.
  about.focus({ preventScroll: true });

  if (!motion.matches) {
    pieces.forEach((piece, i) => {
      piece.tile.style.visibility = "hidden";
      piece.wrapper.classList.add("is-out", "is-placed");
      landed.add(i);
    });
    finishOpen();
    return;
  }

  waveName();
  pieces.forEach((piece, i) => {
    const start = flightStart(piece);
    animate(piece.wrapper, {
      // Sideways first, then down: the piece travels in a curve.
      x: { from: start.x, to: 0, ease: "outQuad" },
      y: { from: start.y, to: 0, ease: "inQuad" },
      scale: { from: start.scale, to: 1, ease: "inOutQuad" },
      rotate: { from: piece.tilt, to: 0, ease: "inOutQuad" },
      duration: FLIGHT,
      delay: 200 + i * STEP,
      onBegin: () => {
        piece.tile.style.visibility = "hidden";
        piece.wrapper.classList.add("is-out");
      },
      onComplete: () => land(i),
    });
    animate(piece.letter, {
      opacity: { from: 1, to: 0 },
      duration: FLIGHT * 0.5,
      delay: 200 + i * STEP + FLIGHT * 0.4,
      ease: "inQuad",
    });
  });
}

function land(i) {
  const piece = pieces[i];
  landed.add(i);
  piece.wrapper.classList.add("is-placed");
  updateTextClip();
  // A little snap, as if pressed into place.
  animate(piece.wrapper, {
    scale: [
      { to: 1.03, duration: 90, ease: "outQuad" },
      { to: 1, ease: createSpring({ stiffness: 260, damping: 12 }) },
    ],
  });
  if (landed.size === pieces.length) setTimeout(finishOpen, 250);
}

function finishOpen() {
  about.classList.add("is-complete");
  button.inert = true;
  state = "open";
}

function close() {
  state = "closing";
  about.classList.remove("is-complete");
  button.inert = false;

  if (!motion.matches) {
    pieces.forEach((piece) => (piece.tile.style.visibility = ""));
    finishClose();
    return;
  }

  updateTextClip();
  // Last in, first out: E leaves first and A last.
  const order = pieces.map((_, i) => i).reverse();
  order.forEach((i, k) => {
    const piece = pieces[i];
    const target = flightStart(piece);
    animate(piece.wrapper, {
      x: { to: target.x, ease: "inQuad" },
      y: { to: target.y, ease: "outQuad" },
      scale: { to: target.scale, ease: "inOutQuad" },
      rotate: { to: piece.tilt, ease: "inOutQuad" },
      duration: FLIGHT * 0.8,
      delay: 350 + k * STEP * 0.8,
      onBegin: () => {
        landed.delete(i);
        piece.wrapper.classList.remove("is-placed");
        updateTextClip();
      },
      onComplete: () => {
        piece.tile.style.visibility = "";
        piece.wrapper.classList.remove("is-out");
        if (k === order.length - 1) finishClose();
      },
    });
    animate(piece.letter, {
      opacity: { to: 1 },
      duration: FLIGHT * 0.4,
      delay: 350 + k * STEP * 0.8 + FLIGHT * 0.3,
    });
  });
}

function finishClose() {
  glideHeading(() => (about.hidden = true));
  piecesLayer.replaceChildren();
  landed.clear();
  pieces = [];
  copy.classList.remove("is-about-open");
  button.setAttribute("aria-expanded", "false");
  button.focus({ preventScroll: true });
  state = "closed";
}

/* ---------- building the pieces ---------- */

function build() {
  const tiles = [...button.querySelectorAll(".fx-flap b")];
  piecesLayer.replaceChildren();
  landed.clear();

  pieces = tiles.map((tile) => {
    const style = getComputedStyle(tile);
    const wrapper = document.createElement("div");
    wrapper.className = "about-piece";
    const shape = document.createElement("div");
    shape.className = "about-piece__shape";
    shape.style.setProperty("--tint", style.getPropertyValue("--tint").trim());
    const letter = document.createElement("span");
    letter.className = "about-piece__letter";
    letter.textContent = tile.textContent.trim().toUpperCase();
    wrapper.append(shape, letter);
    piecesLayer.append(wrapper);
    return {
      tile,
      wrapper,
      shape,
      letter,
      tint: style.getPropertyValue("--tint").trim(),
      tilt: parseFloat(style.getPropertyValue("--tilt")) || 0,
      fontSize: parseFloat(style.fontSize),
    };
  });

  const blend = document.createElement("div");
  blend.className = "about-card__blend";
  piecesLayer.append(blend);

  layout();
  updateTextClip();
}

// Cuts the card into the jigsaw and places each piece and its letter.
function layout() {
  const width = about.offsetWidth;
  const height = about.offsetHeight;
  const outlines = jigsaw(width, height, pieces.length);
  pieces.forEach((piece, i) => {
    const { cell, path } = outlines[i];
    piece.cell = cell;
    piece.path = path;
    piece.shape.style.clipPath = `path("${path}")`;
    const cx = cell.x + cell.w / 2;
    const cy = cell.y + cell.h / 2;
    piece.wrapper.style.transformOrigin = `${cx}px ${cy}px`;
    piece.letter.style.left = `${cx}px`;
    piece.letter.style.top = `${cy}px`;
  });
}

// Where a piece must start (relative to its place in the card) so that it
// sits exactly on its tile, shrunk to the tile's height.
function flightStart(piece) {
  const tileBox = piece.tile.getBoundingClientRect();
  const cardBox = about.getBoundingClientRect();
  const { cell } = piece;
  const scale = tileBox.height / cell.h;
  // The letter is drawn at the size it has on the tile.
  piece.letter.style.fontSize = `${piece.fontSize / scale}px`;
  return {
    x: tileBox.left + tileBox.width / 2 - (cardBox.left + cell.x + cell.w / 2),
    y: tileBox.top + tileBox.height / 2 - (cardBox.top + cell.y + cell.h / 2),
    scale,
  };
}

// The text shows only inside pieces that have landed.
function updateTextClip() {
  if (about.classList.contains("is-complete")) return;
  const shown = [...landed].map((i) => pieces[i].path);
  text.style.clipPath = shown.length ? `path("${shown.join(" ")}")` : "";
}

/* ---------- the jigsaw outline ---------- */

// Splits a width x height card into `count` pieces: TOP_ROW on top, the
// rest below. Neighbouring pieces share edges with round tabs, so they
// interlock. Returns each piece's cell and SVG outline.
function jigsaw(width, height, count) {
  const rows = [Math.min(TOP_ROW, count), Math.max(0, count - TOP_ROW)].filter(Boolean);
  const rowHeight = height / rows.length;
  const radius = parseFloat(getComputedStyle(about).getPropertyValue("--about-radius")) || 16;

  const cells = [];
  rows.forEach((n, row) => {
    for (let c = 0; c < n; c++) {
      cells.push({ x: (width / n) * c, y: rowHeight * row, w: width / n, h: rowHeight });
    }
  });

  const narrowest = Math.min(...cells.map((c) => c.w));
  const r = Math.min(rowHeight * 0.15, narrowest * 0.13);
  const tab = { r, neck: r * 0.6, rise: r * 0.25 };

  // Tabs on the vertical seams: one per seam, at mid-height, alternating.
  const vTabs = [];
  let flip = 1;
  rows.forEach((n, row) => {
    for (let c = 1; c < n; c++) {
      vTabs.push({ at: (width / n) * c, c: rowHeight * (row + 0.5), s: flip });
      flip = -flip;
    }
  });

  // Tabs on the seam between the rows, placed away from every vertical
  // seam so a tab never lands on a corner.
  const hTabs = [];
  if (rows.length === 2) {
    const cuts = [0, width];
    rows.forEach((n) => {
      for (let c = 1; c < n; c++) cuts.push((width / n) * c);
    });
    cuts.sort((a, b) => a - b);
    for (let k = 1; k < cuts.length; k++) {
      const span = cuts[k] - cuts[k - 1];
      if (span > tab.neck * 2 + r * 2.2) hTabs.push({ at: rowHeight, c: (cuts[k] + cuts[k - 1]) / 2, s: flip });
      flip = -flip;
    }
  }

  return cells.map((cell) => ({ cell, path: outline(cell, width, height, radius, tab, vTabs, hTabs) }));
}

function outline(cell, width, height, radius, tab, vTabs, hTabs) {
  const { x: x0, y: y0 } = cell;
  const x1 = cell.x + cell.w;
  const y1 = cell.y + cell.h;
  const near = (a, b) => Math.abs(a - b) < 0.5;
  // Rounded corners only where the piece meets the card's own corners.
  const rTL = near(x0, 0) && near(y0, 0) ? radius : 0;
  const rTR = near(x1, width) && near(y0, 0) ? radius : 0;
  const rBR = near(x1, width) && near(y1, height) ? radius : 0;
  const rBL = near(x0, 0) && near(y1, height) ? radius : 0;
  const f = (n) => Math.round(n * 10) / 10;
  const d = [`M${f(x0)},${f(y0 + rTL)}`];
  if (rTL) d.push(`A${rTL},${rTL} 0 0 1 ${f(x0 + rTL)},${f(y0)}`);
  hEdge(d, y0, x0, x1, hTabs, tab, f);
  d.push(`L${f(x1 - rTR)},${f(y0)}`);
  if (rTR) d.push(`A${rTR},${rTR} 0 0 1 ${f(x1)},${f(y0 + rTR)}`);
  vEdge(d, x1, y0, y1, vTabs, tab, f);
  d.push(`L${f(x1)},${f(y1 - rBR)}`);
  if (rBR) d.push(`A${rBR},${rBR} 0 0 1 ${f(x1 - rBR)},${f(y1)}`);
  hEdge(d, y1, x1, x0, hTabs, tab, f);
  d.push(`L${f(x0 + rBL)},${f(y1)}`);
  if (rBL) d.push(`A${rBL},${rBL} 0 0 1 ${f(x0)},${f(y1 - rBL)}`);
  vEdge(d, x0, y1, y0, vTabs, tab, f);
  d.push("Z");
  return d.join(" ");
}

// A horizontal edge at y, travelling from xa to xb, with any tabs on it.
// A tab is a short neck and a round head, bulging to side s.
function hEdge(d, y, xa, xb, tabs, { r, neck, rise }, f) {
  const dir = Math.sign(xb - xa);
  tabs
    .filter((t) => Math.abs(t.at - y) < 0.5 && (t.c - xa) * dir > 0 && (xb - t.c) * dir > 0)
    .sort((a, b) => (a.c - b.c) * dir)
    .forEach(({ c, s }) => {
      const sweep = (s < 0) !== (dir < 0) ? 1 : 0;
      d.push(
        `L${f(c - dir * neck)},${f(y)}`,
        `L${f(c - dir * neck)},${f(y + s * rise)}`,
        `A${f(r)},${f(r)} 0 1 ${sweep} ${f(c + dir * neck)},${f(y + s * rise)}`,
        `L${f(c + dir * neck)},${f(y)}`,
      );
    });
}

// A vertical edge at x, travelling from ya to yb, with any tabs on it.
function vEdge(d, x, ya, yb, tabs, { r, neck, rise }, f) {
  const dir = Math.sign(yb - ya);
  tabs
    .filter((t) => Math.abs(t.at - x) < 0.5 && (t.c - ya) * dir > 0 && (yb - t.c) * dir > 0)
    .sort((a, b) => (a.c - b.c) * dir)
    .forEach(({ c, s }) => {
      const sweep = (s > 0) !== (dir < 0) ? 1 : 0;
      d.push(
        `L${f(x)},${f(c - dir * neck)}`,
        `L${f(x + s * rise)},${f(c - dir * neck)}`,
        `A${f(r)},${f(r)} 0 1 ${sweep} ${f(x + s * rise)},${f(c + dir * neck)}`,
        `L${f(x)},${f(c + dir * neck)}`,
      );
    });
}

/* ---------- the heading's glide ---------- */

// Showing or hiding the card moves the centred heading. Instead of letting
// it jump, measure where it was, make the change, then glide it from its
// old place to its new one.
function glideHeading(change) {
  const before = heading?.getBoundingClientRect().top;
  change();
  if (!heading || !motion.matches) return;
  const shift = before - heading.getBoundingClientRect().top;
  if (Math.abs(shift) < 1) return;
  animate(heading, {
    y: { from: shift, to: 0 },
    duration: 650,
    ease: "outCubic",
  });
}

/* ---------- the name's wave ---------- */

// A wave runs through the name: each letter hops up and springs back.
// It waits for the intro typing to finish, so it never fights it.
async function waveName() {
  if (!name) return;
  await Promise.allSettled(name.getAnimations().map((a) => a.finished));

  const letters = [];
  const content = name.textContent;
  name.textContent = "";
  for (const character of content) {
    if (/\s/.test(character)) {
      name.append(character);
      continue;
    }
    const span = document.createElement("span");
    span.className = "name-letter";
    span.textContent = character;
    name.append(span);
    letters.push(span);
  }
  copy.classList.add("is-name-waving");

  animate(letters, {
    y: [
      { to: "-0.22em", duration: 200, ease: "outQuad" },
      { to: 0, ease: createSpring({ stiffness: 200, damping: 9 }) },
    ],
    scale: [
      { to: 1.08, duration: 200, ease: "outQuad" },
      { to: 1, duration: 350, ease: "inOutQuad" },
    ],
    delay: stagger(45),
    onComplete: () => copy.classList.remove("is-name-waving"),
  });
}
