(() => {
  const controls = document.querySelector('.gallery-tools');
  if (!controls) return;
  const cards = Array.from(document.querySelectorAll('.gallery-card'));
  const buttons = Array.from(controls.querySelectorAll('button[data-filter]'));
  const result = controls.querySelector('[data-results]');
  const input = document.querySelector('#app-search');
  const empty = document.querySelector('.gallery-empty');
  let selected = 'all';
  const normalize = str => str.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
  function apply() {
    let shown = 0;
    const query = normalize(input?.value || '').split(' ').filter(Boolean);
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === selected)));
    cards.forEach(card => {
      const text = normalize(card.innerText || card.textContent);
      const match = selected === 'all' || card.dataset.category === selected || card.dataset.release === selected;
      card.hidden = !match || !query.every(word => text.includes(word));
      if (!card.hidden) shown++;
    });
    result.textContent = `${shown} ${shown === 1 ? 'title' : 'titles'}`;
    if (empty) empty.hidden = shown !== 0;
  }
  controls.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => { selected = button.dataset.filter; apply(); }));
  input?.addEventListener('input', apply);
  document.querySelector('[data-reset-gallery]')?.addEventListener('click', () => {selected='all';if(input)input.value='';apply();input?.focus();});
  apply();
})();
