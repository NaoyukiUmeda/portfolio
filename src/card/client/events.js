export function refreshUpcomingEvents(root, now = Date.now()) {
  let visible = 0;
  for (const row of root.querySelectorAll('[data-event-until]')) {
    const until = Date.parse(row.dataset.eventUntil);
    row.hidden = !Number.isFinite(until) || until < now;
    if (!row.hidden) visible++;
  }
  const empty = root.querySelector('[data-events-empty]');
  if (empty) empty.hidden = visible > 0;
}

function element(document,tag,className,text) {
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}

export function createEventRow(document,event,lineUrl) {
  if(typeof event?.title!=='string'||!event.title.trim()||typeof event.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(event.date))return null;
  const day=new Date(`${event.date}T00:00:00+09:00`);
  if(!Number.isFinite(day.getTime())||new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(day)!==event.date)return null;
  const time=typeof event.time==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(event.time)?event.time:null;
  const row=element(document,'article','upcoming-row');
  row.dataset.eventUntil=`${event.date}T23:59:59+09:00`;
  const date=element(document,'div','upcoming-date');
  date.append(element(document,'span','',`${event.date.slice(5,7)} / ${event.date.slice(8)}`));
  const weekday=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',weekday:'short'}).format(day);
  date.append(element(document,'small','',`${event.date.slice(0,4)} · ${weekday} · ${time||'時間未定'}`));
  const content=element(document,'div','upcoming-content');
  content.append(element(document,'span','upcoming-status','開催予定'),element(document,'h3','',event.title.slice(0,200)),element(document,'p','',typeof event.location==='string'&&event.location?event.location.slice(0,200):'会場はお問い合わせください'));
  const link=element(document,'a','text-link','詳細をLINEで聞く ↗');
  link.href=lineUrl;link.target='_blank';link.rel='noopener noreferrer';
  row.append(date,content,link);
  return row;
}

export function initEvents(root,{fetcher=fetch,intervalMs=60000,document:doc=document,window:win=window}={}) {
  const section=root.querySelector('[data-events-feed]');
  if(!section){refreshUpcomingEvents(root);return {destroy(){}};}
  const feed=section.dataset.eventsFeed;
  const lineUrl=section.dataset.eventsContact;
  const list=section.querySelector('.upcoming-list');
  const empty=section.querySelector('[data-events-empty]');
  const status=section.querySelector('[data-events-status]');
  let timer=null,busy=false,stopped=false,controller=null;
  const sync=async()=>{
    if(stopped||busy||doc.hidden)return;
    busy=true;controller=new AbortController();
    const timeout=setTimeout(()=>controller?.abort(),10000);
    try {
      const response=await fetcher(feed,{credentials:'omit',cache:'no-store',signal:controller.signal,headers:{Accept:'application/json'}});
      if(!response.ok)throw Error('unavailable');
      const body=await response.json();
      if(!Array.isArray(body.events)||body.events.length>100)throw Error('invalid');
      const rows=body.events.map(item=>createEventRow(doc,item,lineUrl)).filter(Boolean);
      if(stopped)return;
      list.replaceChildren(...rows);
      refreshUpcomingEvents(section);
      status.textContent='';
      section.dataset.eventsState='ready';
    } catch {
      if(stopped)return;
      // 取得失敗時は中止・変更前の予定を表示し続けません。
      list.replaceChildren();empty.hidden=true;
      status.textContent='開催予定を取得できませんでした。最新の案内はLINEでお問い合わせください。';
      section.dataset.eventsState='error';
    } finally {
      clearTimeout(timeout);busy=false;controller=null;
      if(!stopped&&!doc.hidden)timer=setTimeout(sync,intervalMs);
    }
  };
  const refresh=()=>{clearTimeout(timer);timer=null;if(!doc.hidden)sync();};
  const changed=()=>{if(doc.hidden){clearTimeout(timer);timer=null;}else refresh();};
  doc.addEventListener('visibilitychange',changed);
  win.addEventListener('online',refresh);
  sync();
  return {destroy(){stopped=true;clearTimeout(timer);controller?.abort();doc.removeEventListener('visibilitychange',changed);win.removeEventListener('online',refresh);}};
}
