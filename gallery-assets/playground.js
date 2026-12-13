/* Petal World website demo. No storage, network requests or dependencies. */
(() => {
  'use strict';
  const root = document.querySelector('[data-petal-demo]');
  if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const N = 7, SIZE = N*N;
  const levels = [
    {name:'First bouquet',goal:15,moves:12,kinds:5,seed:137,reward:'Market foundations'},
    {name:'The flowering walk',goal:27,moves:15,kinds:5,seed:729,reward:'Flower-lined path'},
    {name:'Roses for the market',goal:9,target:0,moves:17,kinds:5,seed:421,reward:'Harvest court'},
    {name:'Festival flowers',goal:39,moves:18,kinds:6,seed:2026,reward:'Festival plaza'},
    {name:'Bluebell evening',goal:10,target:2,moves:20,kinds:6,seed:847,reward:'Firefly lights'},
    {name:'The grand bouquet',goal:60,moves:22,kinds:6,seed:1935,reward:'Butterfly celebration'}
  ];
  const flowers = [
    {name:'Rose', light:'#ffb6b6', dark:'#be365d', petals:6, form:'round'},
    {name:'Marigold', light:'#ffdf86', dark:'#b96b1e', petals:9, form:'round'},
    {name:'Bluebell', light:'#b3edff', dark:'#2879c4', petals:5, form:'long'},
    {name:'Iris', light:'#e6b9ff', dark:'#7650bf', petals:4, form:'point'},
    {name:'Daisy', light:'#fff9d7', dark:'#c7a86c', petals:8, form:'long'},
    {name:'Clover', light:'#d6f5a0', dark:'#32985b', petals:3, form:'point'}
  ];
  // Flower art is original SVG markup, not copied game assets.
  const art = flowers.map((f, idx) => {
    let petals = '';
    const d = f.form==='round' ? 'M32 33 C7 27 8 5 24 7 C38 3 46 18 32 33Z' : f.form==='long' ? 'M32 34 C20 19 17 3 32 2 C47 3 44 19 32 34Z' : 'M32 34 Q11 20 32 2 Q53 20 32 34Z';
    for(let i=0;i<f.petals;i++) petals+=`<path d="${d}" transform="rotate(${i*360/f.petals} 32 32)" fill="${f.light}" stroke="${f.dark}" stroke-width="1.8" stroke-linejoin="round"/>`;
    let inner='';
    if(idx===0) for(let i=0;i<5;i++)inner+=`<path d="M32 32 Q16 25 22 19 Q37 14 36 32Z" transform="rotate(${i*72} 32 32)" fill="#ec6c86" stroke="#aa3056" stroke-width="1.1"/>`;
    if(idx===1) for(let i=0;i<7;i++)inner+=`<ellipse cx="32" cy="22" rx="5" ry="9" transform="rotate(${i*360/7} 32 32)" fill="#fcb14f" stroke="#c77a21" stroke-width=".8"/>`;
    const center=idx===5?'#d7f5a6':idx===3?'#fbd396':idx===0?'#ffe2c3':'#e8ab43';
    return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g><ellipse cx="32" cy="34" rx="26" ry="27" fill="${f.dark}" opacity=".3"/>${petals}${inner}<circle cx="32" cy="32" r="${idx===4?10:7}" fill="${center}" stroke="${f.dark}" stroke-width="1.5"/><circle cx="30" cy="29" r="2.4" fill="#fff" opacity=".7"/></g></svg>`;
  });
  const grid = $('[data-grid]'), status = $('[data-status]'), start = $('[data-start]'), restart = $('[data-restart]'), hint = $('[data-hint]'), advance = $('[data-advance]'), replay = $('[data-replay]'), welcome = $('[data-welcome]'), game = $('[data-game]');
  let board=[], level=0, restored=0, moves=0, gathered=0, score=0, combo=0, selected=-1, focus=0, busy=false, finished=false, started=false, won=false, serial=0, rng=0, shuffles=1, best=0;
  const shuffle=$('[data-shuffle]'), particles=$('[data-particles]');
  const newFlower = kind => ({kind,power:false});
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion==='off';
  const pause = ms => new Promise(resolve=>setTimeout(resolve,reduced()?0:ms));
  function random(max){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor((rng/4294967296)*max)}
  function say(message){status.textContent=message}
  const adjacent=(a,b)=>a>=0&&b>=0&&a<SIZE&&b<SIZE&&(Math.abs(a-b)===N || (Math.floor(a/N)===Math.floor(b/N)&&Math.abs(a-b)===1));
  function swap(a,b){[board[a],board[b]]=[board[b],board[a]]}
  function runs(){
    const groups=[];
    for(let r=0;r<N;r++) for(let c=0;c<N;){let end=c+1;const kind=board[r*N+c]?.kind;while(end<N&&kind!==undefined&&board[r*N+end]?.kind===kind)end++;if(kind!==undefined&&end-c>=3)groups.push(Array.from({length:end-c},(_,i)=>r*N+c+i));c=end;}
    for(let c=0;c<N;c++) for(let r=0;r<N;){let end=r+1;const kind=board[r*N+c]?.kind;while(end<N&&kind!==undefined&&board[end*N+c]?.kind===kind)end++;if(kind!==undefined&&end-r>=3)groups.push(Array.from({length:end-r},(_,i)=>(r+i)*N+c));r=end;}
    return groups;
  }
  function legalMove(){let pair=null,bestValue=-1;const target=levels[level].target;for(let a=0;a<SIZE;a++){for(const b of [a+1,a+N]){if(!adjacent(a,b)||board[a].kind===board[b].kind)continue;swap(a,b);const groups=runs(),clear=new Set(groups.flat());let value=-1;if(clear.size){const ordered=[...clear].filter(i=>target===undefined||board[i].kind===target).length;value=ordered*10+clear.size+groups.filter(g=>g.length>=4).length*3;}swap(a,b);if(value>bestValue){bestValue=value;pair=[a,b]}}}return pair} 
  function freshBoard(){
    const kinds=levels[level].kinds;
    for(let attempt=0;attempt<120;attempt++){
      board=[];
      for(let i=0;i<SIZE;i++){
        let kind,tries=0;
        do{kind=random(kinds);tries++}while(tries<80&&((i%N>=2&&board[i-1].kind===kind&&board[i-2].kind===kind)||(i>=2*N&&board[i-N].kind===kind&&board[i-2*N].kind===kind)));
        board.push(newFlower(kind));
      }
      if(!runs().length&&legalMove())return;
    }
    // Deterministic, stable fallback, including a legal opening swap.
    board=Array.from({length:SIZE},(_,i)=>newFlower((Math.floor(i/N)+i%N)%kinds));
    [board[0],board[1],board[2],board[N+1]]=[newFlower(0),newFlower(1),newFlower(0),newFlower(0)];
    if(runs().length||!legalMove())throw new Error('Unable to prepare garden board');
  }
  function buildGrid(){
    grid.replaceChildren();
    for(let r=0;r<N;r++){
      const row=document.createElement('div');row.className='pd-row';row.setAttribute('role','row');
      for(let c=0;c<N;c++){
        const cell=document.createElement('div');cell.className='pd-cell';cell.setAttribute('role','gridcell');
        const b=document.createElement('button');b.type='button';b.className='pd-tile';b.dataset.tile=String(r*N+c);b.tabIndex=-1;b.setAttribute('aria-pressed','false');cell.append(b);row.append(cell);
      }
      grid.append(row);
    }
  }
  function renderBoard(clearing=new Set(),falling=new Set(),hinted=[]){
    const buttons=$$('[data-tile]');
    buttons.forEach((b,i)=>{
      const f=board[i];b.dataset.kind=f?String(f.kind):'empty';b.dataset.power=String(!!f?.power);
      const label=f?flowers[f.kind].name+(f.power?' power bloom':''):'Empty';
      b.setAttribute('aria-label',`${label}, row ${Math.floor(i/N)+1}, column ${i%N+1}`);
      b.setAttribute('aria-pressed',String(selected===i));b.tabIndex=i===focus?0:-1;
      b.classList.toggle('is-clearing',clearing.has(i));b.classList.toggle('is-falling',falling.has(i));b.classList.toggle('is-hint',hinted.includes(i));
      const artKey=f?`${f.kind}:${f.power}`:'empty';
      if(b.dataset.art!==artKey){b.dataset.art=artKey;b.innerHTML=f?art[f.kind]+(f.power?'<span class="pd-power" aria-hidden="true">✦</span>':''):'';}
    });
    grid.setAttribute('aria-busy',String(busy));
  }
  function animateSwap(a,b){
    if(reduced())return;
    for(const [to,from] of [[a,b],[b,a]]){const tile=$(`[data-tile="${to}"]`),glyph=tile.querySelector('svg');if(!glyph||!glyph.animate)continue;const x=(from%N-to%N)*100,y=(Math.floor(from/N)-Math.floor(to/N))*100;glyph.animate([{transform:`translate(${x}%,${y}%)`},{transform:'translate(0,0)'}],{duration:145,easing:'cubic-bezier(.2,.75,.3,1)'});}
  }
  function update(){
    const l=levels[level];
    $('[data-level]').textContent=`${level+1} / ${levels.length}`;$('[data-level-name]').textContent=l.name;
    $('[data-moves]').textContent=String(moves);$('[data-score]').textContent=score.toLocaleString();$('[data-goal]').textContent=`${Math.min(gathered,l.goal)} / ${l.goal}`;
    const pct=Math.min(100,Math.round(gathered/l.goal*100));$('[data-progress]').value=pct;$('[data-progress]').setAttribute('aria-valuetext',`${Math.min(gathered,l.goal)} of ${l.goal} flowers gathered`);
    $('[data-combo]').textContent=combo>1?`${combo}× cascade`:'Match 3 or more';
    $('[data-best]').textContent=`Best cascade: ${best}`;
    const target=l.target;const targetName=target===undefined?'Gather any flowers':`Collect ${flowers[target].name.toLowerCase()} blooms`;
    $('[data-order-label]').textContent=targetName;$('[data-order-tip]').textContent=target===undefined?'Any flower counts':'Only this flower counts';
    const flowerIcon=$('[data-order-flower]');if(flowerIcon.dataset.kind!==String(target)){flowerIcon.dataset.kind=String(target);flowerIcon.innerHTML=target===undefined?'✿':art[target];}
    shuffle.disabled=busy||finished||shuffles===0;shuffle.textContent=`Shuffle (${shuffles})`;
    hint.disabled=busy||finished;restart.disabled=busy;advance.hidden=!won||level===levels.length-1;replay.hidden=!(won&&level===levels.length-1);
    grid.dataset.finished=String(finished);
    $$('[data-garden-stage]').forEach(el=>el.hidden=Number(el.dataset.gardenStage)!==restored);
    $$('[data-milestone]').forEach(el=>{const done=Number(el.dataset.milestone)<=restored;el.classList.toggle('is-restored',done);el.disabled=!done||busy;el.querySelector('span').textContent=done?'Replay':'Locked';el.setAttribute('aria-label',done?`Replay puzzle ${el.dataset.milestone}: ${el.querySelector('strong').textContent}`:`Locked reward: ${el.querySelector('strong').textContent}`);});
    $('[data-restored]').textContent=`${restored} of ${levels.length} restored`;
  }
  function init(index){
    serial++;level=index;rng=levels[level].seed;gathered=0;score=0;combo=0;shuffles=1;best=0;particles.replaceChildren();moves=levels[level].moves;selected=-1;focus=0;busy=false;finished=false;won=false;
    freshBoard();renderBoard();update();say(level===0?'Tap one flower, then an adjacent flower. Match three in a row or column.':'A fresh bouquet awaits. Check the current order, then match flowers.');
  }
  function finish(){
    if(gathered>=levels[level].goal){finished=true;won=true;restored=Math.max(restored,level+1);say(level===levels.length-1?'Garden in full bloom! You completed all six web puzzles.':`Bouquet complete! ${levels[level].reward} unlocked. Continue to the next puzzle.`);root.classList.add('pd-celebrate');}
    else if(moves<=0){finished=true;won=false;say('No moves left. Try this puzzle again — your restored garden stays unlocked.');}
    update();renderBoard();
  }
  function bloomBurst(clear){
    particles.replaceChildren();const bounds=grid.getBoundingClientRect(),host=particles.getBoundingClientRect();
    [...clear].slice(0,12).forEach((i,k)=>{const r=$(`[data-tile="${i}"]`).getBoundingClientRect();const bit=document.createElement('i');bit.style.left=`${r.left-host.left+r.width/2}px`;bit.style.top=`${r.top-host.top+r.height/2}px`;bit.style.setProperty('--dx',`${(k%3-1)*28}px`);bit.style.setProperty('--dy',`${-24-k%4*8}px`);bit.style.setProperty('--petal',flowers[board[i].kind].light);particles.append(bit);});
    const id=serial;setTimeout(()=>{if(id===serial)particles.querySelectorAll('i').forEach(bit=>{if(bit.getAnimations().every(x=>x.playState==='finished'))bit.remove();});},500);
  }
  async function move(a,b){
    if(busy||finished||!adjacent(a,b))return;
    selected=-1;busy=true;combo=0;swap(a,b);renderBoard();update();animateSwap(a,b);
    let groups=runs();const runId=serial;
    if(!groups.length){await pause(155);if(runId!==serial)return;swap(a,b);busy=false;renderBoard();animateSwap(a,b);update();say('That swap makes no match. Choose another pair — no move was used.');return;}
    moves--;update();await pause(145);if(runId!==serial)return;
    let steps=0;
    while(groups.length&&steps<40){
      if(runId!==serial)return;
      steps++;combo=steps;best=Math.max(best,combo);
      const clear=new Set(groups.flat()),special=new Map();
      // A line of 4+ leaves one power bloom, unless it already contains a power bloom.
      for(const g of groups){if(g.length<4||g.some(i=>board[i].power))continue;const at=(steps===1&&g.includes(b))?b:(steps===1&&g.includes(a))?a:g[Math.floor(g.length/2)];special.set(at,{kind:board[at].kind,power:true});}
      // Matching a power bloom clears its row and column, including chained power blooms.
      const active=new Set();let again=true;
      while(again){again=false;for(const i of [...clear]){if(!board[i]?.power||active.has(i))continue;active.add(i);again=true;const r=Math.floor(i/N),c=i%N;for(let j=0;j<N;j++){clear.add(r*N+j);clear.add(j*N+c);}}}
      if(active.size)special.clear();
      const count=clear.size;const orderCount=[...clear].filter(i=>levels[level].target===undefined||board[i]?.kind===levels[level].target).length;gathered+=orderCount;score+=count*10*combo+active.size*50;
      if(!reduced())bloomBurst(clear);
      say(active.size?`Power bloom! ${count} flowers gathered.`:special.size?`Power bloom created! Match it to clear a row and column.`:combo>1?`Cascade ${combo} — ${count} more flowers gathered.`:`Lovely match! ${count} flowers gathered.`);
      if(levels[level].target!==undefined)say(`${orderCount} ${flowers[levels[level].target].name.toLowerCase()} blooms for the order. ${count} flowers cleared.`);renderBoard(clear);update();await pause(185);if(runId!==serial)return;
      clear.forEach(i=>board[i]=special.get(i)||null);
      const falling=new Set();
      for(let c=0;c<N;c++){let write=N-1;for(let r=N-1;r>=0;r--){const item=board[r*N+c];if(item){board[write*N+c]=item;if(write!==r)falling.add(write*N+c);write--;}}while(write>=0){board[write*N+c]=newFlower(random(levels[level].kinds));falling.add(write*N+c);write--;}}
      renderBoard(new Set(),falling);await pause(180);if(runId!==serial)return;groups=runs();
    }
    if(groups.length)freshBoard();
    busy=false;finish();
    if(!finished&&!legalMove()){freshBoard();renderBoard();say('New blooms! The board was refreshed because no matching swaps remained.');}
    update();
  }
  function choose(i){
    if(busy||finished)return;
    focus=i;root.classList.remove('pd-celebrate');
    if(selected===i){selected=-1;renderBoard();say('Selection cleared. Choose any flower.');return;}
    if(selected<0||!adjacent(selected,i)){selected=i;renderBoard();say(`${flowers[board[i].kind].name} selected. Choose a neighboring flower.`);return;}
    const from=selected;void move(from,i);
  }
  grid.addEventListener('click',e=>{const b=e.target.closest('[data-tile]');if(b)choose(Number(b.dataset.tile));});
  grid.addEventListener('keydown',e=>{const b=e.target.closest('[data-tile]');if(!b)return;const i=Number(b.dataset.tile);let next=i;
    if(e.key==='ArrowLeft'&&i%N>0)next--;else if(e.key==='ArrowRight'&&i%N<N-1)next++;else if(e.key==='ArrowUp'&&i>=N)next-=N;else if(e.key==='ArrowDown'&&i<SIZE-N)next+=N;else if(e.key==='Home')next=Math.floor(i/N)*N;else if(e.key==='End')next=Math.floor(i/N)*N+N-1;else if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();focus=next;renderBoard();$(`[data-tile="${next}"]`).focus({preventScroll:true});
  });
  hint.addEventListener('click',()=>{if(busy||finished)return;selected=-1;const pair=legalMove();if(pair){renderBoard(new Set(),new Set(),pair);const names=pair.map(i=>`${flowers[board[i].kind].name} (row ${Math.floor(i/N)+1}, column ${i%N+1})`);say(`Hint: swap ${names[0]} with ${names[1]}.`);}else{freshBoard();renderBoard();say('A fresh board is ready.');}});
  shuffle.addEventListener('click',()=>{if(busy||finished||!shuffles)return;shuffles--;selected=-1;freshBoard();renderBoard();update();say('Fresh flowers! Your order and remaining moves are unchanged.');});
  $$('[data-milestone]').forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.milestone)-1;if(busy||i>=restored)return;root.classList.remove('pd-celebrate');init(i);$('[data-tile="0"]').focus({preventScroll:true});}));
  restart.addEventListener('click',()=>{if(!busy){root.classList.remove('pd-celebrate');init(level);say('Puzzle restarted. Your unlocked garden rewards are retained.');}});
  advance.addEventListener('click',()=>{if(won&&level<levels.length-1){root.classList.remove('pd-celebrate');init(level+1);$('[data-tile="0"]').focus({preventScroll:true});}});
  replay.addEventListener('click',()=>{if(won&&level===levels.length-1){restored=0;root.classList.remove('pd-celebrate');init(0);$('[data-tile="0"]').focus({preventScroll:true});}});
  start.addEventListener('click',()=>{if(started)return;started=true;welcome.hidden=true;game.hidden=false;buildGrid();init(0);$('[data-tile="0"]').focus({preventScroll:true});});
  welcome.hidden=false;
})();
