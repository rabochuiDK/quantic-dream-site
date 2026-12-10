var express = require('express');
var router = express.Router();

var GAMES = require('../data/games');
/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Интерактивные истории', games: GAMES });
});

/* Страницы игр по прямым адресам (в версии 8.4 этот код убирается в пользу /games/:nick). */
router.get('/detroit', function (req, res, next) {
  res.render('game', {
    title: "Detroit: Become Human",
    picture: "/images/detroit.svg",
    desc: "В Детройте 2038 года андроиды начинают проявлять собственную волю. Следи за историями Коннора, Кары и Маркуса — решения определят их судьбы."
  });
});
router.get('/heavyr', function (req, res, next) {
  res.render('game', {
    title: "Heavy Rain",
    picture: "/images/heavyrain.svg",
    desc: "Четыре героя пытаются раскрыть тайну Убийцы Оригами. Время ограничено, а каждое решение может изменить расследование."
  });
});
router.get('/beyond', function (req, res, next) {
  res.render('game', {
    title: "Beyond: Two Souls",
    picture: "/images/beyond.svg",
    desc: "Джоди Холмс с детства связана с невидимой сущностью Эйденом. Проживи ключевые моменты её необычной жизни."
  });
});
router.get('/fahrenheit', function (req, res, next) {
  res.render('game', {
    title: "Fahrenheit: Indigo Prophecy",
    picture: "/images/fahrenheit.svg",
    desc: "Обычный человек оказывается в центре загадочного убийства и необъяснимых событий. История соединяет детектив, мистику и выбор."
  });
});
router.get('/waves', function (req, res, next) {
  res.render('game', {
    title: "Under the Waves",
    picture: "/images/underwaves.svg",
    desc: "Погружение в глубины Северного моря становится путешествием сквозь одиночество, память и личные переживания."
  });
});

module.exports = router;
