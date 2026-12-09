import test from 'node:test';
import assert from 'node:assert/strict';
import {initHeader} from '../../src/card/client/header.js';

function fixture({deepLink=false}={}) {
 const frames=new Map();let sequence=0;
 const win=new EventTarget();globalThis.window=win;
 globalThis.requestAnimationFrame=fn=>{frames.set(++sequence,fn);return sequence;};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 const header={offsetHeight:76,dataset:{surface:'hero'}};
 const hero={bottom:deepLink?-2000:800,getBoundingClientRect(){return {bottom:this.bottom};}};
 const regions=Object.fromEntries(['.intro','.creative','.off-duty','.contact'].map(k=>[k,{top:10000,bottom:11000,getBoundingClientRect(){return {top:this.top,bottom:this.bottom};}}]));
 if(deepLink){regions['.creative'].top=0;regions['.creative'].bottom=1000;}
 const root=new EventTarget();root.querySelector=k=>regions[k];
 const controller=initHeader({header,hero,root});
 return {header,hero,regions,win,frames,controller,flush(){const pending=[...frames.values()];frames.clear();pending.forEach(f=>f());},
  at(selector){hero.bottom=-1;for(const r of Object.values(regions)){r.top=10000;r.bottom=11000;}if(selector){regions[selector].top=0;regions[selector].bottom=1000;}win.dispatchEvent(new Event('scroll'));}};
}

test('header follows light, blue and dark backgrounds without keeping a white bar',()=>{
 const f=fixture();assert.equal(f.header.dataset.surface,'hero');
 for(const [selector,tone] of [['.intro','intro'],[null,'content'],['.creative','creative'],['.off-duty','dark'],['.contact','dark']]){
  f.at(selector);f.win.dispatchEvent(new Event('scroll'));assert.equal(f.frames.size,1);f.flush();assert.equal(f.header.dataset.surface,tone);
 }
 f.controller.destroy();
});

test('a direct section link gets the matching theme before scrolling',()=>{
 const f=fixture({deepLink:true});assert.equal(f.header.dataset.surface,'creative');
 f.at('.intro');f.controller.destroy();assert.equal(f.frames.size,0);
 f.win.dispatchEvent(new Event('scroll'));assert.equal(f.frames.size,0);
});
