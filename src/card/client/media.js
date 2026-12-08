export function initMedia({dialog,root,heroController}){
  const area=dialog.querySelector('.dialog-media'),title=dialog.querySelector('#dialog-title'),caption=dialog.querySelector('.dialog-caption');
  let origin=null;
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-card-media]');if(!button)return;
    origin=button;title.textContent=button.dataset.mediaTitle;caption.textContent=button.dataset.mediaKind==='video'?'映像作品 / YouTube':'写真・Web制作の実績';
    area.replaceChildren();
    if(button.dataset.mediaKind==='video'){
      const id=button.dataset.mediaSrc;if(!/^[\w-]{6,20}$/.test(id))return;
      const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';iframe.title=button.dataset.mediaTitle;iframe.allow='autoplay; encrypted-media; picture-in-picture';iframe.allowFullscreen=true;area.append(iframe);
    }else{
      const img=document.createElement('img');img.src=button.dataset.mediaSrc;img.alt=button.dataset.mediaTitle;area.append(img);
    }
    heroController.pauseForOverlay();dialog.showModal();document.body.style.overflow='hidden';dialog.querySelector('.dialog-close').focus();
  });
  dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{area.replaceChildren();document.body.style.overflow='';origin?.focus({preventScroll:true});heroController.resumeAfterOverlay();});
}
