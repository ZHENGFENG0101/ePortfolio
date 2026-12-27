// About Me: instead of opening a new page, the About Me button types the
// about text out under the name, continuing the intro's typewriter effect.
// Without JavaScript the button is still a normal link to the About page.
const copy = document.querySelector(".portfolio-intro__copy");
const button = document.querySelector(".portfolio-intro__about-button");
const about = document.getElementById("about-me");
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

// Letters per second. Faster than the name so visitors aren't kept waiting.
const TYPE_RATE = 32;

if (copy && button && about) {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openAbout();
  });
}

function openAbout() {
  if (!about.hidden) {
    about.focus({ preventScroll: true });
    return;
  }

  about.hidden = false;
  button.setAttribute("aria-expanded", "true");
  copy.classList.add("is-about-open");
  // Move focus so screen readers read the text straight away.
  about.focus({ preventScroll: true });

  const caret = document.createElement("span");
  caret.className = "about-caret";
  caret.setAttribute("aria-hidden", "true");

  if (!motion.matches) {
    about.querySelector("p:last-of-type")?.append(caret);
    return;
  }

  // Wrap every letter so it can be revealed one at a time without the text
  // reflowing. The words themselves stay in the page for screen readers.
  const letters = [];
  about.querySelectorAll("p").forEach((paragraph) => {
    const text = paragraph.textContent;
    paragraph.textContent = "";
    for (const character of text) {
      const letter = document.createElement("span");
      letter.className = "about-char";
      letter.textContent = character;
      paragraph.append(letter);
      letters.push(letter);
    }
  });
  if (!letters.length) return;

  about.classList.add("is-typing");
  letters[0].before(caret);

  let shown = 0;
  let start;
  let frame;

  function showUpTo(count) {
    for (; shown < count; shown++) letters[shown].classList.add("is-shown");
    letters[shown - 1].after(caret);
  }

  function finish() {
    cancelAnimationFrame(frame);
    showUpTo(letters.length);
    about.classList.remove("is-typing");
    caret.classList.add("is-idle");
    window.removeEventListener("pointerdown", skip, true);
    window.removeEventListener("keydown", skip, true);
  }

  // Clicking or pressing a key while it types shows the rest at once.
  function skip(event) {
    if (event.target.closest?.(".portfolio-intro__about-button")) return;
    finish();
  }

  function step(time) {
    start ??= time;
    const count = Math.min(letters.length, Math.floor(((time - start) / 1000) * TYPE_RATE) + 1);
    if (count > shown) showUpTo(count);
    if (shown >= letters.length) {
      finish();
      return;
    }
    frame = requestAnimationFrame(step);
  }

  window.addEventListener("pointerdown", skip, true);
  window.addEventListener("keydown", skip, true);
  frame = requestAnimationFrame(step);
}
