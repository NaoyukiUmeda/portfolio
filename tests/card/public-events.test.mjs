import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {handleRequest,readUpcomingEvents,SQL} from '../../workers/public-events/index.mjs';

const origin='https://naoyuki-card-mock.naonet-dorahhe.workers.dev';
function environment(rows) {
  const calls=[];
  return {calls,EVENT_WORKSPACE:'nao',ALLOWED_ORIGINS:origin,EVENTS_DB:{prepare(sql){
    assert.equal(sql,SQL);
    return {bind(...args){calls.push(args);return {all:async()=>({success:true,results:rows})};}};
  }}};
}

test('public feed projects only approved fields and uses fixed workspace/JST day',async()=>{
  const env=environment([{id:'private-id',workspace_id:'nao',title:'実験室飲み会',held_on:'2026-12-27',start_time:'18:00',venue:'LINK（新宿）',address:'private address',notes:'private note',guest_names:['private person'],paid_yen:1000}]);
  const response=await handleRequest(new Request('https://example.test/events?workspace=other',{headers:{Origin:origin}}),env,new Date('2026-12-09T15:30:00Z'));
  assert.equal(response.status,200);
  const body=await response.json();
  assert.deepEqual(body.events,[{title:'実験室飲み会',date:'2026-12-27',time:'18:00',location:'LINK（新宿）',status:'開催予定'}]);
  assert.deepEqual(env.calls,[['nao','2026-12-10']]);
  assert.equal(response.headers.get('access-control-allow-origin'),origin);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.ok(!JSON.stringify(body).includes('private'));
  assert.match(SQL,/status = 'scheduled'/);
  assert.doesNotMatch(SQL,/SELECT \*|social_event_guests|people|outreach_meetings/i);
});

test('date/venue/time changes and cancellation are read on the next request',async()=>{
  let rows=[{title:'イベント',held_on:'2026-12-27',start_time:'18:00',venue:'会場A'}];
  const env=environment([]);
  env.EVENTS_DB.prepare=()=>({bind:()=>({all:async()=>({success:true,results:rows})})});
  assert.equal((await readUpcomingEvents(env,new Date('2026-12-10T00:00:00Z')))[0].location,'会場A');
  rows=[{title:'変更後',held_on:'2026-12-28',start_time:'19:00',venue:'会場B'}];
  assert.deepEqual((await readUpcomingEvents(env,new Date('2026-12-10T00:00:00Z')))[0],{title:'変更後',date:'2026-12-28',time:'19:00',location:'会場B',status:'開催予定'});
  rows=[];
  assert.deepEqual(await readUpcomingEvents(env),[]);
});

test('past/invalid dates are excluded; unknown times are not invented',async()=>{
  const env=environment([{title:'過去',held_on:'2026-12-09'},{title:'不正',held_on:'2026-02-30'},{title:'未定',held_on:'2026-12-27',start_time:null,venue:null}]);
  assert.deepEqual(await readUpcomingEvents(env,new Date('2026-12-10T00:00:00Z')),[{title:'未定',date:'2026-12-27',time:null,location:'',status:'開催予定'}]);
});

test('write requests, alternate paths and unapproved CORS origins are rejected',async()=>{
  const env=environment([]);
  assert.equal((await handleRequest(new Request('https://example.test/events',{method:'POST'}),env)).status,405);
  assert.equal((await handleRequest(new Request('https://example.test/people'),env)).status,404);
  assert.equal((await handleRequest(new Request('https://example.test/events',{method:'OPTIONS',headers:{Origin:'https://other.test'}}),env)).status,403);
  assert.equal(env.calls.length,0);
});

test('database failures do not expose SQL, credentials or database errors',async()=>{
  const env=environment([]);env.EVENTS_DB.prepare=()=>{throw new Error('private SQL failure');};
  const r=await handleRequest(new Request('https://example.test/events'),env);
  assert.equal(r.status,503);
  assert.deepEqual(await r.json(),{error:'events_unavailable'});
  assert.equal((await handleRequest(new Request('https://example.test/events'),{...env,EVENT_WORKSPACE:'other'})).status,503);
});

test('Cloudflare execution context is not used as the request date',async()=>{
  const response=await worker.fetch(new Request('https://example.test/events'),environment([]),{waitUntil(){}});
  assert.equal(response.status,200);
  assert.deepEqual((await response.json()).events,[]);
});
