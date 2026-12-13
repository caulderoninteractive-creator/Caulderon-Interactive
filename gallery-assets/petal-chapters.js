(() => {
 const nav=document.querySelector('.chapters'),image=document.querySelector('.garden-image'),label=document.querySelector('#chapter-label'),title=document.querySelector('#chapter-title'),detail=document.querySelector('#chapter-detail');
 if(!nav||!image||!label||!title||!detail)return;
 const chapters=[...nav.querySelectorAll('.chapter')];if(!chapters.length)return;
 const stepper=document.querySelector('.chapter-stepper'),prev=stepper?.querySelector('[data-garden-step="-1"]'),next=stepper?.querySelector('[data-garden-step="1"]'),position=stepper?.querySelector('[data-garden-position]');
 let current=Math.max(0,chapters.findIndex(c=>c.getAttribute('aria-current')==='true'));
 const select=index=>{
  current=Math.min(chapters.length-1,Math.max(0,index));const chapter=chapters[current];
  chapters.forEach((c,i)=>{if(i===current)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current');});
  const chapterLabel=chapter.querySelector('span').textContent.trim(),chapterTitle=chapter.querySelector('strong').textContent.trim();
  label.textContent=chapterLabel;title.textContent=chapterTitle;detail.textContent=chapter.dataset.detail;image.alt=`${chapterTitle} at ${chapterLabel.toLowerCase()}`;image.src=chapter.getAttribute('href');
  if(stepper){prev.disabled=current===0;next.disabled=current===chapters.length-1;position.textContent=`${current+1} / ${chapters.length}`;}
 };
 chapters.forEach((chapter,index)=>chapter.addEventListener('click',event=>{if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;event.preventDefault();select(index);}));
 if(stepper){prev.addEventListener('click',()=>select(current-1));next.addEventListener('click',()=>select(current+1));stepper.hidden=false;}
 select(current);
})();
