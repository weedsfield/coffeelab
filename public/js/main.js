/* CoffeeLab — общий клиентский скрипт: меню, слайдер, корзина (добавление), тосты, подтверждения. */
(function () {
  'use strict';

  var CHECK_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';

  /* ------------------------------- Тосты -------------------------------- */

  function toast(message, type) {
    var stack = document.getElementById('toast-stack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'info');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');

    var icon = document.createElement('span');
    icon.className = 'toast__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = type === 'success' ? '✓' : type === 'error' ? '!' : 'i';

    var text = document.createElement('span');
    text.className = 'toast__text';
    text.textContent = message;

    el.appendChild(icon);
    el.appendChild(text);
    stack.appendChild(el);

    window.requestAnimationFrame(function () {
      el.classList.add('is-visible');
    });

    window.setTimeout(function () {
      el.classList.remove('is-visible');
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 320);
    }, 3800);
  }

  function updateCartBadge(count) {
    var n = Number(count) || 0;
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = String(n);
      el.classList.toggle('is-empty', n <= 0);
    });
    document.querySelectorAll('.cart-link').forEach(function (link) {
      link.setAttribute('aria-label', 'Корзина, товаров: ' + n);
    });
  }

  window.CoffeeLab = {
    toast: toast,
    updateCartBadge: updateCartBadge,
    formatPrice: function (value) {
      var n = Number(value) || 0;
      return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(n) + '\u00A0₽';
    }
  };

  /* --------------------------- Мобильное меню --------------------------- */

  var navToggle = document.querySelector('[data-nav-toggle]');
  var mainNav = document.querySelector('[data-main-nav]');

  function closeNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('nav-open');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      document.body.classList.toggle('nav-open', open);
    });

    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('is-open')) return;
      if (mainNav.contains(e.target) || navToggle.contains(e.target)) return;
      closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  /* --------------------------- Тень у шапки ----------------------------- */

  var header = document.querySelector('[data-site-header]');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------- Закрытие уведомлений ------------------------ */

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-dismiss-alert]') : null;
    if (!btn) return;
    var alert = btn.closest('.alert');
    if (!alert) return;
    alert.classList.add('is-hiding');
    window.setTimeout(function () {
      if (alert.parentNode) alert.parentNode.removeChild(alert);
    }, 220);
  });

  /* ----------------------------- Слайдер -------------------------------- */

  function initSlider(root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-slide]'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-slider-dot]'));
    var prev = root.querySelector('[data-slider-prev]');
    var next = root.querySelector('[data-slider-next]');
    var currentEl = root.querySelector('[data-slider-current]');
    if (slides.length < 2) return;

    var index = Math.max(
      0,
      slides.findIndex(function (s) {
        return s.classList.contains('is-active');
      })
    );
    var AUTOPLAY_MS = 5500;
    var timer = null;
    var paused = false;
    var reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function render() {
      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
        dot.setAttribute('tabindex', active ? '0' : '-1');
      });
      if (currentEl) currentEl.textContent = String(index + 1).padStart(2, '0');
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      if (reduceMotion || paused || timer) return;
      timer = window.setInterval(function () {
        index = (index + 1) % slides.length;
        render();
      }, AUTOPLAY_MS);
    }

    function go(target) {
      index = (target + slides.length) % slides.length;
      render();
      stop();
      start();
    }

    function nextSlide() {
      go(index + 1);
    }

    function prevSlide() {
      go(index - 1);
    }

    if (next) next.addEventListener('click', nextSlide);
    if (prev) prev.addEventListener('click', prevSlide);

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        go(i);
      });
    });

    root.addEventListener('mouseenter', function () {
      paused = true;
      stop();
    });
    root.addEventListener('mouseleave', function () {
      paused = false;
      start();
    });
    root.addEventListener('focusin', function () {
      paused = true;
      stop();
    });
    root.addEventListener('focusout', function () {
      paused = false;
      start();
    });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      }
    });

    // Свайпы на сенсорных экранах.
    var touchX = null;
    root.addEventListener(
      'touchstart',
      function (e) {
        touchX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    root.addEventListener(
      'touchend',
      function (e) {
        if (touchX === null) return;
        var dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX = null;
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    render();
    start();
  }

  document.querySelectorAll('[data-slider]').forEach(initSlider);

  /* -------------------------- Сортировка каталога ------------------------ */

  document.querySelectorAll('[data-sort-select]').forEach(function (select) {
    select.addEventListener('change', function () {
      if (select.form) select.form.submit();
    });
  });

  /* ------------------------- Количество на странице ---------------------- */

  document.querySelectorAll('[data-qty-picker]').forEach(function (picker) {
    var input = picker.querySelector('[data-qty-input]');
    var minus = picker.querySelector('[data-qty-minus]');
    var plus = picker.querySelector('[data-qty-plus]');
    if (!input) return;

    function min() {
      return Math.max(1, parseInt(input.min, 10) || 1);
    }
    function max() {
      return Math.max(min(), parseInt(input.max, 10) || 99);
    }
    function clamp() {
      var v = parseInt(input.value, 10);
      if (!Number.isFinite(v)) v = min();
      v = Math.min(max(), Math.max(min(), v));
      input.value = String(v);
      return v;
    }

    if (minus)
      minus.addEventListener('click', function () {
        var v = clamp();
        input.value = String(Math.max(min(), v - 1));
      });
    if (plus)
      plus.addEventListener('click', function () {
        var v = clamp();
        input.value = String(Math.min(max(), v + 1));
      });
    input.addEventListener('change', clamp);
    input.addEventListener('blur', clamp);
  });

  /* ------------------------ Добавление в корзину ------------------------- */

  document.querySelectorAll('form[data-add-to-cart]').forEach(function (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      if (btn && btn.disabled) return;

      var original = btn ? btn.innerHTML : '';
      var isWide = !!(btn && btn.classList.contains('add-to-cart__submit'));
      if (btn) {
        btn.disabled = true;
        btn.classList.add('is-loading');
      }

      try {
        var body = new URLSearchParams();
        new FormData(form).forEach(function (value, key) {
          body.append(key, value);
        });
        var res = await fetch(form.action, {
          method: 'POST',
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
          },
          body: body.toString()
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          updateCartBadge(data.cartCount);
          toast(data.message || 'Товар добавлен в корзину', 'success');
          if (btn) {
            if (isWide) btn.innerHTML = CHECK_SVG + ' Добавлено в корзину';
            else btn.classList.add('is-added');
          }
          window.setTimeout(function () {
            if (!btn) return;
            if (isWide) btn.innerHTML = original;
            else btn.classList.remove('is-added');
            btn.classList.remove('is-loading');
            btn.disabled = false;
          }, 1400);
        } else {
          toast(data.message || 'Не удалось добавить товар в корзину', 'error');
          if (btn) {
            btn.classList.remove('is-loading');
            btn.disabled = false;
          }
        }
      } catch (err) {
        toast('Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.', 'error');
        if (btn) {
          btn.classList.remove('is-loading');
          btn.disabled = false;
        }
      }
    });
  });

  /* ------------------------ Подтверждение действий ----------------------- */

  document.querySelectorAll('form[data-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var message = form.getAttribute('data-confirm') || 'Вы уверены, что хотите выполнить действие?';
      if (!window.confirm(message)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    });
  });

  /* --------------------------- Показать пароль --------------------------- */

  document.querySelectorAll('[data-toggle-password]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrap = btn.closest('.password-field');
      var input = wrap ? wrap.querySelector('input') : null;
      if (!input) return;
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.classList.toggle('is-active', show);
      btn.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
    });
  });
})();
