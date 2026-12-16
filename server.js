'use strict';

const path = require('path');
const express = require('express');
const session = require('express-session');
const db = require('./lib/db');
const helpers = require('./lib/helpers');
const content = require('./lib/content');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'coffeelab-dev-secret-change-me';
const isProd = process.env.NODE_ENV === 'production';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

/* ------------------------------ Базовые middleware ------------------------- */

app.use(express.static(path.join(__dirname, 'public'), { maxAge: isProd ? '7d' : 0 }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(express.json({ limit: '100kb' }));

app.use(
  session({
    name: 'coffeelab.sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7 // 7 дней
    }
  })
);

function activeNavFor(pathname) {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/catalog') || pathname.startsWith('/product')) return 'catalog';
  if (pathname.startsWith('/contacts')) return 'contacts';
  if (pathname.startsWith('/account')) return 'account';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname === '/login' || pathname === '/register') return 'auth';
  if (pathname.startsWith('/cart')) return 'cart';
  return '';
}

// Загружаем базу, пользователя из сессии и общие переменные для всех шаблонов.
app.use((req, res, next) => {
  let data;
  try {
    data = db.read();
  } catch (err) {
    return next(err);
  }

  req.db = data;

  let user = null;
  if (req.session && req.session.userId) {
    user = data.users.find((u) => u.id === req.session.userId) || null;
    if (!user) delete req.session.userId;
  }
  req.user = user;

  const flash = (req.session && req.session.flash) || null;
  if (req.session && req.session.flash) delete req.session.flash;

  res.locals.currentUser = user;
  res.locals.flash = flash;
  res.locals.currentPath = req.path;
  res.locals.cartCount = helpers.cartCount(req.session && req.session.cart, data);
  res.locals.activeNav = activeNavFor(req.path);
  res.locals.title = 'CoffeeLab — кофе, который вдохновляет';
  res.locals.contacts = content.contacts;
  res.locals.pageScript = '';
  res.locals.formatPrice = helpers.formatPrice;
  res.locals.formatDate = helpers.formatDate;
  res.locals.formatDateTime = helpers.formatDateTime;
  res.locals.statusLabel = helpers.statusLabel;
  res.locals.plural = helpers.plural;
  res.locals.orderQty = helpers.orderQty;
  res.locals.orderPositions = helpers.orderPositions;
  next();
});

/* --------------------------------- Маршруты -------------------------------- */

app.use('/', require('./routes/public'));
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/cart'));
app.use('/', require('./routes/account'));
app.use('/', require('./routes/contacts'));
app.use('/admin', require('./routes/admin'));

/* --------------------------------- 404 / 500 ------------------------------- */

app.use((req, res) => {
  if (req.path.startsWith('/api/') || helpers.isAjax(req)) {
    return res.status(404).json({ ok: false, message: 'Ресурс не найден.' });
  }
  return res.status(404).render('404', {
    title: 'Страница не найдена — CoffeeLab',
    pageScript: ''
  });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[CoffeeLab] Ошибка:', err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);

  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (req.path.startsWith('/api/') || helpers.isAjax(req)) {
    return res.status(status).json({
      ok: false,
      message: status === 500 ? 'Внутренняя ошибка сервера. Попробуйте позже.' : err.message
    });
  }

  return res.status(status).render('error', {
    title: 'Ошибка — CoffeeLab',
    pageScript: '',
    status,
    message:
      status === 500
        ? 'Что-то пошло не так на нашей стороне. Попробуйте обновить страницу или вернуться на главную.'
        : err.message || 'Произошла ошибка.'
  });
});

/* --------------------------------- Запуск ---------------------------------- */

if (require.main === module) {
  // Убедимся, что база существует (при отсутствии data/db.json создастся seed).
  db.read();

  const server = app.listen(PORT, () => {
    console.log('');
    console.log('  ☕  CoffeeLab запущен: http://localhost:' + PORT);
    console.log('     Демо-пользователь:  demo / demo123');
    console.log('     Администратор:      admin / admin12345');
    console.log('     База данных:        ' + db.DB_FILE);
    console.log('');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Порт ${PORT} уже занят. Остановите другой процесс или запустите с другим портом: ` +
          `PORT=3001 npm start (PowerShell: $env:PORT=3001; npm start).`
      );
    } else {
      console.error('Не удалось запустить сервер:', err);
    }
    process.exit(1);
  });
}

module.exports = app;
