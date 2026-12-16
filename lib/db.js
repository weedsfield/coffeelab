'use strict';

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const TMP_FILE = path.join(DATA_DIR, 'db.json.tmp');

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/** Записать базу атомарно: сначала во временный файл, затем rename. */
function write(data) {
  ensureDataDir();
  fs.writeFileSync(TMP_FILE, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(TMP_FILE, DB_FILE);
}

/**
 * Прочитать базу. Если data/db.json отсутствует — автоматически
 * наполняем её начальными данными (seed), чтобы сайт сразу работал.
 */
function read() {
  if (!fs.existsSync(DB_FILE)) {
    const { buildSeedData } = require('./seed-data');
    const seeded = buildSeedData();
    write(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(
      'Файл data/db.json повреждён. Удалите его и выполните `npm run seed`, чтобы восстановить базу. ' +
        err.message
    );
  }
}

/** Прочитать, изменить и сохранить базу. Мутатор должен вернуть результат. */
function update(mutator) {
  const data = read();
  const result = mutator(data);
  write(data);
  return result;
}

/** Следующий автоинкрементный идентификатор для сущности (user, product, ...). */
function nextId(data, entity) {
  if (!data.meta) data.meta = {};
  const key = 'next' + entity.charAt(0).toUpperCase() + entity.slice(1) + 'Id';
  const listKey = {
    user: 'users',
    category: 'categories',
    product: 'products',
    order: 'orders',
    message: 'messages'
  }[entity];
  const maxExisting = (data[listKey] || []).reduce((m, item) => Math.max(m, Number(item.id) || 0), 0);
  const current = Math.max(Number(data.meta[key]) || 0, maxExisting + 1);
  data.meta[key] = current + 1;
  return current;
}

module.exports = { DB_FILE, DATA_DIR, read, write, update, nextId };
