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
})();
