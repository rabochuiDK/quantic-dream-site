module.exports = function (req, res, next) {
  if (!req.session.user_id) {
    res.redirect("/logreg");
  } else {
    next();
  }
};
