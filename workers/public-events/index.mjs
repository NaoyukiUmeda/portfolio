const PUBLIC_FIELDS = ['title','held_on','start_time','venue'];
const SQL = `SELECT title,held_on,start_time,venue
FROM social_events
WHERE workspace_id = ? AND status = 'scheduled' AND held_on >= ?
ORDER BY held_on ASC, COALESCE(start_time,'23:59') ASC, title ASC
LIMIT 100`;

function jstToday(now) {
  return new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}

function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00+09:00`);
  return Number.isFinite(parsed.getTime()) && jstToday(parsed) === date;
}

export function projectEvent(row, today) {
  if (!row || !validDate(row.held_on) || row.held_on < today) return null;
  const title = typeof row.title === 'string' ? row.title.trim().slice(0,200) : '';
  if (!title) return null;
  const time = typeof row.start_time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.start_time) ? row.start_time : null;
  const location = typeof row.venue === 'string' ? row.venue.trim().slice(0,200) : '';
  // 公開するフィールドだけを新しいオブジェクトへ写し、DBの行は返しません。
  return {title,date:row.held_on,time,location,status:'開催予定'};
}

export async function readUpcomingEvents(env, now = new Date()) {
  if (!env.EVENTS_DB || env.EVENT_WORKSPACE !== 'nao') throw new Error('unavailable');
  const today = jstToday(now);
  const result = await env.EVENTS_DB.prepare(SQL).bind(env.EVENT_WORKSPACE,today).all();
  if (result.success === false || !Array.isArray(result.results)) throw new Error('unavailable');
  return result.results.map(row=>projectEvent(row,today)).filter(Boolean);
}

function responseHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const allowed = new Set((env.ALLOWED_ORIGINS || '').split(',').map(s=>s.trim()).filter(Boolean));
  const headers = new Headers({
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff',
    'X-Robots-Tag':'noindex, nofollow',
    'Vary':'Origin',
  });
  if (origin && allowed.has(origin)) headers.set('Access-Control-Allow-Origin',origin);
  return headers;
}

export async function handleRequest(request, env, now = new Date()) {
  const headers = responseHeaders(request,env);
  const url = new URL(request.url);
  const send = (body,status=200)=>new Response(request.method==='HEAD'?null:JSON.stringify(body),{status,headers});
  if (url.pathname !== '/events') return send({error:'not_found'},404);
  if (request.method === 'OPTIONS') {
    if (!headers.has('Access-Control-Allow-Origin')) return send({error:'forbidden'},403);
    headers.set('Access-Control-Allow-Methods','GET, HEAD');
    return new Response(null,{status:204,headers});
  }
  if (!['GET','HEAD'].includes(request.method)) {
    headers.set('Allow','GET, HEAD, OPTIONS');
    return send({error:'method_not_allowed'},405);
  }
  // リクエストのクエリやヘッダーからworkspace・SQLを組み立てません。
  try {
    const events = await readUpcomingEvents(env,now);
    return send({events,updatedAt:now.toISOString(),timezone:'Asia/Tokyo'});
  } catch {
    return send({error:'events_unavailable'},503);
  }
}

export {PUBLIC_FIELDS, SQL};
export default {fetch(request,env){return handleRequest(request,env);}};
