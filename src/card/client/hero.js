const playIcon='<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="m4 2 10 6-10 6z"/></svg>';
const pauseIcon='<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>';
export function initHero({video,control,hero,sources,motionQuery,connection}){
  let pausedByUser=false,overlayOpen=false,visible=true,started=false,requestId=0;
  let wanted=false,pending=false,autoBlocked=false,failed=false;
  const label=(playing)=>{control.innerHTML=playing?pauseIcon:playIcon;control.setAttribute('aria-label',playing?'動画を停止':'動画を再生');control.title=playing?'動画を停止':'動画を再生';};
  const eligible=()=>visible&&!document.hidden&&!overlayOpen&&!pausedByUser;
  const attach=()=>{if(!video.getAttribute('src')){video.src=innerWidth<768?sources.videoMobile:sources.videoDesktop;video.muted=true;video.load();}};
  const play=async(manual=false)=>{
    if(!eligible()||(!manual&&(motionQuery.matches||connection?.saveData||autoBlocked||failed)))return;
    if(pending&&wanted)return;
    if(manual){autoBlocked=false;failed=false;}
    const id=++requestId;wanted=true;pending=true;attach();hero.dataset.playback='loading';
    try{
      await video.play();
      if(id!==requestId){if(!wanted)video.pause();return;}
      pending=false;
      if(!wanted||!eligible()){video.pause();return;}
      started=true;hero.dataset.playback='playing';label(true);
    }catch{
      if(id===requestId){pending=false;wanted=false;autoBlocked=true;hero.dataset.playback='blocked';label(false);}
    }
  };
  const pause=()=>{requestId++;wanted=false;pending=false;video.pause();if(started)hero.dataset.playback='paused';label(false);};
  control.addEventListener('click',()=>{if(!video.paused){pausedByUser=true;pause();}else{pausedByUser=false;play(true);}});
  video.addEventListener('error',()=>{failed=true;pause();hero.dataset.playback='error';});
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)pause();else if(eligible())play();},{threshold:0});
  observer.observe(hero);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(eligible())play();});
  motionQuery.addEventListener('change',()=>{if(motionQuery.matches){pause();hero.dataset.playback='poster';}});
  requestAnimationFrame(()=>requestAnimationFrame(()=>play()));
  return {pauseForOverlay(){overlayOpen=true;pause();},resumeAfterOverlay(){overlayOpen=false;if(started&&eligible())play();}};
}
