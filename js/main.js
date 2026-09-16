/* Nao - Things in Life / Portfolio LP */
/* 素の JS のみ。ビルドツール・外部ライブラリ不使用。 */

(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = !window.matchMedia || window.matchMedia('(hover: hover)').matches;

  /* ------------------------------------------------------------------
   * 1. YouTube サムネのフォールバック (maxresdefault -> hqdefault)
   * ------------------------------------------------------------------ */
  document.querySelectorAll('.video-card .thumb img').forEach(function (img) {
    img.addEventListener('error', function handleErr() {
      if (this.src.indexOf('maxresdefault') !== -1) {
        this.src = this.src.replace('maxresdefault', 'hqdefault');
      } else {
        this.removeEventListener('error', handleErr);
      }
    });
  });

  /* ------------------------------------------------------------------
   * 2. ナビの scrolled トグル
   * ------------------------------------------------------------------ */
  var nav = document.getElementById('globalNav');
  if (nav) {
    var navTicking = false;
    var syncNav = function () {
      navTicking = false;
      nav.classList.toggle('scrolled', window.scrollY > 50);
    };
    var requestSyncNav = function () {
      if (navTicking) return;
      navTicking = true;
      window.requestAnimationFrame(syncNav);
    };
    syncNav();
    window.addEventListener('scroll', requestSyncNav, { passive: true });
  }

  /* ------------------------------------------------------------------
   * 3. reveal / 10. reduced-motion 尊重
   * ------------------------------------------------------------------ */
  var reveals = document.querySelectorAll('.reveal');
  // .works-panel は画面に入ってから入場させる（読み込み直後に再生し切らないように）。
  // 非表示のパネルは交差しないため、タブ切替で表示されたときに初めて .in が付く
  var revealPanels = document.querySelectorAll('.works-panel');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
    revealPanels.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });

    // パネルは背が高く 15% に届かない場合があるので、別オブザーバで「少しでも入ったら」判定する
    var panelIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          panelIo.unobserve(e.target);
        }
      });
    }, { threshold: 0 });
    revealPanels.forEach(function (el) { panelIo.observe(el); });
  }

  /* ------------------------------------------------------------------
   * 4. Works タブ
   * ------------------------------------------------------------------ */
  var tabs = document.querySelectorAll('.tab');
  var panels = document.querySelectorAll('.works-panel');

  // タブ切替の本体（Hero の .craft-link からも再利用する）
  function activateTab(name) {
    if (!name) return false;
    // 一致するタブが無いときは現在の選択状態を壊さない
    var exists = Array.prototype.some.call(tabs, function (t) { return t.dataset.tab === name; });
    if (!exists) return false;
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.classList.toggle('active', on);
      // D-2: ARIA の選択状態を同期する
      if (t.hasAttribute('role') || t.hasAttribute('aria-selected')) {
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        // roving tabindex: 選択中のタブだけが Tab 順に入る
        t.setAttribute('tabindex', on ? '0' : '-1');
      }
    });
    panels.forEach(function (p) { p.classList.toggle('active', p.dataset.panel === name); });
    return true;
  }

  // 矢印キー / Home / End でタブを移動する（WAI-ARIA APG の自動アクティベーション方式）
  function moveTab(index) {
    var list = Array.prototype.slice.call(tabs);
    if (!list.length) return;
    var i = (index + list.length) % list.length; // 端で循環
    var next = list[i];
    if (!next) return;
    activateTab(next.dataset.tab);
    focusEl(next);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(tab.dataset.tab); });
    tab.addEventListener('keydown', function (e) {
      // 水平タブなので ArrowUp / ArrowDown は扱わない（ページスクロールを妨げない）
      if (e.key === 'ArrowRight') moveTab(i + 1);
      else if (e.key === 'ArrowLeft') moveTab(i - 1);
      else if (e.key === 'Home') moveTab(0);
      else if (e.key === 'End') moveTab(tabs.length - 1);
      else return; // 扱わないキーでは preventDefault しない
      e.preventDefault();
    });
  });

  /* ------------------------------------------------------------------
   * 5. 動画モーダル
   * ------------------------------------------------------------------ */
  var modal = document.getElementById('videoModal');
  var modalFrame = document.getElementById('modalFrame');
  var modalClose = document.getElementById('modalClose');

  var modalOpener = null; // D-3: 開いた起点の要素

  function focusEl(el) {
    if (el && typeof el.focus === 'function') {
      try { el.focus(); } catch (err) { /* noop */ }
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    if (modalFrame) modalFrame.innerHTML = '';
    document.body.style.overflow = '';
    // D-3: 起点要素へフォーカスを戻す
    focusEl(modalOpener);
    modalOpener = null;
  }

  if (modal && modalFrame) {
    var openModalFrom = function (card) {
      var id = card.dataset.video;
      if (!id) return;
      modalFrame.innerHTML =
        '<iframe src="https://www.youtube.com/embed/' + id +
        '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      // D-3: 起点を保持し、閉じるボタンへフォーカスを移す
      modalOpener = card;
      focusEl(modalClose);
    };

    document.querySelectorAll('.video-card').forEach(function (card) {
      card.addEventListener('click', function () { openModalFrom(card); });
      // F-1: キーボード操作（Enter / Space）でも開く
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault(); // Space によるスクロールを止める
          openModalFrom(card);
        }
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) {
      // ライトボックスと二重に閉じないよう、開いているときだけ処理する
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ------------------------------------------------------------------
   * 6. music embed (クリックで再生)
   * ------------------------------------------------------------------ */
  var musicEmbed = document.getElementById('musicEmbed');
  if (musicEmbed) {
    musicEmbed.addEventListener('click', function () {
      var id = musicEmbed.dataset.video;
      if (!id) return;
      musicEmbed.innerHTML =
        '<iframe src="https://www.youtube.com/embed/' + id +
        '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      musicEmbed.style.cursor = 'default';
    });
  }

  /* ------------------------------------------------------------------
   * 7. ライトボックス
   * ------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxCounter = document.getElementById('lightboxCounter');
  var photoItems = Array.prototype.slice.call(document.querySelectorAll('.photo-item img'));
  var lbIndex = 0;
  var lightboxOpener = null; // D-3: 開いた起点の要素

  function pad2(n) { return String(n).padStart(2, '0'); }

  function openLightbox(i) {
    if (!lightbox || !lightboxImg || !photoItems.length) return;
    lbIndex = i;
    var img = photoItems[lbIndex];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    if (lightboxCounter) {
      lightboxCounter.textContent = pad2(lbIndex + 1) + ' / ' + pad2(photoItems.length);
    }
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    // D-3: 起点要素へフォーカスを戻す
    focusEl(lightboxOpener);
    lightboxOpener = null;
  }
  function showPrev() { openLightbox((lbIndex - 1 + photoItems.length) % photoItems.length); }
  function showNext() { openLightbox((lbIndex + 1) % photoItems.length); }

  // D-3: 起点を保持してから開き、閉じるボタンへフォーカスを移す
  function openLightboxFrom(trigger, i) {
    lightboxOpener = trigger;
    openLightbox(i);
    focusEl(lightboxClose);
  }

  if (lightbox && lightboxImg) {
    photoItems.forEach(function (img, i) {
      var trigger = img.parentElement || img;
      trigger.addEventListener('click', function () { openLightboxFrom(trigger, i); });
      // D-1: キーボード操作（Enter / Space）でも開く
      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault(); // Space によるスクロールを止める
          openLightboxFrom(trigger, i);
        }
      });
    });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', function (e) { e.stopPropagation(); showPrev(); });
    if (lightboxNext) lightboxNext.addEventListener('click', function (e) { e.stopPropagation(); showNext(); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    });
  }

  /* ------------------------------------------------------------------
   * 8. アンカーのスムーススクロール
   * ------------------------------------------------------------------ */
  function scrollToEl(el) {
    if (!el) return;
    window.scrollTo({
      top: el.offsetTop - 20,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    // .craft-link は専用ハンドラ（タブ切替 + スクロール）が処理するので二重に動かさない
    if (a.classList.contains('craft-link')) return;
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id.length <= 1) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      scrollToEl(el);
    });
  });

  /* ------------------------------------------------------------------
   * 9. Hero の画像切替 (craft-line hover -> hero-layer)
   *    タッチ端末 (hover: hover が false) では登録しない
   * ------------------------------------------------------------------ */
  var craftList = document.getElementById('craftList');
  var heroMedia = document.getElementById('heroMedia');

  if (craftList && heroMedia) {
    var layers = Array.prototype.slice.call(heroMedia.querySelectorAll('.hero-layer'));
    var lines = Array.prototype.slice.call(craftList.querySelectorAll('.craft-line'));

    var setHeroLayer = function (key) {
      var matched = layers.some(function (layer) { return layer.dataset.key === key; });
      // 対応するレイヤーが無いときは default に戻す
      var useKey = matched ? key : 'default';
      layers.forEach(function (layer) {
        layer.classList.toggle('is-active', layer.dataset.key === useKey);
      });
    };

    if (layers.length) {
      lines.forEach(function (line) {
        // hover 可能な端末でだけ mouseenter を登録する
        if (canHover) {
          line.addEventListener('mouseenter', function () {
            var key = line.dataset.key;
            if (key) setHeroLayer(key);
          });
        }
        // キーボードで辿ったときも背景を切り替える（端末を問わず登録）
        line.addEventListener('focusin', function () {
          var key = line.dataset.key;
          if (key) setHeroLayer(key);
        });
      });
      if (canHover) {
        craftList.addEventListener('mouseleave', function () { setHeroLayer('default'); });
      }
      craftList.addEventListener('focusout', function (e) {
        // リスト内の別行へ移っただけなら戻さない
        if (e.relatedTarget && craftList.contains(e.relatedTarget)) return;
        setHeroLayer('default');
      });
    }
  }

  /* ------------------------------------------------------------------
   * 9-b. Hero の craft-link → Works の該当タブへ
   * ------------------------------------------------------------------ */
  var worksSection = document.getElementById('works');
  document.querySelectorAll('.craft-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var target = link.dataset.targetTab;
      var dest = worksSection || document.querySelector(link.getAttribute('href') || '#works');
      if (!dest) return; // 飛び先が無ければ既定の動作に任せる
      e.preventDefault();
      activateTab(target);
      scrollToEl(dest);
    });
  });

  /* ------------------------------------------------------------------
   * 11. モバイルナビ（ハンバーガー + ドロワー）
   * ------------------------------------------------------------------ */
  var navToggle = document.getElementById('navToggle');
  var navDrawer = document.getElementById('navDrawer');

  if (navToggle && navDrawer) {
    var drawerLinks = Array.prototype.slice.call(navDrawer.querySelectorAll('a'));

    var isDrawerOpen = function () { return !navDrawer.hasAttribute('hidden'); };

    var setDrawer = function (open) {
      if (open === isDrawerOpen()) return;
      // F-2: ヘッダーのロゴ / CTA を無効化するためのフラグ（CSS 側で pointer-events:none）
      document.body.classList.toggle('drawer-open', open);
      if (open) {
        navDrawer.removeAttribute('hidden');
        navToggle.setAttribute('aria-expanded', 'true');
        navToggle.setAttribute('aria-label', 'メニューを閉じる');
        document.body.style.overflow = 'hidden';
        focusEl(drawerLinks[0]);
      } else {
        navDrawer.setAttribute('hidden', '');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'メニューを開く');
        document.body.style.overflow = '';
        focusEl(navToggle);
      }
    };

    navToggle.addEventListener('click', function () { setDrawer(!isDrawerOpen()); });

    drawerLinks.forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });

    document.addEventListener('keydown', function (e) {
      // 開いているときだけ処理する（モーダル・ライトボックスと二重に反応させない）
      if (!isDrawerOpen()) return;
      if (e.key === 'Escape') setDrawer(false);
    });

    // 561px 以上になったら強制的に閉じる
    var wideQuery = window.matchMedia ? window.matchMedia('(min-width: 561px)') : null;
    var closeIfWide = function () { if (!wideQuery || wideQuery.matches) setDrawer(false); };
    if (wideQuery) {
      if (typeof wideQuery.addEventListener === 'function') {
        wideQuery.addEventListener('change', closeIfWide);
      } else if (typeof wideQuery.addListener === 'function') {
        wideQuery.addListener(closeIfWide);
      }
    }
    window.addEventListener('resize', closeIfWide);
  }

  /* ------------------------------------------------------------------
   * 12. Hero 背景のパララックス（M-2）
   *     rAF スロットル / scroll は passive / reduced-motion では登録しない
   * ------------------------------------------------------------------ */
  var heroSection = document.getElementById('hero');
  if (!prefersReducedMotion && heroSection && heroMedia) {
    var parallaxTicking = false;

    var applyParallax = function () {
      parallaxTicking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      // Hero がビューポートから出ていたら計算しない
      if (y > heroSection.offsetHeight) return;
      heroMedia.style.transform = 'translate3d(0,' + (y * 0.35).toFixed(2) + 'px,0)';
    };

    var requestParallax = function () {
      if (parallaxTicking) return;
      parallaxTicking = true;
      window.requestAnimationFrame(applyParallax);
    };

    applyParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax, { passive: true });
  }

  /* ------------------------------------------------------------------
   * 13. スタッガード・リビールの添字（M-4 / .photo-item のみ）
   *     他の繰り返し要素は CSS の :nth-child が担当する
   * ------------------------------------------------------------------ */
  var photoGrids = document.querySelectorAll('.photo-grid');
  if (photoGrids.length) {
    photoGrids.forEach(function (grid) {
      Array.prototype.slice.call(grid.querySelectorAll('.photo-item')).forEach(function (item, i) {
        item.style.setProperty('--reveal-i', String(i));
      });
    });
  } else {
    // グリッドが見つからない場合も添字だけは振っておく
    document.querySelectorAll('.photo-item').forEach(function (item, i) {
      item.style.setProperty('--reveal-i', String(i));
    });
  }

  /* ------------------------------------------------------------------
   * 14. 数字のカウントアップ（M-6）
   * ------------------------------------------------------------------ */
  var facts = document.querySelector('.facts');
  var factNums = Array.prototype.slice.call(document.querySelectorAll('.f-num'));

  function countUp(el) {
    var raw = el.getAttribute('data-count-to');
    if (raw === null || raw.trim() === '') return;
    var goal = Number(raw);
    if (!isFinite(goal)) return; // 数値でなければ既存表示のまま
    // 元の表記が先頭ゼロを持つときだけ桁数を維持する
    // （"05" は 2桁ゼロ埋め、"120" は途中で "014" のように見えないようゼロ埋めしない）
    var original = el.textContent.trim();
    var digits = /^0\d/.test(original) ? original.length : 0;
    var render = function (v) {
      var text = String(Math.round(v));
      el.textContent = digits ? text.padStart(digits, '0') : text;
    };
    if (prefersReducedMotion) { render(goal); return; }

    var duration = 1200;
    var start = null;
    var step = function (ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); // ease-out
      render(goal * eased);
      if (p < 1) window.requestAnimationFrame(step);
      else render(goal);
    };
    render(0);
    window.requestAnimationFrame(step);
  }

  if (factNums.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      factNums.forEach(countUp);
    } else {
      var countTarget = facts || factNums[0];
      var countIo = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          obs.unobserve(entry.target); // 一度だけ
          factNums.forEach(countUp);
        });
      }, { threshold: 0.3 });
      countIo.observe(countTarget);
    }
  }

  /* ------------------------------------------------------------------
   * 15. スクロール進捗バー（M-7）
   * ------------------------------------------------------------------ */
  var scrollProgress = document.getElementById('scrollProgress');
  var progressBar = scrollProgress ? scrollProgress.querySelector('span') : null;
  if (progressBar) {
    var progressTicking = false;

    var applyProgress = function () {
      progressTicking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      // 分母が 0 以下でも NaN / Infinity を出さない
      var ratio = max > 0 ? (window.scrollY || window.pageYOffset || 0) / max : 0;
      if (!isFinite(ratio)) ratio = 0;
      ratio = Math.min(Math.max(ratio, 0), 1);
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    };

    var requestProgress = function () {
      if (progressTicking) return;
      progressTicking = true;
      window.requestAnimationFrame(applyProgress);
    };

    applyProgress();
    window.addEventListener('scroll', requestProgress, { passive: true });
    window.addEventListener('resize', requestProgress, { passive: true });
  }

  /* ------------------------------------------------------------------
   * F-3. フォーカストラップ（ドロワー / モーダル / ライトボックス共通）
   *      開いているオーバーレイの中だけで Tab を循環させる
   * ------------------------------------------------------------------ */
  var FOCUSABLE_SELECTOR =
    'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), iframe';

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE_SELECTOR))
      .filter(function (el) {
        if (el.disabled || el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') {
          return false;
        }
        // hidden / display:none を拾わない（fixed 配置は offsetParent が null になるため OR で判定）
        return el.offsetParent !== null || el.getClientRects().length > 0;
      });
  }

  // 前面にあるオーバーレイを返す（ライトボックス > モーダル > ドロワー）
  function activeOverlay() {
    if (lightbox && lightbox.classList.contains('open')) return lightbox;
    if (modal && modal.classList.contains('open')) return modal;
    if (navDrawer && !navDrawer.hasAttribute('hidden')) return navDrawer;
    return null;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var container = activeOverlay();
    if (!container) return;

    var items = getFocusable(container);
    if (!items.length) {
      // focusable が無いときは背面へ抜けさせないだけにする（ループも例外も起こさない）
      e.preventDefault();
      return;
    }

    var first = items[0];
    var last = items[items.length - 1];
    var current = document.activeElement;

    if (!current || !container.contains(current)) {
      e.preventDefault();
      focusEl(e.shiftKey ? last : first);
      return;
    }
    if (e.shiftKey && current === first) {
      e.preventDefault();
      focusEl(last);
    } else if (!e.shiftKey && current === last) {
      e.preventDefault();
      focusEl(first);
    }
  });
})();
