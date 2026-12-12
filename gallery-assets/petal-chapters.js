const chapters = document.querySelector('.chapters');
const chapterImage = document.querySelector('.garden-image');
const chapterLabel = document.querySelector('#chapter-label');
const chapterTitle = document.querySelector('#chapter-title');
const chapterDetail = document.querySelector('#chapter-detail');

chapters.addEventListener('click', (event) => {
  const chapter = event.target.closest('.chapter');
  if (!chapter || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  event.preventDefault();
  if (chapter.hasAttribute('aria-current')) return;

  chapters.querySelector('[aria-current]').removeAttribute('aria-current');
  chapter.setAttribute('aria-current', 'true');
  const label = chapter.querySelector('span').textContent;
  const title = chapter.querySelector('strong').textContent;

  chapterLabel.textContent = label;
  chapterTitle.textContent = title;
  chapterDetail.textContent = chapter.dataset.detail;
  chapterImage.alt = `${title} at ${label.toLowerCase()}`;
  chapterImage.src = chapter.href;
});
