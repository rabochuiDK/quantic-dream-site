// app.js — главный файл приложения.
// Версия 2.2 учебного пособия: Обработка POST-запросов

var express = require("express")
var bodyParser = require("body-parser")
var path = require('path');

var indexRouter = require('./routes/index');

var app = express()

// Шаблонизатор нужен, чтобы форма жила в отдельном файле views/form.ejs.
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);

var port = process.env.PORT || 3000;
app.listen(port, function () {
  console.log("Сервер работает и слушает порт: " + port);
})

module.exports = app;
