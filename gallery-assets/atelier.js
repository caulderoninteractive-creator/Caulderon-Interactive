/* Non-blocking on-page studio ident; no persistence or media requests. */
(() => {
  const ident=document.querySelector('[data-ident]');if(!ident)return;
  const replay=ident.querySelector('[data-ident-replay]');
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='off';
  const sync=()=>{replay.hidden=false;replay.disabled=reduced();replay.textContent=reduced()?'Studio ident · motion reduced':'Replay studio ident';if(reduced())ident.classList.remove('ident-animate');};
  const play=()=>{sync();if(reduced())return;ident.classList.remove('ident-animate');void ident.offsetWidth;ident.classList.add('ident-animate');};
  replay.addEventListener('click',play);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',sync);
  play();
})();
