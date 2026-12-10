"use strict";
/**
 * Собирает итоговый продукт в оформлении сайта Quantic Dream:
 * одностраничник с разделами и картинками + учебные блоки (вход, счётчик, база).
 */
const fs = require("fs");
const path = require("path");
const OV = require("./views-original");
const P = require("./pages");
const CARDS = require("./site-cards");
const lib = require("./lib");

const FINAL = path.join(lib.ROOT, "final");
const THEME = path.join(lib.ROOT, "builder/theme/original");

// --- Оформление: те же стили, скрипты и картинки, что на сайте ---
const STYLES = ["templatemo-electric-xtra.css", "cdpr.css", "qd-project.css"];
const SCRIPTS = ["games.js", "cdpr.js"];
const IMAGES = ["qd-logo.png", "qd-logo.svg", "hero-city.jpg",
  "detroit.jpg", "heavyrain.jpg", "beyond.jpg", "fahrenheit.jpg", "underwaves.jpg",
  "detroit.svg", "beyond.svg", "heavyrain.svg", "fahrenheit.svg", "underwaves.svg"];

for (const f of STYLES) lib.copy(path.join(THEME, "stylesheets", f), path.join(FINAL, "public/stylesheets", f));
for (const f of SCRIPTS) lib.copy(path.join(THEME, "javascripts", f), path.join(FINAL, "public/javascripts", f));
for (const f of IMAGES) lib.copy(path.join(THEME, "images", f), path.join(FINAL, "public/images", f));

// --- Страницы ---
lib.write(path.join(FINAL, "views/layout/page.ejs"), OV.layoutPage({
  navFromDb: true,
  account: P.accountBlock("user"),
}));
lib.write(path.join(FINAL, "views/index.ejs"), P.indexEjs({
  userBlock: OV.userBlock(),
  counterBlock: OV.counterBlock(),
}));
lib.write(path.join(FINAL, "views/game.ejs"), OV.gamePage());
lib.write(path.join(FINAL, "views/logreg.ejs"), OV.logregPage({ error: true }));
lib.write(path.join(FINAL, "views/error.ejs"), OV.errorPage());

// --- Данные для базы ---
const rows = CARDS.forDb();
lib.write(path.join(FINAL, "data.js"),
  "// Данные игр Quantic Dream для базы данных.\nvar data = " +
  JSON.stringify(rows, null, 2) + ";\n\nmodule.exports.data = data;\n");

// --- package.json ---
lib.write(path.join(FINAL, "package.json"), JSON.stringify({
  name: "quantic-dream-final",
  version: "1.0.0",
  private: true,
  description: "Итоговый продукт: сайт Quantic Dream на Express, MongoDB, Mongoose и EJS",
  main: "app.js",
  scripts: {
    start: "node ./bin/www",
    dev: "node --watch ./bin/www",
    "db:seed": "node ./createDB.js",
  },
  dependencies: {
    "connect-mongo": "^5.1.0",
    "cookie-parser": "^1.4.7",
    debug: "^4.3.7",
    ejs: "^3.1.10",
    "ejs-locals": "^1.0.2",
    express: "^4.21.2",
    "express-session": "^1.18.1",
    "http-errors": "^2.0.0",
    mongodb: "^6.12.0",
    mongoose: "^8.9.2",
    morgan: "^1.10.0",
  },
}, null, 2) + "\n");

lib.write(path.join(FINAL, ".gitignore"), "node_modules\nnpm-debug.log\n.env\n.DS_Store\n");

console.log("final: страницы в оформлении сайта, данные и package.json собраны");
