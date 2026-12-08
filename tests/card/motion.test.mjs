import test from 'node:test';
import assert from 'node:assert/strict';
import {initMotion} from '../../src/card/client/motion.js';

function fixture() {
 const classes=new Set(),frames=new Map();let sequence=0,unobserved=0;
 const styles=new Map();
 const scene={dataset:{},style:{setProperty:(k,v)=>styles.set(k,v)},top:1000,
  getBoundingClientRect(){return {top:this.top,bottom:this.top+300,height:300};},
  classList:{contains:k=>k==='image-reveal',toggle(){}},matches:s=>s==='.feature-visual'};
 const doc=new EventTarget();
 doc.documentElement={classList:{add:(...xs)=>xs.forEach(x=>classes.add(x)),remove:(...xs)=>xs.forEach(x=>classes.delete(x))},scrollHeight:3000};
 doc.createElement=()=>({className:'',setAttribute(){}});
 doc.querySelector=()=>null;
 doc.querySelectorAll=selector=>selector==='.reveal'||selector.startsWith('.feature-visual')?[scene]:[];
 const win=new EventTarget();win.IntersectionObserver=class{};
 globalThis.window=win;globalThis.document=doc;globalThis.innerHeight=800;globalThis.scrollY=0;
 globalThis.IntersectionObserver=class {observe(){}unobserve(){unobserved++;}disconnect(){}};
 globalThis.requestAnimationFrame=fn=>{frames.set(++sequence,fn);return sequence;};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 const motionQuery=new EventTarget();motionQuery.matches=false;
 const controller=initMotion({root:doc,motionQuery});
 return {scene,styles,classes,frames,win,motionQuery,controller,get unobserved(){return unobserved;},
  flush(){const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn());}};
}

test('a fully clipped image reveals on entering even without an intersection callback',()=>{
 const f=fixture();f.flush();assert.equal(f.scene.dataset.state,'pending');
 f.scene.top=200;f.win.dispatchEvent(new Event('scroll'));f.flush();
 assert.equal(f.scene.dataset.state,'visible');assert.equal(f.unobserved,1);
 assert.ok(Number.isFinite(Number(f.styles.get('--scene-progress'))));f.controller.destroy();
});

test('reduced motion cancels a queued frame and restores all content immediately',()=>{
 const f=fixture();assert.equal(f.frames.size,1);
 f.motionQuery.matches=true;f.motionQuery.dispatchEvent(new Event('change'));
 assert.equal(f.frames.size,0);assert.equal(f.classes.size,0);assert.equal(f.scene.dataset.state,'visible');
 f.win.dispatchEvent(new Event('scroll'));assert.equal(f.frames.size,0);
});
