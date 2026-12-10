"use strict";
/**
 * Статичная сборка сайта для GitHub Pages.
 * GitHub Pages не умеет запускать Node, поэтому страницы рендерятся заранее,
 * а ссылки переписываются на относительные .html-файлы.
 *
 * Запуск: node builder/build-static.js
 * Результат: final/docs/ (index.html, games/*, logreg.html, стили, скрипты, картинки)
 */

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");

const ROOT = path.resolve(__dirname, "..");
const FINAL = path.join(ROOT, "final");
const OUT = path.join(FINAL, "docs");
const PORT = 3300;

function request(urlPath, opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    const req = http.request(
      {
        host: "127.0.0.1",
        port: PORT,
        path: urlPath,
        method: opts.method || "GET",
        headers: opts.headers || {},
        timeout: 15000,
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode, body, headers: res.headers }));
      }
    );
    req.on("timeout", () => { req.destroy(); resolve({ status: 0, body: "", headers: {} }); });
    req.on("error", () => resolve({ status: 0, body: "", headers: {} }));
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

function waitFor(tries) {
  tries = tries || 100;
  return new Promise((resolve) => {
    let n = 0;
    const tick = () => {
      request("/").then((r) => {
        if (r.status) return resolve(true);
        if (++n > tries) return resolve(false);
        setTimeout(tick, 250);
      });
    };
    tick();
  });
}

/** Страницы статичного сайта: адрес сервера → файл в docs/. */
const PAGES = [
  { url: "/", file: "index.html", depth: 0 },
  { url: "/logreg", file: "logreg.html", depth: 0 },
  { url: "/games/detroit", file: "games/detroit.html", depth: 1 },
  { url: "/games/heavyr", file: "games/heavyr.html", depth: 1 },
  { url: "/games/beyond", file: "games/beyond.html", depth: 1 },
  { url: "/games/fahrenheit", file: "games/fahrenheit.html", depth: 1 },
  { url: "/games/waves", file: "games/waves.html", depth: 1 },
];

const GAME_SLUGS = ["detroit", "heavyr", "beyond", "fahrenheit", "waves"];

/** Переписывает ссылки сервера в ссылки статичного сайта. */
function rewrite(html, depth) {
  const up = depth ? "../" : "";
  let out = html;

  // Активы
  out = out.replace(/(src|href)="\/stylesheets\//g, `$1="${up}stylesheets/`);
  out = out.replace(/(src|href)="\/javascripts\//g, `$1="${up}javascripts/`);
  out = out.replace(/(src|href)="\/images\//g, `$1="${up}images/`);
  out = out.replace(/data-fallback="\/images\//g, `data-fallback="${up}images/`);
  out = out.replace(/data-image="\/images\//g, `data-image="${up}images/`);

  // Страницы игр
  for (const slug of GAME_SLUGS) {
    const target = `${up}games/${slug}.html`;
    out = out.split(`href="/games/${slug}"`).join(`href="${target}"`);
  }
  out = out.split('href="/games/').join(`href="${up}games/`);

  // Вход и главная
  out = out.split('href="/logreg"').join(`href="${up}logreg.html"`);
  out = out.split('action="/logreg"').join('action="#"');
  out = out.split('href="/#').join(`href="${up}index.html#`);
  out = out.split('href="/"').join(`href="${up}index.html"`);

  return out;
}

/** Плашка о том, что это статичная версия сайта (вход и база работают только с сервером). */
function staticNote(html) {
  const note = `<div class="static-note">Статичная версия для GitHub Pages: вход, счётчик и база данных работают в запущенном приложении (<code>npm start</code>).</div>`;
  return html.replace("<main>", "<main>" + note);
}

(async () => {
  // Пересобираем данные и запускаем сервер итогового продукта.
  const seedLog = path.join(ROOT, "tests", ".logs", "static-seed.log");
  fs.mkdirSync(path.dirname(seedLog), { recursive: true });

  const child = spawn(process.execPath, ["./bin/www"], {
    cwd: FINAL,
    env: Object.assign({}, process.env, { PORT: String(PORT) }),
    stdio: ["ignore", "ignore", "ignore"],
  });

  const up = await waitFor();
  if (!up) {
    child.kill();
    throw new Error("сервер не поднялся: сначала запустите MongoDB (node tools/db-start.js) и посев (node tools/db-seed.js)");
  }

  // Входим демо-пользователем, чтобы страницы игр отрисовались.
  const body = "username=guest&password=guest";
  const login = await request("/logreg", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) },
    body,
  });
  const raw = [].concat(login.headers["set-cookie"] || []).join(";");
  const m = /connect\.sid=([^;]+)/.exec(raw);
  const cookie = m ? "connect.sid=" + m[1] : "";

  // Чистим старую сборку.
  fs.rmSync(OUT, { recursive: true, force: true });

  // Страницу входа снимаем до авторизации: для залогиненного она делает редирект.
  const publicPage = PAGES.find((p) => p.url === "/logreg");
  const loggedPage = await (async () => {
    const res = await request("/logreg");
    return { page: publicPage, res };
  })();

  let built = 0;
  if (loggedPage.res.status === 200) {
    const html = staticNote(rewrite(loggedPage.res.body, publicPage.depth));
    const dest = path.join(OUT, publicPage.file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html, "utf8");
    built += 1;
    console.log("страница /logreg → docs/" + publicPage.file);
  }

  for (const page of PAGES.filter((p) => p.url !== "/logreg")) {
    const res = await request(page.url, cookie ? { headers: { Cookie: cookie } } : {});
    if (res.status !== 200) {
      console.log("пропуск " + page.url + " → " + res.status);
      continue;
    }
    const html = staticNote(rewrite(res.body, page.depth));
    const dest = path.join(OUT, page.file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, html, "utf8");
    built += 1;
    console.log("страница " + page.url + " → docs/" + page.file);
  }

  child.kill();

  // Копируем стили, скрипты и картинки.
  for (const dir of ["stylesheets", "javascripts", "images"]) {
    fs.cpSync(path.join(FINAL, "public", dir), path.join(OUT, dir), { recursive: true });
  }

  // Pages: файл 404 (стили и ссылка относительные, чтобы работало и в подпапке)
  fs.writeFileSync(path.join(OUT, "404.html"), `<!doctype html>
<html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Страница не найдена — Quantic Dream</title>
<link rel="stylesheet" href="stylesheets/templatemo-electric-xtra.css">
<link rel="stylesheet" href="stylesheets/cdpr.css">
<link rel="stylesheet" href="stylesheets/qd-project.css"></head>
<body><div class="grid-bg" aria-hidden="true"></div>
<section class="section error-section" style="padding-top:120px">
<div class="section-head"><div><p class="eyebrow">ОШИБКА 404</p><h2><em>Такой страницы нет.</em></h2></div>
<p>Вернись к историям Quantic Dream.</p></div>
<a class="cta-button cta-primary" href="index.html">На главную <span>↗</span></a>
</section></body></html>
`);

  // Отключаем Jekyll, чтобы Pages не трогал файлы.
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

  console.log(`\nГотово: ${built} страниц в final/docs/`);
})();
