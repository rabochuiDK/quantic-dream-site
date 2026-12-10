"use strict";
/**
 * Сборщик версий учебного проекта.
 * Запуск: node builder/build.js
 * Каждая версия — самостоятельная папка в versions/, которую можно запустить.
 */

const fs = require("fs");
const path = require("path");
const lib = require("./lib");
const OV = require("./views-original");
const P = require("./pages");
const CARDS = require("./site-cards");
const { GAMES, MENU, dataModule } = require("./games-data");

const ROOT = lib.ROOT;
const OUT = lib.OUT;

/**
 * Копирует в папку версии всё оформление сайта Quantic Dream:
 * две таблицы стилей, скрипты и картинки (логотип, обложки, фото города).
 */
function assets(versionDir) {
  const theme = path.join(ROOT, "builder/theme/original");
  const maps = [
    ["stylesheets/templatemo-electric-xtra.css", "public/stylesheets/templatemo-electric-xtra.css"],
    ["stylesheets/cdpr.css", "public/stylesheets/cdpr.css"],
    ["stylesheets/qd-project.css", "public/stylesheets/qd-project.css"],
    ["javascripts/games.js", "public/javascripts/games.js"],
    ["javascripts/cdpr.js", "public/javascripts/cdpr.js"],
  ];
  for (const [from, to] of maps) {
    lib.copy(path.join(theme, from), path.join(versionDir, to));
  }
  for (const img of ["qd-logo.png", "qd-logo.svg", "hero-city.jpg",
    "detroit.jpg", "heavyrain.jpg", "beyond.jpg", "fahrenheit.jpg", "underwaves.jpg",
    "detroit.svg", "beyond.svg", "heavyrain.svg", "fahrenheit.svg", "underwaves.svg"]) {
    lib.copy(path.join(theme, "images", img), path.join(versionDir, "public/images", img));
  }
}

function gamesForViews() {
  return CARDS.forViews(arguments.length && arguments[0] ? arguments[0] : "/games/");
}

/* ------------------------- app.js по стадиям ------------------------- */

function appJs(v) {
  const L = [];
  const push = (s) => L.push(s);

  push("// app.js — главный файл приложения.");
  push("// Версия " + v.chapter + " учебного пособия: " + v.title);
  push("");

  if (v.stage === "plain") {
    push('var express = require("express")');
    push("var path = require('path');");
    push('var app = express()');
    push("");
    push("// Шаблонизатор не нужен: страница собирается строкой.");
    push('app.get("/", function (req, res) {');
    push('  res.send("<h1>Quantic Dream: интерактивные истории</h1><p>Серверная информация для браузера</p>")');
    push("})");
    push("");
    push("// Порт 3000, как в пособии; можно переопределить переменной окружения PORT.");
    push('var port = process.env.PORT || 3000;');
    push('app.listen(port, function () {');
    push('  console.log("Сервер работает и слушает порт: " + port);');
    push("})");
    push("");
    push("module.exports = app;");
    push("");
    return L.join("\n");
  }

  if (v.stage === "post-form") {
    push('var express = require("express")');
    push('var bodyParser = require("body-parser")');
    push("var path = require('path');");
    push("");
    push("var indexRouter = require('./routes/index');");
    push("");
    push("var app = express()");
    push("");
    push("// Шаблонизатор нужен, чтобы форма жила в отдельном файле views/form.ejs.");
    push("app.set('views', path.join(__dirname, 'views'));");
    push("app.set('view engine', 'ejs');");
    push("");
    push("app.use(bodyParser.json())");
    push("app.use(bodyParser.urlencoded({ extended: true }))");
    push("app.use(express.static(path.join(__dirname, 'public')));");
    push("");
    push("app.use('/', indexRouter);");
    push("");
    push("var port = process.env.PORT || 3000;");
    push("app.listen(port, function () {");
    push('  console.log("Сервер работает и слушает порт: " + port);');
    push("})");
    push("");
    push("module.exports = app;");
    push("");
    return L.join("\n");
  }

  if (v.stage === "scaffold" || v.stage === "scaffold-ejs" || v.stage === "routers" || v.stage === "layout" || v.stage === "template") {
    push("var createError = require('http-errors');");
    push("var express = require('express');");
    push("var path = require('path');");
    push("var cookieParser = require('cookie-parser');");
    push("var logger = require('morgan');");
    if (v.stage === "scaffold" || v.stage === "scaffold-ejs") {
      push('var debug = require("debug")("quantic-dream:server");');
    }
    push("");
    push("var indexRouter = require('./routes/index');");
    push("var usersRouter = require('./routes/users');");
    push("");
    push("var app = express();");
    push("");
    if (v.stage === "layout") {
      push("// Подключаем шаблонизатор с поддержкой layout (ejs-locals).");
      push("app.engine('ejs', require('ejs-locals'));");
    }
    push("// view engine setup");
    push("app.set('views', path.join(__dirname, 'views'));");
    push("app.set('view engine', 'ejs');");
    push("");
    push("app.use(logger('dev'));");
    push("app.use(express.json());");
    push("app.use(express.urlencoded({ extended: false }));");
    push("app.use(cookieParser());");
    push("app.use(express.static(path.join(__dirname, 'public')));");
    push("");
    if (v.stage === "scaffold" || v.stage === "scaffold-ejs") {
      push('debug("Проверка работы debug модуля");');
    }
    push("app.use('/', indexRouter);");
    push("app.use('/users', usersRouter);");
    push("");
    push("app.use(function (req, res, next) {");
    push("  next(createError(404));");
    push("});");
    push("");
    push("app.use(function (err, req, res, next) {");
    push("  res.locals.message = err.message;");
    push("  res.locals.error = req.app.get('env') === 'development' ? err : {};");
    push("  res.status(err.status || 500);");
    push("  res.render('error', { title: 'Ошибка', status: err.status || 500 });");
    push("});");
    push("");
    push("module.exports = app;");
    push("");
    return L.join("\n");
  }

  // Полный вариант приложения (4.2 и далее)
  push("var createError = require('http-errors');");
  push("var express = require('express');");
  push("var path = require('path');");
  push("var cookieParser = require('cookie-parser');");
  push("var logger = require('morgan');");
  if (v.mongoose) {
    push("var mongoose = require('mongoose');");
    push("mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/tc2024');");
  }
  if (v.session) {
    push('var session = require("express-session");');
    if (v.mongoStore) push('var MongoStore = require("connect-mongo");');
  }
  push("");
  push("var indexRouter = require('./routes/index');");
  push("var usersRouter = require('./routes/users');");
  if (v.gamesRouter) push("var gamesRouter = require('./routes/games');");
  push("");
  push("var app = express();");
  push("");
  if (v.layout) {
    push("// Подключаем шаблонизатор с поддержкой layout (ejs-locals).");
    push("app.engine('ejs', require('ejs-locals'));");
  }
  push("// view engine setup");
  push("app.set('views', path.join(__dirname, 'views'));");
  push("app.set('view engine', 'ejs');");
  push("");
  push("app.use(logger('dev'));");
  push("app.use(express.json());");
  push("app.use(express.urlencoded({ extended: false }));");
  push("app.use(cookieParser());");
  push("app.use(express.static(path.join(__dirname, 'public')));");
  push("");
  if (v.session) {
    push("// Настройка сессии: до объявления роутеров, чтобы сессия существовала при обработке запросов.");
    push("app.use(session({");
    push('  secret: "ThreeCats",');
    if (v.counter) push("  cookie: { maxAge: 60 * 1000 },");
    else push("  cookie: { maxAge: 60 * 1000 },");
    push("  proxy: true,");
    push("  resave: true,");
    push("  saveUninitialized: true," + (v.mongoStore ? "" : ""));
    if (v.mongoStore) {
      push("  store: MongoStore.create({ mongoUrl: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/tc2024' })");
    }
    push("}));");
    push("");
  }
  if (v.counter) {
    push("// Счётчик посещений страниц: значение живёт в сессии.");
    push("app.use(function (req, res, next) {");
    push("  req.session.counter = req.session.counter + 1 || 1;");
    push("  next();");
    push("});");
    push("");
  }
  if (v.menuMiddleware) {
    push("// Глобальная переменная nav: меню строится по данным из базы (пункт 9.5).");
    push('app.use(require("./middlewares/createMenu.js"));');
  }
  if (v.userMiddleware) {
    push('app.use(require("./middlewares/createUser.js"));');
  }
  push("app.use('/', indexRouter);");
  push("app.use('/users', usersRouter);");
  if (v.gamesRouter) push("app.use('/games', gamesRouter);");
  push("");
  push("app.use(function (req, res, next) {");
  push("  next(createError(404));");
  push("});");
  push("");
  push("app.use(function (err, req, res, next) {");
  push("  res.locals.message = err.message;");
  push("  res.locals.error = req.app.get('env') === 'development' ? err : {};");
  push("  res.status(err.status || 500);");
  push("  res.render('error', { title: 'Ошибка', status: err.status || 500 });");
  push("});");
  push("");
  push("module.exports = app;");
  push("");
  return L.join("\n");
}

