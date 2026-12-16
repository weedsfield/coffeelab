'use strict';

const { decorateProducts } = require('./helpers');

/** Корзина хранится в сессии как { [productId]: qty }. */
function getCart(session) {
  if (!session.cart || typeof session.cart !== 'object' || Array.isArray(session.cart)) {
    session.cart = {};
  }
  return session.cart;
}

/**
 * Собирает актуальное содержимое корзины по базе.
 * Недоступные/снятые товары убираются, количество ограничивается остатком.
 */
function buildCart(session, data) {
  const cart = getCart(session);
  const items = [];
  let changed = false;

  for (const key of Object.keys(cart)) {
    const id = Number(key);
    const product = data.products.find((p) => p.id === id);
    const rawQty = Number(cart[key]);

    if (!product || !product.is_published || product.stock <= 0) {
      delete cart[key];
      changed = true;
      continue;
    }

    let qty = Math.min(Math.max(parseInt(rawQty, 10) || 1, 1), product.stock);
    if (qty !== rawQty) {
      cart[key] = qty;
      changed = true;
    }

    items.push({
      product,
      qty,
      lineTotal: product.price * qty
    });
  }

  // Стабильный порядок: сначала недавно добавленные позиции не важны —
  // сортируем по id товара, чтобы список не «прыгал» при обновлении.
  items.sort((a, b) => a.product.id - b.product.id);

  const decorated = decorateProducts(
    items.map((i) => i.product),
    data
  );
  const byId = new Map(decorated.map((p) => [p.id, p]));
  const resultItems = items.map((item) => ({
    ...item,
    product: byId.get(item.product.id) || item.product
  }));

  const count = resultItems.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = resultItems.reduce((acc, item) => acc + item.lineTotal, 0);

  return {
    items: resultItems,
    count,
    subtotal,
    total: subtotal,
    delivery: 0,
    changed
  };
}

module.exports = { getCart, buildCart };
