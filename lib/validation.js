'use strict';

/**
 * Серверная валидация форм. Те же правила продублированы на клиенте
 * (public/js/auth.js, public/js/cart.js, public/js/contacts.js).
 * Клиентская проверка — для удобства, серверная — обязательна.
 */

const NAME_RE = /^[А-Яа-яЁё\s-]+$/;
const LOGIN_RE = /^[A-Za-z0-9-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isChecked(value) {
  return value === true || value === 'on' || value === '1' || value === 'true' || value === 'yes';
}

function parsePrice(value) {
  const raw = String(value == null ? '' : value)
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (raw === '') return NaN;
  const n = Number(raw);
  if (!Number.isFinite(n)) return NaN;
  return Math.round(n * 100) / 100;
}

function parseInteger(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!/^-?\d+$/.test(raw)) return NaN;
  return Number(raw);
}

/* ----------------------------- Регистрация ----------------------------- */

function validateRegistration(body, db) {
  const errors = {};
  const values = {
    name: clean(body.name),
    surname: clean(body.surname),
    patronymic: clean(body.patronymic),
    login: clean(body.login),
    email: clean(body.email).toLowerCase(),
    password: typeof body.password === 'string' ? body.password : '',
    password_repeat: typeof body.password_repeat === 'string' ? body.password_repeat : '',
    rules: isChecked(body.rules)
  };

  const checkCyrillic = (field, label, genitive, feminine, required) => {
    const value = values[field];
    if (!value) {
      if (required) errors[field] = `Введите ${genitive}`;
      return;
    }
    if (value.length < 2) {
      errors[field] = `${label} ${feminine ? 'должна' : 'должно'} содержать не менее 2 символов`;
      return;
    }
    if (value.length > 50) {
      errors[field] = `${label} ${feminine ? 'не должна' : 'не должно'} превышать 50 символов`;
      return;
    }
    if (!NAME_RE.test(value) || !/[А-Яа-яЁё]/.test(value)) {
      errors[field] = `${label} может содержать только кириллицу, пробел и тире`;
    }
  };

  checkCyrillic('name', 'Имя', 'имя', false, true);
  checkCyrillic('surname', 'Фамилия', 'фамилию', true, true);
  checkCyrillic('patronymic', 'Отчество', 'отчество', false, false);

  if (!values.login) {
    errors.login = 'Введите логин';
  } else if (!LOGIN_RE.test(values.login)) {
    errors.login = 'Логин может содержать только латиницу, цифры и тире';
  } else if (values.login.length < 3) {
    errors.login = 'Логин должен содержать не менее 3 символов';
  } else if (values.login.length > 30) {
    errors.login = 'Логин не должен превышать 30 символов';
  } else if (db.users.some((u) => u.login.toLowerCase() === values.login.toLowerCase())) {
    errors.login = 'Этот логин уже занят — придумайте другой';
  }

  if (!values.email) {
    errors.email = 'Введите email';
  } else if (!EMAIL_RE.test(values.email)) {
    errors.email = 'Введите корректный email, например name@example.ru';
  } else if (values.email.length > 100) {
    errors.email = 'Email не должен превышать 100 символов';
  } else if (db.users.some((u) => (u.email || '').toLowerCase() === values.email)) {
    errors.email = 'Этот email уже зарегистрирован';
  }

  if (!values.password) {
    errors.password = 'Введите пароль';
  } else if (values.password.length < 6) {
    errors.password = 'Пароль должен содержать не менее 6 символов';
  } else if (values.password.length > 72) {
    errors.password = 'Пароль не должен превышать 72 символа';
  }

  if (!values.password_repeat) {
    errors.password_repeat = 'Повторите пароль';
  } else if (values.password && values.password_repeat !== values.password) {
    errors.password_repeat = 'Пароли не совпадают';
  }

  if (!values.rules) {
    errors.rules = 'Необходимо согласиться с правилами регистрации';
  }

  return { errors, values };
}

/* -------------------------------- Вход -------------------------------- */

function validateLogin(body) {
  const errors = {};
  const values = {
    login: clean(body.login),
    password: typeof body.password === 'string' ? body.password : ''
  };
  if (!values.login) errors.login = 'Введите логин';
  if (!values.password) errors.password = 'Введите пароль';
  return { errors, values };
}

/* ------------------------------ Контакты ------------------------------ */

