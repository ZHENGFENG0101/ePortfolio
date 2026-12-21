const intro = document.querySelector(".portfolio-intro");
const canvas = intro.querySelector("canvas");
const context = canvas.getContext("2d");
const pig = intro.querySelector(".portfolio-intro__pig");
const allowMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const start = intro.querySelector("arcade-button input");
const arcade = start.closest("arcade-button");
const projects = document.getElementById("projects");
const page = document.documentElement;

page.classList.add("portfolio-scroll-locked");
projects.inert = true;
window.scrollTo({ top: 0, behavior: "instant" });

start.setAttribute("aria-label", "Check out my projects");

start.addEventListener("click", (event) => {
  if (arcade.dataset.phase) event.preventDefault();
});

start.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    start.click();
  }
});

start.addEventListener("change", () => {
  if (!start.checked) return;

  function showLoading() {
    arcade.dataset.phase = "loading";
    window.setTimeout(() => {
      start.checked = false;
      delete arcade.dataset.phase;
      page.classList.remove("portfolio-scroll-locked");
      projects.inert = false;
      hidePig();
      projects.scrollIntoView({ block: "start" });
      projects.setAttribute("tabindex", "-1");
      projects.focus({ preventScroll: true });
    }, 3000);
  }

  arcade.dataset.phase = "playing";
  if (allowMotion.matches) {
    window.setTimeout(showLoading, 5000);
  } else {
    showLoading();
  }
});

if (context) {
  const layers = Array.from(intro.querySelectorAll("img[data-speed]"), (image) => ({
    image,
    speed: Number(image.dataset.speed),
    offset: 0,
  }));
  let width = 0;
  let height = 0;
  let frameId = 0;
  let previousTime;

  function draw(seconds = 0) {
    context.clearRect(0, 0, width, height);
    for (const layer of layers) {
      const { image } = layer;
      if (!image.complete || !image.naturalWidth) continue;

      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const tileWidth = Math.ceil(image.naturalWidth * scale);
      const tileHeight = Math.ceil(image.naturalHeight * scale);
      if (tileWidth === 0) continue;
      // Overlap neighboring tiles by one pixel to cover subpixel seams.
      const tileStep = Math.max(1, tileWidth - 1);
      layer.offset = (layer.offset + layer.speed * seconds) % tileStep;

      for (let x = -Math.floor(layer.offset); x < width; x += tileStep) {
        context.drawImage(image, x, height - tileHeight, tileWidth, tileHeight);
      }
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function animate(time) {
    const seconds = previousTime === undefined ? 0 : Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;
    draw(seconds);
    frameId = requestAnimationFrame(animate);
  }

  function updateMotion() {
    cancelAnimationFrame(frameId);
    previousTime = undefined;
    draw();
    if (allowMotion.matches) frameId = requestAnimationFrame(animate);
  }

  layers.forEach(({ image }) => image.addEventListener("load", () => draw()));
  new ResizeObserver(resize).observe(intro);
  allowMotion.addEventListener("change", updateMotion);
  resize();
  updateMotion();
}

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
