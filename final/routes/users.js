var express = require('express');
var router = express.Router();

/* Служебный маршрутизатор из стартового проекта express. */
router.get('/', function (req, res, next) {
  res.send('Ответ маршрутизатора /users');
});

module.exports = router;
