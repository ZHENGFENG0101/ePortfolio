// Click (or press Enter on) any project photo to see it full size, so posters
// and screenshots can be read. Escape, the close button or a click on the
// dark backdrop closes it, and focus goes back to the photo.
const photos = document.querySelectorAll("img.project-detail__photo");

if (photos.length && "HTMLDialogElement" in window) {
  const viewer = document.createElement("dialog");
  viewer.className = "photo-zoom";
  viewer.setAttribute("aria-label", "Full-size photo");
  viewer.innerHTML = `
    <button class="photo-zoom__close" type="button" aria-label="Close full-size photo">&times;</button>
    <img class="photo-zoom__image" alt="">`;
  document.body.append(viewer);

  const image = viewer.querySelector(".photo-zoom__image");
  const closeButton = viewer.querySelector(".photo-zoom__close");
  let opener = null;

  const open = (photo) => {
    opener = photo;
    // The dialog returns focus to whatever had it before opening, so give it
    // to the photo first (a mouse click on an image does not focus it).
    photo.focus({ preventScroll: true });
    image.src = photo.currentSrc || photo.src;
    image.alt = photo.alt;
    viewer.showModal();
    viewer.scrollTop = 0;
    closeButton.focus();
  };

  photos.forEach((photo) => {
    photo.tabIndex = 0;
    photo.setAttribute("role", "button");
    photo.setAttribute("aria-label", `${photo.alt} (open full size)`);
    photo.addEventListener("click", () => open(photo));
    photo.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(photo);
      }
    });
  });

  closeButton.addEventListener("click", () => viewer.close());
  // A click on the backdrop (outside the picture) closes the viewer.
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus({ preventScroll: true });
  });
}
