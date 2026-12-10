import {clamp, range, sceneProgress, introProgress} from './scroll-values.js';

// スクロールの読み取りをまとめ、描画はフレームごとに一度だけ行います。
export function initMotion({root,motionQuery}) {
  const html=document.documentElement;
  const hero=root.querySelector('.hero'),intro=root.querySelector('.intro'),header=root.querySelector('.site-header');
  const scenes=[...root.querySelectorAll('.feature-visual,.creative-gallery,.wellness-image,.about-photo,.meet-photo,.origin-visual,.idea-card,.contact')];
  const elements=[...root.querySelectorAll('.reveal')];
  let frame=0,observer=null,resizeObserver=null,enabled=false;

  // 見出しの読み上げは一つに保ち、表示用の文字だけに時間差を付けます。
  for(const title of root.querySelectorAll('.section-title,.contact-title,.meet-title,.build-title')) {
    const lines=title.innerHTML.split(/<br\s*\/?\s*>/i).map(line=>{
      const probe=document.createElement('span');probe.innerHTML=line;return probe.textContent;
    });
    title.setAttribute('aria-label',lines.join(' '));
    title.replaceChildren(...lines.map(line=>{
      const mask=document.createElement('span');mask.className='motion-mask';mask.setAttribute('aria-hidden','true');
      [...line].forEach((letter,index)=>{
        const span=document.createElement('span');span.className='motion-letter';span.textContent=letter===' '?'\u00a0':letter;
        span.style.setProperty('--letter-index',index);mask.append(span);
      });
      return mask;
    }));
  }
  for(const selector of ['.creative-gallery > *','.interest-tag','.creative-row','.hobby-card']) {
    root.querySelectorAll(selector).forEach((el,index)=>el.style.setProperty('--item-index',index));
  }
  const progress=document.createElement('span');progress.className='reading-progress';progress.setAttribute('aria-hidden','true');header?.append(progress);
  const set=(el,name,value)=>el?.style.setProperty(name,String(value));
  const draw=()=>{
    frame=0;if(!enabled)return;
    const viewport=innerHeight,headerHeight=header?.getBoundingClientRect().height||76;
    const heroRect=hero?.getBoundingClientRect(),introRect=intro?.getBoundingClientRect();
    const measured=scenes.map(el=>({el,rect:el.getBoundingClientRect()}));
    const extent=document.documentElement.scrollHeight-viewport;
    const pageProgress=extent>0?clamp(scrollY/extent):0;
    // この行以降ではレイアウト値を読み取らず、CSS変数だけを更新します。
    set(header,'--reading-progress',pageProgress);
    if(heroRect){
      const p=clamp(-heroRect.top/Math.max(heroRect.height,1));
      set(hero,'--hero-scale',1-p*.07);set(hero,'--hero-radius',`${p*40}px`);
      set(hero,'--hero-media-y',`${p*16}%`);set(hero,'--hero-text-y',`${p*-95}px`);
      set(hero,'--hero-text-opacity',1-range(p,.05,.65));
    }
    if(introRect){
      const p=introProgress(introRect,viewport,headerHeight);
      for(let i=0;i<3;i++){
        const ink=range(p,i*.22,.48+i*.22);
        set(intro,`--ink-${i}`,`${ink*100}%`);set(intro,`--row-${i}`,ink);
      }
      set(intro,'--intro-line',range(p,.05,.95));
    }
    for(const {el,rect} of measured){
      // マスクで面積が0になる画像は、クリップ前の矩形で表示開始を判断します。
      if(el.dataset.state==='pending'&&el.classList.contains('image-reveal')&&rect.top<viewport*.92&&rect.bottom>0){
        el.dataset.state='visible';observer?.unobserve(el);
      }
      const inView=rect.bottom>0&&rect.top<viewport;el.classList.toggle('motion-in-view',inView);
      if(!inView)continue;
      const p=sceneProgress(rect,viewport);set(el,'--scene-progress',p);set(el,'--image-y',`${(p-.5)*-10}%`);
      if(el.matches('.feature-visual')){
        set(el,'--device-y',`${(1-range(p,.04,.65))*28+3}%`);
        set(el,'--device-rotate',`${15-range(p,.08,.75)*19}deg`);
        set(el,'--device-tilt',`${(1-range(p,.08,.65))*16}deg`);
        set(el,'--stage-y',`${(p-.35)*-35}px`);set(el,'--ring-rotate',`${-32+p*28}deg`);
      }
      if(el.matches('.contact'))set(el,'--contact-glow',range(p,0,.7));
    }
  };
  const schedule=()=>{if(enabled&&!frame)frame=requestAnimationFrame(draw);};
  const stop=()=>{
    enabled=false;cancelAnimationFrame(frame);frame=0;observer?.disconnect();resizeObserver?.disconnect();
    window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);root.removeEventListener('toggle',schedule,true);
    html.classList.remove('js-motion','js-scroll-motion');for(const el of elements)el.dataset.state='visible';
  };
  const start=()=>{
    if(enabled||motionQuery.matches||!('IntersectionObserver' in window))return;
    enabled=true;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){entry.target.dataset.state='visible';observer.unobserve(entry.target);}
    },{threshold:.06,rootMargin:'0px 0px -5% 0px'});
    for(const el of elements){el.dataset.state=el.getBoundingClientRect().top<innerHeight*.94?'visible':'pending';observer.observe(el);}
    html.classList.add('js-motion','js-scroll-motion');
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});root.addEventListener('toggle',schedule,true);
    if('ResizeObserver' in window){resizeObserver=new ResizeObserver(schedule);resizeObserver.observe(document.body);}
    schedule();
  };
  motionQuery.addEventListener('change',()=>motionQuery.matches?stop():start());document.fonts?.ready.then(schedule);start();
  return {destroy:stop};
}
