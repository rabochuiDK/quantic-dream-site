"use strict";
/**
 * Общие помощники сборщика версий.
 * Каждая версия — отдельная папка, которую можно открыть и запустить сама по себе.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE = path.resolve(ROOT, "..", "quantic-dream-site-main");
const OUT = path.join(ROOT, "versions");

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
}

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

function writeTree(base, tree) {
  for (const [rel, content] of Object.entries(tree)) {
    if (content === null || content === undefined) continue;
    if (typeof content === "object" && content.__copy) {
      copy(path.join(SITE, content.__copy), path.join(base, rel));
    } else {
      write(path.join(base, rel), content);
    }
  }
}

function copyImage(rel) {
  return { __copy: "public/images/" + rel };
}

/** Картинки сайта, которые переиспользуют версии. */
const IMAGES = [
  "qd-logo.png",
  "qd-logo.svg",
  "hero-city.jpg",
  "detroit.svg",
  "beyond.svg",
  "heavyrain.svg",
  "fahrenheit.svg",
  "underwaves.svg",
];

function imagesTree() {
  const tree = {};
  for (const img of IMAGES) tree["public/images/" + img] = copyImage(img);
  return tree;
}

/** Пакет для серверных версий: всё нужное лежит в корне репозитория. */
function packageJson(name, description, deps) {
  return JSON.stringify(
    {
      name: "quantic-dream-" + name,
      version: "1.0.0",
      private: true,
      description: description,
      main: "app.js",
      scripts: {
        start: "node ./bin/www",
        dev: "node --watch ./bin/www",
        "db:seed": "node ./createDB.js"
      },
      dependencies: deps,
    },
    null,
    2
  ) + "\n";
}

const DEPS_BASE = {
  "cookie-parser": "^1.4.7",
  debug: "^4.3.7",
  ejs: "^3.1.10",
  express: "^4.21.2",
  "http-errors": "^2.0.0",
  morgan: "^1.10.0",
};

function deps(extra) {
  return Object.assign({}, DEPS_BASE, extra || {});
}

const BIN_WWW = `#!/usr/bin/env node
/**
 * Точка входа сервера: создаёт HTTP-сервер и слушает порт.
 * Порт можно поменять переменной окружения PORT (по умолчанию 3000, как в пособии).
 */
var app = require('../app');
var debug = require('debug')('quantic-dream:server');
var http = require('http');

var port = normalizePort(process.env.PORT || '3000');
app.set('port', port);

var server = http.createServer(app);

server.listen(port);
server.on('error', onError);
server.on('listening', onListening);

function normalizePort(val) {
  var port = parseInt(val, 10);
  if (isNaN(port)) return val;
  if (port >= 0) return port;
  return false;
}

function onError(error) {
  if (error.syscall !== 'listen') throw error;
  var bind = typeof port === 'string' ? 'Pipe ' + port : 'Port ' + port;
  switch (error.code) {
    case 'EACCES':
      console.error(bind + ' требует прав администратора');
      process.exit(1);
      break;
    case 'EADDRINUSE':
      console.error(bind + ' уже занят: остановите другой сервер или задайте PORT');
      process.exit(1);
      break;
    default:
      throw error;
  }
}

function onListening() {
  var addr = server.address();
  var bind = typeof addr === 'string' ? 'pipe ' + addr : 'port ' + addr.port;
  debug('Слушаем ' + bind);
  console.log('Сервер Quantic Dream запущен: http://localhost:' + port);
}
`;

module.exports = {
  ROOT,
  SITE,
  OUT,
  write,
  copy,
  writeTree,
  imagesTree,
  packageJson,
  deps,
  BIN_WWW,
  DEPS_BASE,
};
