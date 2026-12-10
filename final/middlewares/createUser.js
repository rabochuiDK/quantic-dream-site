var User = require('../models/user').User;

// Глобальная переменная user: пользователь из сессии доступен в любом шаблоне.
module.exports = async function (req, res, next) {
  res.locals.user = null;

  if (req.session && req.session.user_id) {
    try {
      var user = await User.findById(req.session.user_id);
      if (user) {
        res.locals.user = user;
      } else {
        delete req.session.user_id;
      }
    } catch (e) {
      // Неверный идентификатор в сессии не должен ронять страницу.
    }
  }
  next();
};
