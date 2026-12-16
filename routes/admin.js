'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('../lib/db');
const { requireAdmin } = require('../lib/middleware');
const { restockOrder } = require('../lib/orders');
const { validateProduct, validateCategory } = require('../lib/validation');
const {
  slugify,
  plural,
  wantsJson,
  safeReturnTo,
  decorateProducts,
  statusLabel
} = require('../lib/helpers');

const router = express.Router();
const PRODUCT_IMG_DIR = path.join(__dirname, '..', 'public', 'images', 'products');

/* --------------------- Доступ только для администратора -------------------- */

router.use(requireAdmin);

router.use((req, res, next) => {
  res.locals.adminNewCount = req.db.orders.filter((o) => o.status === 'new').length;
  res.locals.activeAdmin = req.path.startsWith('/products')
    ? 'products'
    : req.path.startsWith('/categories')
      ? 'categories'
      : 'orders';
  next();
});

/* -------------------------------- Утилиты -------------------------------- */

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
}

/** Список локальных изображений для галереи выбора в форме товара. */
function galleryImages() {
  try {
    const files = fs
      .readdirSync(PRODUCT_IMG_DIR)
      .filter((f) => /\.(svg|png|jpe?g|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b));
    const list = files.map((f) => '/images/products/' + f);
    const placeholder = '/images/products/placeholder.svg';
    const idx = list.indexOf(placeholder);
    if (idx !== -1) {
      list.splice(idx, 1);
      list.push(placeholder);
    }
    return list;
  } catch (err) {
    return ['/images/products/placeholder.svg'];
  }
}

function adminReturn(value) {
  const v = safeReturnTo(value, '/admin/orders');
  return v.startsWith('/admin') ? v : '/admin/orders';
}

function productFormValues(product) {
  return {
    name: product.name || '',
    category_id: product.category_id || '',
    price: product.price === undefined ? '' : String(product.price),
    stock: product.stock === undefined ? '' : String(product.stock),
    country: product.country || '',
    year: product.year === undefined ? '' : String(product.year),
    model: product.model || '',
    description: product.description || '',
    image: product.image || '/images/products/placeholder.svg',
    is_published: product.is_published !== false
  };
}

function newProductValues(data) {
  return {
    name: '',
    category_id: data.categories[0] ? data.categories[0].id : '',
    price: '',
    stock: '',
    country: '',
    year: String(new Date().getFullYear()),
    model: '',
    description: '',
    image: '/images/products/placeholder.svg',
    is_published: true
  };
}

function renderProductForm(res, req, opts) {
  const data = req.db;
  return res.status(opts.status || 200).render('admin/product-form', {
    title:
      (opts.mode === 'create' ? 'Новый товар' : 'Редактирование товара') +
      ' — админ-панель CoffeeLab',
    mode: opts.mode,
    productId: opts.productId || null,
    categories: data.categories,
    gallery: galleryImages(),
    errors: opts.errors || {},
    values: opts.values,
    currentYear: new Date().getFullYear()
  });
}

/* --------------------------------- Заказы --------------------------------- */

router.get('/', (req, res) => res.redirect('/admin/orders'));

router.get('/orders', (req, res) => {
  const statusParam = typeof req.query.status === 'string' ? req.query.status : 'all';
  const status = ['new', 'confirmed', 'cancelled'].includes(statusParam) ? statusParam : 'all';

  const all = [...req.db.orders].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
  );

  const counts = {
    all: all.length,
    new: all.filter((o) => o.status === 'new').length,
    confirmed: all.filter((o) => o.status === 'confirmed').length,
    cancelled: all.filter((o) => o.status === 'cancelled').length
  };

  const orders = status === 'all' ? all : all.filter((o) => o.status === status);

  res.render('admin/orders', {
    title: 'Заказы — админ-панель CoffeeLab',
    orders,
    status,
    counts,
    currentUrl: req.originalUrl
  });
});

/** Подтвердить новый заказ. */
router.post('/orders/:id/confirm', (req, res, next) => {
  const id = Number(req.params.id);
  const back = adminReturn(req.body.return_to);
  try {
    const result = db.update((data) => {
      const order = data.orders.find((o) => o.id === id);
      if (!order) return { error: 'Заказ не найден.' };
      if (order.status !== 'new') {
        return {
          error: `Подтвердить можно только новый заказ. Заказ №${id} уже имеет статус «${statusLabel(order.status)}».`
        };
      }
      order.status = 'confirmed';
      order.updated_at = new Date().toISOString();
      return { ok: true, order };
    });

    if (result.error) {
      req.session.flash = { type: 'error', message: result.error };
    } else {
      req.session.flash = {
        type: 'success',
        message: `Заказ №${id} подтверждён. Покупатель увидит новый статус в личном кабинете.`
      };
    }
    return res.redirect(back);
  } catch (err) {
    return next(err);
  }
});

