/* Page-only motion preference; never stored or transmitted. */
(() => {
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');const root=document.documentElement;const buttons=[...document.querySelectorAll('[data-motion-control]')];if(!buttons.length)return;
 let manualOff=false;
 function update(){const off=media.matches||manualOff;root.dataset.motion=off?'off':'on';buttons.forEach(b=>{b.hidden=false;b.disabled=media.matches;b.textContent=media.matches?'Motion: system reduced':off?'Motion: reduced':'Motion: on';b.setAttribute('aria-pressed',String(off));b.setAttribute('aria-label',media.matches?'Reduced motion enabled by your system':off?'Enable decorative motion for this page':'Reduce decorative motion for this page');});}
 update();buttons.forEach(b=>b.addEventListener('click',()=>{manualOff=!manualOff;update();}));media.addEventListener?.('change',update);
})();
