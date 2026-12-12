const viewer = document.querySelector('#screen-viewer');
const screenshotLinks = Array.from(document.querySelectorAll('[data-screenshot]'));

if (viewer && typeof viewer.showModal === 'function') {
  const viewerImage = viewer.querySelector('img');
  const viewerTitle = viewer.querySelector('h2');
  const position = viewer.querySelector('[data-position]');
  let currentIndex = 0;
  let opener;

  function showScreenshot(index) {
    currentIndex = (index + screenshotLinks.length) % screenshotLinks.length;
    const selected = screenshotLinks[currentIndex];
    viewerImage.src = selected.href;
    viewerImage.alt = selected.dataset.screenshot;
    viewerTitle.textContent = selected.dataset.screenshot;
    position.textContent = `${currentIndex + 1} of ${screenshotLinks.length}`;
  }

  screenshotLinks.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = link;
      showScreenshot(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('[data-previous]').addEventListener('click', () => showScreenshot(currentIndex - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => showScreenshot(currentIndex + 1));
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showScreenshot(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('close', () => opener?.focus());
}
