/* 강진청자 국보 · 공통 스크립트 — 모바일 메뉴 · 스크롤 리빌 · 라이트박스 · 작품 필터 */
(function () {
  'use strict';

  /* 모바일 메뉴 */
  var nav = document.querySelector('nav.top');
  var tg = nav && nav.querySelector('.navtoggle');
  if (tg) {
    tg.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') nav.classList.remove('open'); });
  }

  /* 스크롤 리빌 */
  var els = document.querySelectorAll('.lx-tile, .lx-wgrid a, .lx-two figure, .lx-split-tx, .lx-gift-tx, .lx-visit-tx, .lx-quote, .lx-feat, .lx-prods figure, .lx-steps > div, .lx-mean > div, .lx-ask, .sechead, .chapter, .quote, .selgrid a, .giftband, .pitem, .award, .series, .wcard, .step, .protocard, .store, .notice .box, .galmuseum figure, .feat, .moon, .bpsec, .contactcard, .plaquesec');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(function (e) { e.classList.add('rv'); var p = e.parentElement, k = p ? Array.prototype.indexOf.call(p.children, e) : 0; e.style.setProperty('--i', Math.min(k % 4, 3)); });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } });
    }, { threshold: .05, rootMargin: '0px 0px -20px 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* 라이트박스 (작품·사진) — 이전/다음, 키보드, 스와이프 */
  var zs = Array.prototype.filter.call(document.querySelectorAll('.feat img, .galmuseum img, .chapter .ph > img, .craftphotos img, .packrow img'), function (im) { return !im.closest('a'); });
  if (zs.length) {
    var ov = document.createElement('figure'); ov.className = 'lb'; ov.style.margin = 0;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<span class="lb-c"></span><img alt=""><figcaption></figcaption><button class="lb-p" aria-label="이전">‹</button><button class="lb-n" aria-label="다음">›</button><button class="lb-x" aria-label="닫기">×</button>';
    document.body.appendChild(ov);
    var oi = ov.querySelector('img'), oc = ov.querySelector('figcaption'), cnt = ov.querySelector('.lb-c'), cur = 0;
    var vis = function () { return zs.filter(function (im) { var f = im.closest('figure'); return !(f && f.classList.contains('hide')); }); };
    var show = function (k) {
      var list = vis(); if (!list.length) return; cur = (k + list.length) % list.length; var im = list[cur];
      oi.src = im.currentSrc || im.src; oi.alt = im.alt || '';
      var fig = im.closest('figure'); var t = fig && (fig.querySelector('.plaque .t') || fig.querySelector('figcaption'));
      oc.textContent = t ? t.textContent : (im.alt || '');
      cnt.textContent = list.length > 1 ? (cur + 1) + ' / ' + list.length : '';
      ov.querySelector('.lb-p').hidden = ov.querySelector('.lb-n').hidden = list.length < 2;
    };
    var close = function () { ov.classList.remove('open'); document.body.style.overflow = ''; document.documentElement.classList.remove('lb-on'); };
    ov.addEventListener('click', function (e) {
      if (e.target.closest('.lb-p')) { e.stopPropagation(); show(cur - 1); return; }
      if (e.target.closest('.lb-n')) { e.stopPropagation(); show(cur + 1); return; }
      if (e.target === oi) return;
      close();
    });
    document.addEventListener('keydown', function (e) {
      if (!ov.classList.contains('open')) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
    });
    var sx = null;
    ov.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    ov.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
    zs.forEach(function (im) {
      im.style.cursor = 'zoom-in';
      im.addEventListener('click', function () { show(vis().indexOf(im)); ov.classList.add('open'); document.body.style.overflow = 'hidden'; document.documentElement.classList.add('lb-on'); });
    });
  }

  /* 작품 도록 필터 */
  var fl = document.querySelector('.filter');
  if (fl) {
    var figs = document.querySelectorAll('.galmuseum figure, .feat');
    fl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      fl.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var cat = b.getAttribute('data-cat');
      figs.forEach(function (f) {
        var show = cat === 'all' || (f.getAttribute('data-cat') || '').split(' ').indexOf(cat) > -1;
        f.classList.toggle('hide', !show);
        if (show) f.classList.add('on');
      });
    });
  }
})();
