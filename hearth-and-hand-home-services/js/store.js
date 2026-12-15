/* ==========================================================================
   Hearth & Hand — store.js
   localStorage data layer: seed data, service/article CRUD, booking queue,
   tiny pub/sub, shared helpers. No backend — demonstration data only.
   Exposed as window.HHStore (classic script, works over file://).
   ========================================================================== */
(function () {
  'use strict';

  var KEYS = {
    services: 'hh_services_v1',
    posts: 'hh_posts_v1',
    queue: 'hh_queue_v1',
    seeded: 'hh_seeded_v1'
  };

  var SESSION_KEY = 'hh_admin_session';

  /* ---------------- Categories ---------------- */
  var CATEGORIES = [
    { key: 'climate',    label: 'Climate & AC' },
    { key: 'plumbing',   label: 'Plumbing' },
    { key: 'electrical', label: 'Electrical' },
    { key: 'cleaning',   label: 'Deep Clean' }
  ];

  /* ---------------- Seed data ---------------- */
  var SEED_SERVICES = [
    {
      id: 'svc-ac-wash',
      title: 'Split AC Deep Chemical Wash',
      category: 'climate',
      price: 89,
      duration: '2 – 2.5 hrs',
      description: 'Full teardown and chemical flush of indoor and outdoor units for cooler, cleaner air.',
      bullets: [
        'Coil & blower chemical wash',
        'Drain-line flush & anti-block treatment',
        'Filter deep-clean & sanitise',
        'Cooling performance test report'
      ],
      badge: 'Most booked',
      accent: '#8B865C'
    },
    {
      id: 'svc-leak-repair',
      title: 'Emergency Leak & Pipe Repair',
      category: 'plumbing',
      price: 79,
      duration: '60 – 90 min',
      description: 'Rapid-response leak isolation and repair with upfront flat pricing — no overtime surprises.',
      bullets: [
        'Leak source detection & isolation',
        'Pipe sealing or section replacement',
        'Water pressure & flow test',
        'Work-area cleanup + 30-day guarantee'
      ],
      badge: 'Same-day response',
      accent: '#D87355'
    },
    {
      id: 'svc-panel-check',
      title: 'Electrical Panel & Outlet Safety Check',
      category: 'electrical',
      price: 65,
      duration: 'approx. 90 min',
      description: 'A licensed electrician sweeps your panel, outlets and grounding for year-round peace of mind.',
      bullets: [
        'Panel thermal-scan & torque check',
        'GFCI / outlet testing, every room',
        'Breaker labelling & load review',
        'Written safety report'
      ],
      badge: 'Licensed electricians',
      accent: '#0F1B36'
    },
    {
      id: 'svc-deep-clean',
      title: 'Full-Home Eco Deep Clean',
      category: 'cleaning',
      price: 149,
      duration: '3 – 4 hrs',
      description: 'Kid- and pet-safe eco products, top to bottom, handled by a two-person vetted crew.',
      bullets: [
        'Kitchen degrease & appliance wipe-down',
        'Bathroom descale & sanitise',
        'Floors, skirting & touchpoints',
        'Interior windows & mirrors'
      ],
      badge: 'Eco-certified products',
      accent: '#D3BBA3'
    }
  ];

  var SEED_POSTS = [
    {
      id: 'post-ac-filter',
      title: 'How Often Should You Clean Your AC Filter?',
      category: 'Climate Care',
      date: '2026-11-08',
      readTime: '4 min read',
      summary: 'A clogged filter can push energy use up by up to 15%. Here is a simple schedule that keeps your air — and your bill — in check.',
      content: 'If you only do one thing for your air conditioner this season, make it this: check the filter every two to four weeks while the unit is working hard. In peak summer, a monthly rinse is the sweet spot for most homes with pets or dusty streets; in milder months, every six to eight weeks is plenty.\n\nA dirty filter forces the blower to push air through a wall of dust. The unit runs longer to hit the same temperature, which can push energy use up by as much as 15% and quietly shorten the compressor\'s life.\n\nThe 60-second check: slide the filter out and hold it up to a lamp. If light struggles to pass through, it is time for a rinse. Let it dry fully before it goes back — a damp filter breeds mould.\n\nSet a recurring reminder on payday, or pair the habit with something you already do monthly. Habits attached to existing routines survive; free-floating reminders rarely do.\n\nCall a professional if you notice ice on the coils, airflow that stays weak after a fresh filter, or a musty smell that will not quit. Those point to deeper issues a chemical wash can usually fix in a single visit.'
    },
    {
      id: 'post-pipe-leaks',
      title: '5 Early Warning Signs of Hidden Pipe Leaks',
      category: 'Plumbing Watch',
      date: '2026-11-21',
      readTime: '5 min read',
      summary: 'Musty smells, peeling paint, a creeping water bill — catch leaks before they graduate into drywall surgery.',
      content: 'Hidden leaks rarely announce themselves. They send signals instead, and knowing five of them can save you thousands in repairs.\n\nOne: an unexplained jump in your water bill. If usage habits have not changed but the number climbs, water is escaping somewhere. Compare against the same month last year, not last month.\n\nTwo: musty smells or small mould dots on walls and ceilings. Mould needs moisture — if you can smell it but not see water, a slow leak is feeding it behind the surface.\n\nThree: peeling paint or warped baseboards. Paint bubbles when moisture builds up underneath it, and baseboards swell before drywall shows anything.\n\nFour: the sound of running water with every tap closed. Put a hand on the main valve — if you hear movement in the pipes at midnight, meter the water: note the reading, avoid using water for two hours, and check again.\n\nFive: warm spots on the floor. A hot-water line leaking under a slab turns a patch of floor into underfloor heating you never asked for.\n\nIf any of these sound familiar, shut off the main valve, note the meter reading, and book a leak visit. Caught early, most leaks are a 90-minute repair — not a renovation.'
    },
    {
      id: 'post-seasonal-checklist',
      title: 'Seasonal Home Maintenance Checklist',
      category: 'Seasonal Guides',
      date: '2026-12-02',
      readTime: '6 min read',
      summary: 'Twelve quick wins across the year so small issues never get the chance to become expensive repairs.',
      content: 'Homes age quietly. A fifteen-minute seasonal routine catches the small stuff while it is still cheap to fix — here is the checklist our technicians run between visits.\n\nSpring: clear gutters and downspouts before the rains, service the AC before the first heatwave (booking early beats the August rush), and walk the exterior checking caulk and seals.\n\nSummer: rinse the AC filter monthly, wash the deck and reseal if water no longer beads, and run the washing-machine hose check — bulging hoses fail on holiday weekends, always.\n\nAutumn: flush the water heater to clear sediment, clear leaves from drains and window tracks, and seal gaps around doors before the drafts find you.\n\nWinter: insulate exposed pipes before the first freeze, test the sump pump with a bucket of water, and reverse ceiling fans to push warm air back down.\n\nNone of these take long — but stack a few skipped seasons and the same jobs become emergency call-outs. If the list feels longer than your weekend, that is exactly what seasonal service visits are for: pick a slot, and we will run the whole list for you.'
    }
  ];

  /* ---------------- Storage helpers ---------------- */
  var storageOK = (function () {
    try {
      var k = '__hh_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  })();

  function read(key, fallback) {
    if (!storageOK) return fallback;
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    if (!storageOK) return false;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------- Pub / sub ---------------- */
  var listeners = {};
  function on(evt, cb) {
    (listeners[evt] = listeners[evt] || []).push(cb);
    return function off() {
      listeners[evt] = listeners[evt].filter(function (fn) { return fn !== cb; });
    };
  }
  function emit(evt, payload) {
    (listeners[evt] || []).forEach(function (cb) {
      try { cb(payload); } catch (e) { /* keep other listeners alive */ }
    });
  }

  /* ---------------- Seeding ---------------- */
  function ensureSeed(force) {
    var already = read(KEYS.seeded, false);
    if (!force && already) return false;
    write(KEYS.services, deepCopy(SEED_SERVICES));
    write(KEYS.posts, deepCopy(SEED_POSTS));
    if (!read(KEYS.queue, null)) write(KEYS.queue, []);
    write(KEYS.seeded, true);
    emit('seed', { forced: !!force });
    emit('services');
    emit('posts');
    return true;
  }

  function deepCopy(v) { return JSON.parse(JSON.stringify(v)); }

  /* ---------------- Services CRUD ---------------- */
  function getServices() {
    return read(KEYS.services, deepCopy(SEED_SERVICES));
  }

  function saveService(svc) {
    var list = getServices();
    var now = new Date().toISOString();
    if (!svc.id) {
      svc.id = uid('svc');
      svc.createdAt = now;
      list.push(svc);
    } else {
      var idx = list.findIndex(function (s) { return s.id === svc.id; });
      if (idx === -1) { svc.id = svc.id; list.push(svc); }
      else list[idx] = svc;
    }
    svc.updatedAt = now;
    write(KEYS.services, list);
    emit('services', svc);
    return svc;
  }

  function deleteService(id) {
    var list = getServices().filter(function (s) { return s.id !== id; });
    write(KEYS.services, list);
    // drop queued items referencing the deleted service
    var queue = getQueue().filter(function (q) { return q.serviceId !== id; });
    write(KEYS.queue, queue);
    emit('services', { deleted: id });
    emit('queue');
  }

  /* ---------------- Posts CRUD ---------------- */
  function getPosts() {
    return read(KEYS.posts, deepCopy(SEED_POSTS));
  }

  function savePost(post) {
    var list = getPosts();
    var now = new Date().toISOString();
    if (!post.id) {
      post.id = uid('post');
      post.createdAt = now;
      list.push(post);
    } else {
      var idx = list.findIndex(function (p) { return p.id === post.id; });
      if (idx === -1) list.push(post);
      else list[idx] = post;
    }
    post.updatedAt = now;
    write(KEYS.posts, list);
    emit('posts', post);
    return post;
  }

  function deletePost(id) {
    var list = getPosts().filter(function (p) { return p.id !== id; });
    write(KEYS.posts, list);
    emit('posts', { deleted: id });
  }

  /* ---------------- Booking queue ---------------- */
  function getQueue() {
    return read(KEYS.queue, []);
  }

  function addToQueue(booking) {
    var queue = getQueue();
    var key = booking.serviceId + '::' + booking.date + '::' + booking.slot;
    var exists = queue.some(function (q) { return q.key === key; });
    if (exists) return { ok: false, reason: 'duplicate' };
    booking.key = key;
    booking.addedAt = new Date().toISOString();
    queue.push(booking);
    write(KEYS.queue, queue);
    emit('queue', booking);
    return { ok: true, booking: booking };
  }

  function removeFromQueue(key) {
    var queue = getQueue().filter(function (q) { return q.key !== key; });
    write(KEYS.queue, queue);
    emit('queue', { removed: key });
  }

  function clearQueue() {
    write(KEYS.queue, []);
    emit('queue');
  }

  function confirmQueue(contact) {
    var queue = getQueue();
    if (!queue.length) return { ok: false, reason: 'empty' };
    var refs = queue.map(function (q, i) {
      return { key: q.key, serviceId: q.serviceId, date: q.date, slot: q.slot, ref: makeRef(i) };
    });
    clearQueue();
    return { ok: true, refs: refs, contact: contact };
  }

  function makeRef(i) {
    var stamp = Date.now().toString(36).slice(-4).toUpperCase();
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return 'HH-' + stamp + (i > 0 ? '-' + (i + 1) : '') + '-' + rand;
  }

  /* ---------------- Admin session ---------------- */
  function setSession(email) {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: email, at: Date.now() }));
      return true;
    } catch (e) { return false; }
  }
  function getSession() {
    try {
      var raw = window.sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function clearSession() {
    try { window.sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* noop */ }
  }

  function resetDemo() {
    ensureSeed(true);
    clearQueue();
    emit('seed', { forced: true });
  }

  /* ---------------- Shared helpers ---------------- */
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function fmtPrice(n) {
    var v = Number(n);
    if (isNaN(v)) return '—';
    return '$' + v.toFixed(2).replace(/\.00$/, '');
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return String(iso);
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return String(iso);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function categoryLabel(key) {
    var cat = CATEGORIES.filter(function (c) { return c.key === key; })[0];
    return cat ? cat.label : String(key || '—');
  }

  /* Deterministic pseudo-random slot availability so the demo shows
     realistic "fully booked" windows that are stable per date+slot+service. */
  function slotAvailable(dateStr, slotLabel, serviceId) {
    var s = String(dateStr) + '|' + slotLabel + '|' + String(serviceId);
    var h = 5381;
    for (var i = 0; i < s.length; i++) { h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; }
    return h % 5 !== 0; /* ~20% of windows unavailable */
  }

  /* ---------------- Public API ---------------- */
  window.HHStore = {
    KEYS: KEYS,
    CATEGORIES: CATEGORIES,
    storageOK: storageOK,
    ensureSeed: ensureSeed,
    getServices: getServices,
    saveService: saveService,
    deleteService: deleteService,
    getPosts: getPosts,
    savePost: savePost,
    deletePost: deletePost,
    getQueue: getQueue,
    addToQueue: addToQueue,
    removeFromQueue: removeFromQueue,
    clearQueue: clearQueue,
    confirmQueue: confirmQueue,
    resetDemo: resetDemo,
    setSession: setSession,
    getSession: getSession,
    clearSession: clearSession,
    slotAvailable: slotAvailable,
    categoryLabel: categoryLabel,
    uid: uid,
    fmtPrice: fmtPrice,
    fmtDate: fmtDate,
    esc: esc,
    on: on,
    emit: emit
  };
})();
