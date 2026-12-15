/* ==========================================================================
   Hearth & Hand — app.js
   Public landing page logic: header/nav, scroll progress + reveal motion,
   service catalog (filters + states), booking drawer (date + time slots +
   queue), Home Care Journal, modal reader, toasts. Vanilla ES6+, classic
   script (file:// safe). Depends on window.HHStore.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = HHStore.esc;
  var fmtPrice = HHStore.fmtPrice;
  var fmtDate = HHStore.fmtDate;

  /* ================= SVG icon library ================= */

  var I = {
    check: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5l4 4 9-9"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    star: '<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M10 1.7l2.47 5.13 5.53.72-4.06 3.9 1.02 5.55L10 14.35 5.04 17l1.02-5.55L2 7.55l5.53-.72L10 1.7z"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11.5V16"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5L21.5 20h-19L12 3.5z"/><path d="M12 10v4.5M12 17.2h.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 7.9-7.5 9.5-4.3-1.6-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M9 12l2 2 4-4.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l1.5 4-2.2 1.8a13 13 0 0 0 5.9 5.9L16 13.5l4 1.5v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 6.2 2 2 0 0 1 5 4z"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10.5 20v-5h3v5"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7l9 9-7 7-9-9V4z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 7.5l7.5 6 7.5-6"/></svg>'
  };

  /* Category service icons (larger, stroke-based) */
  var SERVICE_ICONS = {
    climate: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="6" y="9" width="36" height="13" rx="3.2"/><path d="M12 15.5h14"/><circle cx="35.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><path d="M14 29c0 2.6-2.6 2.6-2.6 5.2S14 36.8 14 39.4"/><path d="M24 29c0 2.6-2.6 2.6-2.6 5.2S24 36.8 24 39.4"/><path d="M34 29c0 2.6-2.6 2.6-2.6 5.2S34 36.8 34 39.4"/></svg>',
    plumbing: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 22h11a8 8 0 0 1 8 8v9"/><rect x="4.5" y="18" width="7" height="8" rx="1.8"/><rect x="23.5" y="35" width="9" height="7" rx="1.8"/><path d="M33 8c3 3.4 4.8 6 4.8 8.6a4.8 4.8 0 1 1-9.6 0C28.2 14 30 11.4 33 8z"/></svg>',
    electrical: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="6" width="32" height="36" rx="3.2"/><path d="M8 13.5h32"/><path d="M25.5 18.5l-7.5 11h6l-2.5 10 8.5-11.5h-6l1.5-9.5z" fill="currentColor" stroke="none"/><circle cx="14" cy="10" r="1.1" fill="currentColor" stroke="none"/></svg>',
    cleaning: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 7l2.3 6.2 6.2 2.3-6.2 2.3L18 24l-2.3-6.2-6.2-2.3 6.2-2.3L18 7z"/><path d="M34 25l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7 1.7-4.6z"/><circle cx="14" cy="37" r="2.4"/><circle cx="25" cy="40" r="1.6"/></svg>'
  };

  var JOURNAL_ICONS = {
    fan: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="24" cy="24" r="4.2"/><path d="M24 19.8c0-5-1.6-8.6-4.8-10.4 3.8-1 8.6 1.4 8.4 7.4"/><path d="M28.2 24c5 0 8.6-1.6 10.4-4.8 1 3.8-1.4 8.6-7.4 8.4"/><path d="M24 28.2c0 5 1.6 8.6 4.8 10.4-3.8 1-8.6-1.4-8.4-7.4"/><path d="M19.8 24c-5 0-8.6 1.6-10.4 4.8-1-3.8 1.4-8.6 7.4-8.4"/></svg>',
    pipe: SERVICE_ICONS.plumbing,
    checklist: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="7" width="30" height="34" rx="3.2"/><path d="M17 4.5v5M31 4.5v5M9 15.5h30"/><path d="M16 24l2.6 2.6L24 21"/><path d="M27 25h6"/><path d="M16 33l2.6 2.6L24 30"/><path d="M27 31h6"/></svg>'
  };

  /* ================= small utilities ================= */

  function toast(msg, kind) {
    var region = $('#toastRegion');
    if (!region) return;
    var el = document.createElement('div');
    el.className = 'toast' + (kind === 'warn' ? ' warn' : '');
    el.innerHTML = (kind === 'warn' ? I.warn : I.check) + '<span>' + esc(msg) + '</span>';
    region.appendChild(el);
    window.setTimeout(function () {
      el.classList.add('out');
      window.setTimeout(function () { el.remove(); }, 320);
    }, 2600);
  }

  function isoToday(offsetDays) {
    var d = new Date();
    d.setDate(d.getDate() + (offsetDays || 0));
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function digitsOnly(str) { return String(str).replace(/\D/g, ''); }

  /* ================= state ================= */

  var state = {
    filter: 'all',
    servicesLoaded: false,
    services: [],
    posts: [],
    drawerOpen: false,
    drawerView: 'book',      /* book | queue | success | error */
    serviceId: null,
    date: '',
    slot: '',
    slotsToken: 0,
    contact: { name: '', phone: '', address: '', notes: '' },
    refs: null,
    lastFocus: null
  };

  var SLOTS = [
    { id: 's1', label: '8:00 – 10:00', tag: 'Morning' },
    { id: 's2', label: '10:00 – 12:00', tag: 'Midday' },
    { id: 's3', label: '12:00 – 14:00', tag: 'Afternoon' },
    { id: 's4', label: '14:00 – 16:00', tag: 'Afternoon' },
    { id: 's5', label: '16:00 – 18:00', tag: 'Evening' },
    { id: 's6', label: '18:00 – 20:00', tag: 'Evening' }
  ];

  /* ================= header / nav ================= */

  function initHeader() {
    var header = $('#siteHeader');
    var toggle = $('#navToggle');
    var mobileNav = $('#mobileNav');

    window.addEventListener('scroll', function () {
      if (header) header.classList.toggle('scrolled', (window.scrollY || 0) > 6);
    }, { passive: true });

    if (toggle && mobileNav) {
      toggle.addEventListener('click', function () {
        var open = mobileNav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      $$('a', mobileNav).forEach(function (a) {
        a.addEventListener('click', function () {
          mobileNav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
          mobileNav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
    }

    var bagBtn = $('#bagBtn');
    if (bagBtn) bagBtn.addEventListener('click', function () { openDrawer({ view: 'queue' }); });

    $$('[data-book-pro]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openDrawer({ view: 'book', serviceId: state.serviceId || firstServiceId() });
      });
    });
  }

  function updateBadge() {
    var badge = $('#bagCount');
    if (!badge) return;
    var n = HHStore.getQueue().length;
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }

  /* ================= scroll progress + reveal ================= */

  function initScrollFX() {
    var bar = $('#scrollProgress');
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min((window.scrollY || 0) / max, 1) : 0;
      if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initReveal() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ================= services ================= */

  function firstServiceId() {
    var list = HHStore.getServices();
    return list.length ? list[0].id : null;
  }

  function skeletonGrid() {
    var card = '<div class="skeleton-card"><div class="skeleton sk-art"></div><div class="sk-body">' +
      '<div class="skeleton sk-line w40"></div><div class="skeleton sk-line w85"></div>' +
      '<div class="skeleton sk-line w60"></div><div class="skeleton sk-line w40"></div></div></div>';
    var grid = $('#servicesGrid');
    grid.innerHTML = card + card;
  }

  function serviceCard(svc, index) {
    var icon = SERVICE_ICONS[svc.category] || SERVICE_ICONS.cleaning;
    var dark = svc.accent === '#0F1B36' || svc.accent === '#8B865C';
    var fg = dark ? 'var(--cream)' : 'var(--ink)';
    var bullets = (svc.bullets || []).slice(0, 4).map(function (b) {
      return '<li>' + I.check + '<span>' + esc(b) + '</span></li>';
    }).join('');
    return '<article class="service-card" data-reveal style="--art:' + esc(svc.accent) + ';--art-fg:' + fg + ';--reveal-delay:' + (index * 70) + 'ms">' +
      '<div class="service-art">' +
      (svc.badge ? '<span class="service-badge">' + esc(svc.badge) + '</span>' : '') +
      icon +
      '</div>' +
      '<div class="service-body">' +
      '<div class="service-tags">' +
      '<span class="chip">' + I.home + '<span class="dot" style="background:' + esc(svc.accent) + '"></span>' + esc(HHStore.categoryLabel(svc.category)) + '</span>' +
      '<span class="chip">' + I.clock + esc(svc.duration) + '</span>' +
      '</div>' +
      '<h3 class="service-title">' + esc(svc.title) + '</h3>' +
      '<p class="service-desc">' + esc(svc.description) + '</p>' +
      '<ul class="service-included">' + bullets + '</ul>' +
      '<div class="service-foot">' +
      '<div class="price-block"><strong>' + fmtPrice(svc.price) + '</strong><span>flat · per visit</span></div>' +
      '<button class="btn btn-primary btn-sm" data-book="' + esc(svc.id) + '">Book Service</button>' +
      '</div>' +
      '</div></article>';
  }

  function renderServices() {
    var grid = $('#servicesGrid');
    if (!grid) return;

    if (!HHStore.storageOK) {
      grid.innerHTML = '<div class="state-panel error">' + I.warn +
        '<h3>Storage unavailable</h3><p>The service catalog uses browser localStorage, which is blocked in this session. Enable site data or open the page in a regular browser window, then retry.</p>' +
        '<button class="btn btn-dark btn-sm" data-retry-services>Retry</button></div>';
      return;
    }

    if (!state.servicesLoaded) {
      skeletonGrid();
      window.setTimeout(function () {
        state.servicesLoaded = true;
        renderServices();
      }, 420);
      return;
    }

    var list = HHStore.getServices();
    var filtered = state.filter === 'all' ? list : list.filter(function (s) { return s.category === state.filter; });

    if (!list.length) {
      grid.innerHTML = '<div class="state-panel">' + I.tag +
        '<h3>No services yet</h3><p>The catalog is empty. Seed the demo catalog from the admin panel, then refresh this page.</p>' +
        '<a class="btn btn-outline btn-sm" href="./admin.html">Open demo admin</a></div>';
      return;
    }
    if (!filtered.length) {
      grid.innerHTML = '<div class="state-panel">' + I.tag +
        '<h3>Nothing in this category yet</h3><p>No services match the "' + esc(HHStore.categoryLabel(state.filter)) + '" filter right now. Try another category or view all services.</p></div>';
      return;
    }
    grid.innerHTML = filtered.map(serviceCard).join('');
    observeReveals(grid);
  }

  function renderFilterCounts() {
    var bar = $('#filterBar');
    if (!bar) return;
    var list = HHStore.getServices();
    var counts = { all: list.length };
    HHStore.CATEGORIES.forEach(function (c) {
      counts[c.key] = list.filter(function (s) { return s.category === c.key; }).length;
    });
    var chips = [{ key: 'all', label: 'All services' }].concat(HHStore.CATEGORIES);
    bar.innerHTML = chips.map(function (c) {
      return '<button class="filter-chip" data-filter="' + esc(c.key) + '" aria-pressed="' +
        (state.filter === c.key ? 'true' : 'false') + '">' + esc(c.label) +
        '<span class="count">(' + counts[c.key] + ')</span></button>';
    }).join('');
  }

  function initFilters() {
    var bar = $('#filterBar');
    if (!bar) return;
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.filter = btn.getAttribute('data-filter');
      $$('.filter-chip', bar).forEach(function (c) {
        c.setAttribute('aria-pressed', String(c === btn));
      });
      renderServices();
    });
    bar.addEventListener('click', function (e) {
      if (e.target.closest('[data-retry-services]')) renderServices();
    });
  }

  /* ================= journal ================= */

  function journalIcon(post) {
    var c = String(post.category || '').toLowerCase();
    if (c.indexOf('plumb') > -1) return JOURNAL_ICONS.pipe;
    if (c.indexOf('climate') > -1 || c.indexOf('ac') > -1) return JOURNAL_ICONS.fan;
    return JOURNAL_ICONS.checklist;
  }

  function journalCard(post, index) {
    return '<article class="journal-card" data-reveal style="--reveal-delay:' + (index * 80) + 'ms">' +
      '<div class="journal-art">' + journalIcon(post) + '</div>' +
      '<div class="journal-body">' +
      '<div class="journal-meta"><span class="chip chip-olive">' + esc(post.category) + '</span>' +
      '<span>' + esc(fmtDate(post.date)) + ' · ' + esc(post.readTime || '') + '</span></div>' +
      '<h3 class="journal-title">' + esc(post.title) + '</h3>' +
      '<p class="journal-summary">' + esc(post.summary) + '</p>' +
      '<button class="journal-link" data-read="' + esc(post.id) + '">Read article ' + I.arrow + '</button>' +
      '</div></article>';
  }

  function renderJournal() {
    var grid = $('#journalGrid');
    if (!grid) return;

    if (!HHStore.storageOK) {
      grid.innerHTML = '<div class="state-panel error">' + I.warn +
        '<h3>Storage unavailable</h3><p>Journal posts live in browser localStorage, which is blocked in this session. Enable site data and retry.</p></div>';
      return;
    }

    grid.innerHTML = '<article class="journal-card" data-reveal><div class="journal-art skeleton" style="height:128px"></div><div class="journal-body">' +
      '<div class="skeleton sk-line w40"></div><div class="skeleton sk-line w85"></div><div class="skeleton sk-line w60"></div></div></article>'.repeat(3);

    window.setTimeout(function () {
      var posts = HHStore.getPosts().slice().sort(function (a, b) {
        return String(b.date).localeCompare(String(a.date));
      }).slice(0, 3);

      if (!posts.length) {
        grid.innerHTML = '<div class="state-panel">' + I.tag +
          '<h3>No journal entries yet</h3><p>Home-care articles are seeded on first visit. Add one from the demo admin panel.</p>' +
          '<a class="btn btn-outline btn-sm" href="./admin.html">Open demo admin</a></div>';
        return;
      }
      grid.innerHTML = posts.map(journalCard).join('');
      observeReveals(grid);
    }, 380);
  }

  function openReader(post) {
    var paras = String(post.content || '').split(/\n\s*\n/).filter(Boolean).map(function (p) {
      return '<p>' + esc(p) + '</p>';
    }).join('');
    var html =
      '<article class="modal" role="dialog" aria-modal="true" aria-labelledby="readerTitle">' +
      '<header class="modal-head"><div><h2 id="readerTitle">' + esc(post.title) + '</h2>' +
      '<div class="modal-meta"><span class="chip chip-olive">' + esc(post.category) + '</span>' +
      '<span>' + esc(fmtDate(post.date)) + '</span><span>' + esc(post.readTime || '') + '</span></div></div>' +
      '<button class="icon-btn modal-close" data-close-modal aria-label="Close article">' + I.close + '</button></header>' +
      '<div class="modal-body">' + (paras || '<p class="muted">This post has no content yet.</p>') +
      '<p class="muted">Home Care Journal · Hearth &amp; Hand demo content.</p></div></article>';
    openModal(html);
  }

  /* ================= generic modal ================= */

  function openModal(html) {
    var root = $('#modalRoot');
    if (!root) return;
    state.lastFocus = state.lastFocus || document.activeElement;
    root.innerHTML = html;
    root.hidden = false;
    document.body.classList.add('no-scroll');
    var closeBtn = root.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var root = $('#modalRoot');
    if (!root) return;
    root.hidden = true;
    root.innerHTML = '';
    if (!state.drawerOpen) {
      document.body.classList.remove('no-scroll');
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
      state.lastFocus = null;
    }
  }

  function initModalShell() {
    var root = $('#modalRoot');
    if (!root) return;
    root.addEventListener('click', function (e) {
      if (e.target === root || e.target.closest('[data-close-modal]')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !root.hidden) closeModal();
    });
  }

  /* ================= booking drawer ================= */

  function queueItems() {
    var queue = HHStore.getQueue();
    var services = HHStore.getServices();
    return queue.map(function (q) {
      var svc = services.filter(function (s) { return s.id === q.serviceId; })[0];
      return { booking: q, service: svc };
    }).filter(function (item) { return !!item.service; });
  }

  function openDrawer(opts) {
    var root = $('#drawerRoot');
    if (!root) return;
    opts = opts || {};
    state.drawerOpen = true;
    state.lastFocus = state.lastFocus || document.activeElement;
    if (opts.view) state.drawerView = opts.view;
    if (opts.serviceId) { state.serviceId = opts.serviceId; state.drawerView = 'book'; }
    if (opts.view === 'book' && !state.serviceId) state.serviceId = firstServiceId();
    if (!HHStore.storageOK) state.drawerView = 'error';
    root.hidden = false;
    document.body.classList.add('no-scroll');
    renderDrawer();
    var heading = $('#drawerTitle');
    if (heading) heading.focus();
  }

  function closeDrawer() {
    var root = $('#drawerRoot');
    if (!root) return;
    state.drawerOpen = false;
    root.hidden = true;
    document.body.classList.remove('no-scroll');
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
    state.lastFocus = null;
    if (state.drawerView === 'success') { state.drawerView = 'book'; state.refs = null; }
  }

  function drawerHead(title, sub) {
    return '<header class="drawer-head"><div><h2 id="drawerTitle" tabindex="-1">' + title + '</h2>' +
      (sub ? '<p class="drawer-sub">' + sub + '</p>' : '') + '</div>' +
      '<button class="icon-btn" data-close-drawer aria-label="Close booking panel">' + I.close + '</button></header>';
  }

  function contactFields(prefix) {
    var c = state.contact;
    return '<div class="form-grid" style="grid-template-columns:1fr">' +
      '<div class="field"><label for="' + prefix + '-name">Full name <span class="req">*</span></label>' +
      '<input id="' + prefix + '-name" type="text" autocomplete="name" placeholder="e.g. Alex Morgan" value="' + esc(c.name) + '"></div>' +
      '<div class="field"><label for="' + prefix + '-phone">Phone <span class="req">*</span></label>' +
      '<input id="' + prefix + '-phone" type="tel" autocomplete="tel" placeholder="(555) 201-8842" value="' + esc(c.phone) + '"></div>' +
      '<div class="field"><label for="' + prefix + '-address">Service address <span class="req">*</span></label>' +
      '<input id="' + prefix + '-address" type="text" autocomplete="street-address" placeholder="Street, unit, city" value="' + esc(c.address) + '"></div>' +
      '<div class="field"><label for="' + prefix + '-notes">Access notes <span class="hint">(optional)</span></label>' +
      '<textarea id="' + prefix + '-notes" rows="2" placeholder="Gate code, pets, parking…">' + esc(c.notes) + '</textarea></div>' +
      '</div>';
  }

  function slotButtonsHTML(serviceId, dateStr) {
    if (!dateStr) {
      return '<div class="slot-note">' + I.calendar + '<span>Pick a date to load arrival windows.</span></div>';
    }
    var html = '<div class="slot-grid">';
    SLOTS.forEach(function (s) {
      var ok = HHStore.slotAvailable(dateStr, s.label, serviceId);
      html += '<button type="button" class="slot-btn" data-slot="' + s.id + '" aria-pressed="' +
        (state.slot === s.id ? 'true' : 'false') + '"' + (ok ? '' : ' disabled') + '>' +
        s.label + '<small>' + (ok ? s.tag : 'Booked') + '</small></button>';
    });
    html += '</div>';
    var any = SLOTS.some(function (s) { return HHStore.slotAvailable(dateStr, s.label, serviceId); });
    if (!any) html += '<div class="slot-note">' + I.warn + '<span>Fully booked on this date — try another day.</span></div>';
    else html += '<div class="slot-note">' + I.clock + '<span>2-hour arrival windows · you get a confirmation the moment the pro is assigned.</span></div>';
    return html;
  }

  function serviceOptionsHTML() {
    return HHStore.getServices().map(function (s) {
      var active = state.serviceId === s.id;
      return '<button type="button" class="svc-option" data-pick="' + esc(s.id) + '" aria-pressed="' + active + '">' +
        '<span class="so-dot" style="--so-color:' + esc(s.accent) + '"></span>' +
        '<span><span class="so-name">' + esc(s.title) + '</span>' +
        '<span class="so-meta" style="display:block">' + esc(s.duration) + ' · ' + esc(HHStore.categoryLabel(s.category)) + '</span></span>' +
        '<span class="so-price">' + fmtPrice(s.price) + '</span></button>';
    }).join('');
  }

  function renderDrawer() {
    var root = $('#drawerRoot');
    if (!root) return;

    /* ---------- error (storage blocked) ---------- */
    if (state.drawerView === 'error') {
      root.querySelector('.drawer').innerHTML = drawerHead('Storage unavailable', 'Booking data needs browser storage') +
        '<div class="drawer-body"><div class="state-panel state-compact error">' + I.warn +
        '<h3>localStorage is blocked</h3><p>Your browser is blocking site data for this page, so the booking queue cannot be saved. Allow cookies/site data and retry.</p>' +
        '<button class="btn btn-dark btn-sm" data-retry-storage>Retry</button></div></div>';
      return;
    }

    /* ---------- success ---------- */
    if (state.drawerView === 'success') {
      var rows = (state.refs || []).map(function (r) {
        var svc = HHStore.getServices().filter(function (s) { return s.id === r.serviceId; })[0];
        return '<div class="ref-row"><span>' + esc(svc ? svc.title : 'Service') + ' · ' + esc(fmtDate(r.date)) + '</span><code>' + esc(r.ref) + '</code></div>';
      }).join('');
      root.querySelector('.drawer').innerHTML = drawerHead('Booking requests sent', 'Demo confirmation — nothing was actually dispatched') +
        '<div class="drawer-body"><div class="success-panel">' +
        '<div class="success-icon">' + I.check.replace('width="16" height="16"', 'width="30" height="30"') + '</div>' +
        '<h3>You are on the schedule</h3>' +
        '<p>A dispatcher would confirm each window by SMS within 15 minutes. Keep the reference codes below — they are demo codes.</p>' +
        '<div class="ref-list">' + rows + '</div>' +
        '<button class="btn btn-primary btn-block" data-done>Back to services</button>' +
        '</div></div>';
      return;
    }

    /* ---------- queue ---------- */
    if (state.drawerView === 'queue') {
      var items = queueItems();
      var listHTML;
      if (!items.length) {
        listHTML = '<div class="state-panel state-compact">' + I.bag +
          '<h3>Your booking queue is empty</h3><p>Pick a service, choose an arrival window, and add it to the queue. You can bundle several services into one request.</p>' +
          '<button class="btn btn-outline btn-sm" data-browse-services>Browse services</button></div>';
      } else {
        var total = items.reduce(function (sum, it) { return sum + Number(it.service.price || 0); }, 0);
        listHTML = '<div class="queue-list">' + items.map(function (it) {
          return '<div class="queue-item"><span class="qi-dot" style="--so-color:' + esc(it.service.accent) + '"></span>' +
            '<span><span class="qi-name">' + esc(it.service.title) + '</span>' +
            '<span class="qi-meta" style="display:block">' + esc(fmtDate(it.booking.date)) + ' · ' + esc(slotLabel(it.booking.slot)) + '</span></span>' +
            '<span class="qi-price">' + fmtPrice(it.service.price) + '</span>' +
            '<button class="qi-remove" data-remove="' + esc(it.booking.key) + '" aria-label="Remove ' + esc(it.service.title) + ' from queue">' + I.close + '</button>' +
            '</div>';
        }).join('') + '</div>' +
          '<div class="summary-card">' +
          '<div class="summary-row"><span>Services (' + items.length + ')</span><strong>' + fmtPrice(total) + '</strong></div>' +
          '<div class="summary-row"><span>Call-out &amp; inspection</span><strong>$0</strong></div>' +
          '<div class="summary-row total"><span>Total due after service</span><strong>' + fmtPrice(total) + '</strong></div>' +
          '</div>';
      }
      root.querySelector('.drawer').innerHTML = drawerHead('Booking queue', 'One request, every service — flat prices locked') +
        '<div class="drawer-body">' + listHTML +
        (items.length ? '<div class="drawer-section-title"><span class="step-no">3</span>Your details</div>' + contactFields('q') +
          '<div class="field-error" id="qError" hidden>' + I.warn + '<span></span></div>' +
          '<div class="drawer-actions"><button class="btn btn-primary btn-block" data-confirm-queue>Confirm booking requests</button>' +
          '<button class="btn btn-ghost btn-sm" data-goto-book>Add another service</button></div>' : '') +
        '</div>';
      syncContactInputs('q');
      return;
    }

    /* ---------- book (default) ---------- */
    var svc = HHStore.getServices().filter(function (s) { return s.id === state.serviceId; })[0] || null;
    var queueCount = HHStore.getQueue().length;
    var bodyHTML =
      '<div class="drawer-section-title"><span class="step-no">1</span>Choose a service</div>' +
      '<div class="svc-options">' + serviceOptionsHTML() + '</div>' +
      '<div class="drawer-section-title"><span class="step-no">2</span>Pick date &amp; arrival window</div>' +
      '<div class="field"><label for="bkDate">Preferred date</label>' +
      '<input id="bkDate" type="date" min="' + isoToday(0) + '" max="' + isoToday(45) + '" value="' + esc(state.date) + '"></div>' +
      '<div id="slotArea">' + slotButtonsHTML(state.serviceId, state.date) + '</div>' +
      '<div class="drawer-section-title"><span class="step-no">3</span>Your details</div>' +
      contactFields('b') +
      '<div class="field-error" id="bkError" hidden>' + I.warn + '<span></span></div>' +
      '<div class="summary-card">' +
      (svc
        ? '<div class="summary-row"><span>' + esc(svc.title) + '</span><strong>' + fmtPrice(svc.price) + '</strong></div>' +
          '<div class="summary-row"><span>Call-out &amp; inspection</span><strong>$0</strong></div>' +
          '<div class="summary-row total"><span>Fixed total</span><strong>' + fmtPrice(svc.price) + '</strong></div>'
        : '<div class="summary-row"><span>Select a service</span><strong>—</strong></div>') +
      '</div>' +
      '<div class="drawer-actions">' +
      '<button class="btn btn-primary btn-block" data-add-queue' + (svc ? '' : ' disabled') + '>Add to booking queue</button>' +
      (queueCount ? '<button class="btn btn-outline btn-block" data-goto-queue>Review queue (' + queueCount + ')</button>' : '') +
      '</div>' +
      '<p class="slot-note">' + I.info + '<span>Demo booking flow — no real technician is dispatched and nothing is charged.</span></p>';

    root.querySelector('.drawer').innerHTML = drawerHead('Book a pro', 'Flat price locked before you commit') +
      '<div class="drawer-body">' + bodyHTML + '</div>';

    var dateInput = $('#bkDate');
    if (dateInput) {
      dateInput.addEventListener('change', function () {
        state.date = dateInput.value || '';
        state.slot = '';
        loadSlots();
      });
    }
    syncContactInputs('b');
  }

  function syncContactInputs(prefix) {
    ['name', 'phone', 'address', 'notes'].forEach(function (key) {
      var el = $('#' + prefix + '-' + key);
      if (el && el.value !== state.contact[key]) el.value = state.contact[key] || '';
    });
  }

  function slotLabel(id) {
    var s = SLOTS.filter(function (x) { return x.id === id; })[0];
    return s ? s.label : id;
  }

  function loadSlots() {
    var area = $('#slotArea');
    if (!area) return;
    var token = ++state.slotsToken;
    area.innerHTML = '<div class="slot-grid">' +
      '<div class="skeleton" style="height:44px"></div><div class="skeleton" style="height:44px"></div><div class="skeleton" style="height:44px"></div>' +
      '<div class="skeleton" style="height:44px"></div><div class="skeleton" style="height:44px"></div><div class="skeleton" style="height:44px"></div></div>';
    window.setTimeout(function () {
      if (token !== state.slotsToken) return; /* stale */
      area.innerHTML = slotButtonsHTML(state.serviceId, state.date);
    }, 260);
  }

  function validateContact(prefix) {
    ['name', 'phone', 'address', 'notes'].forEach(function (key) {
      var el = $('#' + prefix + '-' + key);
      if (el) state.contact[key] = el.value.trim();
    });
    var c = state.contact;
    if (!c.name || c.name.length < 2) return 'Please add your full name.';
    if (digitsOnly(c.phone).length < 7) return 'Please add a reachable phone number.';
    if (!c.address || c.address.length < 6) return 'Please add the service address.';
    return null;
  }

  function setFieldError(id, msg) {
    var box = $('#' + id);
    if (!box) return;
    if (msg) { box.hidden = false; box.querySelector('span').textContent = msg; }
    else box.hidden = true;
  }

  function initDrawerShell() {
    var root = $('#drawerRoot');
    if (!root) return;

    root.addEventListener('click', function (e) {
      var t = e.target;

      if (t === root || t.closest('[data-close-drawer]')) { closeDrawer(); return; }

      if (t.closest('[data-retry-storage]')) {
        if (HHStore.storageOK) { state.drawerView = 'book'; renderDrawer(); }
        else toast('Storage is still blocked — check browser site-data settings.', 'warn');
        return;
      }

      if (t.closest('[data-browse-services]')) { closeDrawer(); scrollToId('services'); return; }
      if (t.closest('[data-goto-book]')) { state.drawerView = 'book'; renderDrawer(); return; }
      if (t.closest('[data-goto-queue]')) { state.drawerView = 'queue'; renderDrawer(); return; }
      if (t.closest('[data-done]')) { closeDrawer(); scrollToId('services'); return; }

      var pick = t.closest('[data-pick]');
      if (pick) {
        state.serviceId = pick.getAttribute('data-pick');
        state.slot = '';
        renderDrawer();
        return;
      }

      var slotBtn = t.closest('[data-slot]');
      if (slotBtn && !slotBtn.disabled) {
        state.slot = slotBtn.getAttribute('data-slot');
        $$('.slot-btn', root).forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === slotBtn));
        });
        return;
      }

      var removeBtn = t.closest('[data-remove]');
      if (removeBtn) {
        HHStore.removeFromQueue(removeBtn.getAttribute('data-remove'));
        toast('Removed from booking queue.');
        renderDrawer();
        return;
      }

      if (t.closest('[data-add-queue]')) { addToQueueAction(); return; }
      if (t.closest('[data-confirm-queue]')) { confirmQueueAction(); return; }
    });

    /* live-sync contact fields to state */
    root.addEventListener('input', function (e) {
      var id = e.target.id || '';
      var prefix = id.slice(0, 1);
      if (prefix === 'b' || prefix === 'q') {
        ['name', 'phone', 'address', 'notes'].forEach(function (key) {
          if (id === prefix + '-' + key) state.contact[key] = e.target.value;
        });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.drawerOpen) closeDrawer();
    });
  }

  function addToQueueAction() {
    var err = validateContact('b');
    setFieldError('bkError', err);
    if (err) { toast(err, 'warn'); return; }
    if (!state.serviceId) { toast('Choose a service first.', 'warn'); return; }
    if (!state.date) { toast('Pick a preferred date.', 'warn'); return; }
    if (!state.slot) { toast('Choose an arrival window.', 'warn'); return; }
    var res = HHStore.addToQueue({ serviceId: state.serviceId, date: state.date, slot: state.slot });
    if (!res.ok) { toast('That service and window is already in your queue.', 'warn'); return; }
    state.slot = '';
    toast('Added to your booking queue.');
    renderDrawer();
  }

  function confirmQueueAction() {
    var items = queueItems();
    if (!items.length) { state.drawerView = 'queue'; renderDrawer(); return; }
    var err = validateContact('q');
    setFieldError('qError', err);
    if (err) { toast(err, 'warn'); return; }
    var missing = items.filter(function (it) { return !it.booking.date || !it.booking.slot; });
    if (missing.length) { toast('One or more queued bookings has no date or window.', 'warn'); return; }
    var res = HHStore.confirmQueue({
      name: state.contact.name, phone: state.contact.phone, address: state.contact.address
    });
    if (!res.ok) { toast('Nothing to confirm — the queue is empty.', 'warn'); return; }
    state.refs = res.refs;
    state.drawerView = 'success';
    renderDrawer();
    toast('Booking requests confirmed (demo).');
  }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= global delegation ================= */

  function initGlobalClicks() {
    document.addEventListener('click', function (e) {
      var bookBtn = e.target.closest('[data-book]');
      if (bookBtn) {
        openDrawer({ view: 'book', serviceId: bookBtn.getAttribute('data-book') });
        return;
      }
      var readBtn = e.target.closest('[data-read]');
      if (readBtn) {
        var id = readBtn.getAttribute('data-read');
        var post = HHStore.getPosts().filter(function (p) { return p.id === id; })[0];
        if (post) openReader(post);
        return;
      }
      var retry = e.target.closest('[data-retry-services]');
      if (retry) { state.servicesLoaded = false; renderServices(); renderFilterCounts(); }
    });
  }

  function observeReveals(scope) {
    var els = $$('[data-reveal]', scope).filter(function (el) { return !el.classList.contains('in-view'); });
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ================= boot ================= */

  function init() {
    HHStore.ensureSeed();

    initHeader();
    initScrollFX();
    initReveal();
    initModalShell();
    initDrawerShell();
    initGlobalClicks();
    initFilters();

    renderFilterCounts();
    renderServices();
    renderJournal();
    updateBadge();

    HHStore.on('queue', updateBadge);
    HHStore.on('services', function () {
      renderFilterCounts();
      state.servicesLoaded = true;
      renderServices();
    });

    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    if (window.HHMotion && window.HHMotion.init) window.HHMotion.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.HHApp = { toast: toast, openDrawer: openDrawer };
})();
