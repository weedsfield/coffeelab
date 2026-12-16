'use strict';

/** Контент, не зависящий от базы: слайды главной и контакты. */

const slides = [
  {
    theme: 'dark',
    eyebrow: 'Спешелти-обжарка · Владимир',
    title: 'Кофе, который вдохновляет',
    text: 'Свежеобжаренные зёрна из Эфиопии, Колумбии и Кении. Раскрываем вкус региона в каждой чашке.',
    cta: 'Перейти в каталог',
    href: '/catalog',
    image: '/images/slides/slide-1.svg'
  },
  {
    theme: 'light',
    eyebrow: 'Новинка сезона',
    title: 'Ethiopia Yirgacheffe: жасмин и бергамот',
    text: 'Светлая обжарка урожая 2025 года. Цветочный аромат, сочный персик и медовое послевкусие.',
    cta: 'Смотреть новинку',
    href: '/product/1',
    image: '/images/slides/slide-2.svg'
  },
  {
    theme: 'green',
    eyebrow: 'Для дома и офиса',
    title: 'Капсулы и аксессуары для идеальной чашки',
    text: 'Всё, что нужно для домашней кофейни: капсулы Lungo, воронка V60 и ручная кофемолка.',
    cta: 'Выбрать аксессуары',
    href: '/catalog?category=accessories',
    image: '/images/slides/slide-3.svg'
  }
];

const contacts = {
  brand: 'CoffeeLab',
  legal: 'CoffeeLab — учебный интернет-магазин кофе и аксессуаров',
  addressShort: 'г. Владимир, ул. Большая Московская, 19а',
  addressFull: '600000, г. Владимир, ул. Большая Московская, 19а',
  addressNote: 'Вход со стороны двора, 1 этаж',
  phone: '+7 (4922) 33-21-16',
  phoneHref: 'tel:+74922332116',
  email: 'hello@coffeelab.ru',
  hoursWeekdays: 'Пн–Пт: 09:00–21:00',
  hoursWeekend: 'Сб–Вс: 10:00–22:00',
  hoursNote: 'Кофейня и выдача интернет-заказов'
};

module.exports = { slides, contacts };
