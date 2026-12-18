var express = require('express');
var router = express.Router();

var GAMES = require('../data/games');

/* Главная страница: все разделы сайта, карточки игр из модуля данных. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Интерактивные истории', games: GAMES });
});

/* Страницы игр: один шаблон game.ejs на все пять игр. */
GAMES.forEach(function (game) {
  router.get('/' + game.nick, function (req, res, next) {
    res.render('game', {
      games: GAMES,
      title: game.title,
      picture: game.image,
      desc: game.desc,
      genre: game.genre,
      year: game.year,
      detail: game.detail,
      facts: game.facts
    });
  });
});

module.exports = router;
