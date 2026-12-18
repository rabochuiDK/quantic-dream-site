# Quantic Dream — учебный проект на JavaScript

Фанатский сайт об интерактивных историях Quantic Dream: одностраничник с разделами «Вселенные», «Игротека», «Обложки», «Скриншоты» и «О студии», карточки пяти игр и модальные окна.
Проект собран по пособию **«Программирование: учебный проект на JavaScript»** (Ю. П. Москалева, Симферополь, 2026) и развивается от Express/EJS до MongoDB, сессий и регистрации игроков.

**Эта ветка:** `7_3` — пункт 7.3. Создание модели данных приложения.

**Полная версия:** [`main`](https://github.com/rabochuiDK/quantic-dream-site) — итоговый продукт, пункт 10.8. Всего 29 веток: `4_1` … `10_8`, по одной на подпункт пособия; главы 2 и 3 в проект не входят.

**Запуск из папки проекта** при работающей локальной MongoDB:

```powershell
npm install
node createDB.js
node testMongoose.js
npm start
```

Открыть [сайт](http://127.0.0.1:3000/). Остановка — `Ctrl+C`.

[Все этапы и проверки](https://github.com/rabochuiDK/quantic-dream-site/blob/main/docs/requirements.md). Дизайн — [Electric Xtra / TemplateMo](https://templatemo.com/tm-596-electric-xtra); игры и изображения принадлежат их правообладателям.
