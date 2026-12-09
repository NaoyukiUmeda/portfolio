export function initHeader({header,hero,root=document}) {
  const surfaces=[['.intro','intro'],['.creative','creative'],['.off-duty','dark'],['.contact','dark']]
    .map(([selector,tone])=>({element:root.querySelector(selector),tone})).filter(x=>x.element);
  let frame=0,observer=null;
  const sync=()=>{
    frame=0;
    // ヘッダー直下の背景に合わせて、文字色と背景色を一緒に切り替えます。
    const probe=header.offsetHeight;
    const heroBottom=hero.getBoundingClientRect().bottom;
    const regions=surfaces.map(x=>({...x,rect:x.element.getBoundingClientRect()}));
    const surface=heroBottom>probe?'hero':regions.find(x=>x.rect.top<=probe&&x.rect.bottom>probe)?.tone||'content';
    if(header.dataset.surface!==surface)header.dataset.surface=surface;
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync);};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  root.addEventListener('toggle',schedule,true);
  if('ResizeObserver' in window&&root.body){observer=new ResizeObserver(schedule);observer.observe(root.body);}
  root.fonts?.ready.then(schedule);
  sync();
  return {destroy(){cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);root.removeEventListener('toggle',schedule,true);}};
}
