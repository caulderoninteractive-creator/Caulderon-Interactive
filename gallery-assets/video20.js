(() => { const players=[...document.querySelectorAll('.clip-library video')]; players.forEach(v=>v.addEventListener('play',()=>players.forEach(other=>{if(other!==v)other.pause();}))); })();
