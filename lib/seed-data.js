'use strict';

const bcrypt = require('bcryptjs');

/**
 * Начальное наполнение базы CoffeeLab.
 * Используется командой `npm run seed` и автоматически при первом запуске,
 * если файл data/db.json ещё не существует.
 */
function buildSeedData() {
  const now = '2026-12-16T09:00:00+03:00';

  const users = [
    {
      id: 1,
      name: 'Администратор',
      surname: 'CoffeeLab',
      patronymic: '',
      full_name: 'Администратор CoffeeLab',
      login: 'admin',
      email: 'admin@coffeelab.ru',
      password_hash: bcrypt.hashSync('admin12345', 10),
      role: 'admin',
      created_at: '2026-09-01T09:00:00+03:00'
    },
    {
      id: 2,
      name: 'Анна',
      surname: 'Смирнова',
      patronymic: 'Игоревна',
      full_name: 'Смирнова Анна Игоревна',
      login: 'demo',
      email: 'demo@coffeelab.ru',
      password_hash: bcrypt.hashSync('demo123', 10),
      role: 'user',
      created_at: '2026-10-12T14:30:00+03:00'
    }
  ];

  const categories = [
    { id: 1, name: 'Кофе в зёрнах', slug: 'coffee-beans', created_at: '2026-09-02T10:00:00+03:00' },
    { id: 2, name: 'Молотый кофе', slug: 'ground-coffee', created_at: '2026-09-02T10:05:00+03:00' },
    { id: 3, name: 'Капсулы', slug: 'capsules', created_at: '2026-09-02T10:10:00+03:00' },
    { id: 4, name: 'Аксессуары', slug: 'accessories', created_at: '2026-09-02T10:15:00+03:00' }
  ];

  const products = [
    {
      id: 1,
      category_id: 1,
      name: 'Ethiopia Yirgacheffe',
      price: 1290,
      image: '/images/products/ethiopia-yirgacheffe.svg',
      country: 'Эфиопия',
      year: 2025,
      model: 'YG-250',
      description:
        'Светлая обжарка и тонкий цветочный аромат. Во вкусе — жасмин, бергамот и спелый персик, в послевкусии — мёд и белый чай. Идеально раскрывается в воронке V60 и аэропрессе.',
      stock: 18,
      is_published: true,
      created_at: '2026-12-10T09:20:00+03:00',
      sold: 48
    },
    {
      id: 2,
      category_id: 1,
      name: 'Colombia Supremo',
      price: 1090,
      image: '/images/products/colombia-supremo.svg',
      country: 'Колумбия',
      year: 2025,
      model: 'CS-250',
      description:
        'Сбалансированный кофе с нотами молочного шоколада, карамели и красных яблок. Мягкая кислотность и долгий сладкий финиш — универсальный выбор на каждый день.',
      stock: 22,
      is_published: true,
      created_at: '2026-11-27T12:30:00+03:00',
      sold: 41
    },
    {
      id: 3,
      category_id: 1,
      name: 'Brazil Santos',
      price: 1790,
      image: '/images/products/brazil-santos.svg',
      country: 'Бразилия',
      year: 2024,
      model: 'BS-1000',
      description:
        'Классический бразильский кофе: орехи, тёмный шоколад и лёгкая сладость тростникового сахара. Плотное тело и низкая кислотность — отлично подходит для эспрессо и гейзерной кофеварки.',
      stock: 12,
      is_published: true,
      created_at: '2026-11-20T09:45:00+03:00',
      sold: 26
    },
    {
      id: 4,
      category_id: 1,
      name: 'Kenya AA',
      price: 1490,
      image: '/images/products/kenya-aa.svg',
      country: 'Кения',
      year: 2025,
      model: 'KA-250',
      description:
        'Яркая кислотность и насыщенный аромат чёрной смородины. Во вкусе — грейпфрут, красная смородина и тёмный шоколад, послевкусие долгое и сочное.',
      stock: 9,
      is_published: true,
      created_at: '2026-11-14T10:00:00+03:00',
      sold: 29
    },
    {
      id: 5,
      category_id: 1,
      name: 'Guatemala Antigua',
      price: 1190,
      image: '/images/products/guatemala-antigua.svg',
      country: 'Гватемала',
      year: 2024,
      model: 'GA-250',
      description:
        'Кофе с характером: какао, корица и печёное яблоко. Бархатистая текстура и умеренная кислотность делают его отличным выбором для френч-пресса.',
      stock: 15,
      is_published: true,
      created_at: '2026-11-08T11:25:00+03:00',
      sold: 17
    },
    {
      id: 6,
      category_id: 1,
      name: 'Rwanda Bourbon',
      price: 1390,
      image: '/images/products/rwanda-bourbon.svg',
      country: 'Руанда',
      year: 2025,
      model: 'RB-250',
      description:
        'Редкий бурбон с ароматом чайной розы и цитрусов. В чашке — чёрный чай, абрикос и сахарная вата, деликатная кислотность и чистое послевкусие.',
      stock: 11,
      is_published: true,
      created_at: '2026-11-02T09:35:00+03:00',
      sold: 15
    },
    {
      id: 7,
      category_id: 1,
      name: 'Dark Roast Espresso',
      price: 1590,
      image: '/images/products/dark-roast-espresso.svg',
      country: 'Смесь (Бразилия, Индия)',
      year: 2025,
      model: 'DR-1000',
      description:
        'Тёмная обжарка для тех, кто любит насыщенный эспрессо. Горький шоколад, жжёная карамель и миндаль; густая крема и плотное тело. Отлично раскрывается с молоком.',
      stock: 20,
      is_published: true,
      created_at: '2026-10-25T10:40:00+03:00',
      sold: 33
    },
    {
      id: 8,
      category_id: 2,
      name: 'Ground Coffee Morning Blend',
      price: 990,
      image: '/images/products/ground-morning-blend.svg',
      country: 'Смесь (Бразилия, Колумбия)',
      year: 2025,
      model: 'MB-250',
      description:
        'Молотый кофе для бодрого утра: орехи, молочный шоколад и лёгкая карамельная сладость. Специальный помол подходит для воронки, френч-пресса и автоматических кофеварок.',
      stock: 26,
      is_published: true,
      created_at: '2026-12-07T11:05:00+03:00',
      sold: 37
    },
    {
      id: 9,
      category_id: 2,
      name: 'Decaf Colombia',
      price: 1150,
      image: '/images/products/decaf-colombia.svg',
      country: 'Колумбия',
      year: 2024,
      model: 'DC-250',
      description:
        'Кофе без кофеина, бережно обработанный водным методом Sugarcane Decaf. Сохраняет вкус колумбийского зерна: какао, слива и тростниковый сахар. Для тех, кто любит кофе вечером.',
      stock: 14,
      is_published: true,
      created_at: '2026-10-29T14:05:00+03:00',
      sold: 12
    },
    {
      id: 10,
      category_id: 3,
      name: 'Capsules Lungo x10',
      price: 790,
      image: '/images/products/capsules-lungo.svg',
      country: 'Италия',
      year: 2025,
      model: 'CL-10',
      description:
        '10 алюминиевых капсул для приготовления лунго объёмом 110 мл. Мягкий вкус с нотами жареного миндаля и карамели. Совместимы с кофемашинами Nespresso Original.',
      stock: 30,
      is_published: true,
      created_at: '2026-12-04T14:40:00+03:00',
      sold: 35
    },
    {
      id: 11,
      category_id: 3,
      name: 'Capsules Espresso x10',
      price: 690,
      image: '/images/products/capsules-espresso.svg',
      country: 'Италия',
      year: 2025,
      model: 'CE-10',
      description:
        'Насыщенный эспрессо в удобном формате: 10 капсул с плотной крема и нотами тёмного шоколада. Совместимы с кофемашинами Nespresso Original.',
      stock: 0,
      is_published: true,
      created_at: '2026-11-17T13:15:00+03:00',
      sold: 21
    },
    {
      id: 12,
      category_id: 4,
      name: 'V60 Dripper',
      price: 1490,
      image: '/images/products/v60-dripper.svg',
      country: 'Япония',
      year: 2024,
      model: 'V60-02',
      description:
        'Керамическая воронка Hario V60 размера 02 для приготовления фильтр-кофе на 1–4 чашки. Спиральные рёбра и большое отверстие обеспечивают равномерную экстракцию. В комплект входит мерная ложка.',
      stock: 13,
      is_published: true,
      created_at: '2026-12-01T10:10:00+03:00',
      sold: 22
    },
    {
      id: 13,
      category_id: 4,
      name: 'Coffee Grinder Hand',
      price: 2990,
      image: '/images/products/coffee-grinder-hand.svg',
      country: 'Китай',
      year: 2025,
      model: 'CG-01',
      description:
        'Ручная кофемолка с керамическими жерновами и 18 ступенями помола. Компактный корпус из нержавеющей стали и дерева, удобная ручка — идеальна для дома и поездок.',
      stock: 8,
      is_published: true,
      created_at: '2026-11-24T16:20:00+03:00',
      sold: 18
    },
    {
      id: 14,
      category_id: 4,
      name: 'Milk Pitcher 350 ml',
      price: 890,
      image: '/images/products/milk-pitcher.svg',
      country: 'Китай',
      year: 2024,
      model: 'MP-350',
      description:
        'Питчер из нержавеющей стали объёмом 350 мл для взбивания молока и латте-арта. Удобный носик и эргономичная ручка, матовая полировка корпуса.',
      stock: 7,
      is_published: false,
      created_at: '2026-11-11T15:30:00+03:00',
      sold: 9
    },
    {
      id: 15,
      category_id: 4,
      name: 'Filter Papers 100 pcs',
      price: 490,
      image: '/images/products/filter-papers.svg',
      country: 'Япония',
      year: 2024,
      model: 'FP-100',
      description:
        '100 бумажных фильтров для воронки V60 размера 02. Плотная небелёная бумага без посторонних привкусов, подходит для чашек объёмом до 500 мл.',
      stock: 0,
      is_published: true,
      created_at: '2026-11-05T12:50:00+03:00',
      sold: 30
    }
  ];

  const customer = {
    user_id: 2,
    customer_name: 'Смирнова Анна Игоревна',
    customer_login: 'demo',
    customer_email: 'demo@coffeelab.ru'
  };

  const orderItems = (list) =>
    list.map(([productId, qty]) => {
      const p = products.find((x) => x.id === productId);
      return {
        product_id: p.id,
        name: p.name,
        price: p.price,
        qty,
        image: p.image,
        model: p.model
      };
    });

  const sum = (items) => items.reduce((acc, item) => acc + item.price * item.qty, 0);

  const orders = [
    {
      id: 1,
      ...customer,
      items: orderItems([[2, 1], [8, 1]]),
      total: 0,
      status: 'cancelled',
      cancel_reason: 'Нет в наличии выбранного объёма',
      created_at: '2026-11-18T12:40:00+03:00',
      updated_at: '2026-11-18T15:05:00+03:00'
    },
    {
      id: 2,
      ...customer,
      items: orderItems([[1, 2], [12, 1]]),
      total: 0,
      status: 'confirmed',
      cancel_reason: '',
      created_at: '2026-12-02T10:15:00+03:00',
      updated_at: '2026-12-02T11:00:00+03:00'
    },
    {
      id: 3,
      ...customer,
      items: orderItems([[4, 1], [3, 1]]),
      total: 0,
      status: 'new',
      cancel_reason: '',
      created_at: '2026-12-14T18:20:00+03:00',
      updated_at: '2026-12-14T18:20:00+03:00'
    }
  ];
  orders.forEach((o) => {
    o.total = sum(o.items);
  });

  return {
    meta: {
      nextUserId: 3,
      nextCategoryId: 5,
      nextProductId: 16,
      nextOrderId: 4,
      nextMessageId: 1,
      seeded_at: now
    },
    users,
    categories,
    products,
    orders,
    messages: []
  };
}

module.exports = { buildSeedData };
