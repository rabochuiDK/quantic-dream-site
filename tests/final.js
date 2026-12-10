"use strict";
/**
 * Проверка итогового продукта: страницы, аутентификация, сессия, счётчик.
 * Запуск: node tests/final.js
 */
const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");

const ROOT = path.resolve(__dirname, "..");
const FINAL = path.join(ROOT, "final");
const LOGS = path.join(__dirname, ".logs");
fs.mkdirSync(LOGS, { recursive: true });
const LOG = path.join(LOGS, "final.log");
const PORT = 3250;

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
        timeout: 10000,
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode, body, headers: res.headers }));
      }
    );
    req.on("timeout", () => { req.destroy(); resolve({ status: 0, body: "timeout", headers: {} }); });
    req.on("error", (e) => resolve({ status: 0, body: e.message, headers: {} }));
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

function waitFor(port, tries) {
  tries = tries || 100;
  return new Promise((resolve) => {
    let n = 0;
    const tick = () => {
      request("/").then((r) => {
        if (r.status && r.status !== 0) return resolve(true);
        if (++n > tries) return resolve(false);
        setTimeout(tick, 250);
      });
    };
    tick();
  });
}

function cookieValue(res) {
  const raw = [].concat(res.headers["set-cookie"] || []).join(";");
  const m = /connect\.sid=([^;]+)/.exec(raw);
  return m ? "connect.sid=" + m[1] : "";
}

(async () => {
  // Перед проверкой обновляем данные в базе: другие тесты могли положить туда свои документы.
  execFileSync(process.execPath, ["createDB.js"], { cwd: FINAL, stdio: "ignore" });

  const fd = fs.openSync(LOG, "w");
  const child = spawn(process.execPath, ["./bin/www"], {
    cwd: FINAL,
    env: Object.assign({}, process.env, { PORT: String(PORT), NODE_PATH: path.join(ROOT, "node_modules") }),
    stdio: ["ignore", fd, fd],
  });

  const problems = [];
  const ok = (cond, msg) => { if (!cond) problems.push(msg); };

  try {
    if (!(await waitFor(PORT))) throw new Error("сервер не поднялся: " + fs.readFileSync(LOG, "utf8").slice(0, 400));

    // 1. Главная страница: игры из базы, меню из базы, счётчик
    let home = await request("/");
    ok(home.status === 200, "главная → " + home.status);
    ok(home.body.includes("Detroit: Become Human"), "на главной нет карточек игр из базы");
    ok(home.body.includes("counter-value"), "на главной нет счётчика");
    ok(home.body.includes("/games/detroit"), "в меню нет ссылки на игру");
    ok((home.body.match(/class="game-card"/g) || []).length === 5, "на главной не 5 карточек игр");
    ok((home.body.match(/world-card/g) || []).length === 2, "на главной не 2 карточки вселенных");
    ok((home.body.match(/gallery-item/g) || []).length === 4, "на главной не 4 обложки в галерее");
    ok(home.body.includes("steamstatic.com"), "в карточках нет ссылки на Steam CDN");
    // Обложки для диалога: 5 карточек + 4 плитки галереи.
    ok((home.body.match(/data-image="\/images\/[a-z]+\.jpg"/g) || []).length === 9, "в карточках нет локальных обложек для диалога");
    ok(home.body.includes('data-fallback="/images/'), "нет локального запасного варианта картинок");
    ok(!/(?:href|src)="undefined"/.test(home.body), "на главной есть ссылки/картинки со значением undefined");

    // 2. Закрытая страница для гостя
    const guest = await request("/games/detroit");
    ok(guest.status === 302, "гость на /games/detroit получил " + guest.status + " вместо редиректа");
    ok(String(guest.headers.location || "").includes("/logreg"), "гость редиректится не на /logreg");

    // 3. Регистрация нового пользователя
    const regBody = "username=final_user&password=secret123";
    const reg = await request("/logreg", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(regBody) },
      body: regBody,
    });
    ok(reg.status === 302, "регистрация → " + reg.status);
    const session = cookieValue(reg);
    ok(!!session, "после регистрации нет cookie connect.sid");

    // 4. Залогиненный видит приветствие и страницу игры с обложкой
    const homeAuth = await request("/", { headers: { Cookie: session } });
    ok(homeAuth.body.includes("final_user"), "на главной нет приветствия пользователя");
    const game = await request("/games/detroit", { headers: { Cookie: session } });
    ok(game.status === 200, "залогиненный на /games/detroit → " + game.status);
    ok(game.body.includes("Detroit: Become Human"), "страница игры не заполнилась данными из базы");
    ok(/<img src="\/images\/detroit\.jpg"/.test(game.body), "на странице игры нет обложки (картинка не подставилась)");

    // 4б. Все обложки отдаются сервером
    for (const slug of ["detroit", "heavyrain", "beyond", "fahrenheit", "underwaves"]) {
      const img = await request("/images/" + slug + ".jpg");
      ok(img.status === 200, "/images/" + slug + ".jpg → " + img.status);
    }

    // 5. Неверный пароль
    const bad = await request("/logreg", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength("username=final_user&password=wrong") },
      body: "username=final_user&password=wrong",
    });
    ok(bad.status === 200 && bad.body.includes("Пароль не верный"), "нет сообщения о неверном пароле");

    // 6. Счётчик растёт в сессии
    const c1 = Number((/<p class="counter-value">(\d+)<\/p>/.exec(homeAuth.body) || [])[1] || 0);
    const again = await request("/", { headers: { Cookie: session } });
    const c2 = Number((/<p class="counter-value">(\d+)<\/p>/.exec(again.body) || [])[1] || 0);
    ok(c1 > 0 && c2 > c1, "счётчик не увеличивается (" + c1 + " → " + c2 + ")");

    // 7. Выход
    const logout = await request("/logout", {
      method: "POST",
      headers: { Cookie: session, "Content-Type": "application/x-www-form-urlencoded", "Content-Length": 0 },
    });
    ok(logout.status === 302, "logout → " + logout.status);
    const afterLogout = await request("/games/detroit", { headers: { Cookie: session } });
    ok(afterLogout.status === 302, "после выхода страница игры всё ещё открыта");

    // 8. Статика и 404
    for (const file of ["/stylesheets/cdpr.css", "/stylesheets/templatemo-electric-xtra.css",
      "/javascripts/cdpr.js", "/javascripts/games.js", "/images/qd-logo.png", "/images/hero-city.jpg"]) {
      const r = await request(file);
      ok(r.status === 200, file + " → " + r.status);
    }
    const nf = await request("/nope");
    ok(nf.status === 404, "/nope → " + nf.status);
  } catch (e) {
    problems.push(e.message);
  } finally {
    child.kill();
    try { fs.closeSync(fd); } catch (e) { /* ignore */ }
  }

  if (problems.length) {
    console.log("FAIL итоговый продукт");
    problems.forEach((p) => console.log("   · " + p));
    process.exit(1);
  }
  console.log("OK   итоговый продукт: страницы, вход, сессия, счётчик, выход — всё работает");
})();
