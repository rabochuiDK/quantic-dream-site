var express = require('express');
var router = express.Router();

var Game = require('../models/game').Game;
var User = require('../models/user').User;

/* Главная страница: разделы сайта, счётчик посещений, приветствие пользователя. */
router.get('/', async function (req, res, next) {
  try {
    var games = await Game.find({}).sort({ year: 1 });
    res.render('index', {
      title: 'Интерактивные истории',
      games: games,
      counter: req.session.counter
    });
  } catch (err) {
    next(err);
  }
});

/* Страница входа и регистрации. */
router.get('/logreg', function (req, res, next) {
  if (req.session.user_id) return res.redirect('/');
  res.render('logreg', { title: 'Вход', error: null });
});

/* Обработка формы: вход существующего пользователя или создание нового. */
router.post('/logreg', async function (req, res, next) {
  var username = (req.body.username || '').trim();
  var password = req.body.password || '';

  if (!username || !password) {
    return res.render('logreg', { title: 'Вход', error: 'Заполните имя и пароль' });
  }

  try {
    var users = await User.find({ username: username });

    if (!users.length) {
      var user = new User({ username: username, password: password });
      await user.save();
      req.session.user_id = user._id;
      return res.redirect('/');
    }

    var foundUser = users[0];
    if (foundUser.checkPassword(password)) {
      req.session.user_id = foundUser._id;
      return res.redirect('/');
    }

    res.render('logreg', { title: 'Вход', error: 'Пароль не верный' });
  } catch (err) {
    next(err);
  }
});

/* Выход из системы. */
router.post('/logout', function (req, res, next) {
  req.session.destroy(function () {
    res.locals.user = null;
    res.redirect('/');
  });
});

module.exports = router;
