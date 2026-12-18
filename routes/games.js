var express = require('express');
var router = express.Router();
var Cat = require('../models/cat').Cat;
var checkAuth = require("../middlewares/checkAuth.js");

/* Новый маршрутизатор для адресов, начинающихся с games */
router.get('/', function (req, res, next) {
  res.redirect('/');
});

/* Страница игры */
router.get("/:nick", checkAuth, async function (req, res, next) {
  var cats = await Cat.find({ nick: req.params.nick });
  console.log(cats);
  if (!cats.length) return next(new Error("Нет такой игры в каталоге Quantic Dream"));
  var cat = cats[0];
  res.render('game', {
    title: cat.title,
    picture: cat.avatar,
    desc: cat.desc,
    genre: cat.genre,
    year: cat.year,
    detail: cat.detail,
    facts: cat.facts
  });
});

module.exports = router;
