'use strict';

const priceFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Moscow'
});

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Moscow'
});

const STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  cancelled: 'Отменён'
};

const STATUS_ORDER = ['new', 'confirmed', 'cancelled'];

function formatPrice(value) {
  const n = Number(value) || 0;
  return priceFormatter.format(n) + '\u00A0₽';
}

function toDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(value) {
  const d = toDate(value);
  return d ? dateFormatter.format(d) : '—';
}

function formatDateTime(value) {
  const d = toDate(value);
  return d ? dateTimeFormatter.format(d).replace(',', '') : '—';
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status || '—';
}

/** Русское склонение: plural(3, ['товар', 'товара', 'товаров']) → 'товара' */
function plural(n, forms) {
  const num = Math.abs(Number(n) || 0);
  const n10 = num % 10;
  const n100 = num % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
  return forms[2];
}

function orderQty(order) {
  return (order.items || []).reduce((acc, item) => acc + (Number(item.qty) || 0), 0);
}

function orderPositions(order) {
  return (order.items || []).length;
}

/** Количество единиц товара в корзине с учётом актуального наличия. */
function cartCount(cart, data) {
  if (!cart || typeof cart !== 'object') return 0;
  let count = 0;
  for (const [id, qty] of Object.entries(cart)) {
    const product = data.products.find((p) => p.id === Number(id));
    if (product && product.is_published && product.stock > 0) {
      count += Math.min(Number(qty) || 0, product.stock);
    }
  }
  return count;
}

/** Дополняет товары названием категории и признаком новинки для карточек. */
function decorateProducts(products, data) {
  const catMap = new Map(data.categories.map((c) => [c.id, c]));
  const all = data.products || [];
  let newest = 0;
  all.forEach((p) => {
    const t = new Date(p.created_at).getTime();
    if (t > newest) newest = t;
  });
  const NEW_WINDOW = 14 * 24 * 60 * 60 * 1000;
  return products.map((p) => ({
    ...p,
    categoryName: (catMap.get(p.category_id) || {}).name || 'Без категории',
    isNew: newest - new Date(p.created_at).getTime() <= NEW_WINDOW
  }));
}

/** Транслитерация для slug категории: «Кофе в зёрнах» → «kofe-v-zernah». */
function slugify(text) {
  const map = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
    й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
    у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
    э: 'e', ю: 'yu', я: 'ya'
  };
  const slug = String(text || '')
    .toLowerCase()
    .split('')
    .map((ch) => (map[ch] !== undefined ? map[ch] : ch))
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'category';
}

/** Разрешаем только внутренние пути для редиректов после входа. */
function safeReturnTo(value, fallback = '/') {
  if (typeof value !== 'string') return fallback;
  const v = value.trim();
  if (!v.startsWith('/') || v.startsWith('//') || v.includes('\\') || v.includes('\n') || v.includes('\r')) {
    return fallback;
  }
  return v;
}

/** Текущий URL (путь + query) — для сохранения фильтра после действий в админке. */
function currentUrl(req) {
  return req.originalUrl || req.path || '/';
}

function isAjax(req) {
  return (
    req.xhr ||
    req.get('X-Requested-With') === 'XMLHttpRequest' ||
    (req.get('Accept') || '').includes('application/json')
  );
}

function wantsJson(req) {
  return (
    req.is('application/json') ||
    (req.get('Accept') || '').includes('application/json') ||
    req.get('X-Requested-With') === 'XMLHttpRequest'
  );
}

module.exports = {
  STATUS_LABELS,
  STATUS_ORDER,
  formatPrice,
  formatDate,
  formatDateTime,
  statusLabel,
  plural,
  orderQty,
  orderPositions,
  cartCount,
  decorateProducts,
  slugify,
  safeReturnTo,
  currentUrl,
  isAjax,
  wantsJson
};
