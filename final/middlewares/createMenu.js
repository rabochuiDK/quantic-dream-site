var Game = require('../models/game').Game;

// Готовит массив ссылок для навигации в любом шаблоне (res.locals.nav).
module.exports = async function (req, res, next) {
  res.locals.nav = [];
  try {
    var menu = await Game.find({}, { _id: 0, title: 1, nick: 1 }).sort({ year: 1 });
    if (menu.length) {
      res.locals.nav = menu.map(function (item) {
        return { title: item.title, nick: item.nick, href: '/games/' + item.nick };
      });
    }
  } catch (e) {
    // Если база недоступна, меню просто останется пустым — страница не упадёт.
  }
  next();
};
