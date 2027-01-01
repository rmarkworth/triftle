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

  // 0b. Obliteron buttons: press in even on a very short tap, spring back, then follow the link
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    document.querySelectorAll('.outrage-page .btn-orange, .outrage-page .btn-outline, .outrage-page .nav-sub a, .outrage-page .sub-card').forEach(function (b) {
      var down = 0;
      b.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        down = Date.now();
        b.classList.add('press');
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) {
        b.addEventListener(n, function () {
          setTimeout(function () { b.classList.remove('press'); }, Math.max(0, 100 - (Date.now() - down)));
        });
      });
      b.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.detail === 0 || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        if (b.target || b.protocol !== location.protocol || b.host !== location.host) return;
        if (b.pathname === location.pathname && b.hash) return;
        e.preventDefault();
        setTimeout(function () { location.href = b.href; }, 260);
      });
    });
  }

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
  var deepTrack = document.querySelector('.deep-track');

  if (!reduce && (scrollGears.length || pistons.length)) {
    var targetY = window.scrollY || 0;
    var currentY = targetY;
    var rafId = null;

    function applyTransforms(y) {
      if (deepTrack) deepTrack.style.setProperty('--deep-y', (-y * 0.2).toFixed(1) + 'px');
      scrollGears.forEach(function (el) {
        var r = parseFloat(el.getAttribute('data-spin-scroll') || '0.18');
        var base = parseFloat(el.getAttribute('data-rot0') || '0');
        el.style.setProperty('--rot', (base + y * r).toFixed(2) + 'deg');
      });
      pistons.forEach(function (el) {
        var amp = parseFloat(el.getAttribute('data-piston-stroke') || '38');
        var phase = 0.5 * (1 + Math.cos(y * 0.022));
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

  // 5. Scroll-driven bubbles from bottom edges of .card tiles (Outrage pages)
  if (!reduce && document.body.classList.contains('outrage-page')) {
    var cards = document.querySelectorAll('.card');
    if (cards.length) {
      var layer = document.createElement('div');
      layer.className = 'scroll-bubbles';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);

      var sizes = ['s', 's', 'm', 'm', 'l'];
      var termVy = { s: -52, m: -66, l: -80 };
      var active = [];
      var MAX_BUBBLES = 55;
      var lastY = window.scrollY || 0;
      var lastT = performance.now();
      var scrollCredit = 0;
      var animId = null;

      function spawnCardBurst(card, rect, speed) {
        var count = 2 + Math.floor(Math.random() * 4); // 2 to 5 bubbles (halved)
        var halfW = rect.width * 0.44;
        var sy = window.scrollY || 0;
        var sx = window.scrollX || 0;
        var vw = window.innerWidth;

        for (var k = 0; k < count; k++) {
          if (active.length >= MAX_BUBBLES) {
            var oldest = active.shift();
            oldest.el.remove();
          }
          var sz = sizes[Math.floor(Math.random() * sizes.length)];
          var bw = sz === 'l' ? 30 : (sz === 'm' ? 20 : 12);
          var el = document.createElement('span');
          el.className = 'bub-scroll ' + sz;
          layer.appendChild(el);

          // Bias spawn position toward outer left/right edges rather than the center
          var sideDir = Math.random() < 0.5 ? -1 : 1;
          var u = Math.pow(Math.random(), 2.2);
          var docLeft = rect.left + sx;
          var docRight = rect.right + sx;
          var docBottom = rect.bottom + sy;

          var x = sideDir < 0
            ? docLeft + 12 + u * halfW
            : docRight - 12 - u * halfW;
          var y = docBottom + 2 + Math.random() * 6;

          // Random target X column between tile edge and viewport edge (never off-screen)
          var targetX;
          if (sideDir < 0) {
            var minL = sx + 10;
            var maxL = Math.max(minL, docLeft - bw - 8);
            targetX = minL + Math.random() * (maxL - minL);
          } else {
            var minR = docRight + 8;
            var maxR = Math.max(minR, sx + vw - bw - 10);
            targetX = minR + Math.random() * (maxR - minR);
          }

          var outSpeed = 62 + Math.min(speed * 0.04, 55) + Math.random() * 34;
          active.push({
            el: el,
            card: card,
            phaseState: 'under',
            w: bw,
            x: x,
            y: y,
            targetX: targetX,
            sideDir: sideDir,
            vx: sideDir * outSpeed,
            vy: 18 + Math.min(speed * 0.025, 32) + Math.random() * 14,
            maxUp: termVy[sz],
            age: 0,
            riseAge: 0,
            sinPhase: Math.random() * Math.PI * 2,
            sinFreq: 1.8 + Math.random() * 1.1,
            sinAmp: 5 + Math.random() * 5
          });
        }
      }

      function tick(now) {
        var dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
        lastT = now;
        var sy = window.scrollY || 0;
        var sx = window.scrollX || 0;

        for (var i = active.length - 1; i >= 0; i--) {
          var b = active[i];
          b.age += dt;

          if (b.phaseState === 'under') {
            var r = b.card.getBoundingClientRect();
            var docLeft = r.left + sx;
            var docRight = r.right + sx;
            var docBottom = r.bottom + sy;

            // Glide outward under the card's bottom edge
            b.x += b.vx * dt;
            b.vy = Math.max(0, b.vy - 36 * dt);
            b.y += b.vy * dt;
            if (b.y < docBottom + 2) b.y = docBottom + 2;

            // Transition to rising once completely outside the left/right orange border
            if (b.x + b.w < docLeft - 6 || b.x > docRight + 6) {
              b.phaseState = 'rising';
              b.riseAge = 0;
            }
          } else {
            b.riseAge += dt;
            // Buoyancy accelerates upward slowly
            b.vy += -85 * dt;
            if (b.vy < b.maxUp) b.vy = b.maxUp;

            // Drift smoothly toward targetX at a gentle capped speed (no sudden snap on wide windows)
            var dx = b.targetX - b.x;
            var desiredVx = Math.max(-48, Math.min(48, dx * 0.55));
            b.vx += (desiredVx - b.vx) * Math.min(1, 1.8 * dt);
            var sway = Math.sin(b.riseAge * b.sinFreq + b.sinPhase) * b.sinAmp * dt;
            b.x += b.vx * dt + sway;
            b.y += b.vy * dt;
          }

          var alpha = 0.86;
          if (b.age < 0.14) alpha = (b.age / 0.14) * 0.86;
          else if (b.y < 520) alpha = Math.max(0, ((b.y - 470) / 50) * 0.86);

          b.el.style.transform = 'translate3d(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px,0)';
          b.el.style.opacity = alpha.toFixed(2);

          if (b.y < 470 || b.age > 24) {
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

        // Faster downward scrolling triggers bursts more often
        scrollCredit += dy * (1 + Math.min(speed / 900, 2.5));
        if (scrollCredit < 220) return;
        scrollCredit = 0;

        var vh = window.innerHeight;
        var visible = [];
        for (var i = 0; i < cards.length; i++) {
          var r = cards[i].getBoundingClientRect();
          if (r.bottom > 50 && r.bottom < vh + 20 && r.width > 60) {
            visible.push({ el: cards[i], rect: r });
          }
        }
        if (!visible.length) return;

        var pick = visible[Math.floor(Math.random() * visible.length)];
        spawnCardBurst(pick.el, pick.rect, speed);

        if (!animId) {
          lastT = performance.now();
          animId = requestAnimationFrame(tick);
        }
      }, { passive: true });
    }
  }
})();
