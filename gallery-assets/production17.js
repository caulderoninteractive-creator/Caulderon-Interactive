/* Explicit, user-initiated sharing only. No analytics, network service or storage. */
(() => {
  const controls = document.querySelectorAll('[data-share-url]');
  function fallback(panel, status) {
    const details = panel.querySelector('details');
    const address = panel.querySelector('[data-share-address]');
    details.open = true;
    address.focus(); address.select();
    status.textContent = 'Page address selected. Copy it using your browser or device.';
  }
  controls.forEach(button => {
    button.hidden = false;
    const panel = button.closest('.publication-share');
    const status = panel.querySelector('.share-status');
    button.textContent = typeof navigator.share === 'function' ? 'Share link ↗' : 'Copy page link';
    button.addEventListener('click', async () => {
      const url = button.dataset.shareUrl;
      const title = button.dataset.shareTitle;
      status.textContent = '';
      if (typeof navigator.share === 'function') {
        try { await navigator.share({title,url}); status.textContent = 'Sharing finished.'; return; }
        catch (error) { if (error?.name === 'AbortError') return; }
      }
      if (navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(url); status.textContent = 'Link copied.'; return; }
        catch (_) { /* Fall back to an ordinary selectable address. */ }
      }
      fallback(panel,status);
    });
    panel.querySelector('[data-share-address]').addEventListener('focus',e => e.currentTarget.select());
  });
  // The skip link must move keyboard focus, not merely scroll the viewport.
  document.querySelector('a.skip[href="#main"]')?.addEventListener('click', () => {
    document.querySelector('main#main')?.focus({preventScroll:true});
  });
})();
