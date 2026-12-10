"use strict";
/**
 * Собирает требуемую структуру веток прямо в этом репозитории, не трогая рабочее дерево:
 *
 *   main        — стартовое состояние: исходный сайт и каркас учебного проекта;
 *   v2-1 … v10-8 — ветки по пунктам пособия, от младшей к старшей;
 *                  каждая следующая добавляет в versions/ одну версию;
 *   final       — итоговый продукт и статичная сборка для GitHub Pages
 *                  (её открывает сайт на GitHub Pages из папки docs).
 *
 * Коммиты строятся через временный индекс и commit-tree, поэтому файлы
 * в рабочей папке не переключаются и ничего не теряется.
 *
 * Запуск: node builder/build-branches.js
 */

const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const VER = JSON.parse(fs.readFileSync(path.join(ROOT, "versions", "index.json"), "utf8"));
const IDX = path.join(ROOT, ".git", "qd-index");
const TMP_FILES = [];

/** git с выводом в файл (в песочнице нельзя перехватывать pipe). */
function git(args, opts) {
  opts = opts || {};
  const tmp = path.join(os.tmpdir(), "qd-b-" + process.pid + "-" + Math.random().toString(36).slice(2) + ".log");
  const fd = fs.openSync(tmp, "w");
  const env = Object.assign({}, process.env, opts.env || {});
  if (opts.index) env.GIT_INDEX_FILE = opts.index;
  const res = spawnSync("git", args, {
    cwd: opts.cwd || ROOT,
    env,
    stdio: ["ignore", fd, fd],
  });
  fs.closeSync(fd);
  let out = "";
  try { out = fs.readFileSync(tmp, "utf8"); } catch (e) { out = ""; }
  try { fs.unlinkSync(tmp); } catch (e) { /* ignore */ }
  if (res.error) throw new Error("git " + args.join(" ") + ": " + res.error.message);
  if (res.status !== 0) throw new Error("git " + args.join(" ") + " → код " + res.status + ":\n" + out.slice(0, 700));
  return out.trim();
}

/** Добавляет пути во временный индекс и возвращает дерево. */
function makeTree(parentTree, paths) {
  if (fs.existsSync(IDX)) fs.unlinkSync(IDX);
  git(["read-tree", parentTree || "--empty"], { index: IDX, env: { } , cwd: ROOT });
  if (paths.length) {
    git(["add", "-A", "--"].concat(paths), { index: IDX });
  }
  return git(["write-tree"], { index: IDX });
}

/** Создаёт коммит и возвращает его sha. */
function commit(tree, parent, message) {
  const args = ["commit-tree", tree, "-m", message];
  if (parent) args.push("-p", parent);
  return git(args, {
    env: {
      GIT_AUTHOR_NAME: "Quantic Dream Project",
      GIT_AUTHOR_EMAIL: "project@localhost",
      GIT_COMMITTER_NAME: "Quantic Dream Project",
      GIT_COMMITTER_EMAIL: "project@localhost",
    },
  });
}

function setBranch(name, sha) {
  git(["update-ref", "refs/heads/" + name, sha]);
}

