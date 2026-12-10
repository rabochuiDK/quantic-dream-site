var express = require('express');
var router = express.Router();

var Game = require('../models/game').Game;
var checkAuth = require('../middlewares/checkAuth.js');

/* Каталог: /games отдаёт главную с якорем на игротеку. */
router.get('/', function (req, res, next) {
  res.redirect('/#games');
});

/* Страница игры: адрес /games/:nick, данные из базы. */
router.get('/:nick', checkAuth, async function (req, res, next) {
  try {
    var games = await Game.find({ nick: req.params.nick });
    if (!games.length) {
      return next(new Error('Нет такой игры в каталоге Quantic Dream: ' + req.params.nick));
    }
    var game = games[0];
    res.render('game', {
      title: game.title,
      picture: game.avatar,
      desc: game.desc,
      genre: game.genre,
      year: game.year,
      detail: game.detail,
      facts: game.facts,
      steam: game.steam
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
