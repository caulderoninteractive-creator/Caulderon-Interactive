(() => {
  const video = document.querySelector('#dillistep-video');
  const chapters = document.querySelector('.demo-chapters');
  if (!video || !chapters) return;
  const buttons = [...chapters.querySelectorAll('[data-seek]')];
  const status = chapters.querySelector('.demo-status');
  let pending = null;
  chapters.hidden = false;
  function seek() {
    if (pending === null || video.readyState < 1) return;
    video.currentTime = Math.min(pending, video.duration || pending);
    pending = null;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    pending = Number(button.dataset.seek);
    status.textContent = `Selected: ${button.querySelector('strong').textContent}.`;
    if (video.readyState >= 1) seek();
    video.play().catch(() => { status.textContent = 'Use the video play control to start the selected chapter.'; });
    video.scrollIntoView({block:'center',behavior:'auto'});
  }));
  video.addEventListener('loadedmetadata', seek);
  video.addEventListener('timeupdate', () => {
    let active = buttons[0];
    for (const button of buttons) if (Number(button.dataset.seek) <= video.currentTime) active = button;
    buttons.forEach(button => button.setAttribute('aria-current', String(button === active)));
  });
  video.addEventListener('error', () => {status.textContent='Video could not load. Open the MP4 separately below the player.';});
})();
