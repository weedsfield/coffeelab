'use strict';

const express = require('express');
const { decorateProducts } = require('../lib/helpers');
const { slides, contacts } = require('../lib/content');

const router = express.Router();

const SORT_OPTIONS = ['new', 'year', 'name', 'price_asc', 'price_desc'];

function sortProducts(products, sort) {
  const list = [...products];
  switch (sort) {
    case 'year':
      return list.sort(
        (a, b) =>
          b.year - a.year || new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
      );
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' }) || a.id - b.id);
    case 'price_asc':
      return list.sort((a, b) => a.price - b.price || a.id - b.id);
    case 'price_desc':
      return list.sort((a, b) => b.price - a.price || a.id - b.id);
    case 'new':
    default:
      return list.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
      );
  }
}

function availableProducts(data) {
  return data.products.filter((p) => p.is_published && p.stock > 0);
}

/* --------------------------------- Главная -------------------------------- */

router.get('/', (req, res) => {
  const data = req.db;
  const available = availableProducts(data);
  const decorated = decorateProducts(available, data);

  const popular = [...decorated]
    .sort((a, b) => (b.sold || 0) - (a.sold || 0) || new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  const categoryCounts = new Map();
  available.forEach((p) => categoryCounts.set(p.category_id, (categoryCounts.get(p.category_id) || 0) + 1));
  const categories = data.categories.map((c) => ({ ...c, count: categoryCounts.get(c.id) || 0 }));

  const countries = new Set(available.map((p) => p.country)).size;

  res.render('home', {
    title: 'CoffeeLab — кофе, который вдохновляет',
    pageScript: '',
    slides,
    popular,
    categories,
    stats: {
      products: available.length,
      categories: data.categories.length,
      countries
    },
    totalAvailable: available.length
  });
});

/* --------------------------------- Каталог -------------------------------- */

router.get('/catalog', (req, res) => {
  const data = req.db;
  const rawSort = typeof req.query.sort === 'string' ? req.query.sort : 'new';
  const sort = SORT_OPTIONS.includes(rawSort) ? rawSort : 'new';
  const rawCategory = typeof req.query.category === 'string' ? req.query.category : '';
  const activeCategory = data.categories.find((c) => c.slug === rawCategory) || null;

  const available = availableProducts(data);

  const categoryCounts = new Map();
  available.forEach((p) => categoryCounts.set(p.category_id, (categoryCounts.get(p.category_id) || 0) + 1));
  const categories = data.categories.map((c) => ({ ...c, count: categoryCounts.get(c.id) || 0 }));

  const filtered = activeCategory
    ? available.filter((p) => p.category_id === activeCategory.id)
    : available;

  const sorted = sortProducts(filtered, sort);
  const products = decorateProducts(sorted, data);

  res.render('catalog', {
    title:
      (activeCategory ? activeCategory.name + ' — ' : '') + 'Каталог — CoffeeLab',
    pageScript: '',
    products,
    categories,
    activeCategory,
    categorySlug: activeCategory ? activeCategory.slug : '',
    sort,
    totalAvailable: available.length,
    totalFound: products.length
  });
});

/* ------------------------------ Страница товара ----------------------------- */

router.get('/product/:id', (req, res, next) => {
  const id = Number(req.params.id);
  const data = req.db;
  const product = data.products.find((p) => p.id === id && p.is_published);
  if (!product) return next();

  const [decorated] = decorateProducts([product], data);
  const category = data.categories.find((c) => c.id === product.category_id) || null;
  const available = availableProducts(data).filter((p) => p.id !== product.id);

  const sameCategory = available
    .filter((p) => p.category_id === product.category_id)
    .sort((a, b) => (b.sold || 0) - (a.sold || 0));
  const others = available
    .filter((p) => p.category_id !== product.category_id)
    .sort((a, b) => (b.sold || 0) - (a.sold || 0));
  const similar = decorateProducts([...sameCategory, ...others].slice(0, 4), data);

  res.render('product', {
    title: `${product.name} — CoffeeLab`,
    pageScript: '',
    product: decorated,
    category,
    similar,
    inStock: product.stock > 0
  });
});

module.exports = router;
module.exports.sortProducts = sortProducts;
module.exports.SORT_OPTIONS = SORT_OPTIONS;
