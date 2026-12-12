(() => {
  const controls = document.querySelector('.gallery-tools');
  if (!controls) return;
  const cards = Array.from(document.querySelectorAll('.gallery-card'));
  const buttons = Array.from(controls.querySelectorAll('button[data-filter]'));
  const result = controls.querySelector('[data-results]');
  controls.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    let shown = 0;
    cards.forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter && card.dataset.release !== filter;
      if (!card.hidden) shown++;
    });
    result.textContent = `${shown} ${shown === 1 ? 'title' : 'titles'}`;
  }));
})();
