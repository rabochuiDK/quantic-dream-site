var express = require('express');
var router = express.Router();

var GAMES = require('../data/games');

/* Главная страница: все разделы сайта, карточки игр из модуля данных. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Интерактивные истории', games: GAMES });
});

/* Отдельные адреса игр: пока отвечают текстом, шаблон появится в пункте 4.3. */
GAMES.forEach(function (game) {
  router.get('/' + game.nick, function (req, res, next) {
    res.send(game.title + ' — ' + game.genre + ', ' + game.year + '. ' + game.desc);
  });
});

module.exports = router;
