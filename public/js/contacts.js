/* CoffeeLab — форма обратной связи на странице «Контакты» (AJAX + клиентская валидация). */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var form = document.querySelector('[data-contact-form]');
  if (!form) return;

  var successBox = document.querySelector('[data-contact-success]');
  var successText = document.querySelector('[data-contact-success-text]');
  var submitBtn = form.querySelector('[data-contact-submit]');
  var alertBox = form.querySelector('[data-form-alert]');

  function getField(name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function clearErrors() {
    form.querySelectorAll('[data-error-for]').forEach(function (el) {
      el.textContent = '';
      el.hidden = true;
    });
    form.querySelectorAll('.is-invalid').forEach(function (el) {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    if (alertBox) {
      alertBox.textContent = '';
      alertBox.hidden = true;
    }
  }

  function setFieldError(field, message) {
    var errorEl = form.querySelector('[data-error-for="' + field + '"]');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    var input = getField(field);
    if (input) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    }
  }

  function setAlert(message) {
    if (!alertBox) return;
    alertBox.textContent = message || '';
    alertBox.hidden = !message;
  }

  function validate() {
    var errors = {};
    var name = (getField('name').value || '').trim();
    var email = (getField('email').value || '').trim().toLowerCase();
    var message = (getField('message').value || '').trim();

    if (!name) errors.name = 'Введите имя';
    else if (name.length < 2) errors.name = 'Имя должно содержать не менее 2 символов';
    else if (name.length > 60) errors.name = 'Имя не должно превышать 60 символов';

    if (!email) errors.email = 'Введите email';
    else if (!EMAIL_RE.test(email)) errors.email = 'Введите корректный email, например name@example.ru';
    else if (email.length > 100) errors.email = 'Email не должен превышать 100 символов';

    if (!message) errors.message = 'Напишите сообщение';
    else if (message.length < 10) errors.message = 'Сообщение должно содержать не менее 10 символов';
    else if (message.length > 1000) errors.message = 'Сообщение не должно превышать 1000 символов';

    return errors;
  }

  form.addEventListener('input', function (e) {
    var field = e.target && e.target.name;
    if (!field) return;
    var errorEl = form.querySelector('[data-error-for="' + field + '"]');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    e.target.classList.remove('is-invalid');
    e.target.removeAttribute('aria-invalid');
    if (alertBox) {
      alertBox.hidden = true;
      alertBox.textContent = '';
    }
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearErrors();

    var errors = validate();
    var fields = Object.keys(errors);
    if (fields.length) {
      fields.forEach(function (field) {
        setFieldError(field, errors[field]);
      });
      setAlert('Проверьте правильность заполнения полей — сообщение не отправлено.');
      var first = getField(fields[0]);
      if (first) first.focus();
      return;
    }

    var payload = {
      name: getField('name').value.trim(),
      email: getField('email').value.trim(),
      message: getField('message').value.trim()
    };

    var original = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Отправляем…';
    }

    try {
      var res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      var data = await res.json().catch(function () {
        return {};
      });

      if (res.ok && data.ok) {
        form.reset();
        form.hidden = true;
        if (successBox) {
          successBox.hidden = false;
          if (successText) successText.textContent = data.message || 'Спасибо! Сообщение отправлено.';
          successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (window.CoffeeLab && window.CoffeeLab.toast) {
          window.CoffeeLab.toast(data.message || 'Сообщение отправлено', 'success');
        }
        return;
      }

      var serverErrors = data.errors || {};
      var serverFields = Object.keys(serverErrors);
      if (serverFields.length) {
        serverFields.forEach(function (field) {
          setFieldError(field, serverErrors[field]);
        });
        var firstServer = getField(serverFields[0]);
        if (firstServer) firstServer.focus();
      }
      setAlert(data.message || 'Не удалось отправить сообщение. Попробуйте ещё раз.');
    } catch (err) {
      setAlert('Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        submitBtn.innerHTML = original;
      }
    }
  });
})();