function validateContact(body) {
  const errors = {};
  const values = {
    name: clean(body.name),
    email: clean(body.email).toLowerCase(),
    message: clean(body.message)
  };
  if (!values.name) errors.name = 'Введите имя';
  else if (values.name.length < 2) errors.name = 'Имя должно содержать не менее 2 символов';
  else if (values.name.length > 60) errors.name = 'Имя не должно превышать 60 символов';

  if (!values.email) errors.email = 'Введите email';
  else if (!EMAIL_RE.test(values.email)) errors.email = 'Введите корректный email, например name@example.ru';
  else if (values.email.length > 100) errors.email = 'Email не должен превышать 100 символов';

  if (!values.message) errors.message = 'Напишите сообщение';
  else if (values.message.length < 10) errors.message = 'Сообщение должно содержать не менее 10 символов';
  else if (values.message.length > 1000) errors.message = 'Сообщение не должно превышать 1000 символов';

  return { errors, values };
}

/* ------------------------------- Товары ------------------------------- */

const IMAGE_RE = /^(\/(?!\/)[A-Za-z0-9_\-.%/]+|https?:\/\/[^\s"'<>]+)$/;

function validateProduct(body, db, existing) {
  const errors = {};
  const currentYear = new Date().getFullYear();
  const values = {
    name: clean(body.name),
    category_id: clean(body.category_id) === '' ? '' : Number(body.category_id),
    price: clean(body.price),
    stock: clean(body.stock),
    country: clean(body.country),
    year: clean(body.year),
    model: clean(body.model),
    description: clean(body.description),
    image: clean(body.image) || '/images/products/placeholder.svg',
    is_published: isChecked(body.is_published)
  };

  if (!values.name) errors.name = 'Укажите наименование товара';
  else if (values.name.length < 2 || values.name.length > 120) {
    errors.name = 'Наименование должно содержать от 2 до 120 символов';
  }

  if (!values.category_id || !db.categories.some((c) => c.id === values.category_id)) {
    errors.category_id = 'Выберите категорию из списка';
  }

  const price = parsePrice(values.price);
  if (values.price === '') errors.price = 'Укажите цену';
  else if (Number.isNaN(price) || price <= 0) errors.price = 'Цена должна быть числом больше 0';
  else if (price > 1000000) errors.price = 'Цена не должна превышать 1 000 000 ₽';

  const stock = parseInteger(values.stock);
  if (values.stock === '') errors.stock = 'Укажите остаток на складе';
  else if (Number.isNaN(stock) || stock < 0) errors.stock = 'Остаток должен быть целым числом от 0';
  else if (stock > 99999) errors.stock = 'Остаток не должен превышать 99 999 шт.';

  if (!values.country) errors.country = 'Укажите страну-производителя';
  else if (values.country.length < 2 || values.country.length > 80) {
    errors.country = 'Страна должна содержать от 2 до 80 символов';
  }

  const year = parseInteger(values.year);
  if (values.year === '') errors.year = 'Укажите год производства';
  else if (Number.isNaN(year) || year < 2000 || year > currentYear + 1) {
    errors.year = `Укажите год от 2000 до ${currentYear + 1}`;
  }

  if (!values.model) errors.model = 'Укажите модель (артикул)';
  else if (values.model.length > 40) errors.model = 'Модель не должна превышать 40 символов';

  if (!values.description) errors.description = 'Добавьте описание товара';
  else if (values.description.length < 10) errors.description = 'Описание должно содержать не менее 10 символов';
  else if (values.description.length > 2000) errors.description = 'Описание не должно превышать 2000 символов';

  if (!IMAGE_RE.test(values.image) || values.image.includes('..') || values.image.length > 300) {
    errors.image =
      'Укажите путь к локальному изображению (например, /images/products/coffee.svg) или https-ссылку';
  }

  return {
    errors,
    values,
    parsed: {
      name: values.name,
      category_id: values.category_id,
      price,
      stock,
      country: values.country,
      year,
      model: values.model,
      description: values.description,
      image: values.image,
      is_published: values.is_published
    }
  };
}

/* ----------------------------- Категории ------------------------------ */

function validateCategory(body, db) {
  const errors = {};
  const values = { name: clean(body.name) };
  if (!values.name) errors.name = 'Введите название категории';
  else if (values.name.length < 2 || values.name.length > 40) {
    errors.name = 'Название категории должно содержать от 2 до 40 символов';
  } else if (db.categories.some((c) => c.name.toLowerCase() === values.name.toLowerCase())) {
    errors.name = 'Категория с таким названием уже существует';
  }
  return { errors, values };
}

module.exports = {
  clean,
  isChecked,
  parsePrice,
  parseInteger,
  validateRegistration,
  validateLogin,
  validateContact,
  validateProduct,
  validateCategory,
  IMAGE_RE
};
