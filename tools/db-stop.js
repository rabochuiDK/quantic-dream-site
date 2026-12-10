"use strict";
/**
 * Остановка портативной MongoDB.
 * Запуск: node tools/db-stop.js
 */

const { execFileSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const { findMongod } = require("./db-start");

const mongod = findMongod();

if (!fs.existsSync(mongod)) {
  console.log("mongod не найден — нечего останавливать.");
  process.exit(0);
}

try {
  execFileSync(mongod, ["--dbpath", path.join(__dirname, "data", "db"), "--shutdown"], {
    stdio: "inherit",
  });
  console.log("MongoDB остановлена.");
} catch (e) {
  console.log("MongoDB уже не запущена (или остановилась с предупреждением).");
}