function rmTmp() {
  for (const p of TMP_FILES) {
    try { fs.rmSync(p, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  }
}

/* ---------------- main: стартовое состояние ---------------- */

// Исходный сайт кладём в рабочую папку временно, чтобы проиндексировать.
const ORIGINAL = path.join(ROOT, "site-original");
fs.rmSync(ORIGINAL, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, "..", "quantic-dream-site-main"), ORIGINAL, { recursive: true });
TMP_FILES.push(ORIGINAL);

const starterReadme = `# Quantic Dream — учебный проект на JavaScript

Стартовое состояние репозитория.

- \`site-original/\` — исходный статичный сайт Quantic Dream (точка отсчёта)
- \`builder/\` — сборщик версий по пособию
- \`tools/\` — запуск портативной MongoDB и посев данных
- \`tests/\` — автопроверки

Версии по пунктам пособия лежат в отдельных ветках: \`v2-1\`, \`v2-2\`, … \`v10-8\`.
Итоговый продукт — в ветке \`final\` (она же открывает сайт на GitHub Pages).
`;
const README = path.join(ROOT, "README.md");
const readmeBackup = fs.readFileSync(README, "utf8");
const gitignore = path.join(ROOT, ".gitignore");
const gitignoreBackup = fs.readFileSync(gitignore, "utf8");

fs.writeFileSync(README, starterReadme, "utf8");
fs.writeFileSync(gitignore, gitignoreBackup + "\n.branches/\n.tools/\n", "utf8");

const mainTree = makeTree(null, [
  "site-original",
  "builder",
  "tools",
  "tests",
  "package.json",
  "README.md",
  ".gitignore",
]);
const mainSha = commit(mainTree, null, "Стартовое состояние: исходный сайт и каркас учебного проекта");
setBranch("main", mainSha);
console.log("main → " + mainSha.slice(0, 8));

// Возвращаем README и .gitignore, убираем временный исходный сайт.
fs.writeFileSync(README, readmeBackup, "utf8");
fs.writeFileSync(gitignore, gitignoreBackup, "utf8");
fs.rmSync(ORIGINAL, { recursive: true, force: true });
TMP_FILES.length = 0;

/* ---------------- ветки версий ---------------- */

let parent = mainSha;
let parentTree = mainTree;
const versionPaths = [];

for (const v of VER) {
  const branch = "v" + v.chapter.replace(/\./g, "-");
  const dir = "versions/" + v.slug;
  versionPaths.push(dir);

  // Описание ветки
  const branchFile = path.join(ROOT, dir, "BRANCH.md");
  const branchNote = `# Ветка ${branch} — пункт ${v.chapter}

${v.title}

Ветка содержит накопительно все версии от 2.1 до ${v.chapter}:
каждая версия лежит в своей папке \`versions/<пункт>\` и запускается отдельно.

Новая в этой ветке — \`versions/${v.slug}\`.

\`\`\`bash
cd versions/${v.slug}
npm install
npm start
\`\`\`
`;
  fs.writeFileSync(branchFile, branchNote, "utf8");

  const tree = makeTree(parentTree, versionPaths.concat([dir + "/BRANCH.md"]));
  const sha = commit(tree, parent, `Пункт ${v.chapter}. ${v.title}`);
  setBranch(branch, sha);
  console.log("ветка " + branch + " → " + sha.slice(0, 8));

  parent = sha;
  parentTree = tree;
}

/* ---------------- final: итоговый продукт ---------------- */

const finalPaths = ["final"];
const finalTree = makeTree(parentTree, versionPaths.concat(finalPaths));

// README для ветки final
const finalReadme = `# Quantic Dream — учебный проект на JavaScript

Фанатский сайт об интерактивных историях Quantic Dream, собранный по пособию
**«Программирование: учебный проект на JavaScript»** (Ю. П. Москалева, Симферополь, 2026).

## Ветки

| Ветка | Что внутри |
|---|---|
| \`main\` | стартовое состояние: исходный сайт и каркас проекта |
| \`v2-1\` … \`v10-8\` | версии по пунктам пособия, каждая следующая добавляет одну версию |
| \`final\` | итоговый продукт и статичная сборка для GitHub Pages |

## Итоговый продукт (\`final/\`)

Сайт на Express + MongoDB + Mongoose + EJS в оформлении одностраничника:
первый экран с фоном города, «Вселенные», «Игротека» с пятью карточками,
цитата, «Обложки», «Скриншоты», «О студии», затем счётчик сессии.

\`\`\`bash
npm install
npm run db:start     # портативная MongoDB, устанавливать не нужно
npm run db:seed      # данные игр в базу tc2024
npm start            # http://localhost:3000
\`\`\`

## Версии по пунктам

Глава 2 — Express: 2.1–2.5 · Глава 3 — MongoDB: 3.1–3.4 ·
Глава 4 — маршрутизаторы и шаблоны: 4.1–4.4 · Глава 5 — навигация: 5.1–5.2 ·
Глава 6 — mongodb: 6.1–6.3 · Глава 7 — mongoose: 7.1–7.3 ·
Глава 8 — вывод данных: 8.1–8.4 · Глава 9 — сессии: 9.1–9.5 ·
Глава 10 — аутентификация: 10.1–10.8

Каждая версия запускается отдельно:

\`\`\`bash
cd versions/8.3-izvlechenie-dannyh
npm start
\`\`\`

## GitHub Pages

Сайт открывается из папки \`final/docs\` ветки \`final\`: это заранее отрисованные
страницы, стили, скрипты и картинки.

На GitHub Pages работают разделы, карточки, галерея, модальные окна и фильтры.
Вход, сессия, счётчик и база данных требуют запущенного приложения (\`npm start\`):
Pages отдаёт только статические файлы.

## Проверки

\`\`\`bash
npm run check        # все 38 версий
npm run test:final   # итоговый сайт
npm run test:static  # статичная сборка для Pages
\`\`\`

Игры и изображения © Quantic Dream и их правообладатели. Проект учебный.
`;

const finalReadmePath = path.join(ROOT, "README-final.md");
fs.writeFileSync(finalReadmePath, finalReadme, "utf8");
TMP_FILES.push(finalReadmePath);

// README ветки final: подменяем blob README.md и добавляем final/
const blobReadme = git(["hash-object", "-w", finalReadmePath], { index: IDX });
git(["update-index", "--add", "--replace", "--cacheinfo", "100644," + blobReadme + ",README.md"], { index: IDX });

// Добавляем final/ (итоговый продукт и docs для GitHub Pages)
git(["add", "-A", "--", "final"], { index: IDX });

const treeFinal = git(["write-tree"], { index: IDX });
const finalSha = commit(treeFinal, parent, "Итоговый продукт и статичная сборка для GitHub Pages");
setBranch("final", finalSha);
console.log("ветка final → " + finalSha.slice(0, 8));

/* ---------------- итог ---------------- */

if (fs.existsSync(IDX)) fs.unlinkSync(IDX);
rmTmp();

console.log("\nВетки в репозитории:");
console.log(git(["branch", "--format=%(refname:short)"]));
