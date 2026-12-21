const canvas = document.querySelector(".project-picker__moon");
const context = canvas.getContext("2d");
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

if (context) {
  let visible = false;
  let timer;

  function draw(time = 0) {
    const { width, height } = canvas;
    const radius = Math.max(3, Math.floor(Math.min(width, height) * 0.16));
    const moonX = Math.round(width * (0.78 + 0.06 * Math.sin(time * 0.35)));
    const skyHeight = Math.min(height, width * 0.8);
    const moonY = Math.round(skyHeight * (0.25 + 0.05 * Math.cos(time * 0.35)));

    context.fillStyle = "#18172f";
    context.fillRect(0, 0, width, height);

    const starCount = Math.max(72, Math.round(110 * height / width));
    for (let star = 0; star < starCount; star++) {
      const x = Math.floor(((star * 71 + 23) % 97) * width / 97);
      const y = Math.floor(((star * 43 + 11) % 101) * height / 101);
      context.fillStyle = Math.sin(time * 2 + star * 0.7) > 0.6 ? "#7e77cc" : "#3b376c";
      context.fillRect(x, y, 1, 1);
    }

    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        const insideMoon = x * x + y * y <= radius * radius;
        const inShadow = (x - radius * 0.45) ** 2 + (y + radius * 0.3) ** 2 < (radius * 0.9) ** 2;
        if (!insideMoon || inShadow) continue;

        context.fillStyle = (x + y) % 3 === 0 ? "#e1c88e" : "#fff4d6";
        context.fillRect(moonX + x, moonY + y, 1, 1);
      }
    }
  }

  function resize() {
    const width = Math.min(180, Math.max(1, Math.round(canvas.clientWidth / 7)));
    canvas.width = width;
    canvas.height = Math.max(1, Math.round(width * canvas.clientHeight / Math.max(1, canvas.clientWidth)));
    draw();
  }

  function updateAnimation() {
    window.clearInterval(timer);
    draw();
    if (visible && motion.matches && !document.hidden) {
      timer = window.setInterval(() => draw(performance.now() / 1000), 1000 / 18);
    }
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(canvas);
  motion.addEventListener("change", updateAnimation);
  document.addEventListener("visibilitychange", updateAnimation);
  resize();
}