/* ------------------------- routes ------------------------- */

function routesIndex(v) {
  const L = [];
  const push = (s) => L.push(s);
  push("var express = require('express');");
  push("var router = express.Router();");
  if (v.userModel) push("var User = require('../models/user').User;");
  if (v.gamesFromDb) push("var Cat = require('../models/cat').Cat;");
  push("");

  // Пункт 2.2: только форма и обработка POST
  if (v.stage === "post-form") {
    push("/* Форма для отправки данных на сервер */");
    push("router.get('/', function (req, res, next) {");
    push("  res.render('form', { title: 'Форма' });");
    push("});");
    push("");
    push('router.post("/submit_result", function (req, res) {');
    push("  console.log(req.body);");
    push("  var post_text = req.body.text");
    push('    ? "Вы отправили на сервер текст: " + req.body.text');
    push('    : "Вы отправили на сервер пустую строку";');
    push("  res.send(post_text);");
    push("});");
    push("");
    push("module.exports = router;");
    push("");
    return L.join("\n");
  }

  // главная
  if (v.stage === "scaffold" || v.stage === "scaffold-ejs") {
    push("/* GET home page. */");
    push("router.get('/', function (req, res, next) {");
    push("  res.render('index', { title: 'Quantic Dream' });");
    push("});");
  } else if (v.gamesFromDb) {
    push("/* GET home page. */");
    push("router.get('/', async function (req, res, next) {");
    push("  var games = await Cat.find({}).sort({ year: 1 });");
    if (v.stage === "cookie") {
      push("  // Пункт 9.2: записываем куку прямо в обработчике главной страницы.");
      push("  res.cookie('greeting', 'Hi!!!');");
    }
    if (v.counter) push("  res.render('index', { title: 'Интерактивные истории', games: games, counter: req.session.counter });");
    else push("  res.render('index', { title: 'Интерактивные истории', games: games });");
    push("});");
  } else if (v.stage === "app-db") {
    push("var GAMES = require('../data/games');");
    push("/* GET home page. */");
    push("router.get('/', function (req, res, next) {");
    push("  res.render('index', { title: 'Интерактивные истории', games: GAMES });");
    push("});");
  } else {
    push("var GAMES = require('../data/games');");
    push("/* GET home page. */");
    push("router.get('/', function (req, res, next) {");
    if (v.stage === "cookie") {
      push("  // Пункт 9.2: записываем куку прямо в обработчике главной страницы.");
      push("  res.cookie('greeting', 'Hi!!!');");
    }
    if (v.counter) {
      push("  res.render('index', { title: 'Интерактивные истории', games: GAMES, counter: req.session.counter });");
    } else {
      push("  res.render('index', { title: 'Интерактивные истории', games: GAMES });");
    }
    push("});");
  }

  // страницы игр по прямым адресам (4.2–8.1)
  if (v.directGameRoutes) {
    push("");
    push("/* Страницы игр по прямым адресам (в версии 8.4 этот код убирается в пользу /games/:nick). */");
    CARDS.GAMES.forEach((g) => {
      push("router.get('/" + g.slug + "', function (req, res, next) {");
      push("  res.render('game', {");
      push("    title: " + JSON.stringify(g.title) + ",");
      push("    picture: " + JSON.stringify(g.fallback) + ",");
      push("    desc: " + JSON.stringify(g.text));
      push("  });");
      push("});");
    });
  }

  // форма 2.2 обрабатывается отдельной ветвью выше

  // страница регистрации
  if (v.logreg) {
    push("");
    push("/* GET страница регистрации и входа. */");
    if (v.authError) {
      push("router.get('/logreg', function (req, res, next) {");
      push("  res.render('logreg', { title: 'Вход', error: null });");
      push("});");
    } else {
      push("router.get('/logreg', function (req, res, next) {");
      push("  res.render('logreg', { title: 'Вход' });");
      push("});");
    }
  }

  if (v.authLogic) {
    push("");
    push("/* POST страница регистрации и входа. */");
    push("router.post('/logreg', async function (req, res, next) {");
    push("  var username = req.body.username;");
    push("  var password = req.body.password;");
    push("  console.log(username);");
    push("  console.log(password);");
    push("  var users = await User.find({ username: username });");
    push("  console.log(users);");
    push("  if (!users.length) {");
    push("    // Пользователя нет — создаём его и сразу авторизуем.");
    push("    var user = new User({ username: username, password: password });");
    push("    await user.save();");
    push("    req.session.user_id = user._id;");
    push("    return res.redirect('/');");
    push("  }");
    push("  var foundUser = users[0];");
    push("  if (foundUser.checkPassword(password)) {");
    push("    req.session.user_id = foundUser._id;");
    push("    return res.redirect('/');");
    push("  }");
    if (v.authError) {
      push("  res.render('logreg', { title: 'Вход', error: 'Пароль не верный' });");
    } else {
      push("  res.render('logreg', { title: 'Вход' });");
    }
    push("});");
  } else if (v.authDebug) {
    push("");
    push("/* POST страница регистрации и входа: проверяем, что данные дошли до сервера. */");
    push("router.post('/logreg', function (req, res, next) {");
    push("  var username = req.body.username;");
    push("  var password = req.body.password;");
    push("  console.log(username);");
    push("  console.log(password);");
    push('  res.send("<h1>Данные получены</h1><p>Имя: " + username + "</p><p>Пароль: " + password + "</p>");');
    push("});");
  }

  if (v.logout) {
    push("");
    push("/* POST выход из системы. */");
    push("router.post('/logout', function (req, res, next) {");
    push("  req.session.destroy();");
    push("  res.locals.user = null;");
    push("  res.redirect('/');");
    push("});");
  }

  push("");
  push("module.exports = router;");
  push("");
  return L.join("\n");
}

function routesGames(v) {
  const L = [];
  const push = (s) => L.push(s);
  push("var express = require('express');");
  push("var router = express.Router();");
  if (v.gamesFromDb) push("var Cat = require('../models/cat').Cat;");
  if (v.checkAuth) push('var checkAuth = require("../middlewares/checkAuth.js");');
  push("");
  push("/* Новый маршрутизатор для адресов, начинающихся с games */");
  push("router.get('/', function (req, res, next) {");
  push("  res.redirect('/');");
  push("});");
  push("");
  push("/* Страница игры */");
  if (v.gamesFromDb) {
    push('router.get("/:nick", ' + (v.checkAuth ? "checkAuth, " : "") + "async function (req, res, next) {");
    push("  var cats = await Cat.find({ nick: req.params.nick });");
    push("  console.log(cats);");
    if (v.checkAuth) {
      push('  if (!cats.length) return next(new Error("Нет такой игры в каталоге Quantic Dream"));');
    } else {
      push('  if (!cats.length) return next(new Error("Нет такой игры в каталоге Quantic Dream"));');
    }
    push("  var cat = cats[0];");
    push("  res.render('game', {");
    push("    title: cat.title,");
    push("    picture: cat.avatar,");
    push("    desc: cat.desc,");
    push("    genre: cat.genre,");
    push("    year: cat.year,");
    push("    detail: cat.detail,");
    push("    facts: cat.facts");
    push("  });");
    push("});");
  } else {
    push('router.get("/:nick", function (req, res, next) {');
    push("  res.send(req.params.nick);");
    push("});");
  }
  push("");
  push("module.exports = router;");
  push("");
  return L.join("\n");
}

function usersRoute() {
  return `var express = require('express');
var router = express.Router();

/* GET users listing. */
router.get('/', function (req, res, next) {
  res.send('Ответ маршрутизатора /users');
});

module.exports = router;
`;
}

function createDB(v) {
  // Вспомогательная база для пунктов 6.1–7.3: итоговая база tc2024 остаётся нетронутой,
  // чтобы проверка версий не портила данные итогового сайта.
  if (v.stage === "connect-db") {
    return `const { MongoClient } = require('mongodb');

// Connection URL
const url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);

// Database Name
const dbName = 'tc2024demo';

async function main() {
  // Use connect method to connect to the server
  await client.connect();
  console.log('Connected successfully to server');
  const db = client.db(dbName);
  const collection = db.collection('games');
  await collection.deleteMany({});
  const insertResult = await collection.insertMany([{ a: 1 }, { a: 2 }, { a: 3 }]);
  console.log('Inserted documents =>', insertResult);

  return 'done.';
}

main()
  .then(console.log)
  .catch(console.error)
  .finally(() => client.close());
`;
  }
  if (v.stage === "data-module") {
    return `// Пункт 6.2: подключаем модуль данных и убеждаемся, что данные доступны.
var data = require("./data.js").data;

console.log(data);

// Соединение с базой на этом шаге ещё не настраиваем.
`;
  }
  // seed
  // Пишем в отдельную базу, чтобы проверка версий не затирала данные итогового сайта.
  return `const { MongoClient } = require('mongodb');
var data = require("./data.js").data;

// Connection URL
const url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);

// Database Name
const dbName = 'tc2024ch6';

async function main() {
  await client.connect();
  console.log('Connected successfully to server');
  const db = client.db(dbName);
  const collection = db.collection('games');

  // Посев данных приложения
  await collection.deleteMany({});
  const insertResult = await collection.insertMany(data);
  console.log('Inserted documents =>', insertResult.insertedCount);

  return 'done.';
}

main()
  .then(console.log)
  .catch(console.error)
  .finally(() => client.close());
`;
}

