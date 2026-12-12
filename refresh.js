(()=>{
 const each=(selector,fn)=>document.querySelectorAll(selector).forEach(fn);
 each('.extra [data-switch]',button=>button.onclick=()=>{
   const page=button.closest('.extra'), type=button.dataset.switch;
   page.querySelectorAll('[data-switch]').forEach(b=>b.setAttribute('aria-pressed',b===button));
   page.querySelectorAll('[data-pane="'+type+'"]').forEach(p=>p.hidden=p.dataset.choice!==button.dataset.choice);
   pauseAll();
 });
 each('.m-cta[data-mobile-go="schedule"]',button=>button.addEventListener('click',()=>{
   const choice=button.closest('[data-choice]').dataset.choice;
   document.querySelector('#mobile-site [data-switch="schedule"][data-choice="'+choice+'"]').click();
 }));
 each('.results',box=>{
   const display=box.querySelector('aside');
   box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
     box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',b===x));
     display.querySelector('strong').textContent=b.dataset.score;
     display.querySelector('span').textContent=b.textContent;
     if(!matchMedia('(prefers-reduced-motion:reduce)').matches) display.animate([{opacity:.45,transform:'translateX(-5px)'},{opacity:1,transform:'none'}],{duration:240});
   });
 });
 each('.journal',box=>{
   const track=box.querySelector('.sheets'),count=track.children.length;
   const index=()=>Math.round(track.scrollLeft/(track.clientWidth||1));
   track.onscroll=()=>box.querySelector('output').value=String(Math.min(count,Math.max(1,index()+1))).padStart(2,'0')+' / '+count;
   const step=delta=>track.scrollTo({left:((index()+delta+count)%count)*track.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
   box.querySelectorAll('.turn button').forEach((b,i)=>b.onclick=()=>step(i?1:-1));
   track.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
 });
 const viewer=document.getElementById('lightbox'),photo=viewer.querySelector('img');
 each('img:not(dialog img)',img=>{
   if(!img.closest('button,a,[aria-hidden=true]')){
     img.tabIndex=0;
     img.setAttribute('role','button');
     img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}};
   }
 });
 document.addEventListener('click',e=>{
   if(viewer.open){viewer.close();return}
   const img=e.target.closest('img')||e.target.closest('button[data-gallery],.sheets button,.clippings button')?.querySelector('img');
   if(!img||img.closest('a'))return;
   const source=img.dataset.lazySrc||img.getAttribute('src');
   if(!source)return;
   pauseAll();
   photo.onerror=()=>{photo.onerror=null;photo.src=source};
   photo.src=source.replace('/thumbs/','/');
   viewer.showModal();
 });
 viewer.onclose=()=>{photo.onerror=null;photo.removeAttribute('src')};
})();
(()=>{
 const compact=matchMedia('(max-width:767px)');
 document.querySelectorAll('.clippings').forEach(grid=>{
   const cards=[...grid.children];
   function arrange(){
     const columns=Array.from({length:compact.matches?2:3},()=>document.createElement('div'));
     const heights=compact.matches?[.23,0]:[.33,0,.2];
     cards.forEach((card,i)=>{
       const j=i<columns.length?i:heights.indexOf(Math.min(...heights));
       const img=card.querySelector('img');
       heights[j]+=Number(img.getAttribute('height'))/Number(img.getAttribute('width'))+.06;
       columns[j].append(card);
     });
     grid.replaceChildren(...columns);
   }
   compact.addEventListener('change',arrange);
   arrange();
 });
})();
(()=>{
 document.querySelectorAll('.results').forEach(box=>box.addEventListener('click',e=>{
   if(e.target.closest('button'))box.classList.add('explored');
 }));
 if(!('IntersectionObserver' in window))return;
 const targets=[
   '.listen>section:not(.ls-hero)',
   ':is(.m-junior-course,.m-ielts-course)>:not(.listen)',
   ':is(#junior,#ielts)>.grid>:not(.listen)',
   '[data-pane=schedule]>.card',
   ':is(#signup,[data-mobile-panel=signup])>:is(.ticket,.m-switch,details)',
   '[data-pane=fees]>.card'
 ].join(',');
 const blocks=[...document.querySelectorAll(targets)];
 const io=new IntersectionObserver(entries=>{
   const ready=entries.filter(e=>e.isIntersecting&&e.target.getClientRects().length)
      .sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
   let prior=null,delay=0;
   for(const {target} of ready){
     if(!target.classList.contains('turn-wait'))continue;
     const owner=target.closest('.page,.m-panel');
     if(owner!==prior){prior=owner;delay=0}
     const hero=owner.querySelector('.ls-hero');
     if(hero&&target.matches('.ls-goals')){
       const copy=target.previousElementSibling?.querySelector('.ls-copy');
       const moving=copy?.getAnimations?.().find(a=>a.animationName==='course-enter');
       if(moving)delay=Math.max(0,600-moving.currentTime);
     }
     target.style.setProperty('--turn-delay',delay+'ms');
     target.classList.replace('turn-wait','turn-show');
     io.unobserve(target);
     delay+=220;
   }
 },{rootMargin:'0px 0px -4% 0px'});
 function prepare(el){
   io.unobserve(el);
   el.classList.remove('turn-show');
   el.classList.add('turn-wait');
   io.observe(el);
 }
 blocks.forEach(prepare);
 const reset=new MutationObserver(changes=>{
   for(const {target} of changes){
     if(target.hidden||target.matches('.page:not(.active)')){
       blocks.filter(el=>target.contains(el)).forEach(prepare);
     }
   }
 });
 document.querySelectorAll('.page,.m-panel,[data-pane]').forEach(el=>
   reset.observe(el,{attributes:true,attributeFilter:el.matches('.page')?['class']:['hidden']}));
})();
