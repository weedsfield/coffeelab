'use strict';

const express = require('express');
const db = require('../lib/db');
const { validateContact } = require('../lib/validation');
const { contacts } = require('../lib/content');

const router = express.Router();

router.get('/contacts', (req, res) => {
  res.render('contacts', {
    title: 'Контакты — CoffeeLab',
    pageScript: '/js/contacts.js',
    contacts
  });
});

/** AJAX-отправка формы обратной связи. */
router.post('/api/contact', (req, res, next) => {
  try {
    const { errors, values } = validateContact(req.body);
    if (Object.keys(errors).length) {
      return res.status(422).json({
        ok: false,
        message: 'Проверьте правильность заполнения полей.',
        errors
      });
    }

    db.update((data) => {
      if (!Array.isArray(data.messages)) data.messages = [];
      data.messages.push({
        id: db.nextId(data, 'message'),
        name: values.name,
        email: values.email,
        message: values.message,
        created_at: new Date().toISOString()
      });
    });

    return res.status(201).json({
      ok: true,
      message: 'Спасибо! Сообщение отправлено — мы ответим на указанный email в течение рабочего дня.'
    });
  } catch (err) {
    return next(err);
  }
});

/** Fallback без JavaScript. */
router.post('/contacts', (req, res, next) => {
  try {
    const { errors, values } = validateContact(req.body);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      req.session.flash = { type: 'error', message: firstError };
      return res.redirect('/contacts#contact-form');
    }
    db.update((data) => {
      if (!Array.isArray(data.messages)) data.messages = [];
      data.messages.push({
        id: db.nextId(data, 'message'),
        name: values.name,
        email: values.email,
        message: values.message,
        created_at: new Date().toISOString()
      });
    });
    req.session.flash = {
      type: 'success',
      message: 'Спасибо! Сообщение отправлено — мы ответим на указанный email в течение рабочего дня.'
    };
    return res.redirect('/contacts#contact-form');
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
