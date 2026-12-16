'use strict';

/**
 * Сброс и наполнение базы данных CoffeeLab начальными данными.
 * Запуск:  npm run seed
 * (или удалите data/db.json и снова запустите сервер — seed сработает автоматически)
 */
const db = require('../lib/db');
const { buildSeedData } = require('../lib/seed-data');

function seed() {
  const data = buildSeedData();
  db.write(data);
  return data;
}

if (require.main === module) {
  const data = seed();
  console.log('');
  console.log('  ☕  База CoffeeLab пересоздана: ' + db.DB_FILE);
  console.log('     Пользователей: ' + data.users.length + ' (admin, demo)');
  console.log('     Категорий:     ' + data.categories.length);
  console.log('     Товаров:       ' + data.products.length);
  console.log('     Заказов demo:  ' + data.orders.length + ' (новый, подтверждённый, отменённый)');
  console.log('     Пароли захэшированы bcryptjs.');
  console.log('');
  console.log('     demo / demo123   — покупатель');
  console.log('     admin / admin12345 — администратор');
  console.log('');
}

module.exports = { seed };