function dataJs() {
  const rows = CARDS.forDb();
  return "// Данные игр Quantic Dream для базы данных (пункты 6.2–6.3).\nvar data = " + JSON.stringify(rows, null, 2) + ";\n\nmodule.exports.data = data;\n";
}

function modelsCat() {
  return `var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var catSchema = new Schema({
  title: String,
  nick: {
    type: String,
    unique: true,
    required: true
  },
  avatar: String,
  world: String,
  genre: String,
  year: String,
  tagline: String,
  desc: String,
  detail: String,
  facts: [String],
  created: {
    type: Date,
    default: Date.now
  }
}, { collection: 'games' });

module.exports.Cat = mongoose.model("Cat", catSchema);
`;
}

function modelsUser(withCheck) {
  return `var mongoose = require('mongoose');
var crypto = require('crypto');
var Schema = mongoose.Schema;

var userSchema = new Schema({
  username: {
    type: String,
    unique: true,
    required: true
  },
  hashedPassword: {
    type: String,
    required: true
  },
  salt: {
    type: String,
    required: true
  },
  created: {
    type: Date,
    default: Date.now
  }
});

// Виртуальное поле password: не сохраняется в базе, а вычисляет salt и hashedPassword.
userSchema.virtual("password").set(function (password) {
  this._purePassword = password;
  this.salt = Math.random() + "";
  this.hashedPassword = this.encryptPassword(password);
}).get(function () {
  return this._purePassword;
});

userSchema.methods.encryptPassword = function (password) {
  return crypto.createHmac('sha1', this.salt).update(password).digest('hex');
};
${withCheck ? `
userSchema.methods.checkPassword = function (password) {
  return this.encryptPassword(password) === this.hashedPassword;
};
` : ""}
module.exports.User = mongoose.model("User", userSchema);
`;
}

function middlewareCreateMenu() {
  return `var Cat = require("../models/cat").Cat;

// Пункт 9.5: глобальная переменная nav для навигационного меню.
module.exports = async function (req, res, next) {
  res.locals.nav = [];

  try {
    var menu = await Cat.find({}, { _id: 0, title: 1, nick: 1 }).sort({ year: 1 });
    if (menu.length) {
      res.locals.nav = menu.map(function (item) {
        return { title: item.title, nick: item.nick, href: "/games/" + item.nick };
      });
    }
  } catch (e) {
    // Если база недоступна, меню останется пустым — страница не упадёт.
  }
  next();
};
`;
}

function middlewareCreateUser() {  return `var User = require("../models/user").User;

module.exports = async function (req, res, next) {
  res.locals.user = null;

  if (req.session && req.session.user_id) {
    var user = await User.findById(req.session.user_id);
    if (user) {
      res.locals.user = user;
    }
  }
  next();
};
`;
}

function middlewareCheckAuth() {
  return `module.exports = function (req, res, next) {
  if (!req.session.user_id) {
    res.redirect("/logreg");
  } else {
    next();
  }
};
`;
}

/* ------------------------- README ------------------------- */

function readme(v) {
  const isScript = ["js-exec", "connect-db", "data-module", "seed", "mongoose-orm", "mongoose-schema", "mongoose-model"].includes(v.stage) || v.stage.startsWith("mongo-");
  const entry = v.stage === "js-exec" ? "node file.js"
    : v.stage.startsWith("mongo-") ? "node run.mjs"
    : v.stage.startsWith("mongoose") ? "node testMongoose.js"
    : v.stage === "data-module" ? "node createDB.js"
    : v.needsDb && (v.stage === "connect-db" || v.stage === "seed") ? "node createDB.js"
    : "npm start";

  const run = isScript
    ? `\`\`\`bash
cd versions/${v.slug}
${entry}
\`\`\``
    : `\`\`\`bash
cd versions/${v.slug}
${v.needsDb ? "$env:PORT=3000; " : ""}npm start
\`\`\``;

  return `# Версия ${v.chapter}. ${v.title}

Учебный проект «Quantic Dream — интерактивные истории» по пособию
**«Программирование: учебный проект на JavaScript»** (Ю. П. Москалева, Симферополь, 2024).

Эта папка — отдельная версия сайта, соответствующая пункту **${v.chapter}** пособия.
Она запускается сама по себе и не зависит от соседних версий.

## Что делает этот пункт

${v.summary}

## Как запустить

Первый раз в корне репозитория выполните \`npm install\` — все версии используют общие зависимости.

${v.needsDb ? `MongoDB устанавливать не нужно: она лежит в \`tools/\` в корне репозитория.

\`\`\`bash
node ../tools/db-start.js      # запустить портативную MongoDB
\`\`\`

${v.needsSeed ? `\`\`\`bash
node createDB.js               # посев данных в базу tc2024
\`\`\`
` : ""}` : ""}
${run}

${!isScript ? `Сервер поднимется на http://localhost:3000. Если порт занят, задайте свой:
PowerShell — \`$env:PORT=3001; npm start\`, bash — \`PORT=3001 npm start\`.
` : ""}
## Файлы версии

${v.files.map((f) => "- `" + f + "`").join("\n")}

## Что проверить

${v.check.map((c) => "- " + c).join("\n")}

## Снимок без запуска

${["2.5", "3.1", "3.2", "3.3", "3.4", "6.1", "6.2", "6.3", "7.1", "7.2", "7.3"].includes(v.chapter)
    ? "Это консольный пункт: результат — вывод команды в терминале, страниц у него нет."
    : "Откройте `preview/index.html` — это сохранённые страницы этой версии. Сервер для просмотра не нужен."}
