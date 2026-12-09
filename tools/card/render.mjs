import {renderMeet,renderInterests,renderNow,renderIdeas} from './sections.mjs';
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
instagram:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.3" y="3.3" width="17.4" height="17.4" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.6" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>',
line:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21.5 10.8c0-5-4.2-8.1-9.5-8.1S2.5 5.8 2.5 10.8c0 4.3 3.8 7.7 8.6 8.1l-.3 2.4c-.1.5.2.6.6.4 2.7-1.6 10.1-5.7 10.1-10.9Z" fill="currentColor"/><path d="M6.5 8v5h3M11 8v5M13.3 13V8l3 5V8" stroke="var(--line-icon-ink,#173025)" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
pause:'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>',
play:'<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="m4 2 10 6-10 6z"/></svg>'
};
const plus='<span class="plus" aria-hidden="true"></span>';
function socials(c,footer=false){
const cls=footer?'contact-social':'social-link';
return '<div class="'+(footer?'contact-links':'socials')+'">'+
(c.contacts.lineUrl?'<a class="'+cls+' line" href="'+e(c.contacts.lineUrl)+'" target="_blank" rel="noopener noreferrer" aria-label="LINEでつながる">'+icons.line+'<span class="'+(!footer?'social-name':'')+'">LINE</span></a>':'<button type="button" class="'+cls+' line" data-toast="LINEの友だち追加リンクは準備中です。" aria-disabled="true" aria-label="LINEは準備中">'+icons.line+'<span class="'+(!footer?'social-name':'')+'">LINE</span></button>')+
(!footer?'<span class="social-divider" aria-hidden="true"></span>':'')+
'<a class="'+cls+'" href="'+e(c.contacts.instagramUrl)+'" target="_blank" rel="noopener noreferrer" aria-label="Instagramを見る">'+icons.instagram+'<span class="'+(!footer?'social-name':'')+'">Instagram</span></a></div>';
}
function detail(id,title,body){return '<details class="detail-block" id="'+id+'" data-card-details><summary>'+title+plus+'</summary><div class="detail-content">'+body+'</div></details>';}
function media(p,extra=''){
return '<button type="button" class="media-button '+extra+'" data-card-media data-media-kind="'+e(p.kind)+'" data-media-src="'+e(p.youtubeId||p.cover)+'" data-media-title="'+e(p.title)+'" aria-label="'+e(p.title)+(p.kind==='video'?'を再生':'を拡大')+'"><img src="'+e(p.cover)+'" alt="'+e(p.title)+'" loading="lazy" width="900" height="640"><span class="image-overlay"></span><span class="image-caption">'+e(p.title)+'</span>'+(p.kind==='video'?'<span class="play-icon" aria-hidden="true">▶</span>':'')+'</button>';
}
export function renderCard(c){
const videos=c.projects.filter(p=>p.kind==='video'),photos=c.projects.filter(p=>p.kind==='photo'),web=c.projects.filter(p=>p.kind==='web');
const works=videos.map(p=>'<div class="work-item">'+media(p)+'<p class="work-caption">'+e(p.title)+(p.role?' / '+e(p.role):'')+'</p></div>').join('');
const photoWorks=photos.map(p=>'<div class="work-item">'+media(p)+'<p class="work-caption">'+e(p.title)+'</p></div>').join('');
const webWorks=web.map(p=>'<article class="web-work">'+media(p)+'<h4>'+e(p.title)+'</h4><p>Webデザイン・コーディング</p></article>').join('');
const dataHero=e(JSON.stringify(c.hero));
return `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>梅田尚亨 | NaoyukiUmeda — 人生を遊ぶ。</title><meta name="description" content="梅田尚亨のプロフィール。映像・写真・音楽・Web、システム開発、健康・腸活の活動について。"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#111318"><meta property="og:title" content="梅田尚亨 | NaoyukiUmeda"><meta property="og:description" content="人生を遊ぶ。クリエイティブと、つながる体験を。"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="/card/assets/card.css"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23192820'/%3E%3Ctext x='9' y='29' fill='white' font-family='sans-serif' font-size='28'%3EN%3C/text%3E%3C/svg%3E"></head>
<body><a class="skip-link" href="#services">サービス紹介へ</a>
<header class="site-header" id="card-header" data-surface="hero"><a class="brand" href="#top" aria-label="ページの先頭へ">NaoyukiUmeda</a>${socials(c)}</header>
<main>
<section id="top" class="hero" data-playback="poster" data-hero="${dataHero}">
<picture class="hero-poster"><source media="(min-width:768px)" srcset="${e(c.hero.posterDesktop)}"><img src="${e(c.hero.posterMobile)}" alt="" fetchpriority="high" width="720" height="1280"></picture>
<video class="hero-video" id="hero-video" muted playsinline loop preload="none" poster="${e(c.hero.posterMobile)}" aria-hidden="true"></video><div class="hero-scrim"></div>
<div class="hero-content"><p class="hero-kicker">CREATIVE × ENGINEERING</p><h1 class="hero-name">${e(c.profile.nameJa)}</h1><p class="hero-name-latin display">${e(c.profile.nameLatin)}</p><p class="hero-role">${e(c.profile.headline)}</p><p class="hero-motto">${e(c.profile.motto)}</p></div>
<div class="hero-bottom"><a class="hero-scroll" href="#services"><span class="scroll-line" aria-hidden="true"></span><span>SCROLL TO EXPLORE</span></a><div><p class="hero-footnote">PERSONAL SHOWREEL</p><button class="hero-control" type="button" aria-label="動画を再生" title="動画を再生">${icons.play}</button></div></div></section>
<section class="intro" id="services" aria-labelledby="intro-title"><div class="intro-panel section-wrap"><div class="intro-topline"><p class="intro-eyebrow">01 — A LITTLE ABOUT ME</p><span class="intro-location">FUKUI → TOKYO</span></div><h2 class="sr-only" id="intro-title">つくること。楽しむこと。その先で、つながること。</h2><div class="intro-statements" aria-hidden="true"><div class="intro-row"><span class="intro-index">01</span><span class="intro-word">CREATE.</span><span class="intro-caption">つくること。</span></div><div class="intro-row"><span class="intro-index">02</span><span class="intro-word">PLAY.</span><span class="intro-caption">楽しむこと。</span></div><div class="intro-row"><span class="intro-index">03</span><span class="intro-word">CONNECT.</span><span class="intro-caption">その先で、つながること。</span></div></div><div class="intro-footer"><p class="intro-footer-copy">好きなことから、つながる。</p><nav class="intro-navigation" aria-label="サービス"><a href="#development">開発 <span aria-hidden="true">↗</span></a><a href="#creative">クリエイティブ <span aria-hidden="true">↗</span></a><a href="#wellness">健康・腸活 <span aria-hidden="true">↗</span></a></nav></div></div></section>
${renderMeet(c,e)}
<section class="section-wrap service" id="development"><div class="service-heading reveal"><div><p class="section-label">Digital experiences</p><h2 class="section-title display">GOLMORE</h2><p class="section-jp">ゴルフを、もっとつながる体験に。</p></div><span class="pill">サービス開発</span></div>
<div class="feature-visual reveal image-reveal"><div class="golf-backdrop"></div><div class="golf-ring"></div><div class="golf-ring"></div><div class="golf-stage-copy"><span>MORE GOLF.</span><span>MORE</span><span>CONNECTIONS.</span><small>GOLMORE / PLAY TOGETHER</small></div><div class="device" aria-label="GOLMOREの仮の画面イメージ"><div class="device-inner"><div class="device-status">GOLMORE — UI CONCEPT</div><div class="device-brand">GOLMORE</div><div class="device-sub">ゴルフを、もっとつながる体験に。</div><div class="course-art"><div class="fairway"></div><div class="bunker"></div><div class="golf-flag"></div></div><div class="device-card">次のラウンドを、一緒に。</div><div class="device-card">つながる / 楽しむ / 記録する</div></div></div><span class="sample-label">サービス画面は仮イメージ</span></div>
<div class="service-info reveal"><div class="service-copy"><h3>好きなスポーツから、<br>新しいつながりを。</h3><p>${e(c.services[0].description)}</p></div><ul class="offerings">${c.services[0].offerings.map(x=>'<li>'+e(x)+'</li>').join('')}</ul></div>
${detail('development-details','GOLMORE・開発について','<p>ゴルフの交流やコンペを、もっと楽しめるように。サービスの機能や画面を考え、システムとして形にする取り組みです。</p><div class="detail-grid"><div class="detail-mini"><h4>GOLMORE</h4><p>ゴルフのつながり・コンペ体験を軸にしたサービスづくり。</p></div><div class="detail-mini"><h4>システム開発</h4><p>Webサービスやアプリの企画、設計、実装についての相談。</p></div><div class="detail-mini"><h4>ものづくりの仲間</h4><p>アイデアを一緒に形にしたい方ともつながれたら。</p></div></div>')}
</section>
<section class="creative"><div class="section-wrap service" id="creative"><div class="service-heading reveal"><div><p class="section-label">Creative practice</p><h2 class="section-title display">CREATIVE</h2><p class="section-jp">つくることで、伝わるものを。</p></div></div>
<div class="creative-gallery reveal">${media(videos[0],'creative-main')}${media(photos.find(x=>x.id==='chronoswiss-02')||photos[0],'creative-secondary')}${media(photos.find(x=>x.id==='portrait-01')||photos[1],'creative-secondary')}</div>
<div class="creative-services reveal"><div class="creative-row"><strong>映像・写真</strong><span>撮影から編集まで。<br>人物・商品・イベントの記録を。</span></div><div class="creative-row"><strong>音楽</strong><span>楽曲制作・音楽活動。<br>音から生まれる表現を。</span></div><div class="creative-row"><strong>Web</strong><span>デザインから実装まで。<br>伝わるサイトを形に。</span></div></div>
${detail('creative-video','映像作品を見る <span class="preview-tag">'+videos.length+' WORKS</span>','<div class="works-grid">'+works+'</div>')}
${detail('creative-photo','写真作品を見る <span class="preview-tag">'+photos.length+' PHOTOS</span>','<div class="works-grid">'+photoWorks+'</div>')}
${detail('creative-web','Web制作の実績を見る','<div class="detail-grid">'+webWorks+'</div>')}
${detail('creative-music','音楽の活動について','<p>学生時代からバンド・オリジナル楽曲制作の活動を経験。福井テレビ番組テーマソングの起用、音楽フェス「ミリオンロック」出演、自主イベントの企画・開催など。</p><p style="margin-top:16px">映像作品の一覧から、バンドMVやThings in Lifeの作品もこのページ内で見られます。</p>')}
</div></section>
<section class="section-wrap service wellness" id="wellness"><div class="service-heading reveal"><div><p class="section-label">Everyday wellbeing</p><h2 class="section-title display">WELLNESS</h2><p class="section-jp">健やかな毎日も、楽しむために。</p></div></div>
<div class="wellness-layout"><figure class="wellness-image reveal image-reveal" style="margin:0"><div class="wellness-mood mood-sprite" role="img" aria-label="ヨーグルトと果物を並べた朝食のイメージ"></div><span class="sample-label">WELLNESS / IMAGE VISUAL</span></figure><div class="service-info reveal"><div><h3 class="wellness-heading">健康・腸活</h3><p class="small-label" style="letter-spacing:.02em;margin-bottom:16px">予防医学・腸活アドバイザー</p><p class="body-copy">${e(c.services[2].description)}</p></div><ul class="offerings">${c.services[2].offerings.map(x=>'<li>'+e(x)+'</li>').join('')}</ul></div></div>
${detail('wellness-details','活動・相談について','<p>日々の食事や生活習慣、健康や腸活についての話から。活動内容や案内の詳細は、公開に向けて整理中です。</p><div class="detail-grid"><div class="detail-mini"><h4>知る</h4><p>健康や腸活について、気になることから。</p></div><div class="detail-mini"><h4>話す</h4><p>日常の生活習慣や、続けたいことを一緒に整理。</p></div><div class="detail-mini"><h4>つながる</h4><p>健康に関心のある方との情報交換も。</p></div></div><p style="margin-top:20px;font-size:12px">※ このセクションの詳しい案内は仮の内容です。</p>')}
</section>
${renderInterests(c,e)}
${renderNow(c,e)}
${renderIdeas(c,e)}
<footer class="contact"><div class="section-wrap"><p class="section-label" style="color:#b5c4b3;margin-bottom:30px">Say hello</p><h2 class="contact-title display reveal">LET’S<br>CONNECT.</h2><p class="contact-copy">仕事の話も、次の遊びの話も。<br>まずは、気軽に話そう。</p>${socials(c,true)}<div class="footer-line"><span>© NaoyukiUmeda</span><a href="#top">BACK TO TOP</a></div><p class="mock-notice">DESIGN PREVIEW — 自己紹介・活動説明の一部は構成確認用の仮文案です。LINEは準備中。<br>趣味・健康の写真は生成したイメージ、GOLMOREの画面はUIコンセプトです。作品・本人写真は既存ポートフォリオより。</p></div></footer>
</main><dialog id="card-media-dialog" aria-labelledby="dialog-title"><div class="dialog-top"><span id="dialog-title">作品</span><button type="button" class="dialog-close" aria-label="作品を閉じる">×</button></div><div class="dialog-media"></div><div class="dialog-caption"></div></dialog><div class="toast" role="status" aria-live="polite"></div>
<script type="module" src="/card/assets/index.js"></script></body></html>`;
}
