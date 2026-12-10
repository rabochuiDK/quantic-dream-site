"use strict";
/**
 * Автопроверка всех версий: запускаем каждую и проверяем ключевые адреса.
 * Запуск: node tests/smoke.js           — все версии
 *         node tests/smoke.js 4.4 8.3    — только указанные пункты
 *
 * Логи дочерних процессов пишутся в tests/.logs — так тест работает и под песочницей.
 */

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");

const ROOT = path.resolve(__dirname, "..");
const VERSIONS = path.join(ROOT, "versions");
const NODE_MODULES = path.join(ROOT, "node_modules");
const LOGS = path.join(__dirname, ".logs");
fs.mkdirSync(LOGS, { recursive: true });

const list = JSON.parse(fs.readFileSync(path.join(VERSIONS, "index.json"), "utf8"));
const only = process.argv.slice(2);
const targets = only.length ? list.filter((v) => only.includes(v.chapter)) : list;

function readLog(file) {
  try { return fs.readFileSync(file, "utf8"); } catch (e) { return ""; }
}

function child(dir, file, env, logFile) {
  const fd = fs.openSync(logFile, "w");
  const c = spawn(process.execPath, [file], {
    cwd: dir,
    env: Object.assign({}, process.env, { NODE_PATH: NODE_MODULES }, env || {}),
    stdio: ["ignore", fd, fd],
  });
  return { child: c, close: () => { try { fs.closeSync(fd); } catch (e) { /* уже закрыт */ } } };
}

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
        timeout: 8000,
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode, body, headers: res.headers }));
      }
    );
    req.on("timeout", () => { req.destroy(); resolve({ status: 0, body: "timeout" }); });
    req.on("error", (e) => resolve({ status: 0, body: e.message }));
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

function waitFor(port, tries) {
  tries = tries || 80;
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

function runScript(dir, file, logFile) {
  return new Promise((resolve) => {
    const { child: c, close } = child(dir, file, {}, logFile);
    const timer = setTimeout(() => c.kill(), 60000);
    c.on("close", (code) => {
      clearTimeout(timer);
      close();
      resolve({ code, out: readLog(logFile) });
    });
    c.on("error", (e) => {
      clearTimeout(timer);
      close();
      resolve({ code: -1, out: "spawn: " + e.message });
    });
  });
}

/* Ожидаемые адреса по стадиям */
const SESSION_STAGES = [
  "session", "cookie", "session-store", "counter", "global-nav",
  "logreg-page", "user-model", "auth-data", "auth-logic", "global-user",
  "auth-error", "logout", "check-auth",
];

function routesFor(v) {
  const s = v.stage;
  if (s === "plain") return ["/"];
  if (s === "post-form") return ["/"];
  if (s === "scaffold" || s === "scaffold-ejs") return ["/", "/users", "/nope"];
  if (["routers", "template", "layout", "bootstrap", "navmenu"].includes(s)) {
    return ["/", "/detroit", "/heavyr", "/beyond", "/fahrenheit", "/waves", "/nope"];
  }
  if (s === "route-param") return ["/", "/games/detroit", "/nope"];
  if (s === "app-db") return ["/", "/detroit", "/nope"];
  if (["db-read", "cleanup"].includes(s)) return ["/", "/games/detroit", "/games/heavyr", "/games/unknown"];
  if (["session", "cookie", "session-store"].includes(s)) return ["/", "/games/detroit"];
  if (["counter", "global-nav"].includes(s)) return ["/", "/games/detroit"];
  if (["logreg-page", "user-model", "auth-data", "auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(s)) {
    return ["/", "/logreg", "/games/detroit"];
  }
  return ["/"];
}

async function checkServerVersion(v) {
  const dir = path.join(VERSIONS, v.slug);
  const logFile = path.join(LOGS, v.chapter + ".log");
  const entry = v.stage === "plain" || v.stage === "post-form" ? "app.js" : "./bin/www";
  const { child: c, close } = child(dir, entry, { PORT: String(v.port) }, logFile);
  const problems = [];

  const up = await waitFor(v.port);
  if (!up) {
    c.kill();
    close();
    return { ok: false, problems: ["сервер не запустился: " + readLog(logFile).slice(0, 500)] };
  }

  for (const r of routesFor(v)) {
    const res = await request(v.port, r);
    if (r === "/nope") {
      if (res.status !== 404) problems.push(r + " → " + res.status + " (ожидалась 404)");
    } else if (r === "/games/unknown") {
      // По пособию роутер отдаёт next(new Error(...)) — это страница ошибки со статусом 500.
      if (res.status !== 500 && res.status !== 404) problems.push(r + " → " + res.status + " (ожидалась ошибка)");
    } else if (v.stage === "check-auth" && r === "/games/detroit") {
      if (res.status !== 302) problems.push(r + " → " + res.status + " (гость должен получать редирект)");
    } else if (res.status !== 200) {
      problems.push(r + " → " + res.status + " " + String(res.body).slice(0, 200));
    } else {
      // Проверяем, что шаблоны не вывели undefined вместо ссылок, картинок и атрибутов.
      const undef = String(res.body).match(/(?:href|src|data-world)="undefined"/g);
      if (undef) problems.push(r + " → на странице " + undef.length + " пустых значений (undefined)");
    }
  }

  if (v.stage === "post-form") {
    const body = "text=" + encodeURIComponent("Тест отправки");
    const res = await request(v.port, "/submit_result", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) },
      body,
    });
    if (res.status !== 200 || !String(res.body).includes("Тест отправки")) {
      problems.push("POST /submit_result → " + res.status + " " + String(res.body).slice(0, 150));
    }
  }

  if (["auth-logic", "global-user", "auth-error", "logout", "check-auth"].includes(v.stage)) {
    const body = "username=smoke_user&password=secret123";
    const res = await request(v.port, "/logreg", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) },
      body,
    });
    if (res.status !== 302) problems.push("POST /logreg → " + res.status + " (ожидался редирект 302)");
  }

  if (SESSION_STAGES.includes(v.stage)) {
    const res = await request(v.port, "/");
    const setCookie = String(res.headers["set-cookie"] || "");
    if (!setCookie.includes("connect.sid")) problems.push("нет cookie connect.sid на главной");
    if (v.stage === "cookie" && !setCookie.includes("greeting")) problems.push("нет cookie greeting");
  }

  c.kill();
  close();
  if (problems.length) {
    const log = readLog(logFile);
    if (/Error:|error:/.test(log)) problems.push("в логе сервера есть ошибка: " + log.split("\n").filter((l) => /Error/.test(l))[0]);
  }
  return { ok: problems.length === 0, problems };
}