/** Страница отмены заказа (fallback без JavaScript и прямая ссылка). */
router.get('/orders/:id/cancel', (req, res, next) => {
  const id = Number(req.params.id);
  const order = req.db.orders.find((o) => o.id === id);
  if (!order) return next();

  const returnTo = adminReturn(req.query.return_to);
  if (order.status === 'cancelled') {
    req.session.flash = { type: 'info', message: `Заказ №${id} уже отменён.` };
    return res.redirect(returnTo);
  }

  return res.render('admin/order-cancel', {
    title: `Отмена заказа №${id} — админ-панель CoffeeLab`,
    order,
    returnTo,
    errors: {},
    values: { reason: '' }
  });
});

/** Отменить заказ с обязательной причиной. Возвращает остатки товаров. */
router.post('/orders/:id/cancel', async (req, res, next) => {
  const id = Number(req.params.id);
  const json = wantsJson(req);
  const returnTo = adminReturn(req.body.return_to);
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';

  try {
    const existing = req.db.orders.find((o) => o.id === id);
    if (!existing) {
      if (json) return res.status(404).json({ ok: false, message: 'Заказ не найден.' });
      return next();
    }

    if (existing.status === 'cancelled') {
      const msg = `Заказ №${id} уже отменён.`;
      if (json) return res.status(409).json({ ok: false, message: msg });
      req.session.flash = { type: 'info', message: msg };
      return res.redirect(returnTo);
    }

    const errors = {};
    if (!reason) errors.reason = 'Укажите причину отмены';
    else if (reason.length < 3) errors.reason = 'Причина отмены должна содержать не менее 3 символов';
    else if (reason.length > 300) errors.reason = 'Причина отмены не должна превышать 300 символов';

    if (Object.keys(errors).length) {
      if (json) {
        return res.status(422).json({
          ok: false,
          message: 'Укажите причину отмены заказа — покупатель увидит её в личном кабинете.',
          errors
        });
      }
      return res.status(422).render('admin/order-cancel', {
        title: `Отмена заказа №${id} — админ-панель CoffeeLab`,
        order: existing,
        returnTo,
        errors,
        values: { reason }
      });
    }

    const result = db.update((data) => {
      const order = data.orders.find((o) => o.id === id);
      if (!order) return { error: 'Заказ не найден.' };
      if (order.status === 'cancelled') return { error: `Заказ №${id} уже отменён.` };
      restockOrder(data, order);
      order.status = 'cancelled';
      order.cancel_reason = reason;
      order.updated_at = new Date().toISOString();
      return { ok: true };
    });

    if (result.error) {
      if (json) return res.status(409).json({ ok: false, message: result.error });
      req.session.flash = { type: 'error', message: result.error };
      return res.redirect(returnTo);
    }

    const message = `Заказ №${id} отменён. Причина: «${reason}». Товары возвращены в наличие.`;
    req.session.flash = { type: 'success', message };

    if (json) {
      await saveSession(req);
      return res.json({ ok: true, message, redirect: returnTo });
    }
    return res.redirect(returnTo);
  } catch (err) {
    return next(err);
  }
});

/* --------------------------------- Товары --------------------------------- */

router.get('/products', (req, res) => {
  const data = req.db;
  const sorted = [...data.products].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
  );
  const products = decorateProducts(sorted, data);
  const stats = {
    total: products.length,
    published: products.filter((p) => p.is_published).length,
    inStock: products.filter((p) => p.is_published && p.stock > 0).length
  };
  res.render('admin/products', {
    title: 'Товары — админ-панель CoffeeLab',
    products,
    stats
  });
});

router.get('/products/new', (req, res) => {
  return renderProductForm(res, req, {
    mode: 'create',
    productId: null,
    errors: {},
    values: newProductValues(req.db)
  });
});

