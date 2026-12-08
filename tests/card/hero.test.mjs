import test from 'node:test';
import assert from 'node:assert/strict';
import {initHero} from '../../src/card/client/hero.js';
function fixture(){
  const raf=[],pending=[];let intersect;
  globalThis.requestAnimationFrame=fn=>raf.push(fn);
  globalThis.innerWidth=390;
  const doc=new EventTarget();doc.hidden=false;globalThis.document=doc;
  globalThis.IntersectionObserver=class {constructor(cb){intersect=cb;}observe(){}};
  const hero={dataset:{}};
  const control=new EventTarget();control.attrs={};control.setAttribute=(k,v)=>control.attrs[k]=v;
  const video=new EventTarget();video.paused=true;video.src='';
  video.getAttribute=()=>video.src||null;video.load=()=>{};
  video.play=()=>{video.paused=false;return new Promise((resolve,reject)=>pending.push({resolve,reject}));};
  video.pause=()=>{video.paused=true;};
  const motion=new EventTarget();motion.matches=false;
  const api=initHero({video,control,hero,sources:{videoMobile:'/mobile.mp4',videoDesktop:'/desktop.mp4'},motionQuery:motion,connection:{}});
  return {video,control,hero,doc,motion,api,pending,intersect(value){intersect([{isIntersecting:value}]);},raf(){while(raf.length)raf.shift()();},click(){control.dispatchEvent(new Event('click'));}};
}
test('a first visible entry attempts playback even when initial hero was offscreen',()=>{
 const f=fixture();f.intersect(false);f.raf();f.intersect(true);
 assert.equal(f.pending.length,1);
});
test('overlapping initial manual and automatic playback never stop the newer playback',async()=>{
 const f=fixture();f.click();f.raf();for(const p of f.pending)p.resolve();await Promise.resolve();await Promise.resolve();
 assert.equal(f.video.paused,false);assert.equal(f.hero.dataset.playback,'playing');
});
test('a user pause is preserved on scrolling out and back',async()=>{
 const f=fixture();f.raf();f.pending[0].resolve();await Promise.resolve();f.click();f.intersect(false);f.intersect(true);
 assert.equal(f.video.paused,true);assert.equal(f.pending.length,1);
});
test('a policy rejection does not create an automatic retry loop',async()=>{
 const f=fixture();f.raf();f.pending[0].reject(new Error('NotAllowedError'));await Promise.resolve();f.intersect(false);f.intersect(true);
 assert.equal(f.hero.dataset.playback,'blocked');assert.equal(f.pending.length,1);
});
test('switching to reduced motion restores the static poster',async()=>{
 const f=fixture();f.raf();f.pending[0].resolve();await Promise.resolve();f.motion.matches=true;f.motion.dispatchEvent(new Event('change'));
 assert.equal(f.video.paused,true);assert.equal(f.hero.dataset.playback,'poster');
});

