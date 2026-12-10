var express = require('express');
var router = express.Router();

var GAMES = require('../data/games');
/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Интерактивные истории', games: GAMES });
});

module.exports = router;
