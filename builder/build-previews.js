"use strict";
/**
 * Собирает статичные снимки страниц каждой версии в versions/<slug>/preview.
 * Так версию можно посмотреть без запуска сервера: достаточно открыть preview/index.html.
 * Запуск: node builder/build-previews.js  (требует запущенной MongoDB для версий с базой)
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const VERSIONS = path.join(ROOT, "versions");
const NODE_MODULES = path.join(ROOT, "node_modules");
const LOGS = path.join(ROOT, "tests", ".logs");
fs.mkdirSync(LOGS, { recursive: true });

const list = JSON.parse(fs.readFileSync(path.join(VERSIONS, "index.json"), "utf8"));

function request(port, urlPath, opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    const req = http.request(
      {
        host: "127.0.0.1",
        port,
        path: urlPath,
        method: opts.method || "GET",
        headers: opts.headers || {},
        timeout: 10000,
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

/** Вход/регистрация в версиях с аутентификацией — чтобы снимок показывал закрытые страницы. */
async function login(port) {
  const body = "username=preview_user&password=preview123";
  const res = await request(port, "/logreg", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) },
    body,
  });
  const raw = [].concat(res.headers["set-cookie"] || []).join(";");
  const m = /connect\.sid=([^;]+)/.exec(raw);
  return m ? "connect.sid=" + m[1] : "";
}

function waitFor(port, tries) {
  tries = tries || 60;
  return new Promise((resolve) => {
    let n = 0;
    const tick = () => {
      request(port, "/").then((r) => {
        if (r.status && r.status !== 0) return resolve(true);
        if (++n > tries) return resolve(false);
        setTimeout(tick, 250);
      });
    };
    tick();
  });
}