`;
}

/* ------------------------- Версии ------------------------- */

const VERSIONS = [
  {
    chapter: "2.1", slug: "2.1-prosteyshiy-server", title: "Простейший сервер на Express",
    stage: "plain", summary: "Шесть строк кода: подключаем Express, создаём приложение, обрабатываем маршрут «/» и слушаем порт 3000.",
    files: ["app.js", "package.json", "bin/www"],
    check: ["`node app.js` → в консоли «Сервер работает и слушает порт: 3000»", "http://localhost:3000/ отдаёт текст с сервера"],
  },
  {
    chapter: "2.2", slug: "2.2-obrabotka-post-zaprosov", title: "Обработка POST-запросов",
    stage: "post-form", summary: "Форма на главной странице, маршрут `/submit_result`, модуль body-parser и извлечение введённого текста из `req.body`.",
    files: ["app.js", "routes/index.js", "views/form.ejs", "bin/www"],
    check: ["Откройте http://localhost:3000/, введите текст и отправьте форму", "В консоли появится `{ text: '...' }`, в браузере — ответ с текстом"],
  },
  {
    chapter: "2.3", slug: "2.3-startovyy-proekt-express", title: "Стартовый проект Express",
    stage: "scaffold", summary: "Скелет приложения от express-generator: папки routes, views, public, bin, подключённые morgan, cookie-parser и http-errors.",
    files: ["app.js", "routes/index.js", "routes/users.js", "views/index.ejs", "views/error.ejs", "bin/www"],
    check: ["`npm start` → http://localhost:3000/ отдаёт главную страницу", "http://localhost:3000/users отдаёт ответ маршрутизатора users"],
  },
  {
    chapter: "2.4", slug: "2.4-analiz-koda", title: "Анализ кода стартового проекта",
    stage: "scaffold-ejs", summary: "Разбираем `app.get('env')`, debug-модуль и экранированный (`<%= %>`) / неэкранированный (`<%- %>`) вывод EJS.",
    files: ["app.js", "routes/index.js", "views/index.ejs", "bin/www"],
    check: ["`$env:DEBUG='quantic-dream:*'; npm start` — видно отладочные сообщения", "На странице видно, как `<%= %>` экранирует HTML, а `<%- %>` — нет"],
  },
  {
    chapter: "2.5", slug: "2.5-vypolnenie-koda-javascript", title: "Выполнение кода JavaScript",
    stage: "js-exec", summary: "Два способа выполнить JavaScript: в браузере (file.html + file.js) и в Node.js (`node file.js`).",
    files: ["file.html", "file.js", "console.md"],
    check: ["Откройте `file.html` в браузере и вкладку Console", "`node file.js` печатает тот же результат в консоли"],
  },
  {
    chapter: "3.1", slug: "3.1-konsol-mongo", title: "Консоль MongoDB",
    stage: "mongo-console", summary: "Запуск mongod и mongosh, команды `show dbs`, `use`, `insert`, `dropDatabase`; создаём базу learn и коллекцию games с 12 документами.",
    needsDb: true, files: ["1-console.mongosh", "run.mjs"], check: ["`node run.mjs` подключается к MongoDB и печатает список баз", "Коллекция games наполняется 12 документами"],
  },
  {
    chapter: "3.2", slug: "3.2-komanda-find", title: "Команда FIND",
    stage: "mongo-find", summary: "Условия «и», `$or`, `$nor`, `$lt`, `$lte`, `$gt`, `$gte`, `$ne`, `$exists` — 10 упражнений на коллекции games.",
    needsDb: true, files: ["2-find.mongosh", "run.mjs"], check: ["`node run.mjs` печатает результаты всех 10 запросов", "Запросы возвращают ожидаемое число документов"],
  },
  {
    chapter: "3.3", slug: "3.3-komanda-update", title: "Команда UPDATE",
    stage: "mongo-update", summary: "Условия `$set`, `$inc`, `$push`, `$pull`, `$mul` — 7 упражнений на изменение документов.",
    needsDb: true, files: ["3-update.mongosh", "run.mjs"], check: ["`node run.mjs` меняет вес, список loves и добавляет поле vaccinated", "После запуска видно новые значения полей"],
  },
  {
    chapter: "3.4", slug: "3.4-uprazhneniya", title: "Упражнения для закрепления синтаксиса",
    stage: "mongo-exercises", summary: "11 запросов с ошибками и их исправления: кавычки, фигурные скобки, операторы `$gt`, `$gte`, `$pull`.",
    needsDb: true, files: ["4-exercises.mongosh", "run.mjs"], check: ["`node run.mjs` проверяет исправленные запросы на базе", "Все 11 запросов выполняются без ошибок"],
  },
  {
    chapter: "4.1", slug: "4.1-startovyy-proekt-ejs", title: "Стартовый проект с шаблонизатором EJS",
    stage: "scaffold-ejs", summary: "`express –e` создаёт проект с EJS: папки views/public/routes, .gitignore и первый запуск.",
    files: ["app.js", "routes/index.js", "views/index.ejs", ".gitignore", "bin/www"],
    check: ["http://localhost:3000/ отдаёт страницу приветствия", "В проекте есть .gitignore без node_modules"],
  },
  {
    chapter: "4.2", slug: "4.2-marshrutizator", title: "Маршрутизатор",
    stage: "routers", summary: "Свои маршруты в routes/index.js: страницы игр по адресам /detroit, /heavyr, /waves и т. д.",
    files: ["routes/index.js", "app.js"], directGameRoutes: true,
    check: ["http://localhost:3000/detroit открывает страницу игры", "Каждая игра каталога открывается по своему адресу"],
  },
  {
    chapter: "4.3", slug: "4.3-sozdanie-shablona", title: "Создание шаблона",
    stage: "template", summary: "Один шаблон views/game.ejs на все страницы игр: в него передаются title, picture и desc.",
    files: ["views/game.ejs", "routes/index.js"], directGameRoutes: true,
    check: ["Все страницы игр выводятся через один шаблон", "Название и картинка подставляются из routes/index.js"],
  },
  {
    chapter: "4.4", slug: "4.4-ejs-locals", title: "Установка и подключение ejs-locals",
    stage: "layout", summary: "Layout views/layout/page.ejs с шапкой и подвалом; общий каркас через `<% layout('./layout/page.ejs') %>`.",
    files: ["views/layout/page.ejs", "views/index.ejs", "views/game.ejs", "views/error.ejs", "app.js"], directGameRoutes: true,
    check: ["Шапка и подвал видны на всех страницах", "Ошибка 404 отображается внутри layout"],
  },
  {
    chapter: "5.1", slug: "5.1-podklyuchenie-bootstrap", title: "Подключение Bootstrap",
    stage: "bootstrap", summary: "Bootstrap 5 через CDN в layout: сетка, кнопка btn-danger как проверка подключения.",
    files: ["views/layout/page.ejs", "public/stylesheets/qd.css"], directGameRoutes: true,
    check: ["Кнопки и сетка оформлены стилями Bootstrap", "На странице игр видна кнопка-проверка"],
  },
  {
    chapter: "5.2", slug: "5.2-navigacionnoe-menyu", title: "Навигационное меню",
    stage: "navmenu", summary: "Навигационное меню Bootstrap в шапке: ссылки на главную и на страницы игр.",
    files: ["views/layout/page.ejs"], directGameRoutes: true,
    check: ["Меню видно на каждой странице", "Ссылки меню открывают страницы игр"],
  },
  {
    chapter: "6.1", slug: "6.1-podklyuchenie-bazy", title: "Подключение базы данных",
    stage: "connect-db", summary: "Модуль mongodb, файл createDB.js: подключение к MongoDB и запись тестовых документов.",
    needsDb: true, files: ["createDB.js", "package.json"], check: ["`node createDB.js` печатает «Connected successfully to server»", "В mongosh видна база tc2024"],
  },
  {
    chapter: "6.2", slug: "6.2-modul-dannyh", title: "Создание модуля данных",
    stage: "data-module", summary: "Отдельный модуль data.js с массивом игр и его подключение через `require(\"./data.js\").data`.",
    files: ["data.js", "createDB.js"], check: ["`node createDB.js` печатает массив данных", "Данные доступны в createDB.js"],
  },
  {
    chapter: "6.3", slug: "6.3-posev-dannyh", title: "Посев данных приложения",
    stage: "seed", summary: "createDB.js пишет данные в коллекцию games базы tc2024 командой insertMany.",
    needsDb: true, needsSeed: true, files: ["createDB.js", "data.js"], check: ["`node createDB.js` вставляет 5 документов", "`db.games.find()` в mongosh показывает игры"],
  },
  {
    chapter: "7.1", slug: "7.1-orm", title: "ORM Mongoose",
    stage: "mongoose-orm", summary: "Модуль mongoose, файл testMongoose.js: подключение, модель User, сохранение документа.",
    needsDb: true, files: ["testMongoose.js", "package.json"], check: ["`node testMongoose.js` печатает «Мяу»", "В базе появляется документ"],
  },
  {
    chapter: "7.2", slug: "7.2-sozdanie-shemy", title: "Создание схемы",
    stage: "mongoose-schema", summary: "Схема mongoose и метод схемы: структурируем код и добавляем собственный метод.",
    needsDb: true, files: ["testMongoose.js"], check: ["`node testMongoose.js` печатает «Пушок сказал мяу»", "Метод схемы работает"],
  },
  {
    chapter: "7.3", slug: "7.3-modeli-dannyh", title: "Создание модели данных приложения",
    stage: "mongoose-model", summary: "Папка models и модель Cat со схемой игры: валидация обязательного поля nick.",
    needsDb: true, files: ["models/cat.js", "testMongoose.js"], check: ["Валидатор требует поле nick", "С заполненным nick документ сохраняется"],
  },
  {
    chapter: "8.1", slug: "8.1-podklyuchenie-bd", title: "Подключение базы данных в приложении",
    stage: "app-db", summary: "`mongoose.connect('mongodb://localhost/tc2024')` в app.js: приложение и база связаны.",
    needsDb: true, needsSeed: true, files: ["app.js", "package.json"], check: ["Приложение запускается и страницы работают без изменений", "Подключение к базе не мешает навигации"],
  },
  {
    chapter: "8.2", slug: "8.2-parametr-v-adrese", title: "Обработка параметра в адресе",
    stage: "route-param", summary: "Роутер routes/games.js с параметром `/:nick`: один обработчик на все игры, `req.params.nick`.",
    needsDb: true, needsSeed: true, files: ["routes/games.js", "app.js"], check: ["`/games/detroit` печатает nick из адреса", "Роутер подключён в app.js"],
  },
  {
    chapter: "8.3", slug: "8.3-izvlechenie-dannyh", title: "Извлечение данных из базы",
    stage: "db-read", summary: "В роутере игры запрос `Cat.find({ nick: req.params.nick })` и рендер шаблона данными из базы.",
    needsDb: true, needsSeed: true, files: ["routes/games.js", "models/cat.js", "views/game.ejs"], check: ["Страница игры заполняется из базы", "Несуществующий nick отдаёт ошибку"],
  },
  {
    chapter: "8.4", slug: "8.4-pereklyuchenie-adresov", title: "Переключение адресов и чистка кода",
    stage: "cleanup", summary: "Ссылки меню ведут на /games/:nick, прямые маршруты /detroit удалены из routes/index.js.",
    needsDb: true, needsSeed: true, files: ["routes/index.js", "views/layout/page.ejs"], check: ["Меню ведёт на /games/:nick", "В routes/index.js не осталось прямых маршрутов игр"],
  },
  {
    chapter: "9.1", slug: "9.1-express-session", title: "Установка express-session и настройка cookie",
    stage: "session", summary: "Модуль express-session: настройки secret, maxAge, proxy, resave, saveUninitialized; в браузере появляется connect.sid.",
    needsDb: true, files: ["app.js", "package.json"], needsSeed: true, check: ["В Application → Cookies есть connect.sid", "Куки живут 1 минуту"],
  },
  {
    chapter: "9.2", slug: "9.2-zapis-v-cookie", title: "Команда записи в cookie",
    stage: "cookie", summary: "`res.cookie('greeting', 'Hi!!!')` в обработчике главной страницы и просмотр куки в браузере.",
    needsDb: true, needsSeed: true, files: ["routes/index.js"], check: ["В Cookies появляется greeting=Hi!!!", "Куки видны в консоли браузера"],
  },
  {
    chapter: "9.3", slug: "9.3-session-v-mongodb", title: "Сохранение session в MongoDB",
    stage: "session-store", summary: "Модуль connect-mongo: сессии сохраняются в коллекцию sessions базы tc2024.",
    needsDb: true, needsSeed: true, files: ["app.js", "package.json"], check: ["В базе появляется коллекция sessions", "Сессия переживает перезапуск сервера"],
  },
  {
    chapter: "9.4", slug: "9.4-schetchik", title: "Счётчик посещения страниц",
    stage: "counter", summary: "Посредник с `req.session.counter` и вывод счётчика на главной странице.",
    needsDb: true, needsSeed: true, files: ["app.js", "views/index.ejs"], check: ["Счётчик увеличивается при переходах", "Через минуту начинается заново с 1"],
  },
  {
    chapter: "9.5", slug: "9.5-globalnaya-peremennaya", title: "Глобальная переменная для навигации",
    stage: "global-nav", summary: "middlewares/createMenu.js формирует `res.locals.nav` — меню из базы данных доступно в любом шаблоне.",
    needsDb: true, needsSeed: true, files: ["middlewares/createMenu.js", "views/layout/page.ejs"], check: ["Меню строится по данным из базы", "Добавленная игра появляется в меню"],
  },
  {
    chapter: "10.1", slug: "10.1-stranica-registracii", title: "Создание страницы регистрации",
    stage: "logreg-page", summary: "Маршрут /logreg, шаблон views/logreg.ejs с формой Bootstrap и ссылка «Войти» в навигации.",
    needsDb: true, needsSeed: true, files: ["routes/index.js", "views/logreg.ejs"], check: ["Ссылка «Войти» открывает форму", "Форма свёрстана классами Bootstrap"],
  },
  {
    chapter: "10.2", slug: "10.2-model-user", title: "Создание модели User",
    stage: "user-model", summary: "Модель User: username, hashedPassword, salt, виртуальное поле password и метод encryptPassword; проверка через checkUser.js.",
    needsDb: true, needsSeed: true, files: ["models/user.js", "checkUser.js"], check: ["`node checkUser.js` создаёт пользователя", "В документе нет открытого пароля"],
  },
  {
    chapter: "10.3", slug: "10.3-dannye-na-server", title: "Подготовка данных для передачи на сервер",
    stage: "auth-data", summary: "Атрибуты формы action, method, name; обработчик post /logreg печатает имя и пароль.",
    needsDb: true, needsSeed: true, files: ["views/logreg.ejs", "routes/index.js"], check: ["Нажатие «Войти» печатает имя и пароль в консоли", "Данные приходят в req.body"],
  },
  {
    chapter: "10.4", slug: "10.4-logika-polzovatelya", title: "Логика пользователя",
    stage: "auth-logic", summary: "Поиск пользователя, создание нового, проверка пароля методом checkPassword и редирект на главную.",
    needsDb: true, needsSeed: true, files: ["routes/index.js", "models/user.js"], check: ["Новый пользователь создаётся и логинится", "Неверный пароль возвращает форму"],
  },
  {
    chapter: "10.5", slug: "10.5-globalnaya-peremennaya-user", title: "Глобальная переменная user",
    stage: "global-user", summary: "middlewares/createUser.js: пользователь из сессии доступен в шаблонах как `user`.",
    needsDb: true, needsSeed: true, files: ["middlewares/createUser.js", "views/index.ejs"], check: ["На главной видно приветствие с именем", "Для гостя — предложение войти"],
  },
  {
    chapter: "10.6", slug: "10.6-oshibka-autentifikacii", title: "Обработка ошибки аутентификации",
    stage: "auth-error", summary: "Переменная error в шаблоне формы и сообщение «Пароль не верный» стилями alert-danger.",
    needsDb: true, needsSeed: true, files: ["views/logreg.ejs", "routes/index.js"], check: ["Неверный пароль показывает сообщение", "Сообщение выводится только при ошибке"],
  },
  {
    chapter: "10.7", slug: "10.7-logout", title: "Функциональность logout",
    stage: "logout", summary: "Кнопка «Выйти» в навигации и post-роутер /logout с `req.session.destroy()`.",
    needsDb: true, needsSeed: true, files: ["views/layout/page.ejs", "routes/index.js"], check: ["«Выйти» завершает сессию", "После выхода страницы игр закрыты"],
  },
  {
    chapter: "10.8", slug: "10.8-zakrytie-stranic", title: "Закрытие страниц для незалогиненного пользователя",
    stage: "check-auth", summary: "middlewares/checkAuth.js и подключение посредника вторым аргументом в роутер игр.",
    needsDb: true, needsSeed: true, files: ["middlewares/checkAuth.js", "routes/games.js"], check: ["Гость редиректится на /logreg", "После входа страница игры открывается"],
  },
];

