'use strict';

/**
 * Возвращает остатки товаров из отменённого/удалённого заказа обратно на склад.
 * Заказы хранят снимок (snapshot) названия, цены и изображения, поэтому
 * даже после удаления товара история заказов не ломается.
 */
function restockOrder(db, order) {
  let restocked = 0;
  for (const item of order.items || []) {
    const product = db.products.find((p) => p.id === item.product_id);
    if (!product) continue;
    const qty = Number(item.qty) || 0;
    product.stock = (Number(product.stock) || 0) + qty;
    if (typeof product.sold === 'number') {
      product.sold = Math.max(0, product.sold - qty);
    }
    restocked += qty;
  }
  return restocked;
}

/** Создаёт заказ со снимком состава. Вызывается внутри db.update(). */
function createOrder(db, user, cartItems, nextOrderId) {
  const now = new Date().toISOString();
  const items = cartItems.map(({ product, qty }) => ({
    product_id: product.id,
    name: product.name,
    price: product.price,
    qty,
    image: product.image,
    model: product.model
  }));
  const total = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  return {
    id: nextOrderId,
    user_id: user.id,
    customer_name: user.full_name || [user.surname, user.name, user.patronymic].filter(Boolean).join(' '),
    customer_login: user.login,
    customer_email: user.email,
    items,
    total,
    status: 'new',
    cancel_reason: '',
    created_at: now,
    updated_at: now
  };
}

module.exports = { restockOrder, createOrder };
