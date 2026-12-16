/* CoffeeLab — корзина: изменение количества, удаление, AJAX-оформление заказа. */
(function () {
  'use strict';

  var AJAX_HEADERS = {
    'X-Requested-With': 'XMLHttpRequest',
    Accept: 'application/json',
    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
  };

  function plural(n, forms) {
    var num = Math.abs(Number(n) || 0);
    var n10 = num % 10;
    var n100 = num % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function formatPrice(value) {
    var n = Number(value) || 0;
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(n) + '\u00A0₽';
  }

  function toast(message, type) {
    if (window.CoffeeLab && window.CoffeeLab.toast) window.CoffeeLab.toast(message, type);
  }

  function setLoading(btn, loading, loadingText) {
    if (!btn) return;
    if (loading) {
      btn.dataset.originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> ' + (loadingText || 'Подождите…');
    } else {
      btn.disabled = false;
      btn.classList.remove('is-loading');
      if (btn.dataset.originalHtml) btn.innerHTML = btn.dataset.originalHtml;
    }
  }

  /** Обновляет итоги, бейджи и строки корзины по ответу сервера. */
  function applyCartPayload(data) {
    if (window.CoffeeLab && window.CoffeeLab.updateCartBadge) {
      window.CoffeeLab.updateCartBadge(data.count);
    }

    var subtotalEl = document.querySelector('[data-cart-subtotal]');
    if (subtotalEl) subtotalEl.textContent = formatPrice(data.subtotal);

    var totalEl = document.querySelector('[data-cart-total]');
    if (totalEl) totalEl.textContent = formatPrice(data.total);

    var countLabel = document.querySelector('[data-cart-count-label]');
    if (countLabel) countLabel.textContent = String(data.count);

    var headSummary = document.querySelector('[data-cart-head-summary]');
    if (headSummary) {
      headSummary.textContent =
        data.count + ' ' + plural(data.count, ['товар', 'товара', 'товаров']) + ' в корзине';
    }

    var headPositions = document.querySelector('[data-cart-head-positions]');
    if (headPositions) {
      headPositions.textContent =
        data.items.length +
        ' ' +
        plural(data.items.length, ['позиция', 'позиции', 'позиций']) +
        ' к оформлению';
    }

    (data.items || []).forEach(function (item) {
      var row = document.querySelector('[data-cart-item][data-product-id="' + item.productId + '"]');
      if (!row) return;

      var qtyEl = row.querySelector('[data-qty-value]');
      if (qtyEl) qtyEl.textContent = String(item.qty);

      var lineEl = row.querySelector('[data-line-total]');
      if (lineEl) lineEl.textContent = formatPrice(item.lineTotal);

      var stockEl = row.querySelector('[data-stock-label]');
      if (stockEl) stockEl.textContent = String(item.stock);

      var incBtn = row.querySelector('button[name="action"][value="inc"]');
      if (incBtn) incBtn.disabled = item.qty >= item.stock;
    });
  }

  /* --------------------------- Изменение количества ----------------------- */

  document.querySelectorAll('form[data-cart-update]').forEach(function (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var action = e.submitter ? e.submitter.value : '';
      if (!action) return;

      var productId = (form.querySelector('[name="product_id"]') || {}).value;
      var buttons = form.querySelectorAll('button');
      buttons.forEach(function (b) {
        b.disabled = true;
      });

      try {
        var res = await fetch('/cart/update', {
          method: 'POST',
          headers: AJAX_HEADERS,
          body: new URLSearchParams({ product_id: productId, action: action }).toString()
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          applyCartPayload(data);

          if (data.removed) {
            var row = form.closest('[data-cart-item]');
            if (row) {
              row.classList.add('is-removing');
              window.setTimeout(function () {
                if (row.parentNode) row.parentNode.removeChild(row);
              }, 180);
            }
            if (data.count === 0) {
              window.setTimeout(function () {
                window.location.reload();
              }, 220);
              return;
            }
            toast(data.message || 'Товар удалён из корзины', 'info');
          } else if (data.message) {
            toast(data.message, 'info');
          }
        } else {
          toast(data.message || 'Не удалось изменить количество', 'error');
        }
      } catch (err) {
        toast('Не удалось связаться с сервером. Попробуйте ещё раз.', 'error');
      } finally {
        buttons.forEach(function (b) {
          b.disabled = false;
        });
        // После снятия блокировки заново применяем ограничение «+» по остатку.
        var row = form.closest('[data-cart-item]');
        if (row) {
          var qtyEl = row.querySelector('[data-qty-value]');
          var stock = parseInt(row.getAttribute('data-stock'), 10) || 0;
          var incBtn = form.querySelector('button[value="inc"]');
          if (incBtn && qtyEl) incBtn.disabled = parseInt(qtyEl.textContent, 10) >= stock;
        }
      }
    });
  });

  /* ------------------------------- Удаление ------------------------------- */

  document.querySelectorAll('form[data-cart-remove]').forEach(function (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var productId = (form.querySelector('[name="product_id"]') || {}).value;
      var btn = form.querySelector('button');
      if (btn) btn.disabled = true;

      try {
        var res = await fetch('/cart/remove', {
          method: 'POST',
          headers: AJAX_HEADERS,
          body: new URLSearchParams({ product_id: productId }).toString()
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          applyCartPayload(data);
          var row = form.closest('[data-cart-item]');
          if (row) {
            row.classList.add('is-removing');
            window.setTimeout(function () {
              if (row.parentNode) row.parentNode.removeChild(row);
            }, 180);
          }
          toast(data.message || 'Товар удалён из корзины', 'success');
          if (data.count === 0) {
            window.setTimeout(function () {
              window.location.reload();
            }, 260);
          }
        } else {
          toast(data.message || 'Не удалось удалить товар', 'error');
          if (btn) btn.disabled = false;
        }
      } catch (err) {
        toast('Не удалось связаться с сервером. Попробуйте ещё раз.', 'error');
        if (btn) btn.disabled = false;
      }
    });
  });

  /* --------------------------- Оформление заказа -------------------------- */

  var checkoutForm = document.querySelector('[data-checkout-form]');
  if (checkoutForm) {
    var passwordInput = checkoutForm.querySelector('[name="password"]');
    var passwordError = checkoutForm.querySelector('[data-error-for="password"]');
    var alertBox = checkoutForm.querySelector('[data-checkout-alert]');
    var submitBtn = checkoutForm.querySelector('[data-checkout-submit]');

    function clearCheckoutErrors() {
      if (passwordError) {
        passwordError.textContent = '';
        passwordError.hidden = true;
      }
      if (passwordInput) {
        passwordInput.classList.remove('is-invalid');
        passwordInput.removeAttribute('aria-invalid');
      }
      if (alertBox) {
        alertBox.textContent = '';
        alertBox.hidden = true;
      }
    }

    function showCheckoutError(fieldMessage, generalMessage) {
      if (fieldMessage) {
        if (passwordError) {
          passwordError.textContent = fieldMessage;
          passwordError.hidden = false;
        }
        if (passwordInput) {
          passwordInput.classList.add('is-invalid');
          passwordInput.setAttribute('aria-invalid', 'true');
        }
      }
      if (generalMessage && alertBox) {
        alertBox.textContent = generalMessage;
        alertBox.hidden = false;
      }
    }

    if (passwordInput) {
      passwordInput.addEventListener('input', clearCheckoutErrors);
    }

    checkoutForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearCheckoutErrors();

      var password = passwordInput ? passwordInput.value : '';

      // Клиентская проверка: пустой пароль не отправляем.
      if (!password) {
        showCheckoutError(
          'Введите пароль для подтверждения заказа',
          'Введите пароль для подтверждения заказа — без него мы не сможем подтвердить, что заказ оформляете вы.'
        );
        if (passwordInput) passwordInput.focus();
        return;
      }

      setLoading(submitBtn, true, 'Оформляем заказ…');

      try {
        var res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ password: password })
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          window.location.href = data.redirect || '/account';
          return;
        }

        // Ошибка подтверждения пароля (или остатков) — показываем без перезагрузки.
        var errors = data.errors || {};
        if (data.redirect) {
          // Например, сессия истекла или корзина опустела — переходим по указанному адресу.
          window.location.href = data.redirect;
          return;
        }
        showCheckoutError(
          errors.password || '',
          data.message || 'Не удалось сформировать заказ. Попробуйте ещё раз.'
        );
        if (passwordInput) {
          passwordInput.focus();
          passwordInput.select();
        }
        setLoading(submitBtn, false);
      } catch (err) {
        showCheckoutError(
          '',
          'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.'
        );
        setLoading(submitBtn, false);
      }
    });
  }
})();