async function checkScriptVersion(v) {
  const dir = path.join(VERSIONS, v.slug);
  const logFile = path.join(LOGS, v.chapter + ".log");
  let file;
  if (v.stage === "js-exec") file = "file.js";
  else if (v.stage.startsWith("mongo-")) file = "run.mjs";
  else if (v.stage.startsWith("mongoose")) file = "testMongoose.js";
  else file = "createDB.js";

  const r = await runScript(dir, file, logFile);
  const problems = [];
  if (r.code !== 0) problems.push("код выхода " + r.code + ": " + r.out.slice(-500));
  if (!r.out.trim()) problems.push("пустой вывод");
  return { ok: problems.length === 0, problems, out: r.out };
}

const SCRIPT_STAGES = ["js-exec", "connect-db", "data-module", "seed", "mongoose-orm", "mongoose-schema", "mongoose-model"];

function isScriptVersion(stage) {
  return SCRIPT_STAGES.includes(stage) || stage.startsWith("mongo-");
}

(async () => {
  const results = [];
  for (const v of targets) {
    const isScript = isScriptVersion(v.stage);
    let res;
    try {
      res = isScript ? await checkScriptVersion(v) : await checkServerVersion(v);
    } catch (e) {
      res = { ok: false, problems: [e.message] };
    }
    results.push({ v, res });
    console.log((res.ok ? "OK   " : "FAIL ") + v.chapter.padEnd(5) + v.title);
    if (!res.ok) res.problems.forEach((p) => console.log("       · " + p));
    if (isScript && res.out) {
      console.log("       " + res.out.trim().split("\n").slice(0, 4).join("\n       "));
    }
  }

  const failed = results.filter((r) => !r.res.ok);
  console.log("\nПроверено: " + results.length + ", успешно: " + (results.length - failed.length) + ", с ошибками: " + failed.length);
  process.exit(failed.length ? 1 : 0);
})();
