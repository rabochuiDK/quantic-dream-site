var Cat = require("../models/cat").Cat;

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
