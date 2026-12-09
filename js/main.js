/* Preferred Learning Future — progressive enhancement for the home page.
 *
 * All content is in the HTML, so it is readable without JavaScript
 * (screen readers, search engines, AI crawlers). This script only adds
 * the menu toggle, scroll effects, and switching between panels.
 */
(function () {
  'use strict';

  // ---------- Mobile menu ----------
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus();
      }
    });
  }

  // ---------- Reveal on scroll (content is visible without JS) ----------
  const reveals = document.querySelectorAll('.reveal');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.05 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---------- Highlight the assignment tab for the section in view ----------
  const tabStrip = document.querySelector('#req-tabs .wrap');
  const links = [...document.querySelectorAll('#req-tabs a[href^="#"], .nav a[href^="#"]')];
  const targets = [...new Set(links.map((a) => a.getAttribute('href')))]
    .map((h) => document.querySelector(h)).filter(Boolean);
  if (targets.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = '#' + en.target.id;
        links.forEach((a) => {
          const on = a.getAttribute('href') === id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
          if (on && tabStrip && tabStrip.contains(a)) {
            tabStrip.scrollTo({ left: a.offsetLeft - tabStrip.clientWidth / 2 + a.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
          }
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    targets.forEach((t) => spy.observe(t));
  }

  // ---------- Toggle buttons that show one panel at a time ----------
  function toggleGroup(buttons, panels, keyOf) {
    function show(key) {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(keyOf(b) === key)));
      panels.forEach((p) => { p.hidden = keyOf(p) !== key; });
    }
    buttons.forEach((b) => b.addEventListener('click', () => show(keyOf(b))));
    const first = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || buttons[0];
    if (first) show(keyOf(first));
  }

  // AI capabilities explorer
  toggleGroup(
    [...document.querySelectorAll('#cap-picker button')],
    [...document.querySelectorAll('.cap-panel')],
    (el) => el.dataset.key || el.dataset.cap
  );

  // Stakes paths
  toggleGroup(
    [...document.querySelectorAll('#stakes .seg button')],
    [...document.querySelectorAll('.path-panel')],
    (el) => el.dataset.path
  );

  // Preferred-future timeline slider
  const range = document.getElementById('year');
  const badge = document.getElementById('year-badge');
  const yearPanels = [...document.querySelectorAll('.year-panel')];
  if (range && yearPanels.length) {
    const showYear = (i) => {
      const y = yearPanels[i].dataset.year;
      if (badge) badge.textContent = y;
      range.setAttribute('aria-valuetext', y);
      yearPanels.forEach((p, j) => { p.hidden = j !== i; });
    };
    range.addEventListener('input', () => showYear(Number(range.value)));
    showYear(Number(range.value) || 0);
  }
})();
