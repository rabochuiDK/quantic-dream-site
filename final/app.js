// Главный файл итогового приложения Quantic Dream.
// Собран по пособию «Программирование: учебный проект на JavaScript» (главы 2–10).

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var session = require('express-session');
var MongoStore = require('connect-mongo');

// Подключение к MongoDB (глава 8).
require('./db');

var indexRouter = require('./routes/index');
var gamesRouter = require('./routes/games');
var usersRouter = require('./routes/users');

var app = express();

// --- Шаблонизатор с layout (глава 4.4) ---
app.engine('ejs', require('ejs-locals'));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// --- Сессия с хранением в MongoDB (глава 9) ---
app.use(session({
  secret: process.env.SESSION_SECRET || 'ThreeCats',
  cookie: { maxAge: 60 * 60 * 1000 },
  proxy: true,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/tc2024',
    collectionName: 'sessions',
    ttl: 60 * 60
  })
}));

// --- Счётчик посещений страниц (пункт 9.4) ---
app.use(function (req, res, next) {
  req.session.counter = (req.session.counter || 0) + 1;
  next();
});

// --- Глобальные переменные шаблонов (пункты 9.5 и 10.5) ---
app.use(require('./middlewares/createMenu.js'));
app.use(require('./middlewares/createUser.js'));

app.use('/', indexRouter);
app.use('/games', gamesRouter);
app.use('/users', usersRouter);

// --- 404 и обработка ошибок ---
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
