"use strict";
/**
 * Проверяет, что все ссылки в статичных снимках (preview) ведут на существующие файлы:
 * стили, скрипты, картинки и соседние html-страницы.
 * Запуск: node tests/links.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const VERSIONS = path.join(ROOT, "versions");

let checked = 0;
const broken = [];

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

for (const slug of fs.readdirSync(VERSIONS)) {
  const previewDir = path.join(VERSIONS, slug, "preview");
  if (!fs.existsSync(previewDir)) continue;

  for (const file of fs.readdirSync(previewDir).filter((f) => f.endsWith(".html"))) {
    const html = fs.readFileSync(path.join(previewDir, file), "utf8");
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);

    for (const ref of refs) {
      if (/^(https?:|mailto:|#|data:)/.test(ref)) continue;
      checked += 1;
      // Ссылки в снимке относительны папки preview.
      const target = path.resolve(previewDir, ref.split("#")[0]);
      if (!fs.existsSync(target)) {
        broken.push(slug + "/preview/" + file + " → " + ref);
      }
    }
  }
}

if (broken.length) {
  console.log("FAIL ссылки в снимках (" + broken.length + "):");
  broken.slice(0, 25).forEach((b) => console.log("   · " + b));
  process.exit(1);
}
console.log("OK   ссылки в снимках: проверено " + checked + ", битых нет");
