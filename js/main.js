/* ==========================================================================
   BARLEY HAIR TRANSPLANT — v3 interactions
   - Random galleries (Fisher-Yates, unbiased): refresh shows 6 different images
   - Image paths present in HTML source (crawler visible)
   - Hero slideshow, scroll reveal, stat counters, glass-header state
   - FAQ accordion, mobile menu, back-to-top, copy-to-clipboard
   No third-party dependencies. Deferred loading.
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');

  // Fisher-Yates 洗牌：返回新数组、不改原数组，保证每次刷新图片组合不同。
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---- image pools (match build.py) ----
  var BA = [];
  [['Beard',5],['Eyebrow',2],['manBald',26],['manHairline',35],['women',33]].forEach(function (x) {
    for (var i = 1; i <= x[1]; i++) BA.push(x[0] + '/' + x[0] + '-' + i + '.jpg');
  });
  var PHOTOS = [], HOSP = [], HERO = [];
  for (var p = 1; p <= 76; p++) PHOTOS.push('Photos/Photos-' + p + '.jpg');
  for (var h = 1; h <= 73; h++) HOSP.push('Hospital/Hospital-' + h + '.jpg');
  for (var b = 1; b <= 23; b++) HERO.push('Banner/hero-' + b + '.jpg');

  var CAP = {
    beforeafter: [
      ['Natural Density Restored','Microneedle FUE result, before and after.'],
      ['Hairline Refined','A softer, age-appropriate frontal hairline.'],
      ['Crown Coverage','Improved vertex density with existing hair preserved.'],
      ['Confidence Returned','Real patient result from our China clinics.'],
      ['Subtle, Natural Change','Fine incisions, natural growth direction.'],
      ['Fuller Look Achieved','Before and after microneedle implantation.'],
      ['Beard Design Perfected','Facial hair sculpted to the patient\'s features.'],
      ['Eyebrow Balance','Restored shape with natural growth angles.'],
      ['Temple Area Filled','Balanced facial framing after transplantation.'],
      ['Thinning Area Treated','Gradual thickening visible over 12 months.'],
      ['A Fresh Start','Patient photo pair documenting the transformation.'],
      ['Undetectable Results','No visible scarring, natural hair direction.']
    ],
    photos: [
      ['A Happy Moment','Patient and surgeon celebrating a completed session.'],
      ['All Smiles','A relaxed moment in our recovery lounge.'],
      ['Meeting the Specialist','One-to-one consultation before the procedure.'],
      ['Trust Built Here','Patient with our medical team after treatment.'],
      ['A Warm Farewell','Sending a patient home with an aftercare plan.'],
      ['Care Beyond Surgery','Our team checking in during the follow-up visit.'],
      ['New Look, New Smile','Patient delighted with the mirror reveal.'],
      ['Global Guest','International visitor accompanied by our coordinator.'],
      ['Shared Joy','A memorable photo with the whole care team.'],
      ['Final Check','Post-operative review with the attending doctor.'],
      ['Comfort First','Friendly support throughout the entire journey.'],
      ['A Thank You','Patient expressing gratitude to the staff.']
    ],
    hospital: [
      ['Modern Reception','A calm, welcoming entrance to our clinic.'],
      ['Private Consultation','Confidential one-to-one treatment planning.'],
      ['Sterile Operating Suite','Advanced facilities built around patient safety.'],
      ['Comfortable Recovery','A quiet space to rest after your procedure.'],
      ['Waiting Lounge','Relaxing surroundings for patients and companions.'],
      ['Diagnostic Area','Scalp analysis and imaging before treatment.'],
      ['Treatment Rooms','Dedicated spaces for microneedle implantation.'],
      ['Professional Team Area','Where our surgeons prepare each procedure.'],
      ['Clean Clinical Space','High standards of hygiene throughout.'],
      ['Patient Welcome Desk','Our international desk greets guests from 50+ countries.'],
      ['Modern Interior','Thoughtful design for a stress-free visit.'],
      ['Aftercare Room','Where follow-up care and checks take place.']
    ]
  };

  // 给一个图集随机换图和文案；data-gallery 决定用哪套说明文字。
  function randomGallery(el, pool) {
    if (!el) return;
    var cards = el.querySelectorAll('.media-card');
    if (!cards.length) return;
    var imgs = shuffle(pool).slice(0, cards.length);
    var caps = shuffle(CAP[el.dataset.gallery] || CAP.beforeafter).slice(0, cards.length);
    Array.prototype.forEach.call(cards, function (card, i) {
      var img = card.querySelector('img');
      var title = card.querySelector('.media-body h3');
      var desc = card.querySelector('.media-body p');
      if (img) {
        img.src = imgs[i];
        img.alt = caps[i][0] + ' - Barley Hair Transplant';
      }
      if (title) title.textContent = caps[i][0];
      if (desc) desc.textContent = caps[i][1];
    });
  }

  // refresh the three galleries on every page load
  // 每次加载都刷新三个图集；图片路径已在 HTML 源码中，这里只做浏览器端二次洗牌。
  function galleries() {
    randomGallery(document.getElementById('beforeAfterGallery'), BA);
    randomGallery(document.getElementById('doctorPatientPhotos'), PHOTOS);
    randomGallery(document.getElementById('hospitalGallery'), HOSP);
  }

  // ---- hero slideshow ----
  // 首屏轮播：随机选图后每 4.5 秒淡入切换一张。
  function heroSlider() {
    var hero = document.getElementById('heroSlides');
    if (!hero) return;
    var slides = hero.querySelectorAll('.hero-slide');
    if (!slides.length) return;
    var picks = shuffle(HERO).slice(0, slides.length);
    Array.prototype.forEach.call(slides, function (slide, i) {
      var img = slide.querySelector('img');
      if (img) img.src = picks[i];
    });
    var cur = 0;
    slides[0].classList.add('active');
    if (slides.length < 2) return;
    setInterval(function () {
      slides[cur].classList.remove('active');
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add('active');
    }, 4500);
  }

  // ---- glass header scroll state + back-to-top visibility ----
  // 滚动时切换导航毛玻璃状态、控制“返回顶部”按钮显隐（rAF 节流）。
  function scrollChrome() {
    var header = document.getElementById('siteHeader');
    var top = document.querySelector('.back-to-top');
    var ticking = false;
    function update() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('scrolled', y > 24);
      if (top) top.classList.toggle('show', y > 320);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
    if (top) top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---- scroll reveal + stat counters ----
  // 元素进入视口时渐显，数字从 0 递增；带 2.5 秒兜底，避免内容永久隐藏。
  function revealAndCount() {
    var items = document.querySelectorAll('.reveal');
    var counters = document.querySelectorAll('.trust-num[data-count]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animateCount(el) {
      var raw = el.getAttribute('data-count') || '';
      var digits = raw.replace(/[^0-9]/g, '');
      var target = parseInt(digits, 10);
      if (isNaN(target)) return;
      // suffix is everything AFTER the last digit (e.g. "100,000+" -> "+")
      var lastDigit = -1;
      for (var k = raw.length - 1; k >= 0; k--) {
        if (/[0-9]/.test(raw.charAt(k))) { lastDigit = k; break; }
      }
      var suffix = lastDigit >= 0 ? raw.slice(lastDigit + 1) : '';
      if (reduce) { el.textContent = raw; return; }
      var start = null, dur = 1200;
      function frame(ts) {
        if (!start) start = ts;
        var prog = Math.min((ts - start) / dur, 1);
        var val = Math.round(target * (1 - Math.pow(1 - prog, 3)));
        // Settle on the exact original string at the end (preserves "100,000+").
        el.textContent = prog >= 1 ? raw : val.toLocaleString('en-US') + suffix;
        if (prog < 1) window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('visible'); });
      Array.prototype.forEach.call(counters, animateCount);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('visible');
        if (en.target.matches && en.target.matches('.trust-num[data-count]')) animateCount(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
    Array.prototype.forEach.call(counters, function (el) { io.observe(el); });

    // Safety net: never leave content permanently hidden if the observer
    // misses an element (e.g. very tall cards, layout shifts, print, or a
    // browser quirk). After a short delay reveal everything still hidden.
    window.setTimeout(function () {
      Array.prototype.forEach.call(items, function (el) {
        if (!el.classList.contains('visible')) el.classList.add('visible');
      });
    }, 2500);
  }

  // ---- FAQ accordion (event delegation) ----
  // 事件委托处理 FAQ：同时只展开一项，并同步 aria-expanded。
  function faq() {
    document.addEventListener('click', function (e) {
      var q = e.target.closest('.faq-q');
      if (!q) return;
      var item = q.parentElement;
      var willOpen = !item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (it) {
        it.classList.remove('open');
        var b = it.querySelector('.faq-q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // ---- mobile menu ----
  // 移动端菜单开合；点击链接后自动收起。
  function menu() {
    var btn = document.querySelector('.menu-toggle');
    var nav = document.querySelector('.main-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---- copy helper ----
  // 优先用 Clipboard API，非安全上下文走 execCommand 回退，成功后弹提示。
  function copy(text) {
    var toast = document.getElementById('copyToast');
    function done() {
      if (!toast) return;
      toast.textContent = text + ' copied!';
      toast.classList.add('show');
      setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
    } else {
      fallback(text, done);
    }
  }
  // 复制回退：临时 textarea + execCommand，兼容 HTTP 预览和老浏览器。
  function fallback(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }
  // ---- results archive category filter (cases.html) ----
  // 案例筛选：按 data-category 显隐卡片，并更新结果计数文案。
  function caseFilter() {
    var buttons = document.querySelectorAll('.filter-btn');
    var items = document.querySelectorAll('.case-item');
    var count = document.getElementById('casesCount');
    if (!buttons.length || !items.length) return;
    var labels = {};
    Array.prototype.forEach.call(buttons, function (b) {
      labels[b.getAttribute('data-category')] = b.textContent.trim();
    });
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener('click', function () {
        Array.prototype.forEach.call(buttons, function (b) { b.classList.remove('active'); });
        button.classList.add('active');
        var cat = button.getAttribute('data-category');
        var shown = 0;
        Array.prototype.forEach.call(items, function (item) {
          var match = (cat === 'all' || item.getAttribute('data-category') === cat);
          item.style.display = match ? '' : 'none';
          if (match) shown++;
        });
        if (count) {
          count.textContent = 'Showing ' + shown + ' result' + (shown === 1 ? '' : 's') +
            (cat === 'all' ? '' : ' · ' + (labels[cat] || cat));
        }
      });
    });
  }

  // 事件委托：点击任意 [data-copy] 元素即复制其属性值（当前用于微信号）。
  function contactCopy() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-copy]');
      if (!el) return;
      e.preventDefault();
      copy(el.getAttribute('data-copy'));
    });
  }

  // 统一初始化入口：DOM 就绪后依次启动各交互模块。
  function init() {
    galleries();
    heroSlider();
    scrollChrome();
    revealAndCount();
    faq();
    menu();
    caseFilter();
    contactCopy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
