import test from 'node:test';
import assert from 'node:assert/strict';
import {refreshUpcomingEvents,createEventRow,initEvents} from '../../src/card/client/events.js';

test('events remain visible through their JST calendar day and disappear afterwards', () => {
  const row = {dataset:{eventUntil:'2026-12-27T23:59:59+09:00'},hidden:false};
  const empty = {hidden:true};
  const root = {querySelectorAll:()=>[row],querySelector:()=>empty};
  refreshUpcomingEvents(root, Date.parse('2026-12-27T22:00:00+09:00'));
  assert.equal(row.hidden, false);
  assert.equal(empty.hidden, true);
  refreshUpcomingEvents(root, Date.parse('2026-12-28T00:00:00+09:00'));
  assert.equal(row.hidden, true);
  assert.equal(empty.hidden, false);
});

test('invalid dates do not leave an unverified event on the public list', () => {
  const row = {dataset:{eventUntil:'not-a-date'},hidden:false};
  const empty = {hidden:true};
  refreshUpcomingEvents({querySelectorAll:()=>[row],querySelector:()=>empty});
  assert.equal(row.hidden, true);
  assert.equal(empty.hidden, false);
});

function fixture() {
  const list={children:[],replaceChildren(...rows){this.children=rows;}};
  const empty={hidden:true};
  const status={textContent:''};
  const section={dataset:{eventsFeed:'https://example.test/events',eventsContact:'https://line.me/ti/p/example'},
    querySelector(selector){return selector==='.upcoming-list'?list:selector==='[data-events-empty]'?empty:status;},
    querySelectorAll(){return list.children;}};
  const doc=new EventTarget();doc.hidden=false;
  doc.createElement=tag=>({tag,dataset:{},children:[],append(...nodes){this.children.push(...nodes);}});
  return {list,empty,status,section,doc,win:new EventTarget(),root:{querySelector:()=>section}};
}

test('event titles remain text and impossible dates are rejected',()=>{
  const f=fixture();
  const row=createEventRow(f.doc,{title:'<img src=x onerror=alert(1)>',date:'2099-12-27',time:'18:00',location:'Venue'},'https://line.me/ti/p/example');
  assert.equal(row.children[1].children[1].textContent,'<img src=x onerror=alert(1)>');
  assert.equal(row.children[2].href,'https://line.me/ti/p/example');
  assert.equal(createEventRow(f.doc,{title:'Invalid',date:'2099-02-30'},''),null);
});

test('polling reflects edits, removes cancelled events, clears failures and recovers on return',async()=>{
  const f=fixture();let calls=0;let fail=false;
  let events=[{title:'Before',date:'2099-12-27',time:'18:00',location:'Venue A'}];
  const client=initEvents(f.root,{document:f.doc,window:f.win,intervalMs:5,fetcher:async(url,options)=>{
    calls++;assert.equal(url,'https://example.test/events');assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');
    if(fail)throw Error('offline');
    return {ok:true,json:async()=>({events})};
  }});
  const until=async(predicate)=>{for(let i=0;i<100&&!predicate();i++)await new Promise(r=>setTimeout(r,2));assert.ok(predicate());};
  try {
    await until(()=>f.section.dataset.eventsState==='ready');
    assert.equal(f.list.children[0].children[1].children[1].textContent,'Before');
    events=[{title:'After',date:'2099-12-28',time:'19:00',location:'Venue B'}];
    await until(()=>f.list.children[0]?.children[1].children[1].textContent==='After');
    events=[];
    await until(()=>f.list.children.length===0&&!f.empty.hidden);
    fail=true;
    await until(()=>f.section.dataset.eventsState==='error');
    assert.equal(f.list.children.length,0);assert.equal(f.empty.hidden,true);assert.ok(f.status.textContent);
    f.doc.hidden=true;f.doc.dispatchEvent(new Event('visibilitychange'));
    const paused=calls;await new Promise(r=>setTimeout(r,12));assert.equal(calls,paused);
    fail=false;f.doc.hidden=false;f.doc.dispatchEvent(new Event('visibilitychange'));
    await until(()=>f.section.dataset.eventsState==='ready');
  } finally {client.destroy();}
});
