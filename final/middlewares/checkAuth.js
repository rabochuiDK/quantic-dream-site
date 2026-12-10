// Посредник закрывает страницы игр для незалогиненного пользователя (пункт 10.8).
module.exports = function (req, res, next) {
  if (!req.session.user_id) {
    res.redirect('/logreg');
  } else {
    next();
  }
};
