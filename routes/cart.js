'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../lib/db');
const { buildCart, getCart } = require('../lib/cart');
const { createOrder } = require('../lib/orders');
const { isAjax, cartCount } = require('../lib/helpers');

const router = express.Router();

function payload(cart) {
  return {
    ok: true,
    count: cart.count,
    subtotal: cart.subtotal,
    total: cart.total,
    items: cart.items.map((item) => ({
      productId: item.product.id,
      qty: item.qty,
      lineTotal: item.lineTotal,
      stock: item.product.stock,
      price: item.product.price
    }))
  };
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
}

/* --------------------------------- Корзина -------------------------------- */

router.get('/cart', (req, res) => {
  const cart = buildCart(req.session, req.db);
  res.render('cart', {
    title: 'Корзина — CoffeeLab',
    pageScript: '/js/cart.js',
    cart
  });
});

/** Добавить товар в корзину (AJAX + fallback без JS). */
router.post('/cart/add', (req, res) => {
  const ajax = isAjax(req);
  const productId = Number(req.body.product_id);
  let qty = parseInt(req.body.qty, 10);
  if (!Number.isFinite(qty) || qty < 1) qty = 1;
  qty = Math.min(qty, 99);

  const product = req.db.products.find((p) => p.id === productId);

  const fail = (status, message) => {
    if (ajax) {
      return res.status(status).json({
        ok: false,
        message,
        cartCount: cartCount(req.session.cart, req.db)
      });
    }
    req.session.flash = { type: 'error', message };
    return res.redirect('/cart');
  };

  if (!product || !product.is_published || product.stock <= 0) {
    return fail(409, 'Товар недоступен для заказа — возможно, он закончился или снят с продажи.');
  }

  const cart = getCart(req.session);
  const current = Number(cart[productId]) || 0;
  const available = product.stock - current;

  if (available <= 0) {
    return fail(
      409,
      `В корзине уже максимальное количество товара «${product.name}» — ${product.stock} шт.`
    );
  }

  const added = Math.min(qty, available);
  cart[productId] = current + added;

  let message;
  if (added < qty) {
    message = `Добавлено ${added} шт. — больше нет в наличии (всего ${product.stock} шт.).`;
  } else if (added === 1) {
    message = `«${product.name}» добавлен в корзину.`;
  } else {
    message = `«${product.name}» — добавлено ${added} шт. в корзину.`;
  }

  if (ajax) {
    return res.json({
      ok: true,
      message,
      productId,
      qty: cart[productId],
      cartCount: cartCount(req.session.cart, req.db)
    });
  }

  req.session.flash = { type: 'success', message };
  return res.redirect('/cart');
});

/** Изменить количество: action = inc | dec. */
router.post('/cart/update', (req, res) => {
  const ajax = isAjax(req);
  const productId = Number(req.body.product_id);
  const action = req.body.action === 'inc' ? 'inc' : req.body.action === 'dec' ? 'dec' : '';
  const cart = getCart(req.session);

  const fail = (status, message) => {
    if (ajax) return res.status(status).json({ ok: false, message });
    req.session.flash = { type: 'error', message };
    return res.redirect('/cart');
  };

  if (!action) return fail(400, 'Некорректное действие.');
  if (!cart[productId]) return fail(404, 'Товара нет в корзине.');

  const product = req.db.products.find((p) => p.id === productId);

  if (!product || !product.is_published || product.stock <= 0) {
    delete cart[productId];
    if (ajax) {
      const data = buildCart(req.session, req.db);
      return res.json({
        ...payload(data),
        removed: true,
        message: 'Товар стал недоступен и удалён из корзины.'
      });
    }
    req.session.flash = { type: 'error', message: 'Товар стал недоступен и удалён из корзины.' };
    return res.redirect('/cart');
  }

  let current = Number(cart[productId]) || 1;
  let message = '';
  let removed = false;

  if (action === 'inc') {
    if (current >= product.stock) {
      return fail(409, `Доступно только ${product.stock} шт. — товар закончился на складе.`);
    }
    current += 1;
    cart[productId] = current;
  } else {
    current -= 1;
    if (current <= 0) {
      delete cart[productId];
      current = 0;
      removed = true;
    } else {
      cart[productId] = current;
    }
  }

  const data = buildCart(req.session, req.db);

  if (ajax) {
    return res.json({
      ...payload(data),
      removed,
      productId,
      qty: current,
      lineTotal: removed ? 0 : product.price * current,
      stock: product.stock,
      message
    });
  }

  if (removed) req.session.flash = { type: 'info', message: 'Товар удалён из корзины.' };
  return res.redirect('/cart');
});

/** Удалить позицию из корзины. */
router.post('/cart/remove', (req, res) => {
  const ajax = isAjax(req);
  const productId = Number(req.body.product_id);
  const cart = getCart(req.session);
  const existed = Object.prototype.hasOwnProperty.call(cart, productId);
  delete cart[productId];

  if (ajax) {
    const data = buildCart(req.session, req.db);
    return res.json({
      ...payload(data),
      removed: true,
      productId,
      message: existed ? 'Товар удалён из корзины.' : 'Товара уже нет в корзине.'
    });
  }

  req.session.flash = { type: 'success', message: 'Товар удалён из корзины.' };
  return res.redirect('/cart');
});

