EJS_COMPILED = `var __lines = [];
var __escape = function (v) {
  if (v === undefined || v === null) return "";
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&#34;").replace(/'/g, "&#39;");
};
var __push = function (s) { __lines.push(s); };
try {
`;
EJS_COMPILED_END = `
} catch (e) { if (!e.__ejs) { e.__ejs = true; e.message = "Ошибка в шаблоне " + __filename + ": " + e.message; } throw e; }
return __lines.join("");
`;
console.log("[[EXPRESS-EJS-RUNTIME]]");
