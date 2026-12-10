// app.js — главный файл приложения.
// Версия 10.8 учебного пособия: Закрытие страниц для незалогиненного пользователя

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/tc2024');
var session = require("express-session");
var MongoStore = require("connect-mongo");

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var gamesRouter = require('./routes/games');

var app = express();

// Подключаем шаблонизатор с поддержкой layout (ejs-locals).
app.engine('ejs', require('ejs-locals'));
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Настройка сессии: до объявления роутеров, чтобы сессия существовала при обработке запросов.
app.use(session({
  secret: "ThreeCats",
  cookie: { maxAge: 60 * 1000 },
  proxy: true,
  resave: true,
  saveUninitialized: true,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/tc2024' })
}));

// Счётчик посещений страниц: значение живёт в сессии.
app.use(function (req, res, next) {
  req.session.counter = req.session.counter + 1 || 1;
  next();
});

// Глобальная переменная nav: меню строится по данным из базы (пункт 9.5).
app.use(require("./middlewares/createMenu.js"));
app.use(require("./middlewares/createUser.js"));
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/games', gamesRouter);

app.use(function (req, res, next) {
  next(createError(404));
});

app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error', { title: 'Ошибка', status: err.status || 500 });
});

module.exports = app;
