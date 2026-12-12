export function renderDevelopment(c,e) {
 const d=c.development;
 if(!d) return '';
 return `<section class="section-wrap service build-service" id="development"><div class="service-heading reveal"><div><p class="section-label">Creative engineering</p><h2 class="build-title display">BUILD &<br>CREATE.</h2><p class="section-jp">${e(d.summary)}</p></div><span class="pill">Web・アプリ開発</span></div><p class="build-lead reveal">${e(d.description)}</p><div class="build-grid">${d.offerings.map((o,i)=>`<article class="build-card reveal"><span class="build-number">0${i+1}</span><h3>${e(o.title)}</h3><p>${e(o.description)}</p></article>`).join('')}</div>${renderEngagements(c,e)}<div class="service-cta reveal"><a class="primary-link" href="${e(c.contacts.lineUrl)}" target="_blank" rel="noopener noreferrer">つくりたいものを相談する <span aria-hidden="true">↗</span></a><p>内容・料金は個別にご相談ください。</p></div></section>`;
}

export function renderTalent(c,e) {
 const t=c.talent;
 if(!t) return '';
 const summary=t.summary.split('、').map((part,index,parts)=>`<span class="talent-phrase">${e(part)}${index<parts.length-1?'、':''}</span>`).join('');
 return `<section class="section-wrap service talent-service" id="talent" aria-labelledby="talent-title"><div class="service-heading reveal"><div><p class="section-label">Work & income</p><h2 class="section-title display" id="talent-title">${e(t.title)}</h2><p class="section-jp">${e(t.label)}</p></div></div><div class="service-info reveal"><div class="service-copy"><h3>${summary}</h3><p>${e(t.description)}</p><p class="talent-invitation">${e(t.invitation)}</p></div><ul class="offerings" aria-label="扱っている職種の例">${t.fields.map(field=>`<li>${e(field)}</li>`).join('')}</ul></div><div class="service-cta reveal"><a class="primary-link" href="${e(c.contacts.lineUrl)}" target="_blank" rel="noopener noreferrer">${e(t.cta)} <span aria-hidden="true">↗</span></a></div></section>`;
}

export function renderStory(c,e) {
 if(!c.photos) return '';
 return `<section class="origin section-wrap" id="story"><figure class="origin-visual reveal image-reveal"><img src="/card/assets/photos/live.webp" alt="ステージ側から見たライブの演奏と客席" loading="lazy" width="1800" height="1200"><figcaption>MUSIC / THE STARTING POINT</figcaption></figure><div class="origin-copy reveal"><p class="section-label">Where it all began</p><h2>原点は、<br>心が動く瞬間。</h2><p>音楽とバンド活動を通じて、福井テレビや音楽フェス「ミリオンロック」への出演も経験しました。</p><p>自分たちの演奏で、目の前の人の感情が動く。その瞬間を見ることが、何よりうれしかった。</p><p>「明日も頑張ろう」と思えるきっかけをつくりたい。写真も、映像も、サービスづくりも。その思いを大切にしています。</p></div></section>`;
}

export function renderPhotoCollections(c,e,media) {
 if(!c.photos) return '';
 const groups=[['business','BUSINESS','ビジネス・プロフィール','Webサイトや事業紹介に必要な、人物・チームの写真。'],['celebration','CELEBRATION','七五三・記念撮影','晴れの日の姿も、ふとした表情も。'],['family','FAMILY','出張こども・家族撮影','お子さまの成長と、一緒に過ごす時間を。']];
 return `<div class="photo-collections">${groups.map(([id,en,title,copy])=>{const ps=c.photos.filter(p=>p.group===id);return `<article class="photo-collection" id="photos-${id}"><div class="collection-heading reveal"><p class="small-label">${en}</p><h3>${title}</h3><p>${copy}</p></div><div class="collection-grid">${ps.slice(0,3).map((p,i)=>`<div class="collection-item reveal${i===0?' collection-featured':''}">${media(p)}<p class="work-caption">${e(p.title)}</p></div>`).join('')}</div>${ps.length>3?`<details class="detail-block" data-card-details><summary>この撮影の写真をもっと見る <span aria-hidden="true">＋</span></summary><div class="detail-content works-grid">${ps.slice(3).map(p=>`<div class="work-item">${media(p)}</div>`).join('')}</div></details>`:''}</article>`;}).join('')}</div>`;
}

export function renderEvent(c,e,media) {
 const ps=(c.photos||[]).filter(p=>p.group==='event');
 if(!ps.length) return '';
 return `<aside class="event-note" id="events"><div class="collection-heading reveal"><p class="small-label">PLAY TOGETHER</p><h3>楽しさを、共有する。</h3><p>趣味も、イベントも。初めての人も、経験を重ねた人も、一緒に楽しめるきっかけをつくっていきたい。</p></div><div class="event-gallery">${ps.map(p=>`<div class="reveal">${media(p)}</div>`).join('')}</div><p class="event-caption">実験室飲み会の一場面</p></aside>`;
}

export function renderEngagements(c,e) {
 const items=c.development?.engagements||[];
 if(!items.length) return '';
 return `<div class="engagements reveal"><p class="section-label">Selected engagements</p><h3>業務委託での参画実績</h3><div class="engagement-list">${items.map(item=>`<div class="engagement-row"><strong>${e(item.title)}</strong><span>${e(item.scope)}</span></div>`).join('')}</div><p class="engagement-note">各案件に業務委託として参画。</p></div>`;
}

export function renderUpcomingEvents(c,e) {
 const events=(c.eventFeed?[]:(c.events||[])).filter(item=>item.startsAt).slice().sort((a,b)=>a.startsAt.localeCompare(b.startsAt));
 return `<section class="upcoming section-wrap" id="upcoming-events"${c.eventFeed?` data-events-feed="${e(c.eventFeed)}" data-events-contact="${e(c.contacts.lineUrl)}" data-events-state="loading"`:""}><div class="upcoming-heading reveal"><p class="section-label">Let's get together</p><h2 class="upcoming-title display">UPCOMING.</h2><p>次は、ここで会おう。</p></div><div class="upcoming-list">${events.map(item=>{const date=new Date(item.startsAt);const parts=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);const part=k=>parts.find(p=>p.type===k)?.value||'';return `<article class="upcoming-row reveal" data-event-until="${e(item.startsAt.slice(0,10)+'T23:59:59+09:00')}"><div class="upcoming-date"><span>${part('month')} / ${part('day')}</span><small>${date.getUTCFullYear()} · ${part('weekday')} · ${part('hour')}:${part('minute')}</small></div><div class="upcoming-content"><span class="upcoming-status">${e(item.status)}</span><h3>${e(item.title)}</h3><p>${e(item.location)}</p></div><a class="text-link" href="${e(item.url)}" target="_blank" rel="noopener noreferrer">${e(item.cta)} <span aria-hidden="true">↗</span></a></article>`;}).join('')}</div>${c.eventFeed?'<p class="events-status" data-events-status role="status">開催予定を確認しています…</p><noscript><p class="events-empty">最新の開催予定はLINEでお問い合わせください。</p></noscript>':''}<p class="events-empty" data-events-empty${events.length||c.eventFeed?' hidden':''}>次の開催情報は準備中です。気になるイベントは、LINEで気軽に聞いてください。</p></section>`;
}
