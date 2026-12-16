'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../lib/db');
const { validateRegistration, validateLogin } = require('../lib/validation');
const { safeReturnTo } = require('../lib/helpers');

const router = express.Router();

/* ----------------------------- вспомогательное ----------------------------- */

/** Пересоздаёт сессию после входа (защита от фиксации сессии), сохраняя корзину. */
function establishSession(req, user) {
  return new Promise((resolve, reject) => {
    const cart = (req.session && req.session.cart) || {};
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      req.session.cart = cart;
      req.session.save((err2) => (err2 ? reject(err2) : resolve()));
    });
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
}

/** Создаёт пользователя с повторной проверкой уникальности внутри транзакции. */
function createUser(values) {
  return db.update((data) => {
    if (data.users.some((u) => u.login.toLowerCase() === values.login.toLowerCase())) {
      const err = new Error('Логин уже занят');
      err.code = 'LOGIN_TAKEN';
      throw err;
    }
    if (data.users.some((u) => (u.email || '').toLowerCase() === values.email)) {
      const err = new Error('Email уже зарегистрирован');
      err.code = 'EMAIL_TAKEN';
      throw err;
    }
    const created = {
      id: db.nextId(data, 'user'),
      name: values.name,
      surname: values.surname,
      patronymic: values.patronymic,
      full_name: [values.surname, values.name, values.patronymic].filter(Boolean).join(' '),
      login: values.login,
      email: values.email,
      password_hash: bcrypt.hashSync(values.password, 10),
      role: 'user',
      created_at: new Date().toISOString()
    };
    data.users.push(created);
    return created;
  });
}

function duplicateErrors(err) {
  if (err && err.code === 'LOGIN_TAKEN') {
    return { login: 'Этот логин уже занят — придумайте другой' };
  }
  if (err && err.code === 'EMAIL_TAKEN') {
    return { email: 'Этот email уже зарегистрирован' };
  }
  return null;
}

function targetAfterLogin(user, nextUrl) {
  const safe = safeReturnTo(nextUrl, '');
  if (safe) return safe;
  return user.role === 'admin' ? '/admin/orders' : '/';
}

/* ------------------------------- Регистрация ------------------------------- */

router.get('/register', (req, res) => {
  const next = safeReturnTo(req.query.next, '');
  if (req.user) return res.redirect(targetAfterLogin(req.user, next));
  res.render('register', {
    title: 'Регистрация — CoffeeLab',
    pageScript: '/js/auth.js',
    next,
    values: { name: '', surname: '', patronymic: '', login: '', email: '', rules: false },
    errors: {},
    general: ''
  });
});

router.post('/api/register', async (req, res, next) => {
  try {
    const { errors, values } = validateRegistration(req.body, req.db);
    if (Object.keys(errors).length) {
      return res.status(422).json({
        ok: false,
        message: 'Проверьте правильность заполнения полей — данные не сохранены.',
        errors
      });
    }

    let user;
    try {
      user = createUser(values);
    } catch (err) {
      const dup = duplicateErrors(err);
      if (dup) {
        return res.status(422).json({
          ok: false,
          message: 'Проверьте правильность заполнения полей — данные не сохранены.',
          errors: dup
        });
      }
      throw err;
    }

    await establishSession(req, user);
    const target = safeReturnTo(req.body.next, '/');
    req.session.flash = {
      type: 'success',
      message: `Добро пожаловать в CoffeeLab, ${user.name}! Аккаунт создан, вы вошли в личный кабинет.`
    };
    await saveSession(req);
    return res.status(201).json({ ok: true, message: 'Аккаунт создан', redirect: target || '/' });
  } catch (err) {
    return next(err);
  }
});

