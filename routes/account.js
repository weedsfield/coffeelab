'use strict';

const express = require('express');
const db = require('../lib/db');
const { restockOrder } = require('../lib/orders');
const { requireLogin } = require('../lib/middleware');

const router = express.Router();

/* ----------------------------- Личный кабинет ----------------------------- */

router.get('/account', requireLogin, (req, res) => {
  const orders = req.db.orders
    .filter((o) => o.user_id === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id);

  const activeCount = orders.filter((o) => o.status === 'new').length;
  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + (Number(o.total) || 0), 0);

  const highlightId = Number(req.query.order) || null;

  res.render('account', {
    title: 'Личный кабинет — CoffeeLab',
    pageScript: '',
    orders,
    stats: { total: orders.length, active: activeCount, totalSpent },
    highlightId
  });
});

/**
 * Удалить заказ может только владелец и только пока статус «Новый».
 * Остатки товаров возвращаются на склад.
 */
router.post('/account/orders/:id/delete', requireLogin, (req, res, next) => {
  const id = Number(req.params.id);
  try {
    const result = db.update((data) => {
      const order = data.orders.find((o) => o.id === id && o.user_id === req.user.id);
      if (!order) return { error: 'Заказ не найден.' };
      if (order.status !== 'new') {
        return {
          error:
            'Удалить можно только заказ со статусом «Новый». Подтверждённые и отменённые заказы остаются в истории.'
        };
      }
      restockOrder(data, order);
      data.orders = data.orders.filter((o) => o.id !== id);
      return { ok: true };
    });

    if (result.error) {
      req.session.flash = { type: 'error', message: result.error };
    } else {
      req.session.flash = {
        type: 'success',
        message: `Заказ №${id} удалён. Товары возвращены в наличие.`
      };
    }
    return res.redirect('/account');
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
