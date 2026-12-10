/**
 * Посев данных: записывает игры Quantic Dream в коллекцию games базы tc2024.
 * Запуск: node createDB.js
 */
const { MongoClient } = require('mongodb');
var data = require("./data.js").data;

const url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const dbName = 'tc2024';

async function main() {
  const client = new MongoClient(url);
  await client.connect();
  console.log('Connected successfully to server');

  const db = client.db(dbName);
  const collection = db.collection('games');

  // Чтобы посев можно было запускать повторно, очищаем коллекцию.
  await collection.deleteMany({});
  const insertResult = await collection.insertMany(data);
  console.log('Inserted documents =>', insertResult.insertedCount);

  // Индекс для быстрого поиска по адресу игры и уникальности nick.
  await collection.createIndex({ nick: 1 }, { unique: true });
  console.log('Индекс по полю nick создан');

  await client.close();
  return 'done.';
}

main()
  .then(console.log)
  .catch((err) => {
    console.error('Ошибка посева:', err.message);
    process.exit(1);
  });
