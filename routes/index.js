var express = require('express');
var router = express.Router();
var Cat = require('../models/cat').Cat;

/* GET home page. */
router.get('/', async function (req, res, next) {
  var games = await Cat.find({}).sort({ year: 1 });
  res.render('index', { title: 'Интерактивные истории', games: games, counter: req.session.counter });
});

/* GET страница регистрации и входа. */
router.get('/logreg', function (req, res, next) {
  res.render('logreg', { title: 'Вход' });
});

module.exports = router;
