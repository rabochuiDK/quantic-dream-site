var express = require('express');
var router = express.Router();
var Cat = require('../models/cat').Cat;

/* GET home page. */
router.get('/', async function (req, res, next) {
  var games = await Cat.find({}).sort({ year: 1 });
  // Пункт 9.2: записываем куку прямо в обработчике главной страницы.
  res.cookie('greeting', 'Hi!!!');
  res.render('index', { title: 'Интерактивные истории', games: games });
});

module.exports = router;
