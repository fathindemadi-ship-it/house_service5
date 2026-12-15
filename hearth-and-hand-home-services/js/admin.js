/* ==========================================================================
   Hearth & Hand — admin.js
   Demo admin dashboard: front-end login gate (NOT production-secure — see the
   on-screen disclaimer), service CRUD, journal CRUD, reset-demo-data.
   All data lives in localStorage via window.HHStore. Classic script (file://).
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = HHStore.esc;
  var fmtPrice = HHStore.fmtPrice;
  var fmtDate = HHStore.fmtDate;

  /* Demo credentials — intentionally client-side, this is a demo. */
  var DEMO_USER = 'admin@hearthandhand.demo';
  var DEMO_PASS = 'homepro2026';

  var ACCENTS = ['#8B865C', '#D87355', '#0F1B36', '#D3BBA3', '#55513A', '#A64F35'];

  var I = {
    check: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5l4 4 9-9"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5L21.5 20h-19L12 3.5z"/><path d="M12 10v4.5M12 17.2h.01"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11.5V16"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7l9 9-7 7-9-9V4z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.7L3 17.7 6.3 21l5.5-5.5a4.5 4.5 0 0 0 5.7-6L14 13l-3-3 3.5-3.5z"/></svg>'
  };

  /* ================= toasts ================= */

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

  /* ================= modal ================= */

  function openModal(html) {
    var root = $('#modalRoot');
    if (!root) return;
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
    document.body.classList.remove('no-scroll');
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

  function confirmModal(opts) {
    var html =
      '<article class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">' +
      '<header class="modal-head"><div><h2 id="confirmTitle" style="font-size:1.25rem">' + esc(opts.title) + '</h2></div>' +
      '<button class="icon-btn modal-close" data-close-modal aria-label="Close dialog">' + I.close + '</button></header>' +
      '<div class="modal-body"><p class="muted" style="color:var(--ink-soft)">' + esc(opts.message) + '</p>' +
      '<div class="form-actions"><button class="btn btn-ghost" data-close-modal>Cancel</button>' +
      '<button class="btn btn-danger" id="confirmYes">' + esc(opts.confirmLabel || 'Confirm') + '</button></div>' +
      '</div></article>';
    openModal(html);
    $('#confirmYes').addEventListener('click', function () {
      closeModal();
      opts.onConfirm();
    });
  }

  /* ================= auth ================= */

  function showAuth() {
    $('#authView').hidden = false;
    $('#appView').hidden = true;
    var email = $('#loginEmail');
    if (email) email.focus();
  }

  function showApp() {
    $('#authView').hidden = true;
    $('#appView').hidden = false;
    selectTab('overview');
    renderAll();
  }

  function initAuth() {
    var form = $('#loginForm');
    var err = $('#loginError');

    $('#fillCreds').addEventListener('click', function () {
      $('#loginEmail').value = DEMO_USER;
      $('#loginPassword').value = DEMO_PASS;
      err.hidden = true;
      toast('Demo credentials filled.');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!HHStore.storageOK) {
        err.hidden = false;
        err.querySelector('span').textContent = 'Browser storage is blocked, so the demo dashboard cannot run. Allow site data and reload.';
        return;
      }
      var email = $('#loginEmail').value.trim().toLowerCase();
      var pass = $('#loginPassword').value;
      if (email === DEMO_USER && pass === DEMO_PASS) {
        HHStore.setSession(email);
        err.hidden = true;
        showApp();
        toast('Signed in to the demo dashboard.');
      } else {
        err.hidden = false;
        err.querySelector('span').textContent = 'Incorrect email or password. Hint: use the demo credentials above.';
      }
    });

    $('#logoutBtn').addEventListener('click', function () {
      HHStore.clearSession();
      showAuth();
      toast('Signed out.');
    });

    $('#viewSiteBtn').addEventListener('click', function () {
      window.location.href = './index.html';
    });
  }

  /* ================= tabs ================= */

  function selectTab(name) {
    $$('.admin-tab').forEach(function (tab) {
      tab.setAttribute('aria-selected', String(tab.getAttribute('data-tab') === name));
    });
    ['overview', 'services', 'journal'].forEach(function (id) {
      var panel = $('#tab-' + id);
      if (panel) panel.hidden = id !== name;
    });
  }

  function initTabs() {
    $$('.admin-tab').forEach(function (tab) {
      tab.addEventListener('click', function () { selectTab(tab.getAttribute('data-tab')); });
    });
  }

  /* ================= overview ================= */

  function renderOverview() {
    var services = HHStore.getServices();
    var posts = HHStore.getPosts();
    var avg = services.length
      ? services.reduce(function (s, x) { return s + Number(x.price || 0); }, 0) / services.length
      : 0;

    var stats = [
      { label: 'Services published', value: String(services.length), sub: 'shown in the public catalog' },
      { label: 'Journal articles', value: String(posts.length), sub: 'rendered in Home Care Journal' },
      { label: 'Avg. flat price', value: services.length ? fmtPrice(avg) : '—', sub: 'across the catalog' },
      { label: 'Storage', value: HHStore.storageOK ? 'Ready' : 'Blocked', sub: 'localStorage demo data' }
    ];

    $('#statsGrid').innerHTML = stats.map(function (s) {
      return '<div class="stat-card"><span class="sc-label">' + esc(s.label) + '</span>' +
        '<strong>' + esc(s.value) + '</strong><span>' + esc(s.sub) + '</span></div>';
    }).join('');
  }

  /* ================= services CRUD ================= */

  function renderServiceTable() {
    var wrap = $('#serviceTableWrap');
    var services = HHStore.getServices();
    var countChip = $('#svcCountChip');
    if (countChip) countChip.textContent = services.length + (services.length === 1 ? ' service' : ' services');

    if (!HHStore.storageOK) {
      wrap.innerHTML = '<div class="state-panel state-compact error">' + I.warn +
        '<h3>Storage unavailable</h3><p>localStorage is blocked, so demo data cannot be read or saved.</p></div>';
      return;
    }
    if (!services.length) {
      wrap.innerHTML = '<div class="state-panel state-compact">' + I.tag +
        '<h3>No services yet</h3><p>Add your first service package, or reset the demo data from the header.</p>' +
        '<button class="btn btn-outline btn-sm" id="emptyResetBtn">Reset demo data</button></div>';
      var er = $('#emptyResetBtn');
      if (er) er.addEventListener('click', resetDemoAction);
      return;
    }

    var rows = services.map(function (s) {
      return '<tr>' +
        '<td data-label="Service"><div class="cell-svc"><span class="dot" style="background:' + esc(s.accent) + '"></span>' +
        '<span><strong>' + esc(s.title) + '</strong><small>' + esc(s.duration || '—') + '</small></span></div></td>' +
        '<td data-label="Category"><span class="cat-tag" data-cat="' + esc(s.category) + '">' + esc(HHStore.categoryLabel(s.category)) + '</span></td>' +
        '<td data-label="Flat price"><strong>' + fmtPrice(s.price) + '</strong></td>' +
        '<td data-label="Updated">' + esc(s.updatedAt ? new Date(s.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—') + '</td>' +
        '<td class="cell-actions" data-label="Actions"><div class="row-actions">' +
        '<button class="btn btn-outline btn-xs" data-edit-service="' + esc(s.id) + '">Edit</button>' +
        '<button class="btn btn-danger btn-xs" data-del-service="' + esc(s.id) + '">Delete</button>' +
        '</div></td></tr>';
    }).join('');

    wrap.innerHTML =
      '<div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>Service</th><th>Category</th><th>Flat price</th><th>Updated</th><th style="text-align:right">Actions</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }

  function swatchRow(selected) {
    return '<div class="swatch-row" role="group" aria-label="Accent color">' + ACCENTS.map(function (c) {
      return '<button type="button" class="swatch" data-swatch="' + c + '" style="background:' + c + '" aria-pressed="' +
        (c === selected ? 'true' : 'false') + '" aria-label="Accent color ' + c + '"></button>';
    }).join('') + '</div>';
  }

  function openServiceModal(svc) {
    var isEdit = !!svc;
    svc = svc || { accent: ACCENTS[0] };
    var html =
      '<article class="modal" role="dialog" aria-modal="true" aria-labelledby="svcFormTitle">' +
      '<header class="modal-head"><div><h2 id="svcFormTitle">' + (isEdit ? 'Edit service' : 'Add service') + '</h2>' +
      '<div class="modal-meta">Flat pricing shown publicly, exactly as entered</div></div>' +
      '<button class="icon-btn modal-close" data-close-modal aria-label="Close form">' + I.close + '</button></header>' +
      '<div class="modal-body"><form id="svcForm" novalidate>' +
      '<div class="form-grid">' +
      '<div class="field full"><label for="sfTitle">Title <span class="req">*</span></label>' +
      '<input id="sfTitle" name="title" type="text" placeholder="e.g. Refrigerator Coil &amp; Seal Service" value="' + esc(svc.title || '') + '"></div>' +
      '<div class="field"><label for="sfCategory">Category <span class="req">*</span></label>' +
      '<select id="sfCategory" name="category">' + HHStore.CATEGORIES.map(function (c) {
        return '<option value="' + c.key + '"' + (svc.category === c.key ? ' selected' : '') + '>' + esc(c.label) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label for="sfPrice">Flat price ($) <span class="req">*</span></label>' +
      '<input id="sfPrice" name="price" type="number" min="0" step="0.5" placeholder="89" value="' + esc(svc.price != null ? svc.price : '') + '"></div>' +
      '<div class="field"><label for="sfDuration">Estimated duration</label>' +
      '<input id="sfDuration" name="duration" type="text" placeholder="2 – 2.5 hrs" value="' + esc(svc.duration || '') + '"></div>' +
      '<div class="field"><label for="sfBadge">Badge (optional)</label>' +
      '<input id="sfBadge" name="badge" type="text" placeholder="Most booked" value="' + esc(svc.badge || '') + '"></div>' +
      '<div class="field full"><label for="sfDescription">Short description</label>' +
      '<textarea id="sfDescription" name="description" rows="2" placeholder="One or two sentences shown on the service card">' + esc(svc.description || '') + '</textarea></div>' +
      '<div class="field full"><label for="sfBullets">What&#39;s included <span class="hint">(one item per line)</span></label>' +
      '<textarea id="sfBullets" name="bullets" rows="4" placeholder="Coil &amp; blower chemical wash&#10;Drain-line flush">' + esc((svc.bullets || []).join('\n')) + '</textarea></div>' +
      '<div class="field full"><label>Accent color</label>' + swatchRow(svc.accent) + '</div>' +
      '</div>' +
      '<div class="field-error" id="svcFormError" hidden>' + I.warn + '<span></span></div>' +
      '<div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>' +
      '<button type="submit" class="btn btn-dark">' + (isEdit ? 'Save changes' : 'Add service') + '</button></div>' +
      '</form></div></article>';

    openModal(html);

    $$('#svcForm [data-swatch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('#svcForm [data-swatch]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      });
    });

    $('#svcForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#sfTitle').value.trim();
      var price = parseFloat($('#sfPrice').value);
      var err = null;
      if (!title || title.length < 3) err = 'Please add a service title (3+ characters).';
      else if (isNaN(price) || price <= 0) err = 'Flat price must be a number above zero.';
      if (err) {
        var box = $('#svcFormError');
        box.hidden = false;
        box.querySelector('span').textContent = err;
        return;
      }
      var active = $('#svcForm [data-swatch][aria-pressed="true"]');
      var bullets = $('#sfBullets').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      HHStore.saveService({
        id: isEdit ? svc.id : undefined,
        title: title,
        category: $('#sfCategory').value,
        price: price,
        duration: $('#sfDuration').value.trim() || 'approx. 90 min',
        badge: $('#sfBadge').value.trim(),
        description: $('#sfDescription').value.trim(),
        bullets: bullets,
        accent: active ? active.getAttribute('data-swatch') : svc.accent
      });
      closeModal();
      renderAll();
      toast(isEdit ? 'Service updated.' : 'Service added to the catalog.');
    });
  }

  function deleteServiceAction(id) {
    var svc = HHStore.getServices().filter(function (s) { return s.id === id; })[0];
    confirmModal({
      title: 'Delete service?',
      message: '“' + (svc ? svc.title : 'This service') + '” will be removed from the public catalog and any queued bookings for it are dropped. This cannot be undone.',
      confirmLabel: 'Delete service',
      onConfirm: function () {
        HHStore.deleteService(id);
        renderAll();
        toast('Service deleted.', 'warn');
      }
    });
  }

  /* ================= journal CRUD ================= */

  function renderPostTable() {
    var wrap = $('#postTableWrap');
    var posts = HHStore.getPosts().slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var countChip = $('#postCountChip');
    if (countChip) countChip.textContent = posts.length + (posts.length === 1 ? ' article' : ' articles');

    if (!HHStore.storageOK) {
      wrap.innerHTML = '<div class="state-panel state-compact error">' + I.warn +
        '<h3>Storage unavailable</h3><p>localStorage is blocked, so demo data cannot be read or saved.</p></div>';
      return;
    }
    if (!posts.length) {
      wrap.innerHTML = '<div class="state-panel state-compact">' + I.book +
        '<h3>No journal entries yet</h3><p>Write your first home-care article, or reset the demo data from the header.</p>' +
        '<button class="btn btn-outline btn-sm" id="emptyResetBtn2">Reset demo data</button></div>';
      var er = $('#emptyResetBtn2');
      if (er) er.addEventListener('click', resetDemoAction);
      return;
    }

    var rows = posts.map(function (p) {
      return '<tr>' +
        '<td data-label="Article"><span><strong>' + esc(p.title) + '</strong><small style="display:block;color:var(--ink-soft)">' + esc((p.summary || '').slice(0, 74)) + ((p.summary || '').length > 74 ? '…' : '') + '</small></span></td>' +
        '<td data-label="Category"><span class="cat-tag">' + esc(p.category) + '</span></td>' +
        '<td data-label="Date">' + esc(fmtDate(p.date)) + '</td>' +
        '<td data-label="Read time">' + esc(p.readTime || '—') + '</td>' +
        '<td class="cell-actions" data-label="Actions"><div class="row-actions">' +
        '<button class="btn btn-outline btn-xs" data-edit-post="' + esc(p.id) + '">Edit</button>' +
        '<button class="btn btn-danger btn-xs" data-del-post="' + esc(p.id) + '">Delete</button>' +
        '</div></td></tr>';
    }).join('');

    wrap.innerHTML =
      '<div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>Article</th><th>Category</th><th>Date</th><th>Read time</th><th style="text-align:right">Actions</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }

  function openPostModal(post) {
    var isEdit = !!post;
    post = post || { date: new Date().toISOString().slice(0, 10) };
    var html =
      '<article class="modal" role="dialog" aria-modal="true" aria-labelledby="postFormTitle">' +
      '<header class="modal-head"><div><h2 id="postFormTitle">' + (isEdit ? 'Edit article' : 'New article') + '</h2>' +
      '<div class="modal-meta">Published in the public Home Care Journal</div></div>' +
      '<button class="icon-btn modal-close" data-close-modal aria-label="Close form">' + I.close + '</button></header>' +
      '<div class="modal-body"><form id="postForm" novalidate>' +
      '<div class="form-grid">' +
      '<div class="field full"><label for="pfTitle">Title <span class="req">*</span></label>' +
      '<input id="pfTitle" name="title" type="text" placeholder="e.g. Gutter Care Before the First Storm" value="' + esc(post.title || '') + '"></div>' +
      '<div class="field"><label for="pfCategory">Category</label>' +
      '<input id="pfCategory" name="category" type="text" placeholder="Climate Care" value="' + esc(post.category || '') + '"></div>' +
      '<div class="field"><label for="pfDate">Date <span class="req">*</span></label>' +
      '<input id="pfDate" name="date" type="date" value="' + esc(post.date || '') + '"></div>' +
      '<div class="field"><label for="pfRead">Read time</label>' +
      '<input id="pfRead" name="readTime" type="text" placeholder="4 min read" value="' + esc(post.readTime || '') + '"></div>' +
      '<div class="field full"><label for="pfSummary">Summary <span class="req">*</span></label>' +
      '<textarea id="pfSummary" name="summary" rows="2" placeholder="Shown on the journal card — keep it to two lines">' + esc(post.summary || '') + '</textarea></div>' +
      '<div class="field full"><label for="pfContent">Full content <span class="req">*</span> <span class="hint">(separate paragraphs with a blank line)</span></label>' +
      '<textarea id="pfContent" name="content" rows="8" placeholder="First paragraph…&#10;&#10;Second paragraph…">' + esc(post.content || '') + '</textarea></div>' +
      '</div>' +
      '<div class="field-error" id="postFormError" hidden>' + I.warn + '<span></span></div>' +
      '<div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Cancel</button>' +
      '<button type="submit" class="btn btn-dark">' + (isEdit ? 'Save changes' : 'Publish article') + '</button></div>' +
      '</form></div></article>';

    openModal(html);

    $('#postForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#pfTitle').value.trim();
      var summary = $('#pfSummary').value.trim();
      var content = $('#pfContent').value.trim();
      var date = $('#pfDate').value;
      var err = null;
      if (!title || title.length < 4) err = 'Please add an article title.';
      else if (!date) err = 'Please pick a publication date.';
      else if (!summary) err = 'A short summary is required for the journal card.';
      else if (!content || content.length < 40) err = 'The full content is required (at least a couple of paragraphs).';
      if (err) {
        var box = $('#postFormError');
        box.hidden = false;
        box.querySelector('span').textContent = err;
        return;
      }
      HHStore.savePost({
        id: isEdit ? post.id : undefined,
        title: title,
        category: $('#pfCategory').value.trim() || 'Home Care',
        date: date,
        readTime: $('#pfRead').value.trim() || '4 min read',
        summary: summary,
        content: content
      });
      closeModal();
      renderAll();
      toast(isEdit ? 'Article updated.' : 'Article published.');
    });
  }

  function deletePostAction(id) {
    var post = HHStore.getPosts().filter(function (p) { return p.id === id; })[0];
    confirmModal({
      title: 'Delete article?',
      message: '“' + (post ? post.title : 'This article') + '” will be removed from the Home Care Journal. This cannot be undone.',
      confirmLabel: 'Delete article',
      onConfirm: function () {
        HHStore.deletePost(id);
        renderAll();
        toast('Article deleted.', 'warn');
      }
    });
  }

  /* ================= reset demo ================= */

  function resetDemoAction() {
    confirmModal({
      title: 'Reset demo data?',
      message: 'Services and journal articles will be restored to the original demo seed, and the public booking queue is cleared. Any edits you made are lost.',
      confirmLabel: 'Reset demo data',
      onConfirm: function () {
        HHStore.resetDemo();
        renderAll();
        toast('Demo data restored to defaults.');
      }
    });
  }

  /* ================= global wiring ================= */

  function renderAll() {
    renderOverview();
    renderServiceTable();
    renderPostTable();
  }

  function initTableClicks() {
    document.addEventListener('click', function (e) {
      var el;
      if ((el = e.target.closest('[data-edit-service]'))) {
        var svc = HHStore.getServices().filter(function (s) { return s.id === el.getAttribute('data-edit-service'); })[0];
        openServiceModal(svc);
      } else if ((el = e.target.closest('[data-del-service]'))) {
        deleteServiceAction(el.getAttribute('data-del-service'));
      } else if ((el = e.target.closest('[data-edit-post]'))) {
        var post = HHStore.getPosts().filter(function (p) { return p.id === el.getAttribute('data-edit-post'); })[0];
        openPostModal(post);
      } else if ((el = e.target.closest('[data-del-post]'))) {
        deletePostAction(el.getAttribute('data-del-post'));
      } else if (e.target.closest('#resetDemoBtn')) {
        resetDemoAction();
      } else if (e.target.closest('#addServiceBtn')) {
        openServiceModal(null);
      } else if (e.target.closest('#addPostBtn')) {
        openPostModal(null);
      }
    });
  }

  function boot() {
    HHStore.ensureSeed();
    initModalShell();
    initTabs();
    initTableClicks();
    initAuth();

    if (!HHStore.storageOK) {
      showApp();
      toast('localStorage is blocked — demo data cannot load.', 'warn');
      return;
    }
    if (HHStore.getSession()) showApp();
    else showAuth();

    HHStore.on('services', renderAll);
    HHStore.on('posts', renderAll);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.HHAdmin = { openServiceModal: openServiceModal, openPostModal: openPostModal };
})();