// Fallback без JavaScript: обычная отправка формы.
router.post('/register', async (req, res, next) => {
  try {
    const nextUrl = safeReturnTo(req.body.next, '');
    const { errors, values } = validateRegistration(req.body, req.db);
    if (Object.keys(errors).length) {
      return res.status(422).render('register', {
        title: 'Регистрация — CoffeeLab',
        pageScript: '/js/auth.js',
        next: nextUrl,
        values,
        errors,
        general: 'Проверьте правильность заполнения полей — данные не сохранены.'
      });
    }

    let user;
    try {
      user = createUser(values);
    } catch (err) {
      const dup = duplicateErrors(err);
      if (dup) {
        return res.status(422).render('register', {
          title: 'Регистрация — CoffeeLab',
          pageScript: '/js/auth.js',
          next: nextUrl,
          values,
          errors: dup,
          general: 'Проверьте правильность заполнения полей — данные не сохранены.'
        });
      }
      throw err;
    }

    await establishSession(req, user);
    req.session.flash = {
      type: 'success',
      message: `Добро пожаловать в CoffeeLab, ${user.name}! Аккаунт создан, вы вошли в личный кабинет.`
    };
    await saveSession(req);
    return res.redirect(safeReturnTo(nextUrl, '/') || '/');
  } catch (err) {
    return next(err);
  }
});

/* ---------------------------------- Вход ---------------------------------- */

router.get('/login', (req, res) => {
  const next = safeReturnTo(req.query.next, '');
  if (req.user) return res.redirect(targetAfterLogin(req.user, next));
  res.render('login', {
    title: 'Вход — CoffeeLab',
    pageScript: '/js/auth.js',
    next,
    values: { login: '' },
    errors: {},
    general: ''
  });
});

router.post('/api/login', async (req, res, next) => {
  try {
    const { errors, values } = validateLogin(req.body);
    if (Object.keys(errors).length) {
      return res.status(422).json({ ok: false, message: 'Заполните обязательные поля.', errors });
    }

    const user = req.db.users.find((u) => u.login.toLowerCase() === values.login.toLowerCase());
    const valid = user && bcrypt.compareSync(values.password, user.password_hash);

    if (!valid) {
      return res.status(401).json({
        ok: false,
        message: 'Неверный логин или пароль. Проверьте данные и попробуйте снова.',
        errors: { login: 'Неверный логин или пароль' }
      });
    }

    await establishSession(req, user);
    const target = targetAfterLogin(user, req.body.next);
    req.session.flash = { type: 'success', message: `С возвращением, ${user.name}!` };
    await saveSession(req);
    return res.json({ ok: true, message: 'Вход выполнен', redirect: target });
  } catch (err) {
    return next(err);
  }
});

// Fallback без JavaScript.
router.post('/login', async (req, res, next) => {
  try {
    const nextUrl = safeReturnTo(req.body.next, '');
    const { errors, values } = validateLogin(req.body);
    if (Object.keys(errors).length) {
      return res.status(422).render('login', {
        title: 'Вход — CoffeeLab',
        pageScript: '/js/auth.js',
        next: nextUrl,
        values,
        errors,
        general: 'Заполните обязательные поля.'
      });
    }

    const user = req.db.users.find((u) => u.login.toLowerCase() === values.login.toLowerCase());
    const valid = user && bcrypt.compareSync(values.password, user.password_hash);
    if (!valid) {
      return res.status(401).render('login', {
        title: 'Вход — CoffeeLab',
        pageScript: '/js/auth.js',
        next: nextUrl,
        values: { login: values.login },
        errors: { login: 'Неверный логин или пароль' },
        general: 'Неверный логин или пароль. Проверьте данные и попробуйте снова.'
      });
    }

    await establishSession(req, user);
    req.session.flash = { type: 'success', message: `С возвращением, ${user.name}!` };
    await saveSession(req);
    return res.redirect(targetAfterLogin(user, nextUrl));
  } catch (err) {
    return next(err);
  }
});

/* --------------------------------- Выход ---------------------------------- */

function logout(req, res) {
  if (!req.session) return res.redirect('/');
  const cart = req.session.cart || {};
  req.session.regenerate((err) => {
    if (err) return res.redirect('/');
    req.session.cart = cart;
    req.session.flash = { type: 'info', message: 'Вы вышли из аккаунта. До новых встреч!' };
    req.session.save(() => res.redirect('/'));
  });
}

router.post('/logout', logout);
router.get('/logout', logout);

module.exports = router;
