"use strict";
/**
 * Посев данных итогового продукта в базу tc2024.
 * Запуск: node tools/db-seed.js
 */

const { execFileSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const FINAL = path.resolve(__dirname, "..", "final");
const seed = path.join(FINAL, "createDB.js");

if (!fs.existsSync(seed)) {
  console.error("Не найден final/createDB.js — соберите проект: node builder/build-final.js");
  process.exit(1);
}

require("./db-start").start()
  .then(() => {
    execFileSync(process.execPath, ["createDB.js"], { cwd: FINAL, stdio: "inherit" });
  })
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
