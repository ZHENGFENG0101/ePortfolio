const picker = document.querySelector(".project-picker");
const layout = window.matchMedia("(min-width: 48rem)");
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const projects = Array.from(picker.querySelectorAll(".project-picker__button"), (button) => ({
  button,
  panel: document.getElementById(button.getAttribute("aria-controls")),
}));
let activeProject = null;
let slide;

function selectProject(project) {
  if (activeProject === project && project) return;

  const previousTop = layout.matches && motion.matches
    ? activeProject?.panel.getBoundingClientRect().top
    : undefined;

  slide?.cancel();
  activeProject = project;
  projects.forEach(({ button, panel }) => {
    const isOpen = button === activeProject?.button;
    button.setAttribute("aria-expanded", String(isOpen));
    panel.hidden = !isOpen;
  });

  if (previousTop !== undefined && project) {
    const distance = previousTop - project.panel.getBoundingClientRect().top;
    if (distance !== 0) {
      slide = project.panel.animate(
        [{ transform: `translateY(${distance}px)` }, { transform: "translateY(0)" }],
        { duration: 420, easing: "ease-out" },
      );
    }
  }
}

projects.forEach((project) => {
  project.button.addEventListener("click", () => {
    selectProject(!layout.matches && activeProject === project ? null : project);

    if (!layout.matches) return;

    const { top } = project.button.getBoundingClientRect();
    const previewHeight = Math.min(project.panel.offsetHeight, window.innerHeight / 2);
    if (top < 0 || top + previewHeight > window.innerHeight) {
      project.button.scrollIntoView({
        block: "start",
        inline: "nearest",
        behavior: motion.matches ? "smooth" : "instant",
      });
    }
  });
});

layout.addEventListener("change", () => {
  slide?.cancel();
  if (layout.matches && !activeProject) selectProject(projects[0]);
});

motion.addEventListener("change", () => slide?.cancel());

selectProject(layout.matches ? projects[0] : null);
picker.classList.add("project-picker--interactive");
