/**
 * Итоговый продукт: соединение с базой данных.
 * Строку подключения можно переопределить переменной окружения MONGO_URL.
 */
var mongoose = require('mongoose');

var url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/tc2024';

mongoose.connect(url).catch(function (err) {
  console.error('Не удалось подключиться к MongoDB (' + url + '):', err.message);
  console.error('Запустите базу командой: node ../tools/db-start.js');
});

module.exports = mongoose;
