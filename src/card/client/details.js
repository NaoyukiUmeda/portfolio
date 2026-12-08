export function initDetails({root,motionQuery}){
  for(const element of root.querySelectorAll('[data-card-details]')){
    const summary=element.querySelector('summary');let animation=null,wantOpen=element.open;
    summary.addEventListener('click',event=>{
      if(motionQuery.matches){wantOpen=!element.open;return;}
      event.preventDefault();wantOpen=animation?!wantOpen:!element.open;
      const start=element.getBoundingClientRect().height;
      if(animation){animation.cancel();animation=null;}
      element.open=true;element.style.height='';element.style.overflow='hidden';
      const end=wantOpen?element.getBoundingClientRect().height:summary.getBoundingClientRect().height;
      animation=element.animate({height:[start+'px',end+'px']},{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
      animation.onfinish=()=>{element.open=wantOpen;element.style.height='';element.style.overflow='';animation=null;};
    });
  }
  function revealHash(){
    const id=decodeURIComponent(location.hash.slice(1));if(!id)return;
    const target=document.getElementById(id);if(!target)return;
    const details=target.closest('details');if(details)details.open=true;
    requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant',block:'start'}));
  }
  addEventListener('hashchange',revealHash);if(location.hash)setTimeout(revealHash,50);
}