router.post('/products', (req, res, next) => {
  try {
    const { errors, values, parsed } = validateProduct(req.body, req.db);
    if (Object.keys(errors).length) {
      return renderProductForm(res, req, {
        mode: 'create',
        productId: null,
        errors,
        values,
        status: 422
      });
    }

    const id = db.update((data) => {
      const newId = db.nextId(data, 'product');
      data.products.push({
        id: newId,
        ...parsed,
        created_at: new Date().toISOString(),
        sold: 0
      });
      return newId;
    });

    req.session.flash = {
      type: 'success',
      message: `Товар «${parsed.name}» добавлен (ID ${id}).${
        parsed.is_published ? '' : ' Он сохранён как черновик и не показывается в каталоге.'
      }`
    };
    return res.redirect('/admin/products');
  } catch (err) {
    return next(err);
  }
});

router.get('/products/:id/edit', (req, res, next) => {
  const id = Number(req.params.id);
  const product = req.db.products.find((p) => p.id === id);
  if (!product) return next();
  return renderProductForm(res, req, {
    mode: 'edit',
    productId: id,
    errors: {},
    values: productFormValues(product)
  });
});

router.post('/products/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = req.db.products.find((p) => p.id === id);
    if (!existing) return next();

    const { errors, values, parsed } = validateProduct(req.body, req.db, existing);
    if (Object.keys(errors).length) {
      return renderProductForm(res, req, {
        mode: 'edit',
        productId: id,
        errors,
        values,
        status: 422
      });
    }

    db.update((data) => {
      const product = data.products.find((p) => p.id === id);
      if (!product) return;
      Object.assign(product, parsed);
    });

    req.session.flash = {
      type: 'success',
      message: `Изменения по товару «${parsed.name}» сохранены.`
    };
    return res.redirect('/admin/products');
  } catch (err) {
    return next(err);
  }
});

router.post('/products/:id/delete', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = db.update((data) => {
      const product = data.products.find((p) => p.id === id);
      if (!product) return { error: 'Товар не найден.' };
      const name = product.name;
      data.products = data.products.filter((p) => p.id !== id);
      return { ok: true, name };
    });

    if (result.error) {
      req.session.flash = { type: 'error', message: result.error };
    } else {
      req.session.flash = {
        type: 'success',
        message: `Товар «${result.name}» удалён из каталога. Старые заказы сохранили состав и цены.`
      };
    }
    return res.redirect('/admin/products');
  } catch (err) {
    return next(err);
  }
});

/* ------------------------------- Категории -------------------------------- */

router.get('/categories', (req, res) => {
  const data = req.db;
  const counts = {};
  data.products.forEach((p) => {
    counts[p.category_id] = (counts[p.category_id] || 0) + 1;
  });
  const categories = [...data.categories]
    .sort((a, b) => a.id - b.id)
    .map((c) => ({ ...c, productCount: counts[c.id] || 0 }));

  res.render('admin/categories', {
    title: 'Категории — админ-панель CoffeeLab',
    categories,
    totalProducts: data.products.length
  });
});

router.post('/categories', (req, res, next) => {
  try {
    const { errors, values } = validateCategory(req.body, req.db);
    if (errors.name) {
      req.session.flash = { type: 'error', message: errors.name };
      return res.redirect('/admin/categories');
    }

    const base = slugify(values.name);
    const created = db.update((data) => {
      let slug = base;
      let suffix = 2;
      while (data.categories.some((c) => c.slug === slug)) {
        slug = `${base}-${suffix}`;
        suffix += 1;
      }
      const id = db.nextId(data, 'category');
      const category = {
        id,
        name: values.name,
        slug,
        created_at: new Date().toISOString()
      };
      data.categories.push(category);
      return category;
    });

    req.session.flash = {
      type: 'success',
      message: `Категория «${created.name}» добавлена (slug: ${created.slug}).`
    };
    return res.redirect('/admin/categories');
  } catch (err) {
    return next(err);
  }
});

router.post('/categories/:id/delete', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = db.update((data) => {
      const category = data.categories.find((c) => c.id === id);
      if (!category) return { error: 'Категория не найдена.' };

      const count = data.products.filter((p) => p.category_id === id).length;
      if (count > 0) {
        return {
          error: `Нельзя удалить категорию «${category.name}»: в ней ${count} ${plural(count, [
            'товар',
            'товара',
            'товаров'
          ])}. Сначала перенесите товары в другую категорию или удалите их.`
        };
      }

      data.categories = data.categories.filter((c) => c.id !== id);
      return { ok: true, name: category.name };
    });

    if (result.error) {
      req.session.flash = { type: 'error', message: result.error };
    } else {
      req.session.flash = { type: 'success', message: `Категория «${result.name}» удалена.` };
    }
    return res.redirect('/admin/categories');
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
