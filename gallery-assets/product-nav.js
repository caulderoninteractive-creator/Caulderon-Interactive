(() => {
 const nav = document.querySelector('.app-subnav');
 if (!nav || !('IntersectionObserver' in window)) return;
 const entries = [...nav.querySelectorAll('a[href^="#"]')].map(a => ({a,section:document.getElementById(a.hash.slice(1))})).filter(x=>x.section);
 if (!entries.length) return;
 const update = () => {
   const top = Math.max(180, window.innerHeight*.3);
   const visible = entries.filter(e => e.section.getBoundingClientRect().top <= top && e.section.getBoundingClientRect().bottom > top);
   const active = visible[visible.length-1];
   for (const e of entries) if (e===active) e.a.setAttribute('aria-current','location'); else e.a.removeAttribute('aria-current');
 };
 const observer=new IntersectionObserver(update,{rootMargin:'-20% 0px -55% 0px',threshold:0});
 entries.forEach(e=>observer.observe(e.section)); update();
})();
