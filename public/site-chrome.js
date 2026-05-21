/**
 * Interactive UI chrome for index.html
 */
(function () {
  var COOKIE_KEY = 'octaneflow_cookie_consent';

  function initTicker() {
    document.body.classList.add('has-ticker');
  }

  function initScrollProgress() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;

    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = pct + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initBackToTop() {
    var btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener(
      'scroll',
      function () {
        if (window.scrollY > 320) {
          btn.classList.add('is-visible');
        } else {
          btn.classList.remove('is-visible');
        }
      },
      { passive: true }
    );

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function initCookieBanner() {
    var banner = document.getElementById('cookie-banner');
    if (!banner) return;

    if (localStorage.getItem(COOKIE_KEY)) {
      banner.classList.add('is-hidden');
      return;
    }

    banner.querySelector('[data-cookie-accept]')?.addEventListener('click', function () {
      localStorage.setItem(COOKIE_KEY, 'accepted');
      banner.classList.add('is-hidden');
    });

    banner.querySelector('[data-cookie-decline]')?.addEventListener('click', function () {
      localStorage.setItem(COOKIE_KEY, 'essential');
      banner.classList.add('is-hidden');
    });
  }

  function navigate(page) {
    window.dispatchEvent(new CustomEvent('octane-nav', { detail: page }));
    if (page === 'features') {
      setTimeout(function () {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function initFab() {
    var wrap = document.getElementById('octane-fab-wrap');
    if (!wrap) return;

    var toggle = wrap.querySelector('.octane-fab-toggle');

    toggle?.addEventListener('click', function () {
      wrap.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', wrap.classList.contains('is-open'));
    });

    wrap.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var page = btn.getAttribute('data-nav');
        if (page) navigate(page);
        wrap.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        wrap.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function initFooterNav() {
    document.getElementById('footer-year').textContent = new Date().getFullYear();

    document.querySelectorAll('[data-nav]').forEach(function (el) {
      if (el.closest('#octane-fab-wrap')) return;
      el.addEventListener('click', function (e) {
        var page = el.getAttribute('data-nav');
        if (!page) return;
        e.preventDefault();
        navigate(page);
      });
    });

    document.getElementById('newsletter-form')?.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = e.target.querySelector('input[type="email"]');
      if (input && input.value) {
        alert('Thanks for subscribing! We will send updates to ' + input.value);
        input.value = '';
      }
    });
  }

  initTicker();
  initScrollProgress();
  initBackToTop();
  initCookieBanner();
  initFab();
  initFooterNav();
})();