function flags(v) {
  const s = v.stage;
  const noLayout = ["plain", "post-form", "scaffold", "scaffold-ejs", "js-exec", "routers", "template"].includes(s) || s.startsWith("mongo-");
  const laterThan81 = ["session", "cookie", "session-store", "counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"];
  return {
    layout: !noLayout,

    session: ["session", "cookie", "session-store", "counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    mongoStore: ["session-store", "counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    counter: ["counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    mongoose: ["app-db", "route-param", "db-read", "cleanup", "session", "cookie", "session-store", "counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    gamesRouter: ["route-param", "db-read", "cleanup", "session", "cookie", "session-store", "counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    gamesFromDb: ["db-read", "cleanup", "session", "cookie", "session-store", "counter", "global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    directGameRoutes: ["routers", "template", "layout", "bootstrap", "navmenu", "app-db"].includes(s),
    menuMiddleware: ["global-nav", "logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    userMiddleware: ["global-user", "auth-error", "logout", "check-auth"].includes(s),
    logreg: ["logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    userModel: ["auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    authDebug: s === "auth-data",
    authLogic: ["auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s),
    authError: ["auth-error", "logout", "check-auth"].includes(s),
    logout: ["logout", "check-auth"].includes(s),
    checkAuth: s === "check-auth",
  };
}

const PORTS = {};
let nextPort = 3100;

/** Пересобирает папку версии, но сохраняет снимок страниц (preview), если он уже есть. */
function removeVersionDir(dir) {
  const preview = path.join(dir, "preview");
  const keep = fs.existsSync(preview);
  let saved = null;
  if (keep) {
    saved = fs.mkdtempSync(path.join(require("os").tmpdir(), "qd-preview-"));
    fs.cpSync(preview, path.join(saved, "preview"), { recursive: true });
  }
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  if (saved) {
    fs.cpSync(path.join(saved, "preview"), path.join(dir, "preview"), { recursive: true });
    fs.rmSync(saved, { recursive: true, force: true });
  }
}

function buildVersion(v) {
  const dir = path.join(OUT, v.slug);
  removeVersionDir(dir);
  fs.mkdirSync(dir, { recursive: true });
  const f = flags(v);
  Object.assign(v, f);
  v.port = PORTS[v.slug] || (PORTS[v.slug] = nextPort++);

  if (v.stage === "js-exec") {
    buildJsExec(dir);
    writeReadme(dir, v);
    return;
  }
  if (v.stage.startsWith("mongo-")) {
    buildMongoVersion(dir, v);
    writeReadme(dir, v);
    return;
  }
  if (DB_SCRIPT_STAGES.includes(v.stage)) {
    buildDbScript(dir, v);
    writeReadme(dir, v);
    return;
  }

  assets(dir);

  // app.js / bin/www / package.json
  if (v.stage !== "js-exec" && v.stage !== "post-form" && !v.stage.startsWith("mongo-")) {
    lib.write(path.join(dir, "bin/www"), lib.BIN_WWW);
  }

  if (v.stage === "plain" || v.stage === "post-form") {
    lib.write(path.join(dir, "app.js"), appJs(v));
    lib.write(path.join(dir, "package.json"), lib.packageJson(
      v.slug,
      "Quantic Dream — " + v.title,
      v.stage === "post-form"
        ? lib.deps({ "body-parser": "^1.20.3", ejs: "^3.1.10", express: "^4.21.2" })
        : { express: "^4.21.2" }
    ));
  } else {
    lib.write(path.join(dir, "app.js"), appJs(v));
    lib.write(path.join(dir, "bin/www"), lib.BIN_WWW);
    lib.write(path.join(dir, "package.json"), lib.packageJson(
      v.slug,
      "Quantic Dream — " + v.title,
      lib.deps(
        Object.assign(
          { "ejs-locals": "^1.0.2" },
          f.session ? { "express-session": "^1.18.1" } : {},
          f.mongoStore ? { "connect-mongo": "^5.1.0" } : {},
          f.mongoose ? { mongoose: "^8.9.2" } : {},
          v.needsDb ? { mongodb: "^6.12.0" } : {}
        )
      )
    ));
    lib.write(path.join(dir, ".gitignore"), "node_modules\nnpm-debug.log\n.env\n.DS_Store\n");
  }

  // routes
  if (v.stage !== "plain") {
    lib.write(path.join(dir, "routes/index.js"), routesIndex(v));
    lib.write(path.join(dir, "routes/users.js"), usersRoute());
    if (f.gamesRouter) lib.write(path.join(dir, "routes/games.js"), routesGames(v));
  }

  // models / middlewares / data
  if (f.gamesFromDb) {
    lib.write(path.join(dir, "models/cat.js"), modelsCat());
  }
  if (f.userModel) {
    lib.write(path.join(dir, "models/user.js"), modelsUser(f.authLogic));
  }
  if (f.userMiddleware) {
    lib.write(path.join(dir, "middlewares/createUser.js"), middlewareCreateUser());
  }
  if (f.menuMiddleware) {
    lib.write(path.join(dir, "middlewares/createMenu.js"), middlewareCreateMenu());
  }
  if (f.checkAuth) {
    lib.write(path.join(dir, "middlewares/checkAuth.js"), middlewareCheckAuth());
  }
  if (v.needsDb) {
    lib.write(path.join(dir, "data.js"), dataJs());
    lib.write(path.join(dir, "createDB.js"), createDB(v));
  }

  if (v.stage.startsWith("mongoose")) {
    writeMongooseScript(dir, v);
  }

  // Каталог игр для шаблонов и навигации.
  if (v.stage !== "plain" && v.stage !== "post-form") {
    const linkBase = v.directGameRoutes ? "/" : "/games/";
    lib.write(path.join(dir, "data/games.js"),
      "// Каталог игр Quantic Dream: из него строятся карточки, страницы и навигация.\n" +
      "module.exports = " + JSON.stringify(gamesForViews(linkBase), null, 2) + ";\n");
  }

  // views
  writeViews(dir, v, f);

  writeReadme(dir, v);
}

function writeViews(dir, v, f) {
  const s = v.stage;
  if (s === "post-form") {
    lib.write(path.join(dir, "views/form.ejs"), `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Форма</title>
  <link rel="stylesheet" href="/stylesheets/templatemo-electric-xtra.css">
  <link rel="stylesheet" href="/stylesheets/cdpr.css">
  <link rel="stylesheet" href="/stylesheets/qd-project.css">
</head>
<body>
  <div class="grid-bg" aria-hidden="true"></div>
  <section class="section" style="padding-top:80px">
    <div class="section-head">
      <div>
        <p class="eyebrow">ПУНКТ 2.2 · POST-ЗАПРОС</p>
        <h2>Форма для отправки <em>данных.</em></h2>
      </div>
      <p>Введите текст и нажмите кнопку — сервер вернёт то, что получил.</p>
    </div>
    <div class="auth-panel">
      <form class="auth-form" action="/submit_result" method="post">
        <div class="auth-field">
          <label for="text">Текст</label>
          <textarea id="text" name="text" rows="6" placeholder="Введите текст и нажмите кнопку"></textarea>
        </div>
        <button class="cta-button cta-primary" type="submit">Отправить данные на сервер <span>↗</span></button>
      </form>
    </div>
  </section>
</body>
</html>
`);
    return;
  }

  if (s === "scaffold" || s === "scaffold-ejs") {
    lib.write(path.join(dir, "views/index.ejs"), `<!DOCTYPE html>
<html>
  <head>
    <title><%= title %></title>
    <link rel="stylesheet" href="/stylesheets/templatemo-electric-xtra.css">
    <link rel="stylesheet" href="/stylesheets/cdpr.css">
    <link rel="stylesheet" href="/stylesheets/qd-project.css">
  </head>
  <body>
    <div class="grid-bg" aria-hidden="true"></div>
    <section class="section" style="padding-top:80px">
      <div class="section-head">
        <div>
          <p class="eyebrow">СТАРТОВЫЙ ПРОЕКТ EXPRESS</p>
          <h2><%= title %></h2>
        </div>
        <p>Шаблон EJS и сравнение экранированного и неэкранированного вывода.</p>
      </div>
      <p style="color:#aeb6c3">Экранированный вывод: &lt;%= title %&gt; → <span class="code-chip"><%= "<h1>Express</h1>" %></span></p>
      <p style="color:#aeb6c3">Неэкранированный вывод: &lt;%- title %&gt; → <%- "<h1>Express</h1>" %></p>
    </section>
  </body>
</html>
`);
    lib.write(path.join(dir, "views/error.ejs"), `<h1><%= message %></h1>
<h2><%= error.status %></h2>
<pre><%= error.stack %></pre>
`);
    return;
  }

  if (s === "layout" || s === "bootstrap" || s === "navmenu" || s === "template" || s === "routers") {
    const withLayout = s !== "routers" && s !== "template";
    const o = {
      navFromDb: false,
      account: withLayout ? P.accountBlock("login") : "",
    };
    const body = P.indexEjs({});
    if (withLayout) {
      lib.write(path.join(dir, "views/layout/page.ejs"), OV.layoutPage(o));
      lib.write(path.join(dir, "views/index.ejs"), body);
      lib.write(path.join(dir, "views/game.ejs"), OV.gamePage());
      lib.write(path.join(dir, "views/error.ejs"), OV.errorPage());
    } else {
      // Пункты 4.2–4.3: layout ещё не подключён, страница — один файл.
      // Поэтому убираем строку подключения layout из содержимого.
      const strip = (html) => html.replace(/^<% layout\([^%]*\) %>\n?/, "");
      lib.write(path.join(dir, "views/index.ejs"), OV.fullPage(o, strip(body)));
      lib.write(path.join(dir, "views/game.ejs"), OV.fullPage(o, strip(OV.gamePage())));
      lib.write(path.join(dir, "views/error.ejs"), OV.fullPage(o, strip(OV.errorPage())));
    }
    return;
  }

  // Полный сайт (8.1+): страницы в оформлении сайта, внутрь добавляются учебные блоки.
  const navFromDb = s === "global-nav" || s === "logreg-page" || s === "user-model" || s === "auth-data" ||
    s === "auth-logic" || s === "global-user" || s === "auth-error" || s === "logout" || s === "check-auth";
  const accountKind = f.userMiddleware ? "user" : "login";

  lib.write(path.join(dir, "views/layout/page.ejs"), OV.layoutPage({
    navFromDb: navFromDb,
    account: P.accountBlock(accountKind),
  }));
  lib.write(path.join(dir, "views/index.ejs"), P.indexEjs({
    userBlock: f.userMiddleware ? OV.userBlock() : "",
    counterBlock: f.counter ? OV.counterBlock() : "",
  }));
  lib.write(path.join(dir, "views/game.ejs"), OV.gamePage());
  lib.write(path.join(dir, "views/error.ejs"), OV.errorPage());
  if (f.logreg) lib.write(path.join(dir, "views/logreg.ejs"), OV.logregPage({ error: f.authError }));
}

/* Пункты 7.1–7.3: скрипты mongoose, которые запускаются отдельно (node testMongoose.js). */
function writeMongooseScript(dir, v) {
  const s = v.stage;
  if (s === "mongoose-orm" || s === "mongoose-schema") {
    lib.write(path.join(dir, "testMongoose.js"), `const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/testMongoose2024');

var schema = mongoose.Schema({ name: String });

schema.methods.meow = function () {
  console.log(this.name + " сказал мяу");
};

const Cat = mongoose.model('Cat', schema);

const kitty = new Cat({ name: 'Пушок' });
kitty.save().then(() => kitty.meow()).then(() => mongoose.disconnect());
`);
    return;
  }
  // 7.3 — модель в папке models
  lib.write(path.join(dir, "models/cat.js"), modelsCat());
  lib.write(path.join(dir, "testMongoose.js"), `const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/testMongoose2024');

var Cat = require('./models/cat').Cat;

(async function () {
  // Чтобы файл можно было запускать повторно, чистим тестовую коллекцию.
  await Cat.deleteMany({});

  // Проверка валидатора: у модели обязательное поле nick.
  try {
    await new Cat({ title: "Detroit: Become Human" }).save();
    console.log("Сохранилось без nick — валидатор не сработал");
  } catch (err) {
    console.log("Сработал валидатор:", err.message);
  }

  var cat = new Cat({
    title: "Detroit: Become Human",
    nick: "detroit",
    avatar: "/images/detroit.svg",
    desc: "Детройт 2038 года: андроиды обретают волю."
  });
  await cat.save();
  console.log("Сохранено:", cat.title, "/", cat.nick);

  const all = await Cat.find({}, { _id: 0, __v: 0 });
  console.log("В коллекции games:", JSON.stringify(all));
  await mongoose.disconnect();
})();
`);
}

/* Пункты 6.1–7.3: версии-скрипты, которые по пособию запускаются командой node. */
const DB_SCRIPT_STAGES = ["connect-db", "data-module", "seed", "mongoose-orm", "mongoose-schema", "mongoose-model"];

function buildDbScript(dir, v) {
  assets(dir);
  lib.write(path.join(dir, "data.js"), dataJs());
  lib.write(path.join(dir, "createDB.js"), createDB(v));
  if (v.stage.startsWith("mongoose")) writeMongooseScript(dir, v);
  lib.write(path.join(dir, "package.json"), JSON.stringify({
    name: "quantic-dream-" + v.slug,
    version: "1.0.0",
    private: true,
    description: "Quantic Dream — " + v.title,
    scripts: {
      start: v.stage.startsWith("mongoose") ? "node testMongoose.js" : "node createDB.js"
    },
    dependencies: v.stage.startsWith("mongoose")
      ? { mongoose: "^8.9.2", mongodb: "^6.12.0" }
      : { mongodb: "^6.12.0" }
  }, null, 2) + "\n");
  lib.write(path.join(dir, ".gitignore"), "node_modules\nnpm-debug.log\n.env\n");
}

function buildJsExec(dir) {  lib.write(path.join(dir, "file.html"), `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>JavaScript в браузере</title>
  <style>body{font-family:"Segoe UI",Arial,sans-serif;background:#090b10;color:#f7f7fa;padding:40px;line-height:1.7}
  code{background:#131722;padding:2px 6px}h1{color:#55d9ff}</style>
</head>
<body>
  <h1>JavaScript в браузере</h1>
  <p>Откройте консоль (F12 → Console) — там появится результат выполнения <code>file.js</code>.</p>
  <pre>Пять игр Quantic Dream: Detroit, Heavy Rain, Beyond, Fahrenheit, Under the Waves</pre>
  <script src="file.js"></script>
</body>
</html>
`);
  lib.write(path.join(dir, "file.js"), `// Код, который выполняется и в браузере, и в Node.js.
var games = [
  { name: "Detroit: Become Human", year: 2018 },
  { name: "Heavy Rain", year: 2010 },
  { name: "Beyond: Two Souls", year: 2013 },
  { name: "Fahrenheit: Indigo Prophecy", year: 2005 },
  { name: "Under the Waves", year: 2023 }
];

console.log("Всего игр:", games.length);
games.forEach(function (game) {
  console.log(game.year + " — " + game.name);
});

var average = games.reduce(function (sum, game) {
  return sum + game.year;
}, 0) / games.length;

console.log("Средний год выхода:", Math.round(average));
`);
  lib.write(path.join(dir, "console.md"), `# Пункт 2.5. Выполнение кода JavaScript

## В браузере

1. Откройте \`file.html\` в браузере.
2. Нажмите F12 → вкладка **Console**.

## В Node.js

\`\`\`bash
node file.js
\`\`\`

Результат одинаковый: список игр, их количество и средний год выхода.
`);
}

function buildMongoVersion(dir, v) {
  assets(dir);
  const scripts = {
    "mongo-console": `// Пункт 3.1. Консоль MongoDB
// Запуск: node run.mjs
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
console.log("Connected successfully to server");

const admin = client.db("admin");
const dbs = await admin.command({ listDatabases: 1 });
console.log("show dbs:", dbs.databases.map((d) => d.name).join(", "));

const db = client.db("learn");
const games = db.collection("games");
await games.deleteMany({});
await games.insertMany([
  { name: "Detroit: Become Human", year: 2018, studio: "Quantic Dream", loves: ["choice", "story"], rating: 9.3, copies: 8 },
  { name: "Heavy Rain", year: 2010, studio: "Quantic Dream", loves: ["thriller", "rain"], rating: 8.9, copies: 6 },
  { name: "Beyond: Two Souls", year: 2013, studio: "Quantic Dream", loves: ["drama"], rating: 8.4, copies: 5 },
  { name: "Fahrenheit", year: 2005, studio: "Quantic Dream", loves: ["mystery"], rating: 8.1, copies: 4 },
  { name: "Under the Waves", year: 2023, studio: "Parallel Studio", loves: ["ocean"], rating: 8.0, copies: 2 },
  { name: "Nomad Soul", year: 1999, studio: "Quantic Dream", loves: ["cyberpunk"], rating: 7.8, copies: 3 },
  { name: "Detroit: Become Human (PC)", year: 2019, studio: "Quantic Dream", loves: ["choice", "pc"], rating: 9.4, copies: 7 },
  { name: "Heavy Rain (PS4)", year: 2016, studio: "Quantic Dream", loves: ["thriller", "remaster"], rating: 8.6, copies: 5 },
  { name: "Beyond: Two Souls (PS4)", year: 2015, studio: "Quantic Dream", loves: ["drama", "remaster"], rating: 8.3, copies: 4 },
  { name: "Fahrenheit Remastered", year: 2016, studio: "Quantic Dream", loves: ["mystery", "remaster"], rating: 7.9, copies: 3 },
  { name: "Sea of Solitude", year: 2019, studio: "Jo-Mei Games", loves: ["ocean", "drama"], rating: 8.2, copies: 2 },
  { name: "Dustborn", year: 2024, studio: "Red Thread Games", loves: ["story", "road"], rating: 7.5, copies: 1 }
]);

console.log("db.getName() =>", db.databaseName);
console.log("db.getCollectionNames() =>", (await db.listCollections().toArray()).map((c) => c.name));
console.log("db.games.count() =>", await games.countDocuments());

// Посмотреть документ с _id и датой
console.log(await games.findOne({ name: "Detroit: Become Human" }));

await db.dropDatabase();
console.log("База learn удалена (db.dropDatabase())");
await client.close();
`,
    "mongo-find": `// Пункт 3.2. Команда FIND — 10 упражнений
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
const db = client.db("learn");
const games = db.collection("games");
await games.deleteMany({});

await games.insertMany([
  { name: "Horny", birthday: new Date(1992, 2, 13), loves: ["carrot", "papaya"], weight: 600, color: "black", vampires: 63 },
  { name: "Aurora", birthday: new Date(1991, 0, 24), loves: ["carrot", "grape"], weight: 450, color: "white", vampires: 43 },
  { name: "Unicrom", birthday: new Date(1973, 1, 9), loves: ["energon", "redbull"], weight: 984, color: "black", vampires: 182 },
  { name: "Roodles", birthday: new Date(1979, 7, 18), loves: ["apple"], weight: 575, color: "black", vampires: 99 },
  { name: "Solnara", birthday: new Date(1985, 6, 4), loves: ["apple", "carrot", "chocolate"], weight: 550, color: "white", vampires: 80 },
  { name: "Ayna", birthday: new Date(1998, 2, 7), loves: ["strawberry", "lemon"], weight: 733, color: "white", vampires: 40 },
  { name: "Kenny", birthday: new Date(1997, 6, 1), loves: ["grape", "lemon"], weight: 690, color: "black", vampires: 39 },
  { name: "Raleigh", birthday: new Date(2005, 4, 3), loves: ["apple", "sugar"], weight: 421, color: "black", vampires: 2 },
  { name: "Leia", birthday: new Date(2001, 9, 8), loves: ["apple", "watermelon"], weight: 601, color: "white", vampires: 33 },
  { name: "Pilot", birthday: new Date(1997, 2, 1), loves: ["apple", "watermelon"], weight: 650, color: "black", vampires: 54 },
  { name: "Nimue", birthday: new Date(1999, 11, 20), loves: ["grape", "carrot"], weight: 540, color: "white" },
  { name: "Dunx", birthday: new Date(1976, 6, 18), loves: ["grape", "watermelon"], weight: 704, color: "black", vampires: 165 }
]);

const queries = [
  ["1. Чёрные тяжелее 700", { color: "black", weight: { $gt: 700 } }],
  ["2. Не чёрные, вес не меньше 701", { color: { $ne: "black" }, weight: { $gte: 701 } }],
  ["3. Без статистики вампиров", { vampires: { $exists: false } }],
  ["4. Белые легче 500", { color: "white", weight: { $lt: 500 } }],
  ["5. Сколько не весят 600", { weight: { $ne: 600 } }],
  ["6. Чёрные + арбузы или вес > 900", { color: "black", $or: [{ loves: "watermelon" }, { weight: { $gt: 900 } }] }],
  ["7. Сколько любят яблоки или морковку", { $or: [{ loves: "apple" }, { loves: "carrot" }] }],
  ["8. Не любят ни яблок, ни морковки", { $nor: [{ loves: "apple" }, { loves: "carrot" }] }],
  ["9. Любят виноград или морковку", { $or: [{ loves: "grape" }, { loves: "carrot" }] }],
  ["10. Яблоки или убили вампиров >= 63", { $or: [{ loves: "apple" }, { vampires: { $gte: 63 } }] }]
];

for (const [label, query] of queries) {
  const found = await games.find(query).toArray();
  console.log(label + " → " + found.length + " шт.: " + found.map((g) => g.name).join(", "));
}

await client.close();
`,
    "mongo-update": `// Пункт 3.3. Команда UPDATE — $inc, $push, $set, $pull, $mul
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
const games = client.db("learn").collection("games");

await games.deleteMany({});
await games.insertMany([
  { name: "Horny", loves: ["carrot", "papaya"], weight: 600, color: "black", vampires: 63 },
  { name: "Aurora", loves: ["carrot", "grape"], weight: 450, color: "white", vampires: 43 },
  { name: "Unicrom", loves: ["energon", "redbull"], weight: 984, color: "black", vampires: 182 },
  { name: "Roodles", loves: ["apple"], weight: 575, color: "black", vampires: 99 },
  { name: "Pilot", loves: ["apple", "watermelon"], weight: 650, color: "black", vampires: 54 },
  { name: "Dunx", loves: ["grape", "watermelon"], weight: 704, color: "black", vampires: 165 }
]);

const show = async (name) => {
  const doc = await games.findOne({ name }, { projection: { _id: 0 } });
  console.log(name, "=>", JSON.stringify(doc));
};

console.log("До изменений:");
await show("Roodles");
await games.updateOne({ name: "Roodles" }, { $inc: { weight: -10 } });
console.log("11. Roodles похудел на 10:");
await show("Roodles");

await games.updateOne({ name: "Pilot" }, { $inc: { vampires: 2 } });
console.log("12. Pilot убил ещё 2 вампиров:");
await show("Pilot");

await games.updateOne({ name: "Aurora" }, { $push: { loves: "sugar" } });
console.log("13. Aurora полюбила сахар:");
await show("Aurora");

await games.updateOne({ name: "Aurora" }, { $set: { vaccinated: true } });
console.log("14. Aurora привита:");
await show("Aurora");

console.log("15. Привитые единороги:", (await games.find({ vaccinated: true }).toArray()).map((g) => g.name).join(", "));

await games.updateOne({ name: "Dunx" }, { $pull: { loves: "grape" } });
console.log("16. Dunx разлюбил виноград:");
await show("Dunx");

await games.updateOne({ name: "Aurora" }, { $mul: { weight: 2 } });
console.log("17. Вес Aurora увеличился в два раза:");
await show("Aurora");

await client.close();
`,
    "mongo-exercises": `// Пункт 3.4. Упражнения: исправляем ошибки в запросах
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
const games = client.db("learn").collection("games");

await games.deleteMany({});
await games.insertMany([
  { name: "Roodles", loves: ["apple"], weight: 575, color: "black" },
  { name: "Kenny", loves: ["grape", "lemon"], weight: 690, color: "black" },
  { name: "Pilot", loves: ["apple", "watermelon"], weight: 650, color: "black" },
  { name: "Aurora", loves: ["carrot", "grape"], weight: 450, color: "white" }
]);

const fixes = [
  ["1", '{name:"Roodles"}', () => games.updateOne({ name: "Roodles" }, { $inc: { weight: -10 } })],
  ["2", '{name:"Kenny"}', () => games.updateOne({ name: "Kenny" }, { $set: { weight: 603 } })],
  ["3", '{color:"black",weight:{$gt:500}}', () => games.countDocuments({ color: "black", weight: { $gt: 500 } })],
  ["4", '.sort({vampires:-1})', () => games.find().sort({ vampires: -1 }).limit(1).toArray()],
  ["5", '{name:"Pilot"}', () => games.countDocuments({ name: "Pilot" })],
  ["6", '{name:"Pilot"},{$pull:{loves:"apple"}}', () => games.updateOne({ name: "Pilot" }, { $pull: { loves: "apple" } })],
  ["7", '{color:"white",weight:{$lt:500}}', () => games.countDocuments({ color: "white", weight: { $lt: 500 } })],
  ["8", '{name:"Pilot"},{$inc:{vampires:2}}', () => games.updateOne({ name: "Pilot" }, { $inc: { vampires: 2 } })],
  ["9", '{name:"Roodles"},{$inc:{weight:-10}}', () => games.updateOne({ name: "Roodles" }, { $inc: { weight: -10 } })],
  ["10", '{color:"white",weight:{$gt:500}}', () => games.countDocuments({ color: "white", weight: { $gt: 500 } })],
  ["11", '{$or:[{loves:"apple"},{vampires:{$gte:63}}]}', () => games.countDocuments({ $or: [{ loves: "apple" }, { vampires: { $gte: 63 } }] })]
];

for (const [n, fixed, run] of fixes) {
  const result = await run();
  console.log("Задание " + n + " → " + fixed + " → OK", JSON.stringify(result).slice(0, 120));
}

await client.close();
`
  };

  const files = {
    "mongo-console": ["1-console.mongosh"],
    "mongo-find": ["2-find.mongosh"],
    "mongo-update": ["3-update.mongosh"],
    "mongo-exercises": ["4-exercises.mongosh"]
  };
  const mongoshFile = files[v.stage][0];
  lib.write(path.join(dir, "run.mjs"), scripts[v.stage]);
  lib.write(path.join(dir, mongoshFile), mongoShSnippet(v.stage));
  lib.write(path.join(dir, "package.json"), JSON.stringify({
    name: "quantic-dream-" + v.slug,
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: { start: "node run.mjs" },
    dependencies: { mongodb: "^6.12.0" }
  }, null, 2) + "\n");
}

function mongoShSnippet(stage) {
  const head = `// Пункт ${stage.replace("mongo-", "").replace("-", ".")} — команды для консоли Mongo (mongosh).
// Запуск: tools\\mongosh\\bin\\mongosh.exe "mongodb://127.0.0.1:27017/learn"

use learn
`;
  const bodies = {
    "mongo-console": `
show dbs
db.getName()
db.getCollectionNames()
db.games.count()
db.games.insertOne({ name: "Aurora", color: "white", weight: 450 })
db.games.count()
db.dropDatabase()
show dbs
`,
    "mongo-find": `
db.games.find({color: "black", weight: {$gt: 700}})
db.games.find({color: {$ne: "black"}, weight: {$gte: 701}})
db.games.find({vampires: {$exists: false}})
db.games.find({color: "white", weight: {$lt: 500}})
db.games.find({weight: {$ne: 600}}).count()
db.games.find({color: "black", $or: [{loves: "watermelon"}, {weight: {$gt: 900}}]})
db.games.find({$or: [{loves: "apple"}, {loves: "carrot"}]}).count()
db.games.find({$nor: [{loves: "apple"}, {loves: "carrot"}]})
db.games.find({$or: [{loves: "grape"}, {loves: "lemon"}]})
db.games.find({$or: [{loves: "apple"}, {vampires: {$gte: 63}}]})
`,
    "mongo-update": `
db.games.updateOne({name: "Roodles"}, {$inc: {weight: -10}})
db.games.updateOne({name: "Pilot"}, {$inc: {vampires: 2}})
db.games.updateOne({name: "Aurora"}, {$push: {loves: "sugar"}})
db.games.updateOne({name: "Aurora"}, {$set: {vaccinated: true}})
db.games.find({vaccinated: true})
db.games.updateOne({name: "Dunx"}, {$pull: {loves: "grape"}})
db.games.updateOne({name: "Aurora"}, {$mul: {weight: 2}})
`,
    "mongo-exercises": `
db.games.updateOne({name: "Roodles"}, {$inc: {weight: -10}})
db.games.updateOne({name: "Kenny"}, {$set: {weight: 603}})
db.games.find({color: "black", weight: {$gt: 500}})
db.games.find().sort({vampires: -1})
db.games.find({name: "Pilot"})
db.games.updateOne({name: "Pilot"}, {$pull: {loves: "apple"}})
db.games.find({color: "white", weight: {$lt: 500}})
db.games.updateOne({name: "Pilot"}, {$inc: {vampires: 2}})
db.games.updateOne({name: "Roodles"}, {$inc: {weight: -10}})
db.games.find({color: "white", weight: {$gt: 500}})
db.games.find({$or: [{loves: "apple"}, {vampires: {$gte: 63}}]})
`
  };
  return head + (bodies[stage] || "");
}

function writeReadme(dir, v) {
  lib.write(path.join(dir, "README.md"), readme(v));
}

/* ------------------------- build ------------------------- */

if (!process.argv.includes('--keep')) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const index = [];
for (const v of VERSIONS) {
  buildVersion(v);
  index.push(v);
  console.log("собрана версия " + v.chapter + " → versions/" + v.slug);
}

lib.write(path.join(OUT, "index.json"), JSON.stringify(index.map((v) => ({
  chapter: v.chapter,
  slug: v.slug,
  title: v.title,
  stage: v.stage,
  port: v.port,
  needsDb: !!v.needsDb,
  needsSeed: !!v.needsSeed,
})), null, 2) + "\n");

console.log("\nВсего версий: " + VERSIONS.length);
