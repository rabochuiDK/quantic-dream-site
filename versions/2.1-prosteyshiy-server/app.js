// app.js — главный файл приложения.
// Версия 2.1 учебного пособия: Простейший сервер на Express

var express = require("express")
var path = require('path');
var app = express()

// Шаблонизатор не нужен: страница собирается строкой.
app.get("/", function (req, res) {
  res.send("<h1>Quantic Dream: интерактивные истории</h1><p>Серверная информация для браузера</p>")
})

// Порт 3000, как в пособии; можно переопределить переменной окружения PORT.
var port = process.env.PORT || 3000;
app.listen(port, function () {
  console.log("Сервер работает и слушает порт: " + port);
})

module.exports = app;
