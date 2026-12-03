/* v2 site.js - external only, CSP safe (script-src 'self'). Progressive enhancement. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');

  /* broken images: hide the broken-image box so CSS fallbacks show */
  function failed(img) { img.classList.add('img-failed'); }
  d.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') failed(e.target); }, true);
  d.querySelectorAll('img').forEach(function (img) { if (img.complete && img.naturalWidth === 0) failed(img); });

  /* mobile menu */
  var toggle = d.querySelector('.menu-toggle'), nav = d.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* library filter */
  var filters = d.querySelectorAll('[data-library-filter]');
  var groups = d.querySelectorAll('[data-library-group]');
  var status = d.getElementById('library-status');
  var more = d.getElementById('lib-more'), moreBtn = d.getElementById('lib-toggle');
  var expanded = false;
  function applyFilter(key, quiet) {
    var shown = 0;
    if (key !== 'all') expanded = false;
    if (more) more.hidden = (key === 'all' && !expanded);
    if (moreBtn) {
      moreBtn.parentNode.hidden = key !== 'all';
      moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      moreBtn.textContent = expanded ? 'إخفاء بقية الأدلة' : 'عرض بقية الأدلة (12)';
    }
    groups.forEach(function (g) {
      var on = key === 'all' || g.getAttribute('data-library-group') === key;
      g.hidden = !on;
      if (on && !(more && more.hidden && more.contains(g))) shown += g.querySelectorAll('li').length;
    });
    filters.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-library-filter') === key ? 'true' : 'false');
    });
    if (status && !quiet) {
      status.textContent = key === 'all' ? ('عدد الأدلة المعروضة: ' + shown + '. اختر القسم المناسب لك.') : ('عدد الأدلة المعروضة: ' + shown);
    }
  }
  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      expanded = !expanded;
      applyFilter('all');
    });
  }
  if (filters.length) {
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-library-filter');
        if (k === 'all') expanded = true;
        applyFilter(k);
      });
    });
    var fromHash = function (scroll) {
      var m = /^#lib-([a-z]+)$/.exec(location.hash);
      if (!m) return;
      var key = m[1];
      if (!d.querySelector('[data-library-group="' + key + '"]')) return;
      applyFilter(key);
      if (scroll) {
        var lib = d.getElementById('library');
        if (lib) lib.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    };
    window.addEventListener('hashchange', function () { fromHash(true); });
    fromHash(true);
    if (!/^#lib-/.test(location.hash)) applyFilter('all', true);
  }

  /* YouTube facade: nothing loads from YouTube until the person clicks */
  d.querySelectorAll('.g-video[data-yt]').forEach(function (box) {
    var id = box.getAttribute('data-yt');
    if (!/^[\w-]{6,20}$/.test(id)) return;
    var title = box.getAttribute('data-title') || 'تشغيل الفيديو';
    box.textContent = '';
    var btn = d.createElement('button');
    btn.type = 'button'; btn.className = 'yt-btn';
    btn.setAttribute('aria-label', 'تشغيل الفيديو: ' + title);
    btn.innerHTML = '<span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-play"/></svg></span>' +
      '<span class="yt-title"></span><span class="yt-sub">لا يُحمَّل الفيديو من يوتيوب إلا بعد الضغط عليه</span>';
    btn.querySelector('.yt-title').textContent = title;
    btn.addEventListener('click', function () {
      var f = d.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&hl=ar';
      f.title = title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', '');
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.textContent = ''; box.appendChild(f); f.focus();
    });
    box.appendChild(btn);
  });

  /* share / copy / print */
  var wa = d.querySelector('[data-share="wa"]');
  if (wa) {
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(d.title + '\n' + location.href.split('#')[0]);
    wa.target = '_blank'; wa.rel = 'noopener';
  }
  d.querySelectorAll('[data-share="copy"]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var done = function (ok) {
        b.textContent = ok ? 'تم نسخ الرابط' : 'تعذّر النسخ، انسخه من شريط العنوان';
        setTimeout(function () { b.textContent = label; }, 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      } else {
        var t = d.createElement('textarea'); t.value = url; t.setAttribute('readonly', '');
        t.style.position = 'fixed'; t.style.opacity = '0'; d.body.appendChild(t); t.select();
        var ok = false; try { ok = d.execCommand('copy'); } catch (e) {}
        d.body.removeChild(t); done(ok);
      }
    });
  });
  d.querySelectorAll('[data-share="print"]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });
})();
