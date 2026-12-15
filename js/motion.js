/* ==========================================================================
   Hearth & Hand — motion.js
   Scroll-reactive 3D hero sculpture (modular home blocks + kinetic rings).

   Renderer strategy (exactly ONE Three.js instance is ever loaded, from a
   CDN script tag — no npm, no bundler):
   1. WebGPU via WebGPURenderer when `navigator.gpu` reports a real adapter —
      the three.webgpu ESM build is fetched with a runtime `import()`.
   2. Otherwise the classic UMD build is injected as a single <script> tag
      and used with WebGLRenderer (also covers browsers with no modules).
   3. If neither loads — or `prefers-reduced-motion` is set — the hand-drawn
      SVG fallback illustration stays visible and no 3D runs.

   Performance: pixel-ratio capped at 2, rAF loop via setAnimationLoop,
   scroll/pointer handlers only store targets (no work per event), the loop
   pauses when the hero is off-screen or the tab is hidden.
   ========================================================================== */
(function () {
  'use strict';

  var WEBGPU_BUILD_URLS = [
    'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.webgpu.js',
    'https://unpkg.com/three@0.170.0/build/three.webgpu.js'
  ];
  var UMD_BUILD_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

  var state = {
    booted: false,
    wired: false,
    mode: null,          /* 'webgpu' | 'webgl' | 'static' */
    renderer: null,
    T: null,             /* THREE namespace (module or global) */
    scene: null,
    camera: null,
    root: null,
    ringSpin1: null,
    beadPivot1: null,
    ringSpin2: null,
    beadPivot2: null,
    floaters: [],
    smallHouse: null,
    stage: null,
    hero: null,
    visible: true,
    pageHidden: false,
    running: false,
    targetScrollP: 0,
    smoothScrollP: 0,
    pointerX: 0, pointerY: 0,
    targetPX: 0, targetPY: 0,
    lastTime: 0,
    elapsed: 0
  };

  var reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- helpers ---------------- */

  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  /* Inject the classic Three.js UMD build as a single CDN script tag. */
  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = url;
      s.async = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Failed to load ' + url)); };
      document.head.appendChild(s);
    });
  }

  function markStatic() {
    state.mode = 'static';
    if (state.stage) state.stage.classList.remove('live');
  }

  function markLive() {
    if (state.stage) state.stage.classList.add('live');
  }

  /* ---------------- scene construction ---------------- */

  function mat(T, color, roughness, metalness) {
    return new T.MeshStandardMaterial({
      color: color,
      roughness: roughness == null ? 0.65 : roughness,
      metalness: metalness == null ? 0.08 : metalness
    });
  }

  /* A modular home block: body + pyramid roof + door + window (+ chimney) */
  function makeHouse(T, opts) {
    var g = new T.Group();
    var w = opts.w, h = opts.h, d = opts.d;

    var body = new T.Mesh(new T.BoxGeometry(w, h, d), mat(T, opts.body, 0.85, 0.03));
    body.position.y = h / 2;
    g.add(body);

    var roofR = Math.max(w, d) * 0.78;
    var roofH = h * 0.62;
    var roof = new T.Mesh(new T.ConeGeometry(roofR, roofH, 4), mat(T, opts.roof, 0.7, 0.05));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + roofH / 2 - 0.01;
    g.add(roof);

    if (opts.door !== false) {
      var door = new T.Mesh(new T.BoxGeometry(w * 0.2, h * 0.42, 0.05), mat(T, opts.trim, 0.6, 0.05));
      door.position.set(-w * 0.16, h * 0.21, d / 2 + 0.03);
      g.add(door);
    }
    if (opts.window !== false) {
      var win = new T.Mesh(new T.BoxGeometry(w * 0.2, w * 0.2, 0.05), mat(T, opts.trim, 0.35, 0.15));
      win.position.set(w * 0.2, h * 0.62, d / 2 + 0.03);
      g.add(win);
    }
    if (opts.chimney) {
      var chim = new T.Mesh(new T.BoxGeometry(w * 0.12, h * 0.34, w * 0.12), mat(T, opts.trim, 0.8, 0.03));
      chim.position.set(w * 0.26, h + h * 0.12, d * 0.1);
      g.add(chim);
    }
    return g;
  }

  function buildScene(T, renderer) {
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(0, 0.55, 7.6);

    /* Warm studio lighting */
    scene.add(new T.HemisphereLight(0xfff6e8, 0xc7b79b, 0.6));
    scene.add(new T.AmbientLight(0xfff4e6, 0.28));
    var key = new T.DirectionalLight(0xffe7cf, 1.05);
    key.position.set(3.5, 5, 4.5);
    scene.add(key);
    var rim = new T.DirectionalLight(0xbfc8de, 0.35);
    rim.position.set(-4, 2.5, -3.5);
    scene.add(rim);

    var root = new T.Group();
    root.position.y = -0.05;
    scene.add(root);

    /* Plinth (stage floor) */
    var plinth = new T.Mesh(new T.CylinderGeometry(2.0, 2.18, 0.16, 48), mat(T, 0xd3bba3, 0.9, 0.02));
    plinth.position.y = -0.9;
    root.add(plinth);
    var plinthTop = new T.Mesh(new T.CylinderGeometry(1.86, 1.86, 0.05, 48), mat(T, 0xe9dcc9, 0.92, 0.02));
    plinthTop.position.y = -0.79;
    root.add(plinthTop);

    /* Interlocking modular home blocks */
    var houseA = makeHouse(T, { w: 1.5, h: 1.15, d: 1.15, body: 0xfffdf8, roof: 0xd87355, trim: 0x0f1b36, chimney: true });
    houseA.position.set(-0.55, -0.71, 0.15);
    houseA.rotation.y = -0.14;
    root.add(houseA);

    var houseB = makeHouse(T, { w: 1.15, h: 0.85, d: 1.0, body: 0x8b865c, roof: 0xfffdf8, trim: 0x0f1b36 });
    houseB.position.set(0.78, -0.71, -0.32);
    houseB.rotation.y = 0.52;
    root.add(houseB);

    var houseC = makeHouse(T, { w: 0.8, h: 0.6, d: 0.75, body: 0xd3bba3, roof: 0x0f1b36, trim: 0xfffdf8 });
    houseC.position.set(-0.02, -0.71, -1.0);
    houseC.rotation.y = 0.1;
    root.add(houseC);
    state.smallHouse = houseC;

    /* Kinetic ring 1 — brass halo with terracotta beads */
    var spin1 = new T.Group();
    var tilt1 = new T.Group();
    tilt1.rotation.x = Math.PI / 2 - 0.42;
    tilt1.rotation.z = 0.1;
    var ring1 = new T.Mesh(
      new T.TorusGeometry(2.15, 0.05, 14, 100),
      mat(T, 0xc08a52, 0.35, 0.55)
    );
    tilt1.add(ring1);
    var beadPivot1 = new T.Group();
    for (var i = 0; i < 3; i++) {
      var bead = new T.Mesh(new T.SphereGeometry(0.085, 16, 16), mat(T, 0xd87355, 0.4, 0.15));
      var ang = (i / 3) * Math.PI * 2;
      bead.position.set(Math.cos(ang) * 2.15, Math.sin(ang) * 2.15, 0);
      beadPivot1.add(bead);
    }
    tilt1.add(beadPivot1);
    spin1.add(tilt1);
    root.add(spin1);

    /* Kinetic ring 2 — ceramic hoop, counter-rotating */
    var spin2 = new T.Group();
    var tilt2 = new T.Group();
    tilt2.rotation.z = Math.PI / 2 - 0.3;
    tilt2.rotation.x = 0.18;
    var ring2 = new T.Mesh(
      new T.TorusGeometry(1.58, 0.035, 12, 90),
      mat(T, 0xfffdf8, 0.42, 0.05)
    );
    tilt2.add(ring2);
    var beadPivot2 = new T.Group();
    for (var j = 0; j < 2; j++) {
      var bead2 = new T.Mesh(new T.SphereGeometry(0.07, 16, 16), mat(T, 0x8b865c, 0.45, 0.1));
      var ang2 = (j / 2) * Math.PI * 2;
      bead2.position.set(Math.cos(ang2) * 1.58, Math.sin(ang2) * 1.58, 0);
      beadPivot2.add(bead2);
    }
    tilt2.add(beadPivot2);
    spin2.add(tilt2);
    root.add(spin2);

    /* Drifting micro-props */
    var floaters = [];
    var props = [
      { geo: function () { return new T.BoxGeometry(0.16, 0.16, 0.16); },  color: 0xfffdf8, pos: [1.7, 0.9, 0.6],   speed: 0.9,  phase: 0.0 },
      { geo: function () { return new T.SphereGeometry(0.1, 16, 16); },    color: 0xd87355, pos: [-1.85, 1.05, 0.3], speed: 1.1, phase: 1.7 },
      { geo: function () { return new T.BoxGeometry(0.13, 0.13, 0.13); },  color: 0x8b865c, pos: [1.3, -0.2, 1.5],  speed: 0.8,  phase: 3.1 },
      { geo: function () { return new T.SphereGeometry(0.09, 16, 16); },   color: 0xd3bba3, pos: [-1.35, -0.1, 1.35], speed: 1.25, phase: 4.4 },
      { geo: function () { return new T.OctahedronGeometry(0.11, 0); },    color: 0x0f1b36, pos: [0.15, 1.5, -0.9], speed: 0.7,  phase: 2.3 }
    ];
    props.forEach(function (p) {
      var m = new T.Mesh(p.geo(), mat(T, p.color, 0.5, 0.12));
      m.position.set(p.pos[0], p.pos[1], p.pos[2]);
      m.userData.baseY = p.pos[1];
      m.userData.speed = p.speed;
      m.userData.phase = p.phase;
      root.add(m);
      floaters.push(m);
    });

    state.scene = scene;
    state.camera = camera;
    state.root = root;
    state.ringSpin1 = spin1;
    state.beadPivot1 = beadPivot1;
    state.ringSpin2 = spin2;
    state.beadPivot2 = beadPivot2;
    state.floaters = floaters;
    state.renderer = renderer;
    state.T = T;
  }

  /* ---------------- render loop ---------------- */

  function tick(nowMs) {
    if (!state.renderer) return;
    var dt = Math.min((nowMs - state.lastTime) / 1000 || 0.016, 0.05);
    state.lastTime = nowMs;
    state.elapsed += dt;

    var t = state.elapsed;
    /* ease scroll + pointer toward targets */
    state.smoothScrollP += (state.targetScrollP - state.smoothScrollP) * Math.min(1, dt * 3.5);
    state.pointerX += (state.targetPX - state.pointerX) * Math.min(1, dt * 2.8);
    state.pointerY += (state.targetPY - state.pointerY) * Math.min(1, dt * 2.8);
    var p = state.smoothScrollP;

    var root = state.root;
    root.rotation.y = 0.12 + t * 0.16 + state.pointerX * 0.3 + p * 1.25;
    root.rotation.x = 0.06 + state.pointerY * 0.18 - p * 0.16;
    root.position.y = -0.05 + Math.sin(t * 0.8) * 0.05 + p * 0.95;

    state.ringSpin1.rotation.y = t * 0.5;
    state.beadPivot1.rotation.z = t * 1.35;
    state.ringSpin2.rotation.y = -t * 0.38;
    state.beadPivot2.rotation.z = -t * 1.1;

    if (state.smallHouse) {
      state.smallHouse.position.y = -0.71 + Math.sin(t * 1.1 + 1.2) * 0.028;
    }

    state.floaters.forEach(function (m) {
      m.position.y = m.userData.baseY + Math.sin(t * m.userData.speed + m.userData.phase) * 0.16;
      m.rotation.x = t * 0.4 * m.userData.speed;
      m.rotation.y = t * 0.3 * m.userData.speed;
    });

    var cam = state.camera;
    cam.position.set(0, 0.55 + p * 0.5, 7.6 - p * 1.15);
    cam.lookAt(0, 0.05 + p * 0.35, 0);

    state.renderer.render(state.scene, cam);
  }

  function setRunning(run) {
    if (!state.renderer) return;
    if (run && !state.running) {
      state.running = true;
      state.lastTime = performance.now();
      state.renderer.setAnimationLoop(tick);
    } else if (!run && state.running) {
      state.running = false;
      state.renderer.setAnimationLoop(null);
    }
  }

  function syncLoop() {
    setRunning(state.visible && !state.pageHidden && state.mode !== 'static');
  }

  /* ---------------- resize / scroll / pointer ---------------- */

  function handleResize() {
    var stage = state.stage;
    var renderer = state.renderer;
    if (!stage || !renderer) return;
    var clip = stage.querySelector('.stage-clip');
    var w = (clip || stage).clientWidth;
    var h = (clip || stage).clientHeight;
    if (!w || !h) return;
    state.renderer.setSize(w, h, false);
    state.camera.aspect = w / h;
    state.camera.updateProjectionMatrix();
  }

  function onScroll() {
    var hero = state.hero;
    var range = hero ? Math.max(hero.offsetHeight, 480) : 720;
    var y = window.scrollY || window.pageYOffset || 0;
    state.targetScrollP = Math.min(Math.max(y / range, 0), 1);
  }

  function bindPointer() {
    var stage = state.stage;
    if (!stage) return;
    var host = stage;
    host.addEventListener('pointermove', function (e) {
      var rect = host.getBoundingClientRect();
      state.targetPX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      state.targetPY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    }, { passive: true });
    host.addEventListener('pointerleave', function () {
      state.targetPX = 0;
      state.targetPY = 0;
    }, { passive: true });
  }

  function bindObservers() {
    var stage = state.stage;
    if ('IntersectionObserver' in window && stage) {
      var io = new IntersectionObserver(function (entries) {
        state.visible = entries[0] ? entries[0].isIntersecting : true;
        syncLoop();
      }, { threshold: 0.04 });
      io.observe(stage);
    }
    document.addEventListener('visibilitychange', function () {
      state.pageHidden = document.hidden;
      syncLoop();
    });
    if ('ResizeObserver' in window && stage) {
      var ro = new ResizeObserver(function () { handleResize(); });
      ro.observe(stage.querySelector('.stage-clip') || stage);
    } else {
      window.addEventListener('resize', handleResize, { passive: true });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- boot ---------------- */

  async function boot() {
    if (state.booted) return;
    state.booted = true;

    state.stage = document.getElementById('stage');
    state.hero = document.getElementById('hero');
    var canvas = document.getElementById('heroCanvas');
    if (!state.stage || !canvas) return;

    if (reducedMQ.matches) { markStatic(); return; }

    var renderer = null, T = null, mode = null;

    /* 1 — WebGPU (WebGPURenderer) where a real adapter exists */
    if (navigator.gpu && navigator.gpu.requestAdapter) {
      var adapter = null;
      try { adapter = await navigator.gpu.requestAdapter(); } catch (err) { adapter = null; }
      if (adapter) {
        for (var i = 0; i < WEBGPU_BUILD_URLS.length && !renderer; i++) {
          try {
            var mod = await import(WEBGPU_BUILD_URLS[i]);
            renderer = new mod.WebGPURenderer({ canvas: canvas, antialias: true, alpha: true });
            await renderer.init();
            renderer.setClearColor(0x000000, 0);
            T = mod;
            mode = 'webgpu';
          } catch (err) {
            renderer = null;
          }
        }
      }
    }

    /* 2 — WebGL fallback (classic UMD build, one CDN script tag) */
    if (!renderer) {
      if (!webglOK()) { markStatic(); return; }
      try {
        await loadScript(UMD_BUILD_URL);
      } catch (err) {
        markStatic();
        return;
      }
      if (!window.THREE || !window.THREE.WebGLRenderer) { markStatic(); return; }
      try {
        renderer = new window.THREE.WebGLRenderer({
          canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance'
        });
        renderer.setClearColor(0x000000, 0);
        T = window.THREE;
        mode = 'webgl';
      } catch (err) {
        markStatic();
        return;
      }
    }

    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      buildScene(T, renderer);
      state.mode = mode;
      handleResize();
      if (!state.wired) {
        state.wired = true;
        bindPointer();
        bindObservers();
      }
      onScroll();
      markLive();
      console.info('[motion] 3D hero live · renderer: ' + mode);
      syncLoop();
    } catch (err) {
      markStatic();
    }
  }

  /* Public mini-API (used by app.js) */
  window.HHMotion = {
    init: boot,
    get mode() { return state.mode; }
  };

  /* If reduced-motion is toggled while the page is open, react live. */
  if (reducedMQ.addEventListener) {
    reducedMQ.addEventListener('change', function (e) {
      if (e.matches) {
        setRunning(false);
        state.renderer = null;
        markStatic();
      } else if (state.mode === 'static') {
        state.booted = false;
        boot();
      }
    });
  }
})();
