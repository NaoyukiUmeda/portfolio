import {initEvents} from './events.js';
import {initHeader} from './header.js';
import {initHero} from './hero.js';
import {initDetails} from './details.js';
import {initMedia} from './media.js';
import {initMotion} from './motion.js';
import {initHobbies} from './hobbies.js';
const hero=document.querySelector('.hero'),motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
initHeader({header:document.querySelector('#card-header'),hero});
const heroController=initHero({video:document.querySelector('#hero-video'),control:document.querySelector('.hero-control'),hero,sources:JSON.parse(hero.dataset.hero),motionQuery,connection:navigator.connection});
initDetails({root:document,motionQuery});
initMedia({dialog:document.querySelector('#card-media-dialog'),root:document,heroController});
initMotion({root:document,motionQuery});
initHobbies({root:document,motionQuery});
let toastTimer;
document.addEventListener('click',e=>{const trigger=e.target.closest('[data-toast]');if(!trigger)return;const toast=document.querySelector('.toast');toast.textContent=trigger.dataset.toast;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),3000);});

initEvents(document);
