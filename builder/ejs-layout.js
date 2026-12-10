"use strict";
/**
 * Мини-версия того, что делает ejs-locals: рендер шаблона с layout.
 * Используется для версий, которые открываются без сервера.
 * В файлах EJS layout подключается так же, как в пособии:
 *   <% layout('./layout/page.ejs') %>
 */

const path = require("path");
const fs = require("fs");
const mini = require("./ejs-mini");

function readTemplate(file) {
  return fs.readFileSync(file, "utf8");
}

function layoutPathOf(src, file) {
  const m = /^[ \t]*<%[^%]*\blayout\(\s*['"]([^'"]+)['"]\s*\)[^%]*%>/m.exec(src);
  if (!m) return null;
  const p = m[1];
  return path.isAbsolute(p) ? p : path.join(path.dirname(file), p);
}

function render(file, data) {
  const src = readTemplate(file);
  const renderer = mini.compile(src, { filename: file });
  const locals = Object.assign({}, data, { layout: function () {} });
  const html = renderer(locals);

  const layoutFile = layoutPathOf(src, file);
  if (!layoutFile) return html;

  const layoutSrc = readTemplate(layoutFile);
  const renderLayout = mini.compile(layoutSrc, { filename: layoutFile });
  const layoutLocals = Object.assign({}, data, { body: html, layout: function () {} });
  return renderLayout(layoutLocals);
}

module.exports = { render: render };
