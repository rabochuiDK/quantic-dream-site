"use strict";
/**
 * Полная пересборка проекта:
 *   1) версии по пунктам пособия (versions/);
 *   2) итоговый продукт (final/);
 *   3) статичные снимки страниц (versions/<slug>/preview);
 *   4) проверка всех версий и итогового продукта.
 *
 * Запуск: node builder/build-all.js
 *         node builder/build-all.js --no-test   (без автопроверки)
 */

const { execFileSync } = require("child_process");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const withTests = !process.argv.includes("--no-test");

function run(label, args) {
  process.stdout.write("\n=== " + label + " ===\n");
  execFileSync(process.execPath, args, { cwd: ROOT, stdio: "inherit" });
}

run("Сборка версий", ["builder/build.js"]);
run("Сборка итогового продукта", ["builder/build-final.js"]);
run("Снимки страниц", ["builder/build-previews.js"]);

if (withTests) {
  run("Проверка версий", ["tests/smoke.js"]);
  run("Проверка итогового продукта", ["tests/final.js"]);
}

console.log("\nГотово.");
