var express = require('express');
var router = express.Router();
var Cat = require('../models/cat').Cat;

/* GET home page. */
router.get('/', async function (req, res, next) {
  var games = await Cat.find({}).sort({ year: 1 });
  res.render('index', { title: 'Интерактивные истории', games: games, counter: req.session.counter });
});

/* POST страница регистрации и входа. */
router.post('/logreg', function (req, res, next) {
  var username = req.body.username;
  var password = req.body.password;
  console.log(username);
  console.log(password);
  res.render('logreg', { title: 'Вход' });
});

/* GET страница регистрации и входа. */
router.get('/logreg', function (req, res, next) {
  res.render('logreg', { title: 'Вход' });
});

module.exports = router;
