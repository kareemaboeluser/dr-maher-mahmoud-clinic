/* د. ماهر محمود — interactions */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- progress + sticky bar ---------- */
  var bar = $('#progressBar');
  var topbar = $('#topbar');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      if (bar) bar.style.transform = 'scaleX(' + Math.min(p, 1).toFixed(4) + ')';
      if (topbar) topbar.classList.toggle('is-stuck', window.scrollY > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on view ---------- */
  var reveals = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters ---------- */
  var counters = $$('.count');
  function runCount(el) {
    var to = parseInt(el.getAttribute('data-to'), 10) || 0;
    if (reduce) { el.textContent = String(to); return; }
    var start = performance.now(), dur = 1500;
    function step(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(to * eased));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCount);
  }

  /* ---------- services index ---------- */
  $$('[data-row]').forEach(function (row) {
    var head = $('.row__head', row);
    if (!head) return;
    head.addEventListener('click', function () {
      var open = row.classList.contains('is-open');
      $$('[data-row]').forEach(function (r) {
        r.classList.remove('is-open');
        var h = $('.row__head', r);
        if (h) h.setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        row.classList.add('is-open');
        head.setAttribute('aria-expanded', 'true');
        $$('.row__body li', row).forEach(function (li, i) {
          li.style.transitionDelay = (60 + i * 40) + 'ms';
        });
      }
    });
  });

  /* ---------- branch matrix ---------- */
  var branches = [
    { n: '01', name: 'القاهرة الجديدة', addr: 'Cairo Medical Center (CMC) — الدور الأرضي، عيادة 14', days: 'كل الأيام ما عدا الجمعة', tel: '+20 111 465 4440', href: 'tel:+201114654440' },
    { n: '02', name: 'المهندسين', addr: 'Notion Medical Tower — الدور الثاني، عيادة 213', days: 'كل يوم إثنين', tel: '+20 108 009 9422', href: 'tel:+201080099422' },
    { n: '03', name: 'الشيخ زايد', addr: 'SODIC Medical District — عيادة 102A', days: 'كل يوم أربعاء', tel: '+20 108 001 4100', href: 'tel:+201080014100' }
  ];
  var card = $('#branchcard');
  if (card) {
    var elN = $('.branchcard__n', card), elT = $('.branchcard__title', card),
        elA = $('.branchcard__addr', card), elD = $('.branchcard__days', card),
        elTel = $('.branchcard__tel', card), elGo = $('.branchcard__go', card);
    var rows = $$('.matrix__row');
    function select(i) {
      var b = branches[i];
      if (!b) return;
      rows.forEach(function (r) {
        r.setAttribute('aria-pressed', String(parseInt(r.getAttribute('data-branch'), 10) === i));
      });
      card.classList.add('is-swapping');
      setTimeout(function () {
        elN.textContent = b.n;
        elT.textContent = b.name;
        elA.textContent = b.addr;
        elD.textContent = b.days;
        elTel.textContent = b.tel;
        elTel.setAttribute('href', b.href);
        elGo.setAttribute('href', b.href);
        card.classList.remove('is-swapping');
      }, reduce ? 0 : 180);
    }
    rows.forEach(function (r) {
      r.addEventListener('click', function () { select(parseInt(r.getAttribute('data-branch'), 10)); });
    });
  }

  /* ---------- magnetic buttons + parallax ---------- */
  var fine = window.matchMedia('(pointer: fine)').matches;
  if (fine && !reduce) {
    $$('.btn').forEach(function (btn) {
      var raf = null;
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          btn.style.transform = 'translate(' + (x * 6).toFixed(2) + 'px,' + (y * 5).toFixed(2) + 'px)';
        });
      });
      btn.addEventListener('mouseleave', function () {
        if (raf) cancelAnimationFrame(raf);
        btn.style.transform = '';
      });
    });

    var media = $('.hero__media img');
    if (media) {
      var pRaf = false;
      window.addEventListener('scroll', function () {
        if (pRaf) return;
        pRaf = true;
        requestAnimationFrame(function () {
          var y = Math.min(window.scrollY, 900) * 0.045;
          media.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(1.02)';
          pRaf = false;
        });
      }, { passive: true });
    }
  }

  /* ---------- anchor offset ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
