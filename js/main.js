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
    var syncNav = function () {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    };
    syncNav();
    window.addEventListener('scroll', syncNav, { passive: true });
  }

  /* ------------------------------------------------------------------
   * 3. reveal / 10. reduced-motion 尊重
   * ------------------------------------------------------------------ */
  var reveals = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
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
  }

  /* ------------------------------------------------------------------
   * 4. Works タブ
   * ------------------------------------------------------------------ */
  var tabs = document.querySelectorAll('.tab');
  var panels = document.querySelectorAll('.works-panel');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.dataset.tab;
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('active', on);
        // D-2: ARIA の選択状態を同期する
        if (t.hasAttribute('role') || t.hasAttribute('aria-selected')) {
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        }
      });
      panels.forEach(function (p) { p.classList.toggle('active', p.dataset.panel === target); });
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
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id.length <= 1) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({
        top: el.offsetTop - 20,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  });

  /* ------------------------------------------------------------------
   * 9. Hero の画像切替 (craft-line hover -> hero-layer)
   *    タッチ端末 (hover: hover が false) では登録しない
   * ------------------------------------------------------------------ */
  var craftList = document.getElementById('craftList');
  var heroMedia = document.getElementById('heroMedia');

  if (canHover && craftList && heroMedia) {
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
        line.addEventListener('mouseenter', function () {
          var key = line.dataset.key;
          if (key) setHeroLayer(key);
        });
      });
      craftList.addEventListener('mouseleave', function () { setHeroLayer('default'); });
    }
  }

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
