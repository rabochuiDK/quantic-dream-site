# Версия 9.1. Установка express-session и настройка cookie

Учебный проект «Quantic Dream — интерактивные истории» по пособию
**«Программирование: учебный проект на JavaScript»** (Ю. П. Москалева, Симферополь, 2024).

Эта папка — отдельная версия сайта, соответствующая пункту **9.1** пособия.
Она запускается сама по себе и не зависит от соседних версий.

## Что делает этот пункт

Модуль express-session: настройки secret, maxAge, proxy, resave, saveUninitialized; в браузере появляется connect.sid.

## Как запустить

Первый раз в корне репозитория выполните `npm install` — все версии используют общие зависимости.

MongoDB устанавливать не нужно: она лежит в `tools/` в корне репозитория.

```bash
node ../tools/db-start.js      # запустить портативную MongoDB
```

```bash
node createDB.js               # посев данных в базу tc2024
```

```bash
cd versions/9.1-express-session
$env:PORT=3000; npm start
```

Сервер поднимется на http://localhost:3000. Если порт занят, задайте свой:
PowerShell — `$env:PORT=3001; npm start`, bash — `PORT=3001 npm start`.

## Файлы версии

- `app.js`
- `package.json`

## Что проверить

- В Application → Cookies есть connect.sid
- Куки живут 1 минуту

## Снимок без запуска

Откройте `preview/index.html` — это сохранённые страницы этой версии. Сервер для просмотра не нужен.
