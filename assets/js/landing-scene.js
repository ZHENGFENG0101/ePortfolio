const intro = document.querySelector(".portfolio-intro");
const scenery = intro.querySelector(".portfolio-intro__scenery");
const pig = intro.querySelector(".portfolio-intro__pig");
const allowMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const start = intro.querySelector(".portfolio-intro__projects-button");
const projects = document.getElementById("projects");
const page = document.documentElement;

page.classList.add("portfolio-scroll-locked");
projects.inert = true;
window.scrollTo({ top: 0, behavior: "instant" });

start.addEventListener("click", () => {
  page.classList.remove("portfolio-scroll-locked");
  projects.inert = false;
  hidePig();
  projects.scrollIntoView({ block: "start" });
  projects.setAttribute("tabindex", "-1");
  projects.focus({ preventScroll: true });
});

// Parallax scenery. Each image becomes one wide strip that the browser
// slides sideways with a CSS animation. The GPU moves the strips at the
// screen's full frame rate and resolution, so the motion stays smooth while
// the page does almost no work per frame. Script only runs on resize.
const strips = document.createElement("div");
strips.className = "portfolio-intro__strips";
scenery.prepend(strips);

const layers = Array.from(intro.querySelectorAll("img[data-speed]"), (image) => {
  const strip = document.createElement("div");
  strip.className = "portfolio-intro__strip";
  strips.append(strip);
  return { image, strip, speed: Number(image.dataset.speed) };
});

function layoutStrip({ image, strip, speed }) {
  if (!image.complete || !image.naturalWidth) return;
  const { clientWidth: width, clientHeight: height } = scenery;
  // Cover the scenery like the old canvas did, anchored to the bottom.
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const tileWidth = Math.ceil(image.naturalWidth * scale);
  const tileHeight = Math.ceil(image.naturalHeight * scale);
  if (!tileWidth || !speed) return;

  strip.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
  strip.style.backgroundSize = `${tileWidth}px ${tileHeight}px`;
  strip.style.setProperty("--tile-width", `${tileWidth}px`);
  // Same speed as before: the strip moves one tile width in tileWidth / speed seconds.
  strip.style.animationDuration = `${tileWidth / speed}s`;
}

function layoutAll() {
  layers.forEach(layoutStrip);
}

layers.forEach((layer) => {
  if (layer.image.complete) layoutStrip(layer);
  layer.image.addEventListener("load", () => layoutStrip(layer));
});
new ResizeObserver(layoutAll).observe(scenery);

// Pause the strips while the intro is off screen.
new IntersectionObserver(([entry]) => {
  scenery.classList.toggle("is-paused", !entry.isIntersecting);
}).observe(intro);

function hidePig() {
  pig.hidden = true;
}

intro.addEventListener("pointermove", (event) => {
  if (
    event.pointerType !== "mouse" ||
    !allowMotion.matches ||
    !pig.complete ||
    !pig.naturalWidth
  ) {
    hidePig();
    return;
  }

  const bounds = intro.getBoundingClientRect();
  pig.hidden = false;
  const halfWidth = pig.offsetWidth / 2;
  const halfHeight = pig.offsetHeight / 2;
  const x = Math.max(halfWidth, Math.min(event.clientX - bounds.left, bounds.width - halfWidth));
  const y = Math.max(halfHeight, Math.min(event.clientY - bounds.top, bounds.height - halfHeight));
  pig.style.setProperty("--pig-x", `${x}px`);
  pig.style.setProperty("--pig-y", `${y}px`);
});

intro.addEventListener("pointerleave", hidePig);
pig.addEventListener("error", hidePig);
allowMotion.addEventListener("change", hidePig);

let clickAnimation;

intro.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0 || pig.hidden) return;

  clickAnimation?.cancel();
  clickAnimation = pig.animate(
    [
      { scale: "1 1" },
      { scale: "1.2 0.8", offset: 0.25 },
      { scale: "0.9 1.15", offset: 0.6 },
      { scale: "1 1" },
    ],
    { duration: 300, easing: "ease-out" },
  );
});
