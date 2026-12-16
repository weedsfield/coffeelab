/* CoffeeLab — админ-панель: диалог отмены заказа, причина отмены, галерея изображений. */
(function () {
  'use strict';

  /* -------------------- Галерея и предпросмотр изображения ------------------ */

  var imageInput = document.querySelector('[data-image-input]');
  var imagePreview = document.querySelector('[data-image-preview]');
  var gallery = document.querySelector('[data-image-gallery]');

  function setActiveGalleryItem(path) {
    if (!gallery) return;
    gallery.querySelectorAll('[data-image-path]').forEach(function (item) {
      var active = item.getAttribute('data-image-path') === path;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  if (gallery && imageInput) {
    gallery.querySelectorAll('[data-image-path]').forEach(function (item) {
      item.addEventListener('click', function () {
        var path = item.getAttribute('data-image-path') || '';
        imageInput.value = path;
        imageInput.classList.remove('is-invalid');
        var errorEl = document.querySelector('[data-error-for="image"]');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.hidden = true;
        }
        if (imagePreview) imagePreview.src = path;
        setActiveGalleryItem(path);
      });
    });
  }

  if (imageInput && imagePreview) {
    var previewTimer = null;
    imageInput.addEventListener('input', function () {
      var value = imageInput.value.trim();
      setActiveGalleryItem(value);
      window.clearTimeout(previewTimer);
      previewTimer = window.setTimeout(function () {
        if (value) imagePreview.src = value;
      }, 250);
    });
    imagePreview.addEventListener('error', function () {
      imagePreview.src = '/images/products/placeholder.svg';
    });
  }

  /* --------------------- Быстрые причины (chips) --------------------------- */

  document.querySelectorAll('[data-reason]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var scope = chip.closest('form') || document;
      var textarea = scope.querySelector('textarea[name="reason"]');
      if (!textarea) return;
      textarea.value = chip.getAttribute('data-reason') || '';
      textarea.classList.remove('is-invalid');
      textarea.removeAttribute('aria-invalid');
      var err = scope.querySelector('[data-cancel-error]') || scope.querySelector('.field-error');
      if (err) {
        err.textContent = '';
        err.hidden = true;
      }
      textarea.focus();
    });
  });

  /* ------------------------- Диалог отмены заказа -------------------------- */

  var dialog = document.getElementById('cancel-dialog');
  var form = document.getElementById('cancel-dialog-form');

  if (dialog && form) {
    var numberEl = dialog.querySelector('[data-cancel-number]');
    var reason = form.querySelector('textarea[name="reason"]');
    var errorEl = form.querySelector('[data-cancel-error]');
    var submitBtn = form.querySelector('[data-cancel-submit]');
    var closeButtons = dialog.querySelectorAll('[data-cancel-close]');

    function showError(message) {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.hidden = false;
      if (reason) {
        reason.classList.add('is-invalid');
        reason.setAttribute('aria-invalid', 'true');
      }
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.hidden = true;
      if (reason) {
        reason.classList.remove('is-invalid');
        reason.removeAttribute('aria-invalid');
      }
    }

    function openDialog(trigger) {
      var href = trigger.getAttribute('href') || '';
      var orderNumber = trigger.getAttribute('data-order-number') || '';
      form.setAttribute('action', href);
      if (numberEl) numberEl.textContent = orderNumber;
      if (reason) {
        reason.value = '';
        reason.classList.remove('is-invalid');
        reason.removeAttribute('aria-invalid');
      }
      clearError();
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      window.setTimeout(function () {
        if (reason) reason.focus();
      }, 40);
    }

    document.querySelectorAll('[data-cancel-order]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        openDialog(trigger);
      });
    });

    closeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      });
    });

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog && typeof dialog.close === 'function') dialog.close();
    });

    if (reason) {
      reason.addEventListener('input', clearError);
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearError();

      var value = reason ? reason.value.trim() : '';
      if (!value) {
        showError('Укажите причину отмены — без неё заказ нельзя отменить.');
        if (reason) reason.focus();
        return;
      }
      if (value.length < 3) {
        showError('Причина отмены должна содержать не менее 3 символов.');
        if (reason) reason.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');
        submitBtn.dataset.originalHtml = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Отменяем…';
      }

      try {
        var returnInput = form.querySelector('[name="return_to"]');
        var res = await fetch(form.getAttribute('action'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({
            reason: value,
            return_to: returnInput ? returnInput.value : ''
          })
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          window.location.href = data.redirect || window.location.pathname + window.location.search;
          return;
        }

        var errors = data.errors || {};
        showError(errors.reason || data.message || 'Не удалось отменить заказ. Попробуйте ещё раз.');
      } catch (err) {
        showError('Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
          if (submitBtn.dataset.originalHtml) submitBtn.innerHTML = submitBtn.dataset.originalHtml;
        }
      }
    });
  }

  /* -------------------- Индикация сохранения формы товара ------------------ */

  var productForm = document.querySelector('.admin-form');
  if (productForm) {
    productForm.addEventListener('submit', function () {
      var btn = productForm.querySelector('.form-actions button[type="submit"]');
      if (!btn) return;
      btn.disabled = true;
      btn.classList.add('is-loading');
      var original = btn.innerHTML;
      btn.dataset.originalHtml = original;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Сохраняем…';
      // Если сервер вернёт ошибку валидации, страница перерисуется — кнопка не «залипнет».
      window.setTimeout(function () {
        if (btn.disabled && document.body.contains(btn)) {
          // На случай, если браузер отменил отправку — возвращаем кнопку через 8 секунд.
          btn.disabled = false;
          btn.classList.remove('is-loading');
          btn.innerHTML = original;
        }
      }, 8000);
    });
  }
})();
