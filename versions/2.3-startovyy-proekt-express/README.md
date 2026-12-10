# Версия 2.3. Стартовый проект Express

Учебный проект «Quantic Dream — интерактивные истории» по пособию
**«Программирование: учебный проект на JavaScript»** (Ю. П. Москалева, Симферополь, 2024).

Эта папка — отдельная версия сайта, соответствующая пункту **2.3** пособия.
Она запускается сама по себе и не зависит от соседних версий.

## Что делает этот пункт

Скелет приложения от express-generator: папки routes, views, public, bin, подключённые morgan, cookie-parser и http-errors.

## Как запустить

Первый раз в корне репозитория выполните `npm install` — все версии используют общие зависимости.


```bash
cd versions/2.3-startovyy-proekt-express
npm start
```

Сервер поднимется на http://localhost:3000. Если порт занят, задайте свой:
PowerShell — `$env:PORT=3001; npm start`, bash — `PORT=3001 npm start`.

## Файлы версии

- `app.js`
- `routes/index.js`
- `routes/users.js`
- `views/index.ejs`
- `views/error.ejs`
- `bin/www`

## Что проверить

- `npm start` → http://localhost:3000/ отдаёт главную страницу
- http://localhost:3000/users отдаёт ответ маршрутизатора users

## Снимок без запуска

Откройте `preview/index.html` — это сохранённые страницы этой версии. Сервер для просмотра не нужен.