/* ------------------------------- Оформление ------------------------------- */

/**
 * Общая логика оформления заказа для AJAX (/api/checkout) и fallback (/checkout).
 * Возвращает { order } либо { error: { status, message, errors, redirect? } }.
 */
function runCheckout(req) {
  if (!req.user) {
    return {
      error: {
        status: 401,
        message: 'Войдите в аккаунт, чтобы оформить заказ.',
        errors: {},
        redirect: '/login?next=' + encodeURIComponent('/cart')
      }
    };
  }

  const cart = buildCart(req.session, req.db);
  if (!cart.items.length) {
    return {
      error: {
        status: 400,
        message: 'Корзина пуста — добавьте товары перед оформлением заказа.',
        errors: {},
        redirect: '/cart'
      }
    };
  }

  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!password) {
    return {
      error: {
        status: 422,
        message: 'Введите пароль для подтверждения заказа.',
        errors: { password: 'Введите пароль для подтверждения заказа' }
      }
    };
  }

  if (!bcrypt.compareSync(password, req.user.password_hash)) {
    return {
      error: {
        status: 422,
        message:
          'Не удалось подтвердить заказ: неверный пароль. Проверьте раскладку клавиатуры и попробуйте снова.',
        errors: { password: 'Неверный пароль. Проверьте раскладку клавиатуры и попробуйте снова.' }
      }
    };
  }

  // Предварительная проверка остатков до записи в базу.
  for (const item of cart.items) {
    const fresh = req.db.products.find((p) => p.id === item.product.id);
    if (!fresh || !fresh.is_published) {
      return {
        error: {
          status: 409,
          message: `Товар «${item.product.name}» больше недоступен. Удалите его из корзины и попробуйте снова.`,
          errors: { cart: `Товар «${item.product.name}» недоступен` }
        }
      };
    }
    if (fresh.stock < item.qty) {
      return {
        error: {
          status: 409,
          message: `Товара «${fresh.name}» осталось только ${fresh.stock} шт., а в корзине ${item.qty} шт. Измените количество и попробуйте снова.`,
          errors: { cart: `Недостаточно товара «${fresh.name}» на складе` }
        }
      };
    }
  }

  try {
    const order = db.update((data) => {
      const user = data.users.find((u) => u.id === req.user.id);
      if (!user) {
        const e = new Error('Пользователь не найден');
        e.code = 'NO_USER';
        throw e;
      }

      // Финальная проверка по свежим данным и списание остатков.
      const freshCart = buildCart(req.session, data);
      if (!freshCart.items.length) {
        const e = new Error('Корзина пуста');
        e.code = 'EMPTY';
        throw e;
      }

      for (const item of freshCart.items) {
        const p = data.products.find((x) => x.id === item.product.id);
        if (!p || !p.is_published || p.stock < item.qty) {
          const e = new Error(
            `Товара «${item.product.name}» недостаточно на складе. Измените количество в корзине и попробуйте снова.`
          );
          e.code = 'STOCK';
          throw e;
        }
      }

      for (const item of freshCart.items) {
        const p = data.products.find((x) => x.id === item.product.id);
        p.stock -= item.qty;
        p.sold = (Number(p.sold) || 0) + item.qty;
      }

      const id = db.nextId(data, 'order');
      const created = createOrder(data, user, freshCart.items, id);
      data.orders.push(created);
      return created;
    });

    req.session.cart = {};
    req.session.flash = {
      type: 'success',
      message: `Заказ №${order.id} успешно сформирован и передан менеджеру. Мы свяжемся с вами для подтверждения.`
    };
    return { order };
  } catch (err) {
    if (err.code === 'EMPTY') {
      return {
        error: {
          status: 400,
          message: 'Корзина пуста — добавьте товары перед оформлением заказа.',
          errors: {},
          redirect: '/cart'
        }
      };
    }
    if (err.code === 'NO_USER') {
      return {
        error: {
          status: 401,
          message: 'Сессия устарела — войдите в аккаунт заново.',
          errors: {},
          redirect: '/login?next=' + encodeURIComponent('/cart')
        }
      };
    }
    if (err.code === 'STOCK') {
      return {
        error: {
          status: 409,
          message: err.message,
          errors: { cart: err.message }
        }
      };
    }
    throw err;
  }
}

/** AJAX-оформление заказа (JSON). */
router.post('/api/checkout', async (req, res, next) => {
  try {
    const result = runCheckout(req);
    if (result.error) {
      return res.status(result.error.status).json({
        ok: false,
        message: result.error.message,
        errors: result.error.errors || {},
        redirect: result.error.redirect || null
      });
    }
    await saveSession(req);
    return res.json({
      ok: true,
      orderId: result.order.id,
      redirect: `/account?order=${result.order.id}`,
      message: req.session.flash ? req.session.flash.message : 'Заказ сформирован'
    });
  } catch (err) {
    return next(err);
  }
});

/** Fallback без JavaScript. */
router.post('/checkout', async (req, res, next) => {
  try {
    const result = runCheckout(req);
    if (result.error) {
      req.session.flash = { type: 'error', message: result.error.message };
      return res.redirect(result.error.redirect || '/cart');
    }
    await saveSession(req);
    return res.redirect(`/account?order=${result.order.id}`);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
