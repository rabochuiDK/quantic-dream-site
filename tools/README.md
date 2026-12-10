# Служебные скрипты

Портативная MongoDB, чтобы проект работал без установки базы данных.

| Файл | Что делает |
|---|---|
| `db-start.js` | запускает `mongod` из `tools/mongodb` (или из `../tools/mongodb`) |
| `db-stop.js` | останавливает MongoDB |
| `db-seed.js` | запускает базу и наполняет её данными игр |

```bash
node tools/db-start.js   # mongodb://127.0.0.1:27017
node tools/db-seed.js    # данные в базу tc2024
node tools/db-stop.js    # остановить
```

Данные базы лежат в `tools/data/db`, лог — в `tools/data/log/mongod.log`.

Если MongoDB уже установлена в системе и запущена как служба, скрипты её просто используют.
