var express = require('express');
var router = express.Router();

/* Форма для отправки данных на сервер */
router.get('/', function (req, res, next) {
  res.render('form', { title: 'Форма' });
});

router.post("/submit_result", function (req, res) {
  console.log(req.body);
  var post_text = req.body.text
    ? "Вы отправили на сервер текст: " + req.body.text
    : "Вы отправили на сервер пустую строку";
  res.send(post_text);
});

module.exports = router;
