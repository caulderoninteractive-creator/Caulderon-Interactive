/* World atlas. Plain links remain usable without JavaScript; no network, storage or auto-playing media. */
(() => {
  const panels=[...document.querySelectorAll('[data-atlas-world]')];
  const selectors=[...document.querySelectorAll('.atlas-selector[data-atlas-select]')];
  if (!panels.length||!selectors.length) return;
  const keys=panels.map(p=>p.dataset.atlasWorld), live=document.querySelector('.atlas-live');
  let current='';
  const requested=()=>{const key=location.hash.replace(/^#world-/,'');return keys.includes(key)?key:keys[0]};
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.motion!=='off';
  function show(key,animate=false){
    if(!keys.includes(key))key=keys[0];
    const changed=current!==key; current=key;
    panels.forEach(p=>{const selected=p.dataset.atlasWorld===key;p.hidden=!selected;p.classList.remove('atlas-enter');if(selected&&animate&&changed&&motion())p.classList.add('atlas-enter')});
    selectors.forEach(a=>{if(a.dataset.atlasSelect===key)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    const active=panels.find(p=>p.dataset.atlasWorld===key);
    if(changed&&live)live.textContent=`Showing ${active.querySelector('h2').textContent}, world ${keys.indexOf(key)+1} of ${keys.length}.`;
  }
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[data-atlas-select]');if(!a||ev.button!==0||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey)return;
    const key=a.dataset.atlasSelect;if(!keys.includes(key))return;ev.preventDefault();
    if(location.hash!==`#world-${key}`)history.pushState(null,'',`#world-${key}`);
    const fromPager=!!a.closest('.atlas-pager'); show(key,true);
    // Keep focus meaningful after the current panel is hidden.
    if(fromPager){const target=selectors.find(s=>s.dataset.atlasSelect===key);target?.focus({preventScroll:true});document.querySelector('.atlas-selectors')?.scrollIntoView({block:'nearest',behavior:'instant'});}
  });
  selectors.forEach((a,i)=>a.addEventListener('keydown',ev=>{
    if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(ev.key))return;
    ev.preventDefault();const next=ev.key==='Home'?0:ev.key==='End'?keys.length-1:(i+(['ArrowRight','ArrowDown'].includes(ev.key)?1:-1)+keys.length)%keys.length;
    selectors[next].focus();selectors[next].click();
  }));
  addEventListener('popstate',()=>show(requested()));addEventListener('hashchange',()=>show(requested()));
  show(requested());
})();
