/* CoffeeLab — AJAX-валидация регистрации и входа (клиент + сервер, без перезагрузки). */
(function () {
  'use strict';

  var NAME_RE = /^[А-Яа-яЁё\s-]+$/;
  var LOGIN_RE = /^[A-Za-z0-9-]+$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function plural(n, forms) {
    var num = Math.abs(Number(n) || 0);
    var n10 = num % 10;
    var n100 = num % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function getField(form, name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function getValue(form, name) {
    var el = getField(form, name);
    return el && typeof el.value === 'string' ? el.value : '';
  }

  function clearErrors(form) {
    form.querySelectorAll('[data-error-for]').forEach(function (el) {
      el.textContent = '';
      el.hidden = true;
    });
    form.querySelectorAll('.is-invalid').forEach(function (el) {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    var alert = form.querySelector('[data-form-alert]');
    if (alert) {
      alert.hidden = true;
      alert.textContent = '';
    }
  }

  function setFieldError(form, field, message) {
    var errorEl = form.querySelector('[data-error-for="' + field + '"]');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    var input = getField(form, field);
    if (input) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    }
  }

  function clearFieldError(form, field) {
    var errorEl = form.querySelector('[data-error-for="' + field + '"]');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    var input = getField(form, field);
    if (input) {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    }
  }

  function setAlert(form, message) {
    var alert = form.querySelector('[data-form-alert]');
    if (!alert) return;
    alert.textContent = message || '';
    alert.hidden = !message;
  }

  function focusField(form, field) {
    if (!field) return;
    var el = getField(form, field);
    if (el && typeof el.focus === 'function') el.focus();
  }

  function applyErrors(form, errors, alertMessage, fallbackFocus) {
    var fields = Object.keys(errors || {});
    fields.forEach(function (field) {
      setFieldError(form, field, errors[field]);
    });
    setAlert(form, alertMessage || '');
    if (fields.length) focusField(form, fields[0]);
    else focusField(form, fallbackFocus);
  }

  function setLoading(form, loading) {
    var btn = form.querySelector('[data-submit]');
    if (!btn) return;
    if (loading) {
      btn.dataset.originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Отправляем…';
    } else {
      btn.disabled = false;
      btn.classList.remove('is-loading');
      if (btn.dataset.originalHtml) btn.innerHTML = btn.dataset.originalHtml;
    }
  }

  function collect(form) {
    var data = {};
    new FormData(form).forEach(function (value, key) {
      data[key] = value;
    });
    var rules = getField(form, 'rules');
    if (rules) data.rules = !!rules.checked;
    return data;
  }

  /** Клиентская валидация регистрации — зеркало серверной (lib/validation.js). */
  function validateRegister(form) {
    var errors = {};
    var name = getValue(form, 'name').trim();
    var surname = getValue(form, 'surname').trim();
    var patronymic = getValue(form, 'patronymic').trim();
    var login = getValue(form, 'login').trim();
    var email = getValue(form, 'email').trim().toLowerCase();
    var password = getValue(form, 'password');
    var repeat = getValue(form, 'password_repeat');
    var rules = getField(form, 'rules');

    function checkCyrillic(field, value, label, genitive, feminine, required) {
      if (!value) {
        if (required) errors[field] = 'Введите ' + genitive;
        return;
      }
      if (value.length < 2) {
        errors[field] = label + (feminine ? ' должна' : ' должно') + ' содержать не менее 2 символов';
        return;
      }
      if (value.length > 50) {
        errors[field] = label + (feminine ? ' не должна' : ' не должно') + ' превышать 50 символов';
        return;
      }
      if (!NAME_RE.test(value) || !/[А-Яа-яЁё]/.test(value)) {
        errors[field] = label + ' может содержать только кириллицу, пробел и тире';
      }
    }

    checkCyrillic('name', name, 'Имя', 'имя', false, true);
    checkCyrillic('surname', surname, 'Фамилия', 'фамилию', true, true);
    checkCyrillic('patronymic', patronymic, 'Отчество', 'отчество', false, false);

    if (!login) {
      errors.login = 'Введите логин';
    } else if (!LOGIN_RE.test(login)) {
      errors.login = 'Логин может содержать только латиницу, цифры и тире';
    } else if (login.length < 3) {
      errors.login = 'Логин должен содержать не менее 3 символов';
    } else if (login.length > 30) {
      errors.login = 'Логин не должен превышать 30 символов';
    }

    if (!email) {
      errors.email = 'Введите email';
    } else if (!EMAIL_RE.test(email)) {
      errors.email = 'Введите корректный email, например name@example.ru';
    } else if (email.length > 100) {
      errors.email = 'Email не должен превышать 100 символов';
    }

    if (!password) {
      errors.password = 'Введите пароль';
    } else if (password.length < 6) {
      errors.password = 'Пароль должен содержать не менее 6 символов';
    } else if (password.length > 72) {
      errors.password = 'Пароль не должен превышать 72 символа';
    }

    if (!repeat) {
      errors.password_repeat = 'Повторите пароль';
    } else if (password && repeat !== password) {
      errors.password_repeat = 'Пароли не совпадают';
    }

    if (!rules || !rules.checked) {
      errors.rules = 'Необходимо согласиться с правилами регистрации';
    }

    return errors;
  }

  function validateLogin(form) {
    var errors = {};
    if (!getValue(form, 'login').trim()) errors.login = 'Введите логин';
    if (!getValue(form, 'password')) errors.password = 'Введите пароль';
    return errors;
  }

  /* ------------------------------- Регистрация ---------------------------- */

  var registerForm = document.querySelector('[data-register-form]');
  if (registerForm) {
    registerForm.addEventListener('input', function (e) {
      var field = e.target && e.target.name;
      if (!field) return;
      clearFieldError(registerForm, field);
      var alert = registerForm.querySelector('[data-form-alert]');
      if (alert) {
        alert.hidden = true;
        alert.textContent = '';
      }
    });
    registerForm.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'rules') {
        clearFieldError(registerForm, 'rules');
      }
    });

    registerForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearErrors(registerForm);

      var errors = validateRegister(registerForm);
      var fields = Object.keys(errors);
      if (fields.length) {
        fields.forEach(function (field) {
          setFieldError(registerForm, field, errors[field]);
        });
        setAlert(
          registerForm,
          'Проверьте правильность заполнения полей: ' +
            fields.length +
            ' ' +
            plural(fields.length, ['ошибка', 'ошибки', 'ошибок']) +
            '. Данные не отправлены.'
        );
        focusField(registerForm, fields[0]);
        return;
      }

      var payload = collect(registerForm);
      setLoading(registerForm, true);

      try {
        var res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          window.location.href = data.redirect || '/';
          return;
        }

        var serverErrors = data.errors || {};
        if (!Object.keys(serverErrors).length) {
          serverErrors = { login: data.message || 'Не удалось завершить регистрацию. Попробуйте ещё раз.' };
        }
        applyErrors(
          registerForm,
          serverErrors,
          data.message || 'Проверьте правильность заполнения полей — данные не сохранены.',
          'login'
        );
      } catch (err) {
        setAlert(
          registerForm,
          'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.'
        );
      } finally {
        setLoading(registerForm, false);
      }
    });
  }

  /* ---------------------------------- Вход -------------------------------- */

  var loginForm = document.querySelector('[data-login-form]');
  if (loginForm) {
    loginForm.addEventListener('input', function (e) {
      var field = e.target && e.target.name;
      if (!field) return;
      clearFieldError(loginForm, field);
      var alert = loginForm.querySelector('[data-form-alert]');
      if (alert) {
        alert.hidden = true;
        alert.textContent = '';
      }
    });

    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearErrors(loginForm);

      var errors = validateLogin(loginForm);
      var fields = Object.keys(errors);
      if (fields.length) {
        fields.forEach(function (field) {
          setFieldError(loginForm, field, errors[field]);
        });
        setAlert(loginForm, 'Заполните обязательные поля: логин и пароль.');
        focusField(loginForm, fields[0]);
        return;
      }

      setLoading(loginForm, true);
      try {
        var res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(collect(loginForm))
        });
        var data = await res.json().catch(function () {
          return {};
        });

        if (res.ok && data.ok) {
          window.location.href = data.redirect || '/';
          return;
        }

        var serverErrors = data.errors || {};
        if (!Object.keys(serverErrors).length) {
          serverErrors = { login: data.message || 'Не удалось войти. Попробуйте ещё раз.' };
        }
        applyErrors(loginForm, serverErrors, data.message || 'Неверный логин или пароль.', 'login');
      } catch (err) {
        setAlert(
          loginForm,
          'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.'
        );
      } finally {
        setLoading(loginForm, false);
      }
    });
  }

  /* ------------------------- Демо-доступ: автозаполнение ------------------ */

  document.querySelectorAll('[data-fill-login]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var form = document.querySelector('[data-login-form]');
      if (!form) return;
      clearErrors(form);
      var loginInput = getField(form, 'login');
      var passInput = getField(form, 'password');
      if (loginInput) loginInput.value = btn.getAttribute('data-fill-login') || '';
      if (passInput) passInput.value = btn.getAttribute('data-fill-password') || '';
      if (passInput) passInput.focus();
    });
  });

  /* ----------------------------- Правила (dialog) -------------------------- */

  var rulesDialog = document.getElementById('rules-dialog');
  if (rulesDialog) {
    document.querySelectorAll('[data-rules-link]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        if (typeof rulesDialog.showModal === 'function') rulesDialog.showModal();
        else rulesDialog.setAttribute('open', '');
      });
    });
    document.querySelectorAll('[data-rules-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (typeof rulesDialog.close === 'function') rulesDialog.close();
        else rulesDialog.removeAttribute('open');
      });
    });
    rulesDialog.addEventListener('click', function (e) {
      if (e.target === rulesDialog && typeof rulesDialog.close === 'function') rulesDialog.close();
    });
  }
})();
