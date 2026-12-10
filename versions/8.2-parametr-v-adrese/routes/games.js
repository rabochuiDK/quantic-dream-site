var express = require('express');
var router = express.Router();

/* Новый маршрутизатор для адресов, начинающихся с games */
router.get('/', function (req, res, next) {
  res.redirect('/');
});

/* Страница игры */
router.get("/:nick", function (req, res, next) {
  res.send(req.params.nick);
});

module.exports = router;
