"use strict";
/**
 * Запуск портативной MongoDB, которая лежит в папке tools.
 * Так проект работает на любом компьютере без установки MongoDB.
 *
 * Скрипт ищет mongod в двух местах: внутри репозитория (tools/mongodb)
 * и рядом с ним (../tools/mongodb) — как развёрнуто на этом компьютере.
 */

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const HERE = __dirname;
const CANDIDATE_TOOLS = [
  HERE,
  path.resolve(HERE, "..", "tools"),
  path.resolve(HERE, "..", "..", "tools"),
];

function findMongod() {
  for (const dir of CANDIDATE_TOOLS) {
    const exe = process.platform === "win32" ? "mongod.exe" : "mongod";
    const candidate = path.join(dir, "mongodb", "bin", exe);
    if (fs.existsSync(candidate)) return candidate;
  }
  return "mongod"; // из PATH
}

function findDataDir(mongodPath) {
  if (mongodPath === "mongod") return path.join(HERE, "data");
  // tools/data рядом с папкой mongodb
  const toolsDir = path.resolve(path.dirname(path.dirname(mongodPath)), "..");
  return path.join(toolsDir, "data");
}

function ping(timeoutMs) {
  let MongoClient;
  try { MongoClient = require("mongodb").MongoClient; } catch (e) { return Promise.resolve(false); }
  const client = new MongoClient("mongodb://127.0.0.1:27017", {
    serverSelectionTimeoutMS: timeoutMs || 1500,
  });
  return client.connect()
    .then(() => client.db("admin").command({ ping: 1 }))
    .then(() => client.close().then(() => true))
    .catch(() => { try { client.close(); } catch (e) { /* ignore */ } return false; });
}

async function waitForReady(seconds) {
  const deadline = Date.now() + seconds * 1000;
  while (Date.now() < deadline) {
    if (await ping(1200)) return true;
    await new Promise((r) => setTimeout(r, 900));
  }
  return false;
}

async function start() {
  // База уже запущена — второй экземпляр не нужен.
  if (await ping(800)) {
    console.log("MongoDB уже запущена: mongodb://127.0.0.1:27017");
    return true;
  }

  const mongod = findMongod();
  const dataDir = findDataDir(mongod);
  const dbPath = path.join(dataDir, "db");
  const logPath = path.join(dataDir, "log", "mongod.log");
  fs.mkdirSync(dbPath, { recursive: true });
  fs.mkdirSync(path.dirname(logPath), { recursive: true });

  console.log("Запускаем MongoDB:", mongod);
  const child = spawn(mongod, [
    "--dbpath", dbPath,
    "--port", process.env.MONGO_PORT || "27017",
    "--bind_ip", "127.0.0.1",
    "--logpath", logPath,
    "--quiet",
  ], { stdio: "ignore", detached: true });
  child.on("error", (err) => {
    console.error("Не удалось запустить mongod:", err.message);
  });
  child.unref();

  if (await waitForReady(40)) {
    console.log("MongoDB готова: mongodb://127.0.0.1:27017");
    return true;
  }
  throw new Error("MongoDB не ответила за 40 секунд. Лог: " + logPath);
}

module.exports = { start, ping, waitForReady, findMongod };

if (require.main === module) {
  start().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
