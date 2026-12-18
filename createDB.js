const { MongoClient } = require('mongodb');
var data = require("./data.js").data;

// Connection URL
const url = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);

// Database Name
const dbName = 'tc2024ch6';

async function main() {
  await client.connect();
  console.log('Connected successfully to server');
  const db = client.db(dbName);
  const collection = db.collection('games');

  // Посев данных приложения
  await collection.deleteMany({});
  const insertResult = await collection.insertMany(data);
  console.log('Inserted documents =>', insertResult.insertedCount);

  return 'done.';
}

main()
  .then(console.log)
  .catch(console.error)
  .finally(() => client.close());
