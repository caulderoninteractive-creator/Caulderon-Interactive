(() => {
 const stage=document.querySelector('.compare-stage'),range=document.querySelector('#garden-range'),out=document.querySelector('#garden-percent'),controls=document.querySelector('.compare-controls');
 if(stage&&range&&out&&controls){
  const presets=[...controls.querySelectorAll('[data-reveal]')];
  const set=value=>{const v=Math.min(100,Math.max(0,Number(value)));range.value=v;stage.style.setProperty('--reveal',`${v}%`);stage.dataset.reveal=String(v);out.value=`${v}% restored scene`;out.textContent=out.value;range.setAttribute('aria-valuetext',`${v} percent restored scene visible`);presets.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.reveal)===v)));};
  controls.hidden=false;range.addEventListener('input',()=>set(range.value));presets.forEach(b=>b.addEventListener('click',()=>set(b.dataset.reveal)));set(range.value);
 }
})();
