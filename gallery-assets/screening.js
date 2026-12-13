(() => {
 const player=document.querySelector('#screenroom-video');
 if(!player)return;
 const choices=[...document.querySelectorAll('[data-reel]')];
 const title=document.querySelector('[data-reel-title]'), type=document.querySelector('[data-reel-type]'),duration=document.querySelector('[data-reel-duration]'),note=document.querySelector('#screenroom-note'),summary=document.querySelector('[data-reel-summary]'),app=document.querySelector('[data-app-link]'),direct=document.querySelector('[data-video-link]'),status=document.querySelector('.screenroom-status');
 let selected=null;
 function select(choice,play=false){
  if(!choice)return;
  if(choice!==selected){
   player.pause();player.removeAttribute('src');player.querySelectorAll('source').forEach(x=>x.remove());
   player.poster=choice.dataset.poster;player.src=choice.getAttribute('href');player.preload='none';player.load();
   player.setAttribute('aria-label',`${choice.dataset.title} — ${choice.dataset.type}`);
   document.querySelector('[data-player]').classList.toggle('is-portrait',choice.dataset.reel==='dillistep');
   title.textContent=choice.dataset.title;type.textContent=choice.dataset.type;duration.textContent=choice.dataset.duration;note.textContent=choice.dataset.note;summary.textContent=choice.dataset.summary;app.href=choice.dataset.appHref;direct.href=choice.href;
   choices.forEach(x=>x.setAttribute('aria-current',String(x===choice)));selected=choice;
  }
  status.textContent=`Selected: ${choice.dataset.title}.`;
  if(play){player.play().catch(()=>{status.textContent='Use the video play control to start this preview.';});}
 }
 choices.forEach(choice=>choice.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();select(choice,true);
  try{history.replaceState(null,'','?app='+choice.dataset.reel);}catch(_){}
  if(window.matchMedia('(max-width:790px)').matches)player.scrollIntoView({block:'center',behavior:'auto'});
 }));
 const requested=new URLSearchParams(location.search).get('app')||location.hash.slice(1);
 const initial=choices.find(x=>x.dataset.reel===requested)||choices[0];
 // Selection changes the poster and source only. No autoplay on navigation/deep link.
 select(initial,false);
 window.addEventListener('hashchange',()=>{const choice=choices.find(x=>`#${x.dataset.reel}`===location.hash);if(choice)select(choice,false);});
 player.addEventListener('error',()=>{status.textContent='Video could not load. Use the Open MP4 link.';});
})();
