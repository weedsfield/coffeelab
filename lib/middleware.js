'use strict';

const { wantsJson } = require('./helpers');

/** Доступ только для авторизованных пользователей. */
function requireLogin(req, res, next) {
  if (req.user) return next();

  const nextUrl = req.originalUrl || '/';
  const loginUrl = '/login?next=' + encodeURIComponent(nextUrl);

  if (req.path.startsWith('/api/') || wantsJson(req)) {
    return res.status(401).json({
      ok: false,
      message: 'Войдите в аккаунт, чтобы продолжить.',
      redirect: loginUrl
    });
  }

  req.session.flash = { type: 'error', message: 'Войдите в аккаунт, чтобы продолжить.' };
  return res.redirect(loginUrl);
}

/** Доступ только для администратора (role === 'admin'). */
function requireAdmin(req, res, next) {
  if (!req.user) {
    const loginUrl = '/login?next=' + encodeURIComponent(req.originalUrl || '/admin/orders');
    if (wantsJson(req)) {
      return res.status(401).json({ ok: false, message: 'Требуется вход администратора.', redirect: loginUrl });
    }
    req.session.flash = { type: 'error', message: 'Войдите как администратор, чтобы открыть панель управления.' };
    return res.redirect(loginUrl);
  }
  if (req.user.role !== 'admin') {
    if (wantsJson(req)) {
      return res.status(403).json({ ok: false, message: 'Недостаточно прав: раздел доступен только администратору.' });
    }
    return res.status(403).render('403', {
      title: 'Доступ запрещён — CoffeeLab',
      pageScript: ''
    });
  }
  return next();
}

module.exports = { requireLogin, requireAdmin };
