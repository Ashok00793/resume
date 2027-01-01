(function () {
  'use strict';

  var D = RESUME_DATA;

  /* ============ Toast & Clipboard Helpers ============ */

  function showToast(message) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    window.setTimeout(function () { toast.classList.add('toast--show'); }, 10);
    window.setTimeout(function () {
      toast.classList.remove('toast--show');
      window.setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 260);
    }, 2500);
  }

  function copyText(text, successMessage) {
    function done() {
      if (successMessage) showToast(successMessage);
    }
    function fallback() {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(textarea);
      if (ok) done();
      else showToast('Copy unavailable in this browser');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function formatCitationAPA(pub) {
    var year = pub.year || '';
    var journal = pub.journal || '';
    var statusPart = pub.status && pub.status !== 'Published' ? ' (' + pub.status + ')' : '';
    var doiPart = pub.doi ? ' ' + pub.doi : '';
    return 'Ashokkumar Kumaravel. (' + year + '). ' + pub.title + '. ' + journal + statusPart + '.' + doiPart;
  }

  function formatCitationBibTeX(pub) {
    var key = 'kumaravel' + (pub.year || '2027') + '_' + String(pub.id || pub.title || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12).toLowerCase();
    var lines = [
      '@article{' + key + ',',
      '  author  = {' + (pub.authors || 'Ashokkumar Kumaravel') + '},',
      '  title   = {' + pub.title + '},',
      '  journal = {' + pub.journal + '},',
      '  year    = {' + (pub.year || '') + '}'
    ];
    if (pub.impactFactor) lines[lines.length - 1] += ',';
    if (pub.impactFactor) lines.push('  note    = {IF ' + pub.impactFactor + (pub.quartile ? ', ' + pub.quartile : '') + '}');
    if (pub.doi) {
      lines[lines.length - 1] += ',';
      lines.push('  doi     = {' + pub.doi.replace(/^https?:\/\/doi\.org\//, '') + '}');
    }
    lines.push('}');
    return lines.join('\n');
  }

  function formatReviewAPA(item) {
    return 'Ashokkumar Kumaravel et al. (' + item.status + '). ' + item.title + '. ' + item.journal + ' (IF ' + item.impactFactor + ').';
  }

  function formatReviewBibTeX(item) {
    var key = 'kumaravel_review_' + item.journal.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16).toLowerCase();
    return [
      '@unpublished{' + key + ',',
      '  author = {' + item.authors + '},',
      '  title  = {' + item.title + '},',
      '  journal = {' + item.journal + '},',
      '  note   = {' + item.status + ', IF ' + item.impactFactor + '}',
      '}'
    ].join('\n');
  }

  /* ============ 3D Biotech Background (Three.js) ============ */

  function initCanvas() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    if (typeof THREE === 'undefined') { setTimeout(initCanvas, 120); return; }
    if (document.getElementById('bio-canvas')) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'bio-canvas';
    hero.insertBefore(canvas, hero.firstChild);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    camera.position.z = 60;

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    var particleCount = 900;
    var positions = new Float32Array(particleCount * 3);
    for (var i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var pMat = new THREE.PointsMaterial({ color: 0x2d8f6c, size: 0.7, transparent: true, opacity: 0.55, sizeAttenuation: true });
    var points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    var mouseX = 0, mouseY = 0;
    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    function resize() {
      var w = hero.offsetWidth;
      var h = hero.offsetHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    var clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      var t = clock.getElapsedTime();
      points.rotation.y = t * 0.05;
      points.rotation.x = Math.sin(t * 0.1) * 0.1;
      camera.position.x += (mouseX * 6 - camera.position.x) * 0.05;
      camera.position.y += (-mouseY * 4 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }
    animate();
  }

  /* ============ SVG Icons ============ */

  var SVG_ICONS = {
    dna: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4c6 4 10 10 10 16"/><path d="M20 4c-6 4-10 10-10 16"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="16" x2="16" y2="16"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12"/><path d="M12 2v8"/><path d="M7 10h10"/><path d="M5 22h14l-4.5-12h-5L5 22z"/><path d="M9 16c1.5 1 4.5 1 6 0" opacity="0.5"/><path d="M10 19c1.5 0.5 3.5 0.5 5 0" opacity="0.3"/></svg>',
    cell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.5"/><path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="M7 7l2 2" opacity="0.4"/><path d="M17 7l-2 2" opacity="0.4"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c-4 0-7 3-7 7v5"/><path d="M12 2v14"/><path d="M5 14c0 4 3 7 7 7s7-3 7-7V9c0-4-3-7-7-7z"/><path d="M8 10c1.5-1 4.5-1 6 0" opacity="0.4"/><path d="M9 13c1.5-0.5 4.5-0.5 6 0" opacity="0.3"/></svg>',
    microbe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="10" rx="7" ry="4"/><path d="M5 10v2c0 2.2 3.1 4 7 4s7-1.8 7-4v-2"/><path d="M5 14v2c0 2.2 3.1 4 7 4s7-1.8 7-4v-2"/><circle cx="10" cy="9" r="0.8" opacity="0.5"/><circle cx="14" cy="9" r="0.8" opacity="0.5"/></svg>',
    atom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.5" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(0 12 12)" opacity="0.5"/><ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(60 12 12)" opacity="0.5"/><ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(120 12 12)" opacity="0.5"/></svg>',
    gene: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16"/><path d="M8 8h12"/><path d="M6 12h14"/><path d="M4 16h16"/><path d="M8 20h12"/><circle cx="4" cy="4" r="0.8" fill="currentColor"/><circle cx="4" cy="12" r="0.8" fill="currentColor"/><circle cx="4" cy="20" r="0.8" fill="currentColor"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/><line x1="14" y1="5" x2="10" y2="19"/></svg>',
    grad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10l-10-5L2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M2 10v6"/></svg>',
    work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M12 12v4"/><path d="M8 14h8"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 4l-10 8L2 4"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    molecule: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><line x1="7.5" y1="7.5" x2="10.5" y2="16.5"/><line x1="16.5" y1="7.5" x2="13.5" y2="16.5"/><line x1="8" y1="6" x2="16" y2="6"/></svg>',
    bio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    dock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M4 4h3l5 8-5 8H4l5-8-5-8z"/><path d="M13 4h3l5 8-5 8h-3l5-8-5-8z"/><path d="M13 12h4" opacity="0.5"/></svg>',
    cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3"/><path d="M15 1v3"/><path d="M9 20v3"/><path d="M15 20v3"/><path d="M1 9h3"/><path d="M1 15h3"/><path d="M20 9h3"/><path d="M20 15h3"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5"/><path d="m10 8 1.3 1.3L14 6.7"/></svg>',
    patent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l3 3v15H6z"/><path d="M15 3v4h4"/><path d="M9 12h6M9 16h6"/><path d="M9 8h2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5A2.5 2.5 0 0 1 20 21z"/></svg>',
    presentation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 8h10M7 11h6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
  };

  /* ============ DOM Helper ============ */

  function ce(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var key in attrs) {
        if (key === 'className') el.className = attrs[key];
        else if (key === 'htmlFor') el.htmlFor = attrs[key];
        else if (key === 'innerHTML') el.innerHTML = attrs[key];
        else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), attrs[key]);
        else el.setAttribute(key, attrs[key]);
      }
    }
    if (children) {
      for (var i = 0; i < children.length; i++) {
        var c = children[i];
        if (typeof c === 'string') el.appendChild(document.createTextNode(c));
        else if (c) el.appendChild(c);
      }
    }
    return el;
  }

  /* ============ Navigation ============ */

  function initNav() {
    var header = document.getElementById('header');
    var toggle = document.getElementById('header-toggle');
    var nav = document.getElementById('header-nav');
    if (!header) return;

    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('header__nav--open');
        toggle.setAttribute('aria-expanded', open);
      });
      nav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          nav.classList.remove('header__nav--open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    window.addEventListener('scroll', function () {
      header.classList.toggle('header--scrolled', window.scrollY > 40);
      var current = '';
      document.querySelectorAll('.section').forEach(function (sec) {
        if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
      });
      document.querySelectorAll('.header__link').forEach(function (a) {
        a.classList.toggle('header__link--active', a.getAttribute('href') === '#' + current);
      });
    }, { passive: true });
  }

  /* ============ Scroll Reveal ============ */

  function initReveal() {
    var els = document.querySelectorAll('.research-atlas, .research-atlas__thread, .research-card, .research-network, .publication-studio__intro, .pub-scope-bar, .pub-card, .journey-overview, .journey-controls, .skills-atlas, .skills-toolbar, .skill-card, .proficiency-card, .scholarly-studio__intro, .scholarly-panel, .scholarly-entry, .project-card, .contact__link, .contact-composer, .impact-summary, .impact-card, .section__header');
    document.querySelectorAll('.research-grid, .pub-list, .skills-grid, .project-grid, .scholarly-layout, .impact-layout').forEach(function (g) { g.classList.add('reveal-stagger'); });
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('reveal--visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (el) {
      el.classList.add('reveal');
      obs.observe(el);
    });
    window.addEventListener('hashchange', function () {
      var target = document.getElementById(location.hash.slice(1));
      if (target) revealWithin(target);
    });
  }

  /* ============ Hero Stats ============ */

  function renderStats() {
    var container = document.getElementById('hero-stats');
    if (!container || !D.personal.stats) return;
    var s = D.personal.stats;
    var items = [
      { val: s.citations, label: 'Citations', target: '#scholar-impact' },
      { val: s.hIndex, label: 'h-index', target: '#scholar-impact' },
      { val: s.i10Index, label: 'i10-index', target: '#scholar-impact' },
      { val: s.totalPublications, label: 'Publications', target: '#publications' }
    ];
    container.innerHTML = '';
    items.forEach(function (item) {
      var btn = ce('button', {
        className: 'hero__stat',
        type: 'button',
        'aria-label': item.val + ' ' + item.label + ' — jump to details',
        onClick: function () {
          var target = document.querySelector(item.target);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
      }, [
        ce('span', { className: 'hero__stat-value' }, ['' + item.val]),
        ce('span', { className: 'hero__stat-label' }, [item.label])
      ]);
      container.appendChild(btn);
    });

    var latestBtn = document.getElementById('hero-latest-update');
    if (latestBtn && latestBtn.getAttribute('data-bound') !== 'true') {
      latestBtn.setAttribute('data-bound', 'true');
      latestBtn.addEventListener('click', function () {
        var latest = D.publications.find(function (p) { return p.year === 2027; });
        if (latest) openDialog(latest);
      });
    }
  }

  function formatSnapshotDate(value) {
    if (!value) return 'Verification date unavailable';
    var parts = value.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (parts.length !== 3 || !months[Number(parts[1]) - 1]) return 'Verified ' + value;
    return 'Verified ' + Number(parts[2]) + ' ' + months[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  function copyProfileSummary(snapshot, status) {
    var text = 'Dr. Ashokkumar Kumaravel | ' + snapshot.citations + ' citations | h-index ' + snapshot.hIndex + ' | i10-index ' + snapshot.i10Index;
    function copied() {
      if (status) {
        status.textContent = 'Summary copied';
        window.setTimeout(function () { status.textContent = ''; }, 2400);
      }
      showToast('Scholar summary copied to clipboard');
    }
    function fallback() {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      var success = false;
      try { success = document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(textarea);
      if (success) copied();
      else if (status) status.textContent = 'Copy unavailable';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(copied).catch(fallback);
    } else {
      fallback();
    }
  }

  function renderScholarImpact() {
    var metricsContainer = document.getElementById('impact-metrics');
    var list = document.getElementById('impact-list');
    var sourceLink = document.getElementById('impact-source-link');
    var verified = document.querySelector('[data-scholar-verified]');
    var copyButton = document.getElementById('impact-copy');
    var copyStatus = document.getElementById('impact-copy-status');
    if (!metricsContainer || !list) return;

    var stats = D.personal && D.personal.stats ? D.personal.stats : {};
    var snapshot = D.scholarSnapshot || {
      citations: stats.citations || 0,
      hIndex: stats.hIndex || 0,
      i10Index: stats.i10Index || 0,
      profileUrl: D.personal && D.personal.googleScholar
    };
    var metrics = [
      { value: snapshot.citations || 0, label: 'Citations' },
      { value: snapshot.hIndex || 0, label: 'h-index' },
      { value: snapshot.i10Index || 0, label: 'i10-index' }
    ];
    metricsContainer.innerHTML = '';
    metrics.forEach(function (metric) {
      metricsContainer.appendChild(ce('div', { className: 'impact-metric' }, [
        ce('span', { className: 'impact-metric__value' }, ['' + metric.value]),
        ce('span', { className: 'impact-metric__label' }, [metric.label])
      ]));
    });
    if (sourceLink && snapshot.profileUrl) sourceLink.setAttribute('href', snapshot.profileUrl);
    if (verified) verified.textContent = formatSnapshotDate(snapshot.verifiedOn);

    var sortedPubs = Array.isArray(D.publications) ? D.publications.slice().sort(function (a, b) {
      return (b.citations || 0) - (a.citations || 0);
    }) : [];
    var publications = sortedPubs.slice(0, 5);
    var maxCitations = publications.reduce(function (max, publication) {
      return Math.max(max, publication.citations || 0);
    }, 0);
    list.innerHTML = '';
    if (publications.length === 0) {
      list.appendChild(ce('p', { className: 'impact-list__empty' }, ['Publication citation data is not available yet.']));
    } else {
      publications.forEach(function (publication) {
        var citations = publication.citations || 0;
        var width = citations && maxCitations ? Math.max(8, Math.round(citations / maxCitations * 100)) : 0;
        var track = ce('div', {
          className: 'impact-row__track',
          role: 'progressbar',
          'aria-label': publication.title + ' citations',
          'aria-valuemin': '0',
          'aria-valuemax': '' + maxCitations,
          'aria-valuenow': '' + citations
        }, [ce('span', { className: 'impact-row__fill', style: 'width: ' + width + '%' }, [])]);
        list.appendChild(ce('article', { className: 'impact-row', role: 'listitem' }, [
          ce('div', { className: 'impact-row__top' }, [
            ce('button', { className: 'impact-row__title', type: 'button', onClick: function () { openDialog(publication); } }, [publication.title]),
            ce('span', { className: 'impact-row__count' }, [citations + ' cites'])
          ]),
          track,
          ce('div', { className: 'impact-row__meta' }, [(publication.journal || 'Publication') + ' · ' + (publication.year || '—')])
        ]));
      });
    }

    // Interactive portfolio citation distribution bar chart
    var chart = document.getElementById('impact-chart');
    if (chart) {
      chart.innerHTML = '';
      var topBars = sortedPubs.filter(function (p) { return (p.citations || 0) > 0; }).slice(0, 7);
      var peak = topBars.reduce(function (m, p) { return Math.max(m, p.citations || 0); }, 1);
      topBars.forEach(function (pub) {
        var pct = Math.max(10, Math.round((pub.citations / peak) * 100));
        var shortLabel = (pub.journal || '').length > 17 ? pub.journal.slice(0, 16) + '…' : pub.journal;
        chart.appendChild(ce('button', {
          className: 'impact-bar-col',
          type: 'button',
          title: pub.title + ' (' + pub.citations + ' citations) — click to open',
          'aria-label': pub.title + ', ' + pub.citations + ' citations. Click to open.',
          onClick: function () { openDialog(pub); }
        }, [
          ce('span', { className: 'impact-bar-col__val' }, [String(pub.citations)]),
          ce('span', { className: 'impact-bar-col__track' }, [
            ce('span', { className: 'impact-bar-col__fill', style: 'height: ' + pct + '%' }, [])
          ]),
          ce('span', { className: 'impact-bar-col__year' }, [String(pub.year || '')]),
          ce('span', { className: 'impact-bar-col__label' }, [shortLabel])
        ]));
      });
    }

    if (copyButton && copyButton.getAttribute('data-bound') !== 'true') {
      copyButton.setAttribute('data-bound', 'true');
      copyButton.addEventListener('click', function () { copyProfileSummary(snapshot, copyStatus); });
    }
  }

  /* ============ Research Grid & Knowledge Network ============ */

  function revealWithin(root) {
    if (!root) return;
    if (root.classList && root.classList.contains('reveal')) root.classList.add('reveal--visible');
    if (root.querySelectorAll) {
      root.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('reveal--visible'); });
    }
  }

  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (el) {
      revealWithin(el);
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function jumpToPublications(query, scope) {
    var pubSection = document.getElementById('publications');
    if (pubSection) revealWithin(pubSection);
    var search = document.getElementById('pub-search');
    var reset = document.getElementById('pub-reset');
    if (reset) reset.click();
    if (scope) {
      var tab = document.querySelector('[data-pub-scope="' + scope + '"]');
      if (tab) tab.click();
    }
    if (search && typeof query === 'string') {
      search.value = query;
      search.dispatchEvent(new Event('input'));
    }
    if (pubSection) pubSection.scrollIntoView({ behavior: 'smooth' });
  }

  function renderResearch() {
    var grid = document.getElementById('research-grid');
    var statsContainer = document.getElementById('research-stats');
    if (!grid) return;

    var icons = [SVG_ICONS.dna, SVG_ICONS.flask, SVG_ICONS.cell, SVG_ICONS.leaf];
    var themes = [
      { title: 'Cell-Surface Display', eyebrow: '01 / Engineer the interface', signal: 'Living filtration', query: 'Cobalt', desc: 'Engineered E. coli surface display via outer membrane protein anchors (OmpC, YiaT) for selective heavy metal binding and whole-cell biocatalysis.', tags: ['Peptide display', 'Metal selectivity', 'Biocatalysis'] },
      { title: 'Nanomaterial Synthesis', eyebrow: '02 / Make materials useful', signal: 'Functional matter', query: 'Nanoparticles', desc: 'Green, chemical, and microbial routes to functional nanoparticles (Co₃O₄, NiO, Ag) for photocatalytic wastewater treatment and anticancer applications.', tags: ['Co₃O₄ NPs', 'NiO NPs', 'Photocatalysis'] },
      { title: 'Metabolic Engineering', eyebrow: '03 / Redirect the cell', signal: 'Pathway flux', query: 'Metabolic Engineering', desc: 'Pathway colocalization via synthetic protein scaffolds and systems metabolic engineering across bacterial and yeast hosts for amino acids, organic acids, and biopolymers.', tags: ['Protein scaffolds', 'Yeast engineering', 'Flux optimization'] },
      { title: 'Waste Valorization & Biomaterials', eyebrow: '04 / Close the loop', signal: 'Circular systems', query: 'Bacterial Cellulose', desc: 'Converting agricultural waste into high-performance bacterial cellulose membranes and engineering P. denitrificans for sustainable biopolymer production.', tags: ['Bacterial cellulose', 'P3HP', '~40% improvement'] }
    ];
    var contentMap = [
      {
        detail: 'I engineer E. coli to display metal-binding peptides on its outer membrane by fusing them with anchor proteins (OmpC, YiaT). This creates whole-cell biocatalysts that selectively adsorb heavy metals (Ni²⁺, Co²⁺) from industrial and battery wastewater — a living filtration platform. The metal-laden biomass can then be calcined into functional metal oxide nanoparticles.',
        related: ['Bioremediation', 'Cell-Surface Display', 'Wastewater'],
        query: 'Cobalt'
      },
      {
        detail: 'I synthesize functional nanoparticles (Co₃O₄, NiO, Ag, TiO₂) through green, chemical, and microbial routes. These nanomaterials are applied in photocatalytic dye degradation, antibacterial textiles, and anticancer treatments. My work on green synthesis uses plant extracts (Alternanthera sessilis) to produce colloidal silver nanoparticles for biomedical and textile applications.',
        related: ['Nanomaterials', 'Photocatalysis', 'Wound Healing'],
        query: 'Nanoparticles'
      },
      {
        detail: 'I use synthetic protein scaffolds and systems metabolic engineering to optimize metabolic flux for high-yield bioproduction. My work spans recombinant E. coli for L-serine (SerB/EamA scaffold) and GABA (GadB surface display), Pseudomonas denitrificans for P3HP, and host platforms including Ogataea polymorpha (L-serine at elevated temperature), Kluyveromyces marxianus, Yarrowia lipolytica, and Corynebacterium glutamicum (succinic acid, itaconic acid, and putrescine).',
        related: ['Metabolic Eng', 'Protein Scaffold', 'Synthetic Biology'],
        query: 'Metabolic Engineering'
      },
      {
        detail: 'I convert agricultural waste into enhanced bacterial cellulose membranes for sustainable packaging and biomedical applications and engineer Pseudomonas denitrificans for sustainable biopolymer (P3HP) production from glycerol and gluconate. This line integrates circular economy principles with industrial biotechnology — turning waste streams into high-value biomaterials.',
        related: ['Biomaterials', 'Microbiology', 'Bioprocess Engineering'],
        query: 'Bacterial Cellulose'
      }
    ];

    if (statsContainer) {
      var snapshot = D.scholarSnapshot || D.personal.stats;
      var stats = [
        { value: themes.length, label: 'Research lines' },
        { value: D.personal.stats.totalPublications, label: 'Portfolio publications' },
        { value: snapshot.citations, label: 'Scholar citations' }
      ];
      statsContainer.innerHTML = '';
      stats.forEach(function (stat) {
        statsContainer.appendChild(ce('div', { className: 'research-atlas__stat' }, [
          ce('strong', {}, [String(stat.value)]),
          ce('span', {}, [stat.label])
        ]));
      });
    }

    grid.innerHTML = '';
    themes.forEach(function (theme, index) {
      var card = ce('article', {
        className: 'research-card research-card--' + (index + 1),
        role: 'button',
        tabindex: '0',
        'aria-label': 'Explore research focus: ' + theme.title,
        onClick: function () { openResearchDialog(theme, contentMap[index]); }
      }, [
        ce('div', { className: 'research-card__top' }, [
          ce('span', { className: 'research-card__number' }, [('0' + (index + 1)).slice(-2)]),
          ce('span', { className: 'research-card__signal' }, [theme.signal])
        ]),
        ce('div', { className: 'research-card__icon' }, [ce('div', { innerHTML: icons[index] })]),
        ce('span', { className: 'research-card__eyebrow' }, [theme.eyebrow]),
        ce('h3', { className: 'research-card__title' }, [theme.title]),
        ce('p', { className: 'research-card__desc' }, [theme.desc]),
        ce('div', { className: 'research-card__tags' }, theme.tags.map(function (tag) { return ce('span', { className: 'research-card__tag' }, [tag]); })),
        ce('span', { className: 'research-card__explore' }, ['Open research lens', ce('span', { 'aria-hidden': 'true' }, ['→'])])
      ]);
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openResearchDialog(theme, contentMap[index]);
        }
      });
      grid.appendChild(card);
    });
  }

  function openResearchDialog(topic, content) {
    var dialog = document.getElementById('pub-dialog');
    if (!dialog) return;
    document.getElementById('pub-dialog-journal').textContent = 'Research Focus';
    document.getElementById('pub-dialog-title').textContent = topic.title;
    document.getElementById('pub-dialog-abstract').textContent = content.detail;

    var meta = document.getElementById('pub-dialog-meta');
    meta.innerHTML = '';
    (content.related || []).forEach(function (tag) { meta.appendChild(ce('span', {}, [tag])); });

    var actions = document.getElementById('pub-dialog-actions');
    actions.innerHTML = '';
    var btn = ce('button', { className: 'btn btn--primary', onClick: function () {
      dialog.close();
      jumpToPublications(content.query || topic.query || topic.title, 'published');
    } }, ['View Related Publications']);
    actions.appendChild(btn);
    actions.appendChild(ce('button', { className: 'btn btn--outline', onClick: function () { dialog.close(); } }, ['Close']));

    document.getElementById('pub-dialog-close').onclick = function () { dialog.close(); };
    dialog.showModal();
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); }, { once: true });
  }

  function initResearchNetwork() {
    var canvas = document.getElementById('research-network-canvas');
    var panel = document.getElementById('research-network-panel');
    var resetBtn = document.getElementById('network-reset');
    if (!canvas || !panel || !D.researchAreas || !D.researchConnections) return;

    var positions = {
      'Microbiology': { x: 255, y: 192 },
      'Bioremediation': { x: 122, y: 128 },
      'Cell-Surface Display': { x: 108, y: 256 },
      'Nanomaterials': { x: 356, y: 112 },
      'Analytical Tech': { x: 488, y: 182 },
      'Cancer Therapy': { x: 430, y: 66 },
      'Metabolic Eng': { x: 370, y: 252 },
      'Synthetic Biology': { x: 274, y: 342 },
      'Protein Scaffold': { x: 136, y: 356 }
    };

    function getMatchingWorks(area) {
      var info = (D.researchLinks && D.researchLinks[area]) || {};
      var keywords = (info.tags || [area]).map(function (k) { return k.toLowerCase(); });
      var extra = (info.keywords || []).map(function (k) { return k.toLowerCase(); });
      var pubMatches = (D.publications || []).filter(function (pub) {
        var hay = [pub.title, pub.journal, pub.abstract || ''].concat(pub.tags || []).join(' ').toLowerCase();
        return keywords.some(function (k) { return hay.indexOf(k.toLowerCase()) !== -1; });
      });
      var revMatches = (D.underReview || []).filter(function (rev) {
        var hay = [rev.title, rev.journal, rev.authors || ''].join(' ').toLowerCase();
        return keywords.some(function (k) { return hay.indexOf(k.toLowerCase()) !== -1; });
      });
      return { pubs: pubMatches, reviews: revMatches, info: info, extra: extra };
    }

    function renderPanel(activeArea) {
      panel.innerHTML = '';
      if (!activeArea) {
        panel.appendChild(ce('span', { className: 'rn-panel__eyebrow' }, ['Network overview']));
        panel.appendChild(ce('h4', { className: 'rn-panel__title' }, ['Translational research ecosystem']));
        panel.appendChild(ce('p', { className: 'rn-panel__desc' }, ['Dr. Ashokkumar\'s work links molecular biology, cell-surface engineering, catalytic nanomaterials, and systems metabolic engineering into a single translational pipeline. Select any node to inspect connections and linked papers.']));
        panel.appendChild(ce('div', { className: 'rn-panel__stats' }, [
          ce('div', {}, [ce('strong', {}, [String(D.researchAreas.length)]), ce('span', {}, ['Research areas'])]),
          ce('div', {}, [ce('strong', {}, [String(D.researchConnections.length)]), ce('span', {}, ['Active links'])]),
          ce('div', {}, [ce('strong', {}, [String((D.publications || []).length + (D.underReview || []).length)]), ce('span', {}, ['Total papers'])]),
        ]));
        return;
      }

      var data = getMatchingWorks(activeArea);
      var neighbors = D.researchConnections.filter(function (e) {
        return e.source === activeArea || e.target === activeArea;
      }).map(function (e) { return e.source === activeArea ? e.target : e.source; });

      panel.appendChild(ce('span', { className: 'rn-panel__eyebrow' }, ['Selected research node']));
      panel.appendChild(ce('h4', { className: 'rn-panel__title' }, [activeArea]));
      if (data.info.summary) panel.appendChild(ce('p', { className: 'rn-panel__desc' }, [data.info.summary]));

      if (data.info.keywords && data.info.keywords.length) {
        panel.appendChild(ce('div', { className: 'rn-panel__chips' }, data.info.keywords.map(function (k) {
          return ce('span', { className: 'rn-panel__chip' }, [k]);
        })));
      }

      panel.appendChild(ce('div', { className: 'rn-panel__meta' }, [
        ce('span', {}, [(data.pubs.length + data.reviews.length) + ' linked papers']),
        ce('span', {}, [neighbors.length + ' connected nodes'])
      ]));

      if (data.pubs.length > 0) {
        var list = ce('div', { className: 'rn-panel__works' }, []);
        data.pubs.slice(0, 2).forEach(function (pub) {
          list.appendChild(ce('button', { type: 'button', className: 'rn-panel__work', onClick: function () { openDialog(pub); } }, [
            ce('strong', {}, [pub.title]),
            ce('span', {}, [pub.journal + ' · ' + pub.year + ' · ' + (pub.citations || 0) + ' cites'])
          ]));
        });
        panel.appendChild(list);
      }

      var searchTerm = (D.researchLinks && D.researchLinks[activeArea] && D.researchLinks[activeArea].tags && D.researchLinks[activeArea].tags[0]) || activeArea;
      panel.appendChild(ce('button', {
        type: 'button',
        className: 'btn btn--primary rn-panel__btn',
        onClick: function () { jumpToPublications(searchTerm, 'published'); }
      }, ['Explore related publications →']));
    }

    function renderSvg(activeArea) {
      canvas.innerHTML = '';
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 570 420');
      svg.setAttribute('class', 'rn-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Interactive research capability network');

      var activeNeighbors = {};
      if (activeArea) {
        activeNeighbors[activeArea] = true;
        D.researchConnections.forEach(function (e) {
          if (e.source === activeArea) activeNeighbors[e.target] = true;
          if (e.target === activeArea) activeNeighbors[e.source] = true;
        });
      }

      var edgeLayer = document.createElementNS(svgNS, 'g');
      edgeLayer.setAttribute('class', 'rn-edges');
      D.researchConnections.forEach(function (edge) {
        var a = positions[edge.source];
        var b = positions[edge.target];
        if (!a || !b) return;
        var isActive = activeArea && (edge.source === activeArea || edge.target === activeArea);
        var isDim = activeArea && !isActive;
        var line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', a.x);
        line.setAttribute('y1', a.y);
        line.setAttribute('x2', b.x);
        line.setAttribute('y2', b.y);
        line.setAttribute('stroke-width', isActive ? Math.max(2.2, edge.strength / 32) : 1.4);
        line.setAttribute('class', 'rn-edge' + (isActive ? ' is-active' : '') + (isDim ? ' is-dim' : ''));
        edgeLayer.appendChild(line);
      });
      svg.appendChild(edgeLayer);

      var nodeLayer = document.createElementNS(svgNS, 'g');
      nodeLayer.setAttribute('class', 'rn-nodes');
      D.researchAreas.forEach(function (area) {
        var pos = positions[area] || { x: 280, y: 210 };
        var isSelected = area === activeArea;
        var isNeighbor = activeArea && activeNeighbors[area] && !isSelected;
        var isDim = activeArea && !activeNeighbors[area];
        var g = document.createElementNS(svgNS, 'g');
        g.setAttribute('class', 'rn-node' + (isSelected ? ' is-selected' : '') + (isNeighbor ? ' is-neighbor' : '') + (isDim ? ' is-dim' : ''));
        g.setAttribute('transform', 'translate(' + pos.x + ',' + pos.y + ')');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', 'Research area: ' + area);
        g.setAttribute('data-node', area);

        var halo = document.createElementNS(svgNS, 'circle');
        halo.setAttribute('r', isSelected ? 28 : 24);
        halo.setAttribute('class', 'rn-node__halo');
        g.appendChild(halo);

        var circle = document.createElementNS(svgNS, 'circle');
        circle.setAttribute('r', 9);
        circle.setAttribute('class', 'rn-node__dot');
        g.appendChild(circle);

        var label = document.createElementNS(svgNS, 'text');
        label.setAttribute('y', 30);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('class', 'rn-node__label');
        label.textContent = area;
        g.appendChild(label);

        function selectNode() {
          var next = activeArea === area ? null : area;
          renderSvg(next);
          renderPanel(next);
        }
        g.addEventListener('click', selectNode);
        g.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectNode(); }
        });
        nodeLayer.appendChild(g);
      });
      svg.appendChild(nodeLayer);
      canvas.appendChild(svg);
    }

    renderSvg(null);
    renderPanel(null);

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        renderSvg(null);
        renderPanel(null);
      });
    }
  }

  /* ============ Publications ============ */

  function renderPublicationSummary() {
    var container = document.getElementById('publication-stats');
    if (!container) return;
    var publications = Array.isArray(D.publications) ? D.publications : [];
    var reviews = Array.isArray(D.underReview) ? D.underReview : [];
    var snapshot = D.scholarSnapshot || D.personal.stats;
    var latestYear = publications.reduce(function (latest, publication) {
      return Math.max(latest, publication.year || 0);
    }, 0);
    var q1Count = publications.filter(function (publication) { return publication.quartile === 'Q1'; }).length;
    var stats = [
      { value: D.personal.stats.totalPublications, label: 'Portfolio works' },
      { value: snapshot.citations, label: 'Scholar citations' },
      { value: q1Count, label: 'Q1 articles' },
      { value: reviews.length, label: 'Under review' }
    ];
    container.innerHTML = '';
    stats.forEach(function (stat) {
      container.appendChild(ce('div', { className: 'publication-studio__stat' }, [
        ce('strong', {}, [String(stat.value)]),
        ce('span', {}, [stat.label])
      ]));
    });

    var cPubs = document.getElementById('pub-tab-count-published');
    var cQ1 = document.getElementById('pub-tab-count-q1');
    var cRev = document.getElementById('pub-tab-count-review');
    if (cPubs) cPubs.textContent = String(publications.length);
    if (cQ1) cQ1.textContent = String(q1Count);
    if (cRev) cRev.textContent = String(reviews.length);
  }

  function initPublications() {
    var search = document.getElementById('pub-search');
    var filter = document.getElementById('pub-filter');
    var yearSelect = document.getElementById('pub-year');
    var sort = document.getElementById('pub-sort');
    var reset = document.getElementById('pub-reset');
    var count = document.getElementById('pub-count');
    var list = document.getElementById('pub-list');
    var scopeTabs = document.querySelectorAll('[data-pub-scope]');
    var viewCards = document.getElementById('pub-view-cards');
    var viewCompact = document.getElementById('pub-view-compact');
    var quickTags = document.getElementById('pub-quick-tags');
    var yearChart = document.getElementById('pub-year-chart');
    if (!list) return;

    var state = {
      scope: 'published',
      view: 'cards'
    };

    var tags = new Set();
    D.publications.forEach(function (publication) { (publication.tags || []).forEach(function (tag) { tags.add(tag); }); });
    filter.innerHTML = '';
    filter.appendChild(ce('option', { value: 'all' }, ['All Topics']));
    tags.forEach(function (tag) {
      filter.appendChild(ce('option', { value: tag.toLowerCase() }, [tag]));
    });

    // Populate quick topic chips
    if (quickTags) {
      quickTags.innerHTML = '';
      var featuredTopics = ['Metabolic Engineering', 'Bioremediation', 'Nanoparticles', 'Bacterial Cellulose', 'Cobalt Oxide', 'Photocatalysis'];
      featuredTopics.forEach(function (topic) {
        if (tags.has(topic)) {
          quickTags.appendChild(ce('button', {
            type: 'button',
            className: 'pub-quick-tag',
            'data-quick-tag': topic.toLowerCase(),
            onClick: function () {
              var next = filter.value === topic.toLowerCase() ? 'all' : topic.toLowerCase();
              filter.value = next;
              if (scopeTabs[0]) scopeTabs[0].click();
              render();
            }
          }, [topic]));
        }
      });
    }

    var maxCitations = D.publications.reduce(function (max, publication) {
      return Math.max(max, publication.citations || 0);
    }, 0);

    function populateYears() {
      var years = new Set();
      D.publications.forEach(function (p) { if (p.year) years.add(p.year); });
      var sortedYears = Array.from(years).sort(function (a, b) { return b - a; });
      var current = yearSelect.value;
      yearSelect.innerHTML = '';
      yearSelect.appendChild(ce('option', { value: 'all' }, ['All Years']));
      sortedYears.forEach(function (y) {
        yearSelect.appendChild(ce('option', { value: String(y) }, [String(y)]));
      });
      if (current && sortedYears.indexOf(Number(current)) !== -1) yearSelect.value = current;

      if (yearChart) {
        yearChart.innerHTML = '';
        var countsByYear = {};
        var maxYearCount = 1;
        D.publications.forEach(function (p) {
          if (!p.year) return;
          countsByYear[p.year] = (countsByYear[p.year] || 0) + 1;
          if (countsByYear[p.year] > maxYearCount) maxYearCount = countsByYear[p.year];
        });
        sortedYears.slice(0, 7).forEach(function (y) {
          var c = countsByYear[y] || 0;
          var hPct = Math.max(28, Math.round((c / maxYearCount) * 100));
          var bar = ce('button', {
            type: 'button',
            className: 'pub-year-bar' + (yearSelect.value === String(y) ? ' is-active' : ''),
            'data-year-bar': String(y),
            title: y + ': ' + c + ' published paper' + (c !== 1 ? 's' : '') + ' — click to filter',
            'aria-label': 'Filter publications from ' + y + ' (' + c + ' papers)',
            onClick: function () {
              if (state.scope === 'under-review') {
                state.scope = 'published';
                scopeTabs.forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-pub-scope') === 'published'); t.setAttribute('aria-selected', t.getAttribute('data-pub-scope') === 'published' ? 'true' : 'false'); });
                filter.disabled = false;
                yearSelect.disabled = false;
              }
              yearSelect.value = yearSelect.value === String(y) ? 'all' : String(y);
              render();
            }
          }, [
            ce('span', { className: 'pub-year-bar__count' }, [String(c)]),
            ce('span', { className: 'pub-year-bar__track' }, [ce('span', { className: 'pub-year-bar__fill', style: 'height: ' + hPct + '%' }, [])]),
            ce('span', { className: 'pub-year-bar__label' }, [String(y)])
          ]);
          yearChart.appendChild(bar);
        });
      }
    }
    populateYears();

    function render() {
      var query = (search.value || '').toLowerCase().trim();
      var selectedTopic = filter.value;
      var selectedYear = yearSelect.value;
      var sortMode = sort.value;
      var isUnderReview = state.scope === 'under-review';

      // Sync quick tag highlight
      document.querySelectorAll('[data-quick-tag]').forEach(function (btn) {
        btn.classList.toggle('is-active', !isUnderReview && btn.getAttribute('data-quick-tag') === selectedTopic);
      });
      document.querySelectorAll('.pub-year-bar').forEach(function (btn) {
        btn.classList.toggle('is-active', !isUnderReview && btn.getAttribute('data-year-bar') === selectedYear);
      });

      list.classList.toggle('pub-list--compact', state.view === 'compact' && !isUnderReview);
      list.innerHTML = '';

      if (isUnderReview) {
        var reviews = (D.underReview || []).slice().filter(function (item) {
          var hay = [item.title, item.authors || '', item.journal, item.status || ''].join(' ').toLowerCase();
          return !query || hay.indexOf(query) !== -1;
        });
        reviews.sort(function (a, b) {
          return parseFloat(b.impactFactor || 0) - parseFloat(a.impactFactor || 0);
        });
        if (!reviews.length) {
          list.appendChild(ce('p', { className: 'pub-empty' }, ['No under-review manuscripts match your search.']));
        } else {
          reviews.forEach(function (item, index) {
            var tagsEl = ce('div', { className: 'pub-card__tags' }, [
              ce('span', { className: 'pub-card__tag pub-card__tag--auto' }, [item.status || 'Under Review']),
              ce('span', { className: 'pub-card__tag' }, ['IF ' + item.impactFactor]),
              ce('span', { className: 'pub-card__tag' }, ['Active submission'])
            ]);
            var card = ce('article', {
              className: 'pub-card pub-card--review' + (index === 0 ? ' pub-card--featured' : '')
            }, [
              ce('div', { className: 'pub-card__rail' }, [
                ce('span', { className: 'pub-card__index' }, [padCount(index + 1)]),
                ce('span', { className: 'pub-card__year' }, ['Q' + (item.status && item.status.indexOf('Q') !== -1 ? item.status.slice(item.status.indexOf('Q') + 1, item.status.indexOf('Q') + 2) : '1')]),
                ce('span', { className: 'pub-card__rail-line' }, [])
              ]),
              ce('div', { className: 'pub-card__body' }, [
                ce('div', { className: 'pub-card__top' }, [
                  ce('span', { className: 'pub-card__journal' }, [item.journal]),
                  ce('span', { className: 'pub-card__if' }, ['IF: ' + item.impactFactor + ' · ' + (item.status || 'Under Review')])
                ]),
                ce('button', { className: 'pub-card__title', type: 'button', onClick: function () { openReviewDialog(item); } }, [item.title]),
                ce('p', { className: 'pub-card__authors' }, [item.authors]),
                tagsEl,
                ce('div', { className: 'pub-card__metrics pub-card__metrics--review' }, [
                  ce('span', { className: 'pub-card__citations' }, ['Manuscript ' + padCount(index + 1) + ' of ' + D.underReview.length]),
                  ce('button', {
                    type: 'button',
                    className: 'pub-card__copy',
                    onClick: function () { copyText(formatReviewAPA(item), 'Under-review citation copied'); }
                  }, ['Copy citation'])
                ])
              ])
            ]);
            list.appendChild(card);
          });
        }
        count.textContent = reviews.length + ' manuscript' + (reviews.length !== 1 ? 's' : '') + ' under review';
        return;
      }

      var pool = (D.publications || []).filter(function (publication) {
        if (state.scope === 'q1' && publication.quartile !== 'Q1') return false;
        return true;
      });

      var filtered = pool.filter(function (publication) {
        var searchable = [publication.title, publication.journal, publication.abstract || '', publication.authors || '', publication.status || ''].concat(publication.tags || []).join(' ').toLowerCase();
        if (query && !searchable.includes(query)) return false;
        if (selectedTopic !== 'all' && !(publication.tags || []).some(function (tag) { return tag.toLowerCase() === selectedTopic; })) return false;
        if (selectedYear !== 'all' && String(publication.year || '') !== selectedYear) return false;
        return true;
      });

      filtered.sort(function (a, b) {
        if (sortMode === 'citations') return (b.citations || 0) - (a.citations || 0);
        if (sortMode === 'impact') return parseFloat(b.impactFactor || 0) - parseFloat(a.impactFactor || 0);
        return (b.year || 0) - (a.year || 0);
      });

      if (filtered.length === 0) {
        list.appendChild(ce('p', { className: 'pub-empty' }, ['No publications match your filters.']));
      } else {
        filtered.forEach(function (publication, index) {
          var citations = publication.citations || 0;
          var width = maxCitations && citations ? Math.max(6, Math.round(citations / maxCitations * 100)) : 0;
          var publicationTags = (publication.tags || []).slice(0, 3).map(function (tag) {
            return ce('span', { className: 'pub-card__tag' }, [tag]);
          });
          if (publication.status) publicationTags.unshift(ce('span', { className: 'pub-card__tag pub-card__tag--auto' }, [publication.status]));
          if (publication.autoDetected) publicationTags.unshift(ce('span', { className: 'pub-card__tag pub-card__tag--auto' }, ['auto']));
          var impactBadge = publication.impactFactor ? ce('span', { className: 'pub-card__if' }, ['IF: ' + publication.impactFactor + (publication.quartile ? ' · ' + publication.quartile : '')]) : null;
          var card = ce('article', {
            className: 'pub-card' + (index === 0 ? ' pub-card--featured' : ''),
            role: 'listitem',
            'data-pub-id': publication.id || publication.title
          }, [
            ce('div', { className: 'pub-card__rail' }, [
              ce('span', { className: 'pub-card__index' }, [padCount(index + 1)]),
              ce('span', { className: 'pub-card__year' }, [String(publication.year || '—')]),
              ce('span', { className: 'pub-card__rail-line' }, [])
            ]),
            ce('div', { className: 'pub-card__body' }, [
              ce('div', { className: 'pub-card__top' }, [
                ce('span', { className: 'pub-card__journal' }, [publication.journal]),
                impactBadge
              ]),
              ce('button', { className: 'pub-card__title', type: 'button', onClick: function () { openDialog(publication); } }, [publication.title]),
              ce('div', { className: 'pub-card__tags' }, publicationTags),
              ce('div', { className: 'pub-card__metrics' }, [
                ce('span', { className: 'pub-card__citations' }, [citations + ' citations']),
                ce('span', {
                  className: 'pub-card__bar',
                  role: 'progressbar',
                  'aria-label': publication.title + ' citation signal',
                  'aria-valuemin': '0',
                  'aria-valuemax': String(maxCitations),
                  'aria-valuenow': String(citations)
                }, [ce('span', { className: 'pub-card__bar-fill', style: 'width: ' + width + '%' }, [])]),
                ce('button', {
                  type: 'button',
                  className: 'pub-card__copy',
                  title: 'Copy APA citation',
                  onClick: function (ev) { ev.stopPropagation(); copyText(formatCitationAPA(publication), 'APA citation copied'); }
                }, ['Cite'])
              ])
            ])
          ]);
          list.appendChild(card);
        });
      }
      count.textContent = filtered.length + ' publication' + (filtered.length !== 1 ? 's' : '');
    }

    function setScope(nextScope) {
      state.scope = nextScope;
      scopeTabs.forEach(function (tab) {
        var active = tab.getAttribute('data-pub-scope') === nextScope;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      var isReview = nextScope === 'under-review';
      filter.disabled = isReview;
      yearSelect.disabled = isReview;
      sort.disabled = isReview;
      if (isReview) {
        filter.value = 'all';
        yearSelect.value = 'all';
      }
      render();
    }

    if (search.getAttribute('data-bound') !== 'true') {
      search.setAttribute('data-bound', 'true');
      filter.setAttribute('data-bound', 'true');
      sort.setAttribute('data-bound', 'true');
      reset.setAttribute('data-bound', 'true');
      search.addEventListener('input', render);
      filter.addEventListener('change', render);
      yearSelect.addEventListener('change', render);
      sort.addEventListener('change', render);
      scopeTabs.forEach(function (tab) {
        tab.addEventListener('click', function () { setScope(tab.getAttribute('data-pub-scope')); });
      });
      if (viewCards && viewCompact) {
        viewCards.addEventListener('click', function () {
          state.view = 'cards';
          viewCards.classList.add('is-active');
          viewCompact.classList.remove('is-active');
          viewCards.setAttribute('aria-pressed', 'true');
          viewCompact.setAttribute('aria-pressed', 'false');
          render();
        });
        viewCompact.addEventListener('click', function () {
          state.view = 'compact';
          viewCompact.classList.add('is-active');
          viewCards.classList.remove('is-active');
          viewCompact.setAttribute('aria-pressed', 'true');
          viewCards.setAttribute('aria-pressed', 'false');
          render();
        });
      }
      reset.addEventListener('click', function () {
        search.value = '';
        filter.value = 'all';
        yearSelect.value = 'all';
        sort.value = 'year';
        setScope('published');
      });
    }
    render();
  }

  /* ============ Publication Dialog ============ */

  function openDialog(pub) {
    var dialog = document.getElementById('pub-dialog');
    if (!dialog) return;
    document.getElementById('pub-dialog-journal').textContent = pub.journal + ' (' + pub.year + ')';
    document.getElementById('pub-dialog-title').textContent = pub.title;
    document.getElementById('pub-dialog-abstract').textContent = pub.abstract || 'Abstract not available.';

    var meta = document.getElementById('pub-dialog-meta');
    meta.innerHTML = '';
    if (pub.status) meta.appendChild(ce('span', {}, [pub.status]));
    if (pub.authors) meta.appendChild(ce('span', {}, [pub.authors]));
    meta.appendChild(ce('span', {}, ['Citations: ' + (pub.citations || 0)]));
    meta.appendChild(ce('span', {}, ['IF: ' + pub.impactFactor + (pub.quartile ? ' (' + pub.quartile + ')' : '')]));
    (pub.tags || []).forEach(function (t) { meta.appendChild(ce('span', {}, [t])); });

    var actions = document.getElementById('pub-dialog-actions');
    actions.innerHTML = '';
    if (pub.doi) actions.appendChild(ce('a', { className: 'btn btn--primary', href: pub.doi, target: '_blank', rel: 'noopener noreferrer' }, ['Open DOI']));
    if (pub.pdf_url && pub.pdf_url !== pub.doi) actions.appendChild(ce('a', { className: 'btn btn--outline', href: pub.pdf_url, target: '_blank', rel: 'noopener noreferrer' }, ['Open Article']));
    actions.appendChild(ce('button', { className: 'btn btn--outline', type: 'button', onClick: function () { copyText(formatCitationAPA(pub), 'APA citation copied'); } }, ['Copy APA']));
    actions.appendChild(ce('button', { className: 'btn btn--outline', type: 'button', onClick: function () { copyText(formatCitationBibTeX(pub), 'BibTeX copied'); } }, ['Copy BibTeX']));
    actions.appendChild(ce('button', { className: 'btn btn--outline', type: 'button', onClick: function () { dialog.close(); } }, ['Close']));

    document.getElementById('pub-dialog-close').onclick = function () { dialog.close(); };
    dialog.showModal();
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); }, { once: true });
  }

  function openReviewDialog(item) {
    var dialog = document.getElementById('pub-dialog');
    if (!dialog) return;
    document.getElementById('pub-dialog-journal').textContent = item.journal + ' · ' + (item.status || 'Under Review');
    document.getElementById('pub-dialog-title').textContent = item.title;
    document.getElementById('pub-dialog-abstract').textContent = 'Manuscript currently ' + (item.status || 'Under Review').toLowerCase() + ' at ' + item.journal + ' (Impact Factor ' + item.impactFactor + '). Authors: ' + item.authors + '.';

    var meta = document.getElementById('pub-dialog-meta');
    meta.innerHTML = '';
    meta.appendChild(ce('span', {}, [item.status || 'Under Review']));
    meta.appendChild(ce('span', {}, ['IF: ' + item.impactFactor]));

    var actions = document.getElementById('pub-dialog-actions');
    actions.innerHTML = '';
    actions.appendChild(ce('button', { className: 'btn btn--primary', type: 'button', onClick: function () { copyText(formatReviewAPA(item), 'Citation copied'); } }, ['Copy APA']));
    actions.appendChild(ce('button', { className: 'btn btn--outline', type: 'button', onClick: function () { copyText(formatReviewBibTeX(item), 'BibTeX copied'); } }, ['Copy BibTeX']));
    actions.appendChild(ce('button', { className: 'btn btn--outline', type: 'button', onClick: function () { dialog.close(); } }, ['Close']));

    document.getElementById('pub-dialog-close').onclick = function () { dialog.close(); };
    dialog.showModal();
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); }, { once: true });
  }

  /* ============ Journey Board ============ */

  function renderJourney() {
    var container = document.getElementById('journey-board');
    var count = document.getElementById('journey-count');
    var sortSelect = document.getElementById('journey-sort');
    if (!container || !D.education || !D.experience) return;

    function classifyExperience(item) {
      var role = item.role.toLowerCase();
      var kinds = [];
      if (/research|post-doctoral|fellow|professor/.test(role)) kinds.push('research');
      if (/professor|teaching|lecturer/.test(role)) kinds.push('teaching');
      return kinds.length ? kinds : ['research'];
    }
    var experience = D.experience.map(function (item, index) {
      return {
        type: 'experience',
        index: index + 1,
        title: item.role,
        organization: item.organization,
        location: item.location,
        period: item.period,
        details: item.details,
        highlights: item.highlights || [],
        kinds: classifyExperience(item),
        current: /present/i.test(item.period)
      };
    });
    var education = D.education.map(function (item, index) {
      return {
        type: 'education',
        index: index + 1,
        title: item.degree,
        organization: item.institution,
        location: item.location,
        period: item.period,
        details: item.details,
        grade: item.grade,
        mentor: item.mentor,
        kinds: ['academic'],
        current: false
      };
    });
    var entries = experience.concat(education);
    var filters = document.querySelectorAll('[data-journey-filter]');
    var activeFilter = 'all';

    function makeCard(item) {
      var meta = [
        ce('span', {}, [item.period]),
        item.location ? ce('span', {}, [item.location]) : null
      ].filter(Boolean);
      var badges = [];
      if (item.current) badges.push(ce('span', { className: 'journey-card__badge journey-card__badge--current' }, ['Current chapter']));
      if (item.grade) badges.push(ce('span', { className: 'journey-card__badge' }, [item.grade]));
      if (item.mentor) badges.push(ce('span', { className: 'journey-card__badge' }, [item.mentor]));
      var highlightsEl = item.highlights && item.highlights.length
        ? ce('ul', { className: 'journey-card__highlights' }, item.highlights.map(function (h) { return ce('li', {}, [h]); }))
        : null;
      return ce('article', {
        className: 'journey-card journey-card--' + item.type + (item.current ? ' journey-card--current' : ''),
        'data-journey-entry': item.type,
        'data-journey-kinds': item.kinds.join(' '),
        role: 'listitem'
      }, [
        ce('div', { className: 'journey-card__top' }, [
          ce('span', { className: 'journey-card__index' }, [('0' + item.index).slice(-2)]),
          ce('span', { className: 'journey-card__type' }, [item.type === 'experience' ? 'Professional' : 'Academic'])
        ]),
        ce('h4', { className: 'journey-card__title' }, [item.title]),
        ce('p', { className: 'journey-card__org' }, [item.organization]),
        ce('div', { className: 'journey-card__meta' }, meta),
        ce('p', { className: 'journey-card__desc' }, [item.details]),
        highlightsEl,
        badges.length ? ce('div', { className: 'journey-card__badges' }, badges) : null
      ]);
    }

    function makeLane(title, eyebrow, number, items, type) {
      var lane = ce('section', { className: 'journey-lane journey-lane--' + type, 'aria-label': title }, [
        ce('div', { className: 'journey-lane__header' }, [
          ce('span', { className: 'journey-lane__number' }, [number]),
          ce('div', {}, [
            ce('span', { className: 'journey-lane__eyebrow' }, [eyebrow]),
            ce('h3', { className: 'journey-lane__title' }, [title])
          ])
        ]),
        ce('div', { className: 'journey-lane__cards', role: 'list' }, items.length ? items.map(makeCard) : [ce('p', { className: 'journey-lane__empty' }, ['No entries in this view.'])])
      ]);
      if (!items.length) lane.setAttribute('hidden', '');
      return lane;
    }

    function render(filter) {
      activeFilter = filter;
      var visible = entries.filter(function (item) {
        return filter === 'all' || item.kinds.indexOf(filter) !== -1;
      });
      var reversed = sortSelect && sortSelect.value === 'chrono';
      var visibleExperience = visible.filter(function (item) { return item.type === 'experience'; });
      var visibleEducation = visible.filter(function (item) { return item.type === 'education'; });
      if (reversed) {
        visibleExperience = visibleExperience.slice().reverse();
        visibleEducation = visibleEducation.slice().reverse();
      }
      container.classList.toggle('journey-board--single', visibleExperience.length === 0 || visibleEducation.length === 0);
      container.innerHTML = '';
      container.appendChild(makeLane('Professional experience', 'Practice', '01', visibleExperience, 'experience'));
      container.appendChild(makeLane('Academic foundation', 'Education', '02', visibleEducation, 'education'));
      count.textContent = visible.length + (visible.length === 1 ? ' entry' : ' entries') + ' shown';
    }

    if (filters.length && filters[0].getAttribute('data-bound') !== 'true') {
      filters[0].setAttribute('data-bound', 'true');
      filters.forEach(function (button) {
        button.addEventListener('click', function () {
          filters.forEach(function (item) {
            item.classList.remove('is-active');
            item.setAttribute('aria-pressed', 'false');
          });
          button.classList.add('is-active');
          button.setAttribute('aria-pressed', 'true');
          render(button.getAttribute('data-journey-filter'));
        });
      });
      if (sortSelect) {
        sortSelect.addEventListener('change', function () { render(activeFilter); });
      }
    }
    render('all');
  }

  /* ============ Skills ============ */

  function renderSkills() {
    var bars = document.getElementById('proficiency-bars');
    var grid = document.getElementById('skills-grid');
    var atlasStats = document.getElementById('skills-atlas-stats');
    var searchInput = document.getElementById('skills-search');
    var domainPills = document.querySelectorAll('[data-skill-domain]');
    var matchCount = document.getElementById('skills-match-count');
    if (!bars || !grid) return;

    var groups = [
      { key: 'molecular', title: 'Molecular Biology', kicker: 'Build & manipulate', items: D.skills.molecular, icon: SVG_ICONS.microbe, query: 'Metabolic Engineering' },
      { key: 'material', title: 'Nanomaterials', kicker: 'Make & recover', items: D.skills.material, icon: SVG_ICONS.molecule, query: 'Nanoparticles' },
      { key: 'analytical', title: 'Analytical Techniques', kicker: 'Measure & verify', items: D.skills.analytical, icon: SVG_ICONS.atom, query: 'Cobalt' },
      { key: 'computational', title: 'Computational Practice', kicker: 'Model & interpret', items: D.skills.software, icon: SVG_ICONS.code, query: 'Metabolic' }
    ];
    var totalSkills = groups.reduce(function (total, group) { return total + group.items.length; }, 0);
    var averageProficiency = D.skillProficiency ? Math.round(D.skillProficiency.values.reduce(function (total, value) { return total + value; }, 0) / D.skillProficiency.values.length) : 0;
    var atlasValues = [
      { value: totalSkills, label: 'Techniques' },
      { value: groups.length, label: 'Practice areas' },
      { value: averageProficiency + '%', label: 'Avg. proficiency' }
    ];
    if (atlasStats) {
      atlasStats.innerHTML = '';
      atlasValues.forEach(function (stat) {
        atlasStats.appendChild(ce('div', { className: 'skills-atlas__stat' }, [
          ce('strong', {}, [String(stat.value)]),
          ce('span', {}, [stat.label])
        ]));
      });
    }

    var profQueries = {
      'Molecular Biology': 'Metabolic Engineering',
      'Nanomaterials': 'Nanoparticles',
      'Analytical Tech': 'XPS',
      'Bioinformatics': 'Metabolic',
      'Metabolic Eng': 'Metabolic Engineering',
      'Bioremediation': 'Bioremediation'
    };

    bars.innerHTML = '';
    if (D.skillProficiency) {
      D.skillProficiency.labels.forEach(function (label, i) {
        var value = D.skillProficiency.values[i];
        var q = profQueries[label] || label;
        bars.appendChild(ce('button', {
          type: 'button',
          className: 'proficiency-row',
          'data-skill-signal': label,
          title: 'Explore publications related to ' + label,
          onClick: function () { jumpToPublications(q, 'published'); }
        }, [
          ce('div', { className: 'proficiency-row__header' }, [
            ce('span', {}, [label]),
            ce('strong', {}, [value + '%'])
          ]),
          ce('div', {
            className: 'proficiency-row__track',
            role: 'progressbar',
            'aria-label': label + ' proficiency',
            'aria-valuemin': '0',
            'aria-valuemax': '100',
            'aria-valuenow': String(value)
          }, [ce('span', { className: 'proficiency-row__fill', style: 'width: ' + value + '%' }, [])])
        ]));
      });
    }

    var skillState = { search: '', domain: 'all' };

    function renderSkillGrid() {
      var q = skillState.search.toLowerCase().trim();
      var domain = skillState.domain;
      grid.innerHTML = '';
      var shownItems = 0;
      var shownCards = 0;

      groups.forEach(function (group, index) {
        if (domain !== 'all' && group.key !== domain) return;
        var filteredItems = q ? group.items.filter(function (item) { return item.toLowerCase().indexOf(q) !== -1; }) : group.items;
        if (q && filteredItems.length === 0) {
          // Also match group title/kicker
          if (group.title.toLowerCase().indexOf(q) !== -1 || group.kicker.toLowerCase().indexOf(q) !== -1) {
            filteredItems = group.items;
          } else {
            return;
          }
        }
        shownCards += 1;
        shownItems += filteredItems.length;
        grid.appendChild(ce('article', { className: 'skill-card', 'data-skill-domain': group.key }, [
          ce('div', { className: 'skill-card__top' }, [
            ce('span', { className: 'skill-card__index' }, [('0' + (index + 1)).slice(-2)]),
            ce('span', { className: 'skill-card__count' }, [filteredItems.length + ' tools'])
          ]),
          ce('div', { className: 'skill-card__icon', innerHTML: group.icon }),
          ce('h3', { className: 'skill-card__title' }, [group.title]),
          ce('ul', { className: 'skill-card__list' }, filteredItems.map(function (item) { return ce('li', {}, [item]); })),
          ce('div', { className: 'skill-card__footer' }, [
            ce('span', {}, [group.kicker]),
            ce('button', {
              type: 'button',
              className: 'skill-card__link',
              onClick: function () { jumpToPublications(group.query, 'published'); }
            }, ['Related papers →'])
          ])
        ]));
      });

      if (shownCards === 0) {
        grid.appendChild(ce('p', { className: 'pub-empty' }, ['No techniques match "' + skillState.search + '".']));
      }
      if (matchCount) {
        matchCount.textContent = q || domain !== 'all'
          ? shownItems + ' matching technique' + (shownItems !== 1 ? 's' : '')
          : totalSkills + ' total techniques';
      }
    }

    if (searchInput && searchInput.getAttribute('data-bound') !== 'true') {
      searchInput.setAttribute('data-bound', 'true');
      searchInput.addEventListener('input', function () {
        skillState.search = searchInput.value || '';
        renderSkillGrid();
      });
      domainPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          skillState.domain = pill.getAttribute('data-skill-domain');
          domainPills.forEach(function (p) { p.classList.toggle('is-active', p === pill); });
          renderSkillGrid();
        });
      });
    }
    renderSkillGrid();
  }

  /* ============ Scholarly Studio ============ */

  function padCount(value) {
    return ('0' + value).slice(-2);
  }

  function renderScholarlySummary() {
    var container = document.getElementById('scholarly-stats');
    var values = [
      { value: D.awards ? D.awards.length : 0, label: 'Awards', target: '#scholarly-awards' },
      { value: D.patent ? 1 : 0, label: 'Patent', target: '#scholarly-patent' },
      { value: D.conferenceProceedings ? D.conferenceProceedings.length : 0, label: 'Proceedings', target: '#scholarly-conferences' },
      { value: D.bookChapters ? D.bookChapters.length : 0, label: 'Chapters', target: '#scholarly-chapters' },
      { value: D.githubProjects ? D.githubProjects.length : 0, label: 'Projects', target: '#scholarly-projects' },
      { value: D.underReview ? D.underReview.length : 0, label: 'Under Review', action: 'under-review' }
    ];
    if (container) {
      container.innerHTML = '';
      values.forEach(function (item) {
        var btn = ce('button', {
          type: 'button',
          className: 'scholarly-studio__stat',
          title: item.action === 'under-review' ? 'View 8 under-review manuscripts' : 'Jump to ' + item.label,
          onClick: function () {
            if (item.action === 'under-review') {
              jumpToPublications('', 'under-review');
            } else if (item.target) {
              var el = document.querySelector(item.target);
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }, [
          ce('strong', {}, [padCount(item.value)]),
          ce('span', {}, [item.label])
        ]);
        container.appendChild(btn);
      });
    }
    var counts = {
      'awards-count': D.awards ? D.awards.length : 0,
      'conference-count': D.conferenceProceedings ? D.conferenceProceedings.length : 0,
      'chapter-count': D.bookChapters ? D.bookChapters.length : 0,
      'project-count': D.githubProjects ? D.githubProjects.length : 0
    };
    Object.keys(counts).forEach(function (id) {
      var element = document.getElementById(id);
      if (element) element.textContent = padCount(counts[id]) + ' entries';
    });
  }

  function renderScholarCard(id, title, itemsFn) {
    var container = document.getElementById(id);
    if (!container) return;
    container.innerHTML = '';
    itemsFn(container);
  }

  function makeScholarlySummary(index, title, meta, description, status, className) {
    return ce('article', { className: 'scholarly-entry ' + className }, [
      ce('div', { className: 'scholarly-entry__rail' }, [
        ce('span', { className: 'scholarly-entry__index' }, [padCount(index)]),
        ce('span', { className: 'scholarly-entry__line' }, [])
      ]),
      ce('div', { className: 'scholarly-entry__body' }, [
        ce('div', { className: 'scholarly-entry__top' }, [
          ce('h4', { className: 'scholarly-entry__title' }, [title]),
          status ? ce('span', { className: 'scholarly-entry__status scholarly-entry__status--' + (status === 'Published' || status === 'Recognized' ? 'finished' : 'progress') }, [status]) : null
        ]),
        ce('p', { className: 'scholarly-entry__meta' }, [meta]),
        ce('p', { className: 'scholarly-entry__desc' }, [description])
      ])
    ]);
  }

  function renderAwards(container) {
    if (!D.awards) return;
    var list = ce('div', { className: 'scholarly-list' }, []);
    D.awards.forEach(function (award, index) {
      list.appendChild(makeScholarlySummary(index + 1, award.title, award.agency + ' · ' + award.period, award.description, 'Recognized', 'scholarly-entry--award'));
    });
    container.appendChild(list);
  }

  function renderPatent(container) {
    if (!D.patent) return;
    var patent = D.patent;
    var meta = ce('div', { className: 'patent-card__meta' }, [
      ce('div', {}, [ce('span', {}, ['Application']), ce('strong', {}, [patent.applicationNo])]),
      ce('div', {}, [ce('span', {}, ['Filed']), ce('strong', {}, [patent.date])]),
      ce('div', {}, [ce('span', {}, ['Agency']), ce('strong', {}, [patent.agency])]),
      ce('div', {}, [ce('span', {}, ['Inventors']), ce('strong', {}, [patent.inventors])])
    ]);
    var actions = ce('div', { className: 'patent-card__actions' }, [
      ce('button', {
        type: 'button',
        className: 'patent-card__btn',
        onClick: function () { copyText(patent.applicationNo, 'Patent application number copied'); }
      }, ['Copy Application No.']),
      ce('button', {
        type: 'button',
        className: 'patent-card__btn patent-card__btn--primary',
        onClick: function () { jumpToPublications('Cobalt', 'published'); }
      }, ['View related cobalt papers →'])
    ]);
    container.appendChild(ce('article', { className: 'patent-card' }, [
      ce('div', { className: 'patent-card__top' }, [
        ce('span', { className: 'patent-card__label' }, ['Published patent']),
        ce('span', { className: 'patent-card__icon', innerHTML: SVG_ICONS.patent })
      ]),
      ce('h4', { className: 'patent-card__title' }, [patent.title]),
      ce('p', { className: 'patent-card__desc' }, [patent.description]),
      meta,
      actions
    ]));
  }

  function renderBookChapters(container) {
    if (!D.bookChapters) return;
    var accordion = ce('div', { className: 'scholarly-accordion__list' }, []);
    D.bookChapters.forEach(function (chapter, index) {
      var attributes = { className: 'scholarly-entry scholarly-entry--chapter' };
      if (index < 2) attributes.open = 'open';
      var details = ce('details', attributes, [
        ce('summary', { className: 'scholarly-entry__summary' }, [
          ce('span', { className: 'scholarly-entry__summary-main' }, [
            ce('span', { className: 'scholarly-entry__index' }, [padCount(index + 1)]),
            ce('span', { className: 'scholarly-entry__summary-title' }, [chapter.title])
          ]),
          ce('span', { className: 'scholarly-entry__status scholarly-entry__status--' + (chapter.status === 'Published' ? 'finished' : 'progress') }, [chapter.status])
        ]),
        ce('div', { className: 'scholarly-entry__details' }, [
          ce('p', {}, [chapter.authors]),
          ce('p', {}, [chapter.publisher + (chapter.series ? ' · ' + chapter.series : '')]),
          chapter.url ? ce('a', { className: 'scholarly-entry__link', href: chapter.url, target: '_blank', rel: 'noopener noreferrer' }, ['View published chapter ↗']) : null
        ])
      ]);
      accordion.appendChild(details);
    });
    container.appendChild(accordion);
  }

  function renderConferences(container) {
    if (!D.conferenceProceedings) return;
    var accordion = ce('div', { className: 'scholarly-accordion__list' }, []);
    D.conferenceProceedings.forEach(function (conference, index) {
      var attributes = { className: 'scholarly-entry scholarly-entry--conference' };
      if (index < 2) attributes.open = 'open';
      var details = ce('details', attributes, [
        ce('summary', { className: 'scholarly-entry__summary' }, [
          ce('span', { className: 'scholarly-entry__summary-main' }, [
            ce('span', { className: 'scholarly-entry__year' }, [String(conference.year)]),
            ce('span', { className: 'scholarly-entry__summary-title' }, [conference.title])
          ])
        ]),
        ce('div', { className: 'scholarly-entry__details' }, [
          ce('p', {}, [conference.conference]),
          ce('p', {}, [conference.authors]),
          ce('p', {}, [conference.date + (conference.page ? ' · Page ' + conference.page : '')])
        ])
      ]);
      accordion.appendChild(details);
    });
    container.appendChild(accordion);

    // Wire live conference search and year filter chips
    var confSearch = document.getElementById('conf-search');
    var confChips = document.querySelectorAll('[data-conf-year]');
    var confCount = document.getElementById('conference-count');
    if (!confSearch) return;

    var state = { q: '', year: 'all' };

    function applyConfFilter() {
      var q = state.q.toLowerCase().trim();
      var listEl = container.querySelector('.scholarly-accordion__list');
      if (!listEl) return;
      listEl.innerHTML = '';
      var visible = D.conferenceProceedings.filter(function (c) {
        if (state.year !== 'all' && String(c.year) !== state.year) return false;
        if (q && [c.title, c.authors, c.conference, c.date || ''].join(' ').toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      if (confCount) {
        confCount.textContent = visible.length === D.conferenceProceedings.length
          ? padCount(visible.length) + ' entries'
          : padCount(visible.length) + ' of ' + padCount(D.conferenceProceedings.length) + ' entries';
      }
      if (!visible.length) {
        listEl.appendChild(ce('p', { className: 'scholarly-accordion__empty' }, ['No conference proceedings match this filter.']));
        return;
      }
      visible.forEach(function (conference, index) {
        var attributes = { className: 'scholarly-entry scholarly-entry--conference' };
        if (index < 2) attributes.open = 'open';
        listEl.appendChild(ce('details', attributes, [
          ce('summary', { className: 'scholarly-entry__summary' }, [
            ce('span', { className: 'scholarly-entry__summary-main' }, [
              ce('span', { className: 'scholarly-entry__year' }, [String(conference.year)]),
              ce('span', { className: 'scholarly-entry__summary-title' }, [conference.title])
            ])
          ]),
          ce('div', { className: 'scholarly-entry__details' }, [
            ce('p', {}, [conference.conference]),
            ce('p', {}, [conference.authors]),
            ce('p', {}, [conference.date + (conference.page ? ' · Page ' + conference.page : '')])
          ])
        ]));
      });
    }

    if (confSearch.getAttribute('data-bound') !== 'true') {
      confSearch.setAttribute('data-bound', 'true');
      confSearch.addEventListener('input', function () {
        state.q = confSearch.value || '';
        applyConfFilter();
      });
      confChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          state.year = chip.getAttribute('data-conf-year');
          confChips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
          applyConfFilter();
        });
      });
    }
  }

  function renderProjects(container) {
    if (!D.githubProjects) return;
    var projectIcons = [SVG_ICONS.bio, SVG_ICONS.gear, SVG_ICONS.dock, SVG_ICONS.cpu];
    D.githubProjects.forEach(function (project, index) {
      var finished = project.status === 'Finished';
      container.appendChild(ce('article', { className: 'project-card', 'data-project-status': finished ? 'finished' : 'development' }, [
        ce('div', { className: 'project-card__top' }, [
          ce('span', { className: 'project-card__index' }, [padCount(index + 1)]),
          ce('span', { className: 'project-card__status ' + (finished ? 'project-card__status--finished' : 'project-card__status--dev') }, [project.status])
        ]),
        ce('div', { className: 'project-card__icon-wrap', innerHTML: projectIcons[index % projectIcons.length] }),
        ce('h4', { className: 'project-card__title' }, [project.title]),
        ce('p', { className: 'project-card__desc' }, [project.description])
      ]));
    });
  }

  /* ============ Contact Inquiry Composer ============ */

  function initContactComposer() {
    var form = document.getElementById('composer-form');
    var typesWrap = document.getElementById('composer-types');
    var nameInput = document.getElementById('composer-name');
    var msgInput = document.getElementById('composer-message');
    var copyBtn = document.getElementById('composer-copy');
    var status = document.getElementById('composer-status');
    if (!form || !typesWrap) return;

    var selectedType = 'Research Collaboration';
    var typeBtns = typesWrap.querySelectorAll('[data-inquiry-type]');

    typeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        typeBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        selectedType = btn.getAttribute('data-inquiry-type');
      });
    });

    function buildDraft() {
      var name = (nameInput && nameInput.value || '').trim() || '[Your Name / Institution]';
      var msg = (msgInput && msgInput.value || '').trim() || '[Your message]';
      var subject = '[' + selectedType + '] Inquiry for Dr. Ashokkumar Kumaravel';
      var body = [
        'Dear Dr. Ashokkumar,',
        '',
        msg,
        '',
        'Best regards,',
        name
      ].join('\n');
      return { subject: subject, body: body };
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var draft = buildDraft();
      var mailto = 'mailto:bioashok00793@gmail.com?subject=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.body);
      window.location.href = mailto;
      if (status) status.textContent = 'Opening your email client...';
      showToast('Email draft opened');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var draft = buildDraft();
        copyText('To: bioashok00793@gmail.com\nSubject: ' + draft.subject + '\n\n' + draft.body, 'Email draft copied');
        if (status) status.textContent = 'Draft copied to clipboard';
      });
    }
  }

  /* ============ Command Palette ============ */

  function initCommandPalette() {
    var dialog = document.getElementById('command-dialog');
    var trigger = document.getElementById('command-trigger');
    var input = document.getElementById('command-input');
    var results = document.getElementById('command-results');
    if (!dialog || !input || !results) return;

    var items = [
      { group: 'Sections', title: 'Research Focus & Knowledge Map', subtitle: 'Cell-surface display, nanomaterials, metabolic engineering, biopolymers', keywords: 'research focus network map', action: function () { scrollToSection('research'); } },
      { group: 'Sections', title: 'Publications Library (13 + 8 Under Review)', subtitle: 'Search, filter by Q1/year/topic, compact view, citation export', keywords: 'publications papers articles journals under review', action: function () { scrollToSection('publications'); } },
      { group: 'Sections', title: 'Scholar Impact (202 citations · h-index 8)', subtitle: 'Google Scholar snapshot, top cited works, distribution chart', keywords: 'scholar impact metrics citations h-index', action: function () { scrollToSection('scholar-impact'); } },
      { group: 'Sections', title: 'Professional & Academic Journey', subtitle: 'SR University, AMET, UNIST, NTU, University of Ulsan', keywords: 'experience journey career teaching education', action: function () { scrollToSection('experience'); } },
      { group: 'Sections', title: 'Technical Skills Atlas', subtitle: 'Molecular, nanomaterials, analytical instruments, software', keywords: 'skills techniques laboratory bioinformatics python', action: function () { scrollToSection('skills'); } },
      { group: 'Sections', title: 'Awards, Patent & Scholarly Output', subtitle: '3 awards, 1 patent, 11 proceedings, 3 chapters, 4 projects', keywords: 'awards patent conference chapters projects scholarly', action: function () { scrollToSection('scholarly'); } },
      { group: 'Sections', title: 'Contact & Collaboration Builder', subtitle: 'Email, ORCID, Scopus, LinkedIn, CV download, inquiry composer', keywords: 'contact email reach collaboration inquiry', action: function () { scrollToSection('contact'); } },
      { group: 'Actions', title: 'Download Updated CV (PDF)', subtitle: 'CV ASHOKKUMAR KUMARAVEL.pdf (Updated Jan 2027)', keywords: 'download cv resume pdf curriculum vitae', action: function () {
        var a = document.createElement('a');
        a.href = 'CV%20ASHOKKUMAR%20KUMARAVEL.pdf';
        a.download = 'CV ASHOKKUMAR KUMARAVEL.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Downloading updated CV...');
      } },
      { group: 'Actions', title: 'View Under Review Manuscripts (8)', subtitle: 'Coordination Chemistry Reviews, Journal of Clinical Lipidology, ACS Synth Biol...', keywords: 'under review submitted manuscripts', action: function () { jumpToPublications('', 'under-review'); } },
      { group: 'Actions', title: 'Copy Scholar Profile Summary', subtitle: '202 citations · h-index 8 · i10-index 6', keywords: 'copy scholar summary metrics', action: function () { copyProfileSummary(D.scholarSnapshot, document.getElementById('impact-copy-status')); } },
      { group: 'Actions', title: 'Toggle Light / Dark Theme', subtitle: 'Switch portfolio appearance', keywords: 'theme dark light mode', action: function () { var t = document.getElementById('theme-toggle'); if (t) t.click(); } },
      { group: 'Actions', title: 'Open Google Scholar Profile', subtitle: 'Public Google Scholar works page', keywords: 'google scholar link', action: function () { window.open(D.personal.googleScholar, '_blank', 'noopener'); } },
      { group: 'Actions', title: 'Open ORCID Profile', subtitle: '0000-0002-3669-4986', keywords: 'orcid link', action: function () { window.open('https://orcid.org/0000-0002-3669-4986', '_blank', 'noopener'); } },
      { group: 'Actions', title: 'Open Scopus Profile', subtitle: 'Author ID 57515216700', keywords: 'scopus link', action: function () { window.open('https://www.scopus.com/authid/detail.uri?authorId=57515216700', '_blank', 'noopener'); } },
      { group: 'Actions', title: 'Send Email to Dr. Ashokkumar', subtitle: 'bioashok00793@gmail.com', keywords: 'email mail contact', action: function () { window.location.href = 'mailto:bioashok00793@gmail.com'; } }
    ];

    D.publications.forEach(function (pub) {
      items.push({
        group: 'Published Papers',
        title: pub.title,
        subtitle: pub.journal + ' · ' + pub.year + ' · IF ' + pub.impactFactor + (pub.quartile ? ' (' + pub.quartile + ')' : '') + (pub.status ? ' · ' + pub.status : ''),
        keywords: [pub.journal, pub.year, pub.status || '', pub.authors || ''].concat(pub.tags || []).join(' '),
        action: function () { openDialog(pub); }
      });
    });

    D.underReview.forEach(function (rev) {
      items.push({
        group: 'Under Review',
        title: rev.title,
        subtitle: rev.journal + ' · ' + rev.status + ' · IF ' + rev.impactFactor,
        keywords: [rev.journal, rev.authors || '', rev.status || 'under review'].join(' '),
        action: function () { openReviewDialog(rev); }
      });
    });

    var filtered = [];
    var selectedIndex = 0;

    function execute(item) {
      dialog.close();
      if (item && item.action) item.action();
    }

    function renderResults(query) {
      var q = (query || '').toLowerCase().trim();
      filtered = items.filter(function (item) {
        if (!q) return item.group === 'Sections' || item.group === 'Actions' || item.group === 'Published Papers' && /2027|ogataea/i.test(item.title);
        var hay = [item.group, item.title, item.subtitle, item.keywords].join(' ').toLowerCase();
        return q.split(/\s+/).every(function (term) { return hay.indexOf(term) !== -1; });
      }).slice(0, 24);

      if (selectedIndex >= filtered.length) selectedIndex = 0;
      results.innerHTML = '';

      if (!filtered.length) {
        results.appendChild(ce('div', { className: 'command-empty' }, ['No sections, papers, or actions match "' + query + '".']));
        return;
      }

      var lastGroup = '';
      filtered.forEach(function (item, idx) {
        if (item.group !== lastGroup) {
          lastGroup = item.group;
          results.appendChild(ce('div', { className: 'command-group-label' }, [item.group]));
        }
        var btn = ce('button', {
          type: 'button',
          className: 'command-item' + (idx === selectedIndex ? ' is-selected' : ''),
          role: 'option',
          'aria-selected': idx === selectedIndex ? 'true' : 'false',
          onClick: function () { execute(item); },
          onMouseenter: function () {
            selectedIndex = idx;
            highlightSelection();
          }
        }, [
          ce('span', { className: 'command-item__title' }, [item.title]),
          ce('span', { className: 'command-item__sub' }, [item.subtitle])
        ]);
        results.appendChild(btn);
      });
    }

    function highlightSelection() {
      var els = results.querySelectorAll('.command-item');
      els.forEach(function (el, idx) {
        el.classList.toggle('is-selected', idx === selectedIndex);
        el.setAttribute('aria-selected', idx === selectedIndex ? 'true' : 'false');
        if (idx === selectedIndex && el.scrollIntoView) {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function openPalette() {
      if (dialog.open) return;
      input.value = '';
      selectedIndex = 0;
      renderResults('');
      dialog.showModal();
      window.setTimeout(function () { input.focus(); }, 20);
    }

    if (trigger) trigger.addEventListener('click', openPalette);
    if (dialog.addEventListener) {
      dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    }

    input.addEventListener('input', function () {
      selectedIndex = 0;
      renderResults(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length) { selectedIndex = (selectedIndex + 1) % filtered.length; highlightSelection(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length) { selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length; highlightSelection(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) execute(filtered[selectedIndex]);
      } else if (e.key === 'Escape') {
        dialog.close();
      }
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette();
      } else if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement && document.activeElement.tagName || '')) {
        if (!dialog.open) {
          e.preventDefault();
          openPalette();
        }
      }
    });
  }

  /* ============ Floating Chat Assistant ============ */

  function initChat() {
    var bubble = document.getElementById('chat-bubble');
    var panel = document.getElementById('chat-panel');
    var close = document.getElementById('chat-close');
    var clearBtn = document.getElementById('chat-clear');
    var input = document.getElementById('chat-input');
    var send = document.getElementById('chat-send');
    var messages = document.getElementById('chat-messages');
    var suggestions = document.getElementById('chat-suggestions');
    if (!bubble || !panel) return;

    var open = false;
    var initialGreeting = 'Hello! I\'m Dr. Ashokkumar\'s research assistant. Ask me about his publications, under-review manuscripts, research focus, skills, awards, or download his CV.';

    function toggleChat(forceState) {
      open = typeof forceState === 'boolean' ? forceState : !open;
      panel.classList.toggle('chat-panel--open', open);
      bubble.classList.toggle('chat-bubble--active', open);
      if (open && input) input.focus();
    }

    bubble.addEventListener('click', function () { toggleChat(); });
    bubble.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleChat(); }
    });
    if (close) close.addEventListener('click', function () { toggleChat(false); });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        messages.innerHTML = '';
        addMsg(initialGreeting, false);
      });
    }

    function findAnswer(q) {
      var ql = q.toLowerCase().trim();

      // Direct actions/queries
      if (ql.indexOf('download cv') !== -1 || ql === 'cv' || ql.indexOf('curriculum vitae') !== -1 || ql.indexOf('resume') !== -1) {
        return {
          text: 'You can download Dr. Ashokkumar\'s updated CV (PDF, verified 1 Jan 2027) directly from this site.',
          actions: [{ label: 'Download CV', primary: true, fn: function () {
            var a = document.createElement('a');
            a.href = 'CV%20ASHOKKUMAR%20KUMARAVEL.pdf';
            a.download = 'CV ASHOKKUMAR KUMARAVEL.pdf';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          } }]
        };
      }

      if (ql.indexOf('top cited') !== -1 || ql.indexOf('most cited') !== -1) {
        var top2 = D.publications.slice().sort(function (a, b) { return (b.citations || 0) - (a.citations || 0); }).slice(0, 2);
        return {
          text: 'The most cited works are: (1) "' + top2[0].title + '" (' + top2[0].journal + ', ' + top2[0].year + ', ' + top2[0].citations + ' citations) and (2) "' + top2[1].title + '" (' + top2[1].journal + ', ' + top2[1].year + ', ' + top2[1].citations + ' citations).',
          actions: [
            { label: 'Open top paper', primary: true, fn: function () { toggleChat(false); openDialog(top2[0]); } },
            { label: 'View Scholar Impact', fn: function () { toggleChat(false); scrollToSection('scholar-impact'); } }
          ]
        };
      }

      if (ql.indexOf('2027') !== -1 || ql.indexOf('ogataea') !== -1 || ql.indexOf('new in 2027') !== -1 || ql.indexOf('latest paper') !== -1) {
        var p2027 = D.publications.find(function (p) { return p.year === 2027; });
        return {
          text: 'New in 2027: "' + p2027.title + '" has been accepted in ' + p2027.journal + ' (IF 4.3, Q2).',
          actions: [{ label: 'Open 2027 paper', primary: true, fn: function () { toggleChat(false); openDialog(p2027); } }]
        };
      }

      // Check specific published or under-review items by keyword match
      var pubMatches = D.publications.filter(function (p) {
        var hay = [p.title, p.journal, p.year, p.authors || '', p.status || ''].concat(p.tags || []).join(' ').toLowerCase();
        var terms = ql.split(/\s+/).filter(function (t) { return t.length > 2; });
        return terms.length > 0 && terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      if (pubMatches.length === 1) {
        var found = pubMatches[0];
        return {
          text: '"' + found.title + '" — ' + found.journal + ' (' + found.year + ', IF ' + found.impactFactor + ', ' + (found.citations || 0) + ' citations' + (found.status ? ', ' + found.status : '') + ').',
          actions: [{ label: 'Open paper', primary: true, fn: function () { toggleChat(false); openDialog(found); } }]
        };
      }

      var revMatches = D.underReview.filter(function (r) {
        var hay = [r.title, r.journal, r.status || '', r.authors || ''].join(' ').toLowerCase();
        var terms = ql.split(/\s+/).filter(function (t) { return t.length > 2; });
        return terms.length > 0 && terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      if (revMatches.length === 1) {
        return {
          text: 'Under review: "' + revMatches[0].title + '" — ' + revMatches[0].journal + ' (' + revMatches[0].status + ', IF ' + revMatches[0].impactFactor + ').',
          actions: [{ label: 'View Under Review tab', primary: true, fn: function () { toggleChat(false); jumpToPublications('', 'under-review'); } }]
        };
      }

      // Standard QA scoring
      var best = null, bestScore = 0;
      D.chatQA.forEach(function (item) {
        item.q.forEach(function (keyword) {
          var kw = keyword.toLowerCase();
          var score = 0;
          var words = kw.split(' ');
          words.forEach(function (w) {
            if (ql.indexOf(w) !== -1) score++;
          });
          if (score > bestScore) { bestScore = score; best = item.a; }
        });
      });
      if (best) {
        var actions = [];
        if (/under review/i.test(best)) actions.push({ label: 'Open Under Review (8)', primary: true, fn: function () { toggleChat(false); jumpToPublications('', 'under-review'); } });
        else if (/publications|citations|h-index/i.test(best)) actions.push({ label: 'Browse Publications', fn: function () { toggleChat(false); scrollToSection('publications'); } });
        else if (/cv/i.test(best)) actions.push({ label: 'Open Contact & CV', fn: function () { toggleChat(false); scrollToSection('contact'); } });
        return { text: best, actions: actions };
      }
      return {
        text: "I don't have that exact information. Try asking about publications, under review, 2027 paper, h-index, research focus, skills, awards, or contact details — or download the full CV.",
        actions: [{ label: 'Download CV', primary: true, fn: function () {
          var a = document.createElement('a');
          a.href = 'CV%20ASHOKKUMAR%20KUMARAVEL.pdf';
          a.download = 'CV ASHOKKUMAR KUMARAVEL.pdf';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
        } }]
      };
    }

    function addMsg(text, isUser, actions) {
      var div = document.createElement('div');
      div.className = 'chat-msg ' + (isUser ? 'chat-msg--user' : 'chat-msg--bot');
      var span = ce('span', {}, [text]);
      div.appendChild(span);
      if (actions && actions.length) {
        var row = ce('div', { className: 'chat-msg__actions' }, []);
        actions.forEach(function (act) {
          row.appendChild(ce('button', {
            type: 'button',
            className: 'chat-msg__btn' + (act.primary ? ' chat-msg__btn--primary' : ''),
            onClick: act.fn
          }, [act.label]));
        });
        div.appendChild(row);
      }
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    function handleSendText(text) {
      var trimmed = (text || '').trim();
      if (!trimmed) return;
      addMsg(trimmed, true);
      if (input) input.value = '';
      setTimeout(function () {
        var res = findAnswer(trimmed);
        addMsg(res.text, false, res.actions);
      }, 220 + Math.random() * 240);
    }

    function handleSend() { handleSendText(input.value); }

    send.addEventListener('click', handleSend);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') handleSend(); });
    if (suggestions) {
      suggestions.querySelectorAll('[data-chat-prompt]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          handleSendText(chip.getAttribute('data-chat-prompt'));
        });
      });
    }
  }

  /* ============ Scroll Progress ============ */

  function initProgressBar() {
    var bar = document.getElementById('progress-bar');
    if (!bar) return;
    window.addEventListener('scroll', function () {
      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
    }, { passive: true });
  }

  /* ============ Dark Mode ============ */

  function syncThemeIcon() {
    var toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    toggle.innerHTML = isDark ? SVG_ICONS.sun : SVG_ICONS.moon;
    toggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    toggle.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  function initTheme() {
    var toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    var stored = localStorage.getItem('theme');
    if (stored === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    syncThemeIcon();
    toggle.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var next = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      syncThemeIcon();
    });
  }

  /* ============ Subtle Hover Tilt on Cards ============ */

  function initTilt() {
    var selectors = ['.research-card', '.pub-card', '.skill-card', '.project-card', '.journey-card', '.patent-card'];
    var cards = document.querySelectorAll(selectors.join(','));
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (y * -2.4) + 'deg) rotateY(' + (x * 3.2) + 'deg) translateZ(6px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ============ Init ============ */

  function init() {
    initProgressBar();
    initTheme();
    initCanvas();
    initNav();
    renderStats();
    renderScholarImpact();
    renderResearch();
    initResearchNetwork();
    renderPublicationSummary();
    initPublications();
    renderJourney();
    renderSkills();
    renderScholarlySummary();
    renderScholarCard('awards-list', null, renderAwards);
    renderScholarCard('patent-content', null, renderPatent);
    renderScholarCard('conferences-list', null, renderConferences);
    renderScholarCard('projects-list', null, renderProjects);
    renderScholarCard('bookchapters-list', null, renderBookChapters);
    initContactComposer();
    initCommandPalette();
    initChat();
    initReveal();
    initTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
