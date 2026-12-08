export function initMotion({root,motionQuery}){
 if(motionQuery.matches||!('IntersectionObserver'in window))return;
 const elements=[...root.querySelectorAll('.reveal')];
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.dataset.state='visible';observer.unobserve(entry.target);}}},{threshold:.08,rootMargin:'0px 0px -20px 0px'});
 for(const el of elements){el.dataset.state=el.getBoundingClientRect().top<innerHeight?'visible':'pending';observer.observe(el);}
 document.documentElement.classList.add('js-motion');
 motionQuery.addEventListener('change',()=>{if(motionQuery.matches){observer.disconnect();for(const el of elements)el.dataset.state='visible';}});
}