/** Переписывает ссылки так, чтобы они работали из папки preview. */
function fixLinks(html) {
  return html
    .replace(/(src|href)="\/stylesheets\//g, '$1="../public/stylesheets/')
    .replace(/(src|href)="\/javascripts\//g, '$1="../public/javascripts/')
    .replace(/(src|href)="\/images\//g, '$1="../public/images/')
    .replace(/(src|href)="\/public\//g, '$1="../public/')
    // локальные запасные варианты картинок тоже должны работать из папки preview
    .replace(/data-local-fallback="\/images\//g, 'data-local-fallback="../public/images/')
    .replace(/data-fallback="\/images\//g, 'data-fallback="../public/images/')
    .replace(/data-image="\/images\//g, 'data-image="../public/images/');
}

/** Превращает серверные ссылки в ссылки на локальные html-файлы превью. */
function localizeRoutes(html, pages) {
  let out = html;
  for (const [route, file] of Object.entries(pages)) {
    const re = new RegExp('href="' + route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"', "g");
    out = out.replace(re, 'href="' + file + '"');
  }
  // оставшиеся серверные адреса отправляем на index.html, чтобы не было 404
  out = out.replace(/href="\/(?!\.\.|#)([^"]*)"/g, (m, rest) => {
    if (rest.startsWith("games/")) {
      const nick = rest.slice("games/".length).replace(/\/$/, "");
      return 'href="' + (pages["/games/" + nick] || "index.html") + '"';
    }
    return 'href="' + (pages["/" + rest] || "index.html") + '"';
  });
  out = out.replace(/(action=")\/([a-z]+)"/g, '$1#$2"');
  return out;
}

const SERVER_STAGES = new Set([
  "plain", "post-form", "scaffold", "scaffold-ejs", "routers", "template", "layout",
  "bootstrap", "navmenu", "route-param", "app-db", "db-read", "cleanup",
  "session", "cookie", "session-store", "counter", "global-nav",
  "logreg-page", "user-model", "auth-data", "auth-logic", "global-user",
  "auth-error", "logout", "check-auth",
]);

function pageList(v) {
  const pages = {};
  pages["/"] = "index.html";

  if (["routers", "template", "layout", "bootstrap", "navmenu", "app-db"].includes(v.stage)) {
    pages["/detroit"] = "game-detroit.html";
    pages["/heavyr"] = "game-heavy-rain.html";
    pages["/beyond"] = "game-beyond.html";
    pages["/fahrenheit"] = "game-fahrenheit.html";
    pages["/waves"] = "game-under-the-waves.html";
  }
  if (["db-read", "cleanup", "session", "cookie", "session-store", "counter", "global-nav"].includes(v.stage)) {
    pages["/games/detroit"] = "game-detroit.html";
    pages["/games/heavyr"] = "game-heavy-rain.html";
    pages["/games/beyond"] = "game-beyond.html";
    pages["/games/fahrenheit"] = "game-fahrenheit.html";
    pages["/games/waves"] = "game-under-the-waves.html";
  }
  if (["logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout"].includes(v.stage)) {
    pages["/logreg"] = "logreg.html";
    pages["/games/detroit"] = "game-detroit.html";
    pages["/games/heavyr"] = "game-heavy-rain.html";
    pages["/games/beyond"] = "game-beyond.html";
    pages["/games/fahrenheit"] = "game-fahrenheit.html";
    pages["/games/waves"] = "game-under-the-waves.html";
  }
  if (v.stage === "check-auth") {
    pages["/logreg"] = "logreg.html";
    // Страницы игр в 10.8 открывает только залогиненный — их снимаем после входа.
  }
  if (v.stage === "scaffold" || v.stage === "scaffold-ejs") {
    pages["/users"] = "users.html";
  }
  return pages;
}

function previewReadme(v, files) {
  return `# Статичный снимок версии ${v.chapter}

Это сохранённые страницы версии «${v.title}», чтобы посмотреть результат без запуска сервера.

Откройте \`index.html\` в браузере.

${files.map((f) => "- `" + f + "`").join("\n")}

> Снимок не умеет обрабатывать формы и сессии — это делает только запущенное приложение.
> Полная версия с сервером: см. README.md рядом.
`;
}

(async () => {
  let done = 0;
  const skipped = [];

  for (const v of list) {
    const dir = path.join(VERSIONS, v.slug);
    if (!SERVER_STAGES.has(v.stage)) {
      skipped.push(v.chapter);
      continue;
    }

    const logFile = path.join(LOGS, "preview-" + v.chapter + ".log");
    const fd = fs.openSync(logFile, "w");
    const entry = v.stage === "plain" || v.stage === "post-form" ? "app.js" : "./bin/www";
    const child = spawn(process.execPath, [entry], {
      cwd: dir,
      env: Object.assign({}, process.env, { PORT: String(v.port), NODE_PATH: NODE_MODULES }),
      stdio: ["ignore", fd, fd],
    });

    const up = await waitFor(v.port);
    if (!up) {
      child.kill();
      fs.closeSync(fd);
      console.log("SKIP " + v.chapter + " — сервер не поднялся");
      skipped.push(v.chapter);
      continue;
    }

    const pages = pageList(v);
    const outDir = path.join(dir, "preview");
    fs.mkdirSync(outDir, { recursive: true });

    // Если версия закрывает страницы, сначала входим — иначе снимки игр будут пустыми.
    const needsLogin = ["logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(v.stage);
    let session = "";
    if (needsLogin) {
      session = await login(v.port);
      if (session && v.stage === "check-auth") {
        pages["/games/detroit"] = "game-detroit.html";
        pages["/games/heavyr"] = "game-heavy-rain.html";
        pages["/games/beyond"] = "game-beyond.html";
        pages["/games/fahrenheit"] = "game-fahrenheit.html";
        pages["/games/waves"] = "game-under-the-waves.html";
      }
    }

    for (const [route, file] of Object.entries(pages)) {
      const res = await request(v.port, route, session ? { headers: { Cookie: session } } : {});
      if (res.status !== 200) continue;
      let html = fixLinks(res.body);
      html = localizeRoutes(html, pages);
      html = html.replace(
        "</body>",
        '<div style="position:fixed;left:12px;bottom:12px;z-index:99;background:#0b0f17;border:1px solid #55d9ff55;color:#9fe7ff;font:11px/1.5 Segoe UI,Arial,sans-serif;padding:7px 11px;border-radius:3px">Статичный снимок версии ' +
        v.chapter + "</div>\n</body>"
      );
      fs.writeFileSync(path.join(outDir, file), html, "utf8");
    }

    fs.writeFileSync(path.join(outDir, "README.md"),
      previewReadme(v, Object.values(pages)), "utf8");

    child.kill();
    fs.closeSync(fd);
    done += 1;
    console.log("снимок " + v.chapter + " → versions/" + v.slug + "/preview/");
  }

  console.log("\nГотово снимков: " + done + ". Без снимка (консольные пункты): " + skipped.join(", "));
})();
