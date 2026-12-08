export function initHeader({header,hero}){
  const sync=()=>{header.dataset.surface=hero.getBoundingClientRect().bottom>header.offsetHeight?'hero':'content';};
  let pending=false;
  const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{sync();pending=false;});}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);sync();
}
