var express = require('express');
var router = express.Router();
var User = require('../models/user').User;
var Cat = require('../models/cat').Cat;

/* GET home page. */
router.get('/', async function (req, res, next) {
  var games = await Cat.find({}).sort({ year: 1 });
  res.render('index', { title: 'Интерактивные истории', games: games, counter: req.session.counter });
});

/* GET страница регистрации и входа. */
router.get('/logreg', function (req, res, next) {
  res.render('logreg', { title: 'Вход', error: null });
});

/* POST страница регистрации и входа. */
router.post('/logreg', async function (req, res, next) {
  var username = req.body.username;
  var password = req.body.password;
  console.log(username);
  console.log(password);
  var users = await User.find({ username: username });
  console.log(users);
  if (!users.length) {
    // Пользователя нет — создаём его и сразу авторизуем.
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
});

/* POST выход из системы. */
router.post('/logout', function (req, res, next) {
  req.session.destroy();
  res.locals.user = null;
  res.redirect('/');
});

module.exports = router;
