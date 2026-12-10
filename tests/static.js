"use strict";
/**
 * Проверяет статичную сборку для GitHub Pages: ссылки, картинки, страницы игр.
 * Запуск: node tests/static.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DOCS = path.join(ROOT, "final", "docs");

const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };

ok(fs.existsSync(DOCS), "нет папки final/docs — запустите node builder/build-static.js");

if (fs.existsSync(DOCS)) {
  const pages = ["index.html", "logreg.html", "404.html", "games/detroit.html",
    "games/heavyr.html", "games/beyond.html", "games/fahrenheit.html", "games/waves.html"];

  for (const page of pages) {
    const file = path.join(DOCS, page);
    ok(fs.existsSync(file), "нет страницы " + page);
    if (!fs.existsSync(file)) continue;

    const html = fs.readFileSync(file, "utf8");
    const depth = page.startsWith("games/") ? 1 : 0;
    const base = depth ? path.join(DOCS, "games") : DOCS;

    ok(!/(?:src|href)="\/(?!\/)/.test(html), page + ": остались абсолютные ссылки на сервер");

    for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const ref = m[1];
      if (/^(https?:|mailto:|#|data:|\.\.\/\.\.)/.test(ref)) continue;
      const clean = ref.split("#")[0];
      if (!clean) continue;
      const target = path.resolve(base, clean);
      ok(fs.existsSync(target), page + " → битая ссылка " + ref);
    }

    for (const m of html.matchAll(/data-image="([^"]+)"/g)) {
      ok(fs.existsSync(path.resolve(base, m[1])), page + " → нет картинки диалога " + m[1]);
    }
  }

  // Главная должна содержать все разделы и картинки
  const index = fs.readFileSync(path.join(DOCS, "index.html"), "utf8");
  ok((index.match(/class="game-card"/g) || []).length === 5, "на главной не 5 карточек игр");
  ok((index.match(/class="world-card/g) || []).length === 2, "на главной не 2 карточки вселенных");
  ok((index.match(/class="gallery-item"/g) || []).length === 4, "на главной не 4 обложки");
  ok(index.includes("qd-logo.png"), "на главной нет логотипа");

  // Фон первого экрана задаётся в CSS: stylesheets/cdpr.css → ../images/hero-city.jpg
  const css = fs.readFileSync(path.join(DOCS, "stylesheets", "cdpr.css"), "utf8");
  ok(css.includes("../images/hero-city.jpg"), "в CSS нет фона hero-city.jpg");
  ok(fs.existsSync(path.join(DOCS, "images", "hero-city.jpg")), "нет файла images/hero-city.jpg");

  // Страница игры должна содержать обложку
  for (const slug of ["detroit", "heavyr", "beyond", "fahrenheit", "waves"]) {
    const html = fs.readFileSync(path.join(DOCS, "games", slug + ".html"), "utf8");
    ok(/<img src="\.\.\/images\/[a-z]+\.jpg"/.test(html), slug + ".html: нет обложки игры");
  }
}

if (problems.length) {
  console.log("FAIL статичная сборка");
  problems.slice(0, 20).forEach((p) => console.log("   · " + p));
  process.exit(1);
}

console.log("OK   статичная сборка для GitHub Pages: страницы, ссылки и картинки в порядке");
