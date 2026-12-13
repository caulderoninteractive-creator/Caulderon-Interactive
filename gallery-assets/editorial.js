/* Progressive enhancement: static chapter links remain usable without JavaScript. No persistence or requests. */
(() => {
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='off';
  document.querySelectorAll('.world-chapters[data-editorial-world]').forEach(section=>{
    const fallback=section.querySelector('.wc-grid');
    const editor=section.querySelector('[data-editorial]');
    if(!fallback||!editor)return;
    const cards=[...fallback.querySelectorAll('.wc-card')];
    const buttons=[...editor.querySelectorAll('[data-chapter]')];
    const get=s=>editor.querySelector(s);
    const image=get('[data-editorial-image]');
    const frame=get('[data-editorial-frame]');
    const type=section.querySelector('.wc-source')?.textContent.trim()||'Illustrative preview';
    if(!cards.length||cards.length!==buttons.length||!image||!frame)return;
    const sources=cards.map(card=>({title:card.querySelector('h3').textContent.trim(),desc:card.querySelector('p').textContent.trim(),href:card.getAttribute('href'),src:card.querySelector('img').getAttribute('src'),width:card.querySelector('img').getAttribute('width'),height:card.querySelector('img').getAttribute('height')}));
    let index=0;
    const pad=n=>String(n).padStart(2,'0');
    function select(next,animate=true){
      index=(next+sources.length)%sources.length;
      const item=sources[index];
      const number=pad(index+1), count=`${number} / ${pad(sources.length)}`;
      image.src=item.src;
      image.alt=`${item.title} — ${type.toLowerCase()}`;
      if(item.width&&item.height){image.width=Number(item.width);image.height=Number(item.height);}
      else {image.removeAttribute('width');image.removeAttribute('height');}
      get('[data-editorial-caption]').textContent=`${type} · Scene ${number}`;
      get('[data-frame-number]').textContent=number;
      get('[data-scene-count]').textContent=count;
      get('[data-pager-count]').textContent=count;
      get('[data-scene-title]').textContent=item.title;
      get('[data-scene-desc]').textContent=item.desc;
      get('[data-scene-link]').setAttribute('href',item.href);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      frame.classList.remove('scene-reveal');
      if(animate&&!reduced()){void frame.offsetWidth;frame.classList.add('scene-reveal');}
    }
    buttons.forEach((button,i)=>{
      button.addEventListener('click',()=>select(i));
      button.addEventListener('keydown',ev=>{
        const directions={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};
        if(!(ev.key in directions)&&ev.key!=='Home'&&ev.key!=='End')return;
        ev.preventDefault();
        const next=ev.key==='Home'?0:ev.key==='End'?sources.length-1:(i+directions[ev.key]+sources.length)%sources.length;
        select(next);buttons[next].focus();
      });
    });
    get('[data-scene-prev]').addEventListener('click',()=>select(index-1));
    get('[data-scene-next]').addEventListener('click',()=>select(index+1));
    image.addEventListener('error',()=>{editor.hidden=true;fallback.hidden=false;});
    fallback.hidden=true;editor.hidden=false;select(0,false);
  });
  const chooser=document.querySelector('[data-collection-view]');
  const grid=document.querySelector('.gallery-grid');
  if(chooser&&grid){
    const buttons=[...chooser.querySelectorAll('button[data-view]')];
    const apply=mode=>{
      grid.dataset.layout=mode;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
    };
    chooser.hidden=false;apply('gallery');
    buttons.forEach(button=>button.addEventListener('click',()=>apply(button.dataset.view)));
  }
})();
