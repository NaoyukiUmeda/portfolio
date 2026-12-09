export function initHobbies({root,motionQuery}) {
 const rail=root.querySelector('#hobby-rail');if(!rail)return;
 const prev=root.querySelector('[data-hobby-prev]'),next=root.querySelector('[data-hobby-next]'),count=root.querySelector('[data-hobby-current]');
 const cards=[...rail.querySelectorAll('.hobby-card')];
 let frame=0;
 const update=()=>{
  frame=0;
  const max=rail.scrollWidth-rail.clientWidth;
  const step=(cards[1]?.offsetLeft||0)-(cards[0]?.offsetLeft||0);
  const index=step>0?Math.round(rail.scrollLeft/step):0;
  count.textContent=String(Math.min(cards.length,index+1)).padStart(2,'0');
  prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft>=max-2;
  rail.closest('.off-duty').classList.toggle('hobbies-fit',max<2);
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 const move=direction=>{
  const step=(cards[1]?.offsetLeft||0)-(cards[0]?.offsetLeft||0);
  rail.scrollBy({left:direction*step,behavior:motionQuery.matches?'instant':'smooth'});
 };
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 rail.addEventListener('keydown',event=>{
  if(event.target!==rail||!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();move(event.key==='ArrowRight'?1:-1);
 });
 rail.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(rail);
 update();
}
