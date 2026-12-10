"use strict";
/**
 * Небольшой компилятор подмножества EJS, который используется в версиях проекта.
 * Поддерживает: <% %>, <%= %>, <%- %>, <%# %>, <%% , закрытие -%> , <%_ _%>.
 * Нужен для того, чтобы версии можно было открыть как обычные HTML-файлы без сервера.
 */

function compile(src, opts) {
  opts = opts || {};
  const filename = opts.filename || "template.ejs";
  let code = "var __s = [];\n";
  let i = 0;
  const len = src.length;

  function pushText(text) {
    if (text) code += "__s.push(" + JSON.stringify(text) + ");\n";
  }

  while (i < len) {
    const open = src.indexOf("<%", i);
    if (open < 0) {
      pushText(src.slice(i));
      break;
    }
    pushText(src.slice(i, open));

    // literal <%% escapes to <%
    if (src.startsWith("<%%", open)) {
      pushText("<%");
      i = open + 3;
      continue;
    }

    const close = src.indexOf("%>", open + 2);
    if (close < 0) throw new Error("Незакрытый тег EJS в " + filename);

    let trimBefore = false;
    let trimAfter = false;
    let bodyStart = open + 2;
    if (src[bodyStart] === "_") { trimBefore = true; bodyStart++; }

    let body = src.slice(bodyStart, close);
    if (body.endsWith("-")) { trimAfter = true; body = body.slice(0, -1); }
    if (body.endsWith("_")) { trimBefore = true; body = body.slice(0, -1); }

    // <%_ ... _%> removes whitespace around the tag
    if (trimBefore) {
      const m = /[ \t\r\n]+$/.exec(src.slice(0, open));
      if (m) {
        const cur = code;
        const lastPush = /__s\.push\(("(?:[^"\\]|\\.)*")\);$/;
        const match = lastPush.exec(cur);
        if (match) {
          const text = JSON.parse(match[1]);
          const kept = text.replace(/[ \t\r\n]+$/, "");
          code = cur.slice(0, match.index) + (kept ? "__s.push(" + JSON.stringify(kept) + ");\n" : "");
        }
      }
    }

    const mode = body[0];
    if (mode === "=" || mode === "-" || mode === "#") {
      const expr = body.slice(1);
      if (mode === "=") {
        code += "__s.push(__esc((" + expr + ")));\n";
      } else if (mode === "-") {
        code += "__s.push(((" + expr + ") == null ? '' : (" + expr + ")));\n";
      } // # → комментарий, кода не генерируем
    } else {
      code += body + "\n";
    }

    i = close + 2;
    if (trimAfter) {
      if (src[i] === "\r") i++;
      if (src[i] === "\n") i++;
    }
  }

  code += "return __s.join('');\n";

  const fn = new Function(
    "locals",
    "with (locals) {\n" + code + "}\n"
  );

  return function render(locals) {
    try {
      return fn(Object.assign({ __esc: esc }, locals || {}));
    } catch (err) {
      const e = new Error("Ошибка в шаблоне " + filename + ": " + err.message);
      e.stack = err.stack;
      throw e;
    }
  };
}

function esc(value) {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&#34;")
    .replace(/'/g, "&#39;");
}

module.exports = { compile: compile, esc: esc };
