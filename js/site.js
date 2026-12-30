(function () {
  // 0. Encrypted e-mail links (no plain address or @ in HTML or JS)
  document.querySelectorAll('a.mail').forEach(function (a) {
    var h = a.getAttribute('data-m'), m = '';
    if (h) {
      for (var i = 0; i < h.length; i += 2) {
        m += String.fromCharCode(parseInt(h.slice(i, i + 2), 16) ^ 0x5a);
      }
    } else {
      var u = a.getAttribute('data-u'), d = a.getAttribute('data-d');
      if (u && d) m = u + String.fromCharCode(64) + d;
    }
    if (!m) return;
    a.href = 'mailto:' + m;
    if (!a.hasAttribute('data-keep')) a.textContent = m;
  });

  // 1. Privacy-friendly click-to-load YouTube embeds
  document.querySelectorAll('a[data-yt]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      var id = link.getAttribute('data-yt');
      var title = link.getAttribute('data-title') || 'YouTube Video';
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      iframe.title = title;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      var wrap = document.createElement('div');
      wrap.className = link.className + ' yt-active';
      wrap.appendChild(iframe);
      link.parentNode.replaceChild(wrap, link);
    });
  });

  // 2. Smooth inertial scroll-driven wheel rotation & 2-part piston stroke (elements stay in place)
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scrollGears = document.querySelectorAll('[data-spin-scroll]');
  var pistons = document.querySelectorAll('[data-piston-stroke]');

  if (!reduce && (scrollGears.length || pistons.length)) {
    var targetY = window.scrollY || 0;
    var currentY = targetY;
    var rafId = null;

    function applyTransforms(y) {
      scrollGears.forEach(function (el) {
        var r = parseFloat(el.getAttribute('data-spin-scroll') || '0.18');
        var base = parseFloat(el.getAttribute('data-rot0') || '0');
        el.style.setProperty('--rot', (base + y * r).toFixed(2) + 'deg');
      });
      pistons.forEach(function (el) {
        var amp = parseFloat(el.getAttribute('data-piston-stroke') || '38');
        var phase = 0.5 * (1 + Math.cos(y * 0.007));
        var offset = (phase - 0.5) * amp;
        el.style.setProperty('--py', offset.toFixed(2) + 'px');
      });
    }

    function step() {
      var diff = targetY - currentY;
      if (Math.abs(diff) > 0.15) {
        currentY += diff * 0.18;
        applyTransforms(currentY);
        rafId = requestAnimationFrame(step);
      } else {
        currentY = targetY;
        applyTransforms(currentY);
        rafId = null;
      }
    }

    window.addEventListener('scroll', function () {
      targetY = window.scrollY || 0;
      if (!rafId) rafId = requestAnimationFrame(step);
    }, { passive: true });

    applyTransforms(currentY);
  }

  // 3. Interactive 1996 vs Today comparison slider
  var slider = document.getElementById('slider');
  if (slider) {
    var range = slider.querySelector('input');
    range.addEventListener('input', function () {
      slider.style.setProperty('--pos', range.value + '%');
    });
  }

  // 4. Lightweight Image Lightbox for screenshots & evolution steps
  var zoomLinks = document.querySelectorAll('a[data-zoom]');
  if (zoomLinks.length) {
    var lb = document.createElement('div');
    lb.className = 'lb-backdrop';
    lb.hidden = true;
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close">×</button><img src="" alt=""><div class="lb-cap"></div>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lb-cap');
    var lbClose = lb.querySelector('.lb-close');

    function closeLb() { lb.hidden = true; lbImg.src = ''; }
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

    zoomLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        lbImg.src = a.getAttribute('href');
        lbImg.alt = a.getAttribute('data-cap') || '';
        lbCap.textContent = a.getAttribute('data-cap') || '';
        lb.hidden = false;
        lbClose.focus();
      });
    });
  }

  // 5. Scroll-driven bubbles from bottom edges of picture frames (Outrage pages)
  if (!reduce && document.body.classList.contains('outrage-page')) {
    var frames = document.querySelectorAll('.shot, .step-card, .evo-tile, .slider, .card');
    if (frames.length) {
      var layer = document.createElement('div');
      layer.className = 'scroll-bubbles';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);

      var sizes = ['s', 's', 'm', 'm', 'l'];
      var termVy = { s: -48, m: -62, l: -76 };
      var active = [];
      var MAX_BUBBLES = 90;
      var lastY = window.scrollY || 0;
      var lastT = performance.now();
      var spawnCredit = 0;
      var animId = null;

      function spawnBubble(rect, speed) {
        if (active.length >= MAX_BUBBLES) {
          var oldest = active.shift();
          oldest.el.remove();
        }
        var sz = sizes[Math.floor(Math.random() * sizes.length)];
        var el = document.createElement('span');
        el.className = 'bub-scroll ' + sz;
        layer.appendChild(el);

        var pad = Math.min(16, rect.width * 0.15);
        var x = rect.left + pad + Math.random() * Math.max(10, rect.width - pad * 2);
        var y = rect.bottom - 2;
        var mid = (rect.left + rect.right) * 0.5;
        var sideDir = x < mid ? -1 : 1;
        // Push outward toward the frame's side and initially downward with the scroll
        var vx = sideDir * (22 + Math.random() * 32);
        var vy = 42 + Math.min(speed * 0.06, 85) + Math.random() * 20;

        active.push({
          el: el, x: x, y: y, vx: vx, vy: vy,
          maxUp: termVy[sz],
          age: 0,
          phase: Math.random() * Math.PI * 2,
          freq: 2.2 + Math.random() * 1.4,
          amp: 14 + Math.random() * 12
        });
      }

      function tick(now) {
        var dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
        lastT = now;

        for (var i = active.length - 1; i >= 0; i--) {
          var b = active[i];
          b.age += dt;
          // Buoyancy reverses initial downward push into a slow upward rise
          b.vy += -105 * dt;
          if (b.vy < b.maxUp) b.vy = b.maxUp;
          b.vx *= Math.pow(0.22, dt);

          var sway = Math.sin(b.age * b.freq + b.phase) * b.amp;
          b.x += (b.vx + sway) * dt;
          b.y += b.vy * dt;

          var alpha = 0.85;
          if (b.age < 0.15) alpha = (b.age / 0.15) * 0.85;
          else if (b.y < 80) alpha = Math.max(0, (b.y / 80) * 0.85);

          b.el.style.transform = 'translate3d(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px,0)';
          b.el.style.opacity = alpha.toFixed(2);

          if (b.y < -36 || b.age > 16) {
            b.el.remove();
            active.splice(i, 1);
          }
        }

        if (active.length) {
          animId = requestAnimationFrame(tick);
        } else {
          animId = null;
        }
      }

      window.addEventListener('scroll', function () {
        var y = window.scrollY || 0;
        var dy = y - lastY;
        lastY = y;
        if (dy <= 0) return;

        var now = performance.now();
        var dt = Math.max(0.016, (now - lastT) / 1000);
        var speed = dy / dt;

        // Faster downward scrolling yields more bubbles
        spawnCredit += (dy / 42) * (1 + Math.min(speed / 900, 2.8));
        var toSpawn = Math.min(10, Math.floor(spawnCredit));
        if (toSpawn <= 0) return;
        spawnCredit -= toSpawn;

        var vh = window.innerHeight;
        var visible = [];
        for (var i = 0; i < frames.length; i++) {
          var r = frames[i].getBoundingClientRect();
          if (r.bottom > 40 && r.bottom < vh + 24 && r.width > 30) {
            visible.push(r);
          }
        }
        if (!visible.length) return;

        for (var j = 0; j < toSpawn; j++) {
          var rect = visible[Math.floor(Math.random() * visible.length)];
          spawnBubble(rect, speed);
        }
        if (!animId) {
          lastT = performance.now();
          animId = requestAnimationFrame(tick);
        }
      }, { passive: true });
    }
  }
})();
