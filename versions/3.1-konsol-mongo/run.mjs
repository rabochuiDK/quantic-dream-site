// Пункт 3.1. Консоль MongoDB
// Запуск: node run.mjs
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
console.log("Connected successfully to server");

const admin = client.db("admin");
const dbs = await admin.command({ listDatabases: 1 });
console.log("show dbs:", dbs.databases.map((d) => d.name).join(", "));

const db = client.db("learn");
const games = db.collection("games");
await games.deleteMany({});
await games.insertMany([
  { name: "Detroit: Become Human", year: 2018, studio: "Quantic Dream", loves: ["choice", "story"], rating: 9.3, copies: 8 },
  { name: "Heavy Rain", year: 2010, studio: "Quantic Dream", loves: ["thriller", "rain"], rating: 8.9, copies: 6 },
  { name: "Beyond: Two Souls", year: 2013, studio: "Quantic Dream", loves: ["drama"], rating: 8.4, copies: 5 },
  { name: "Fahrenheit", year: 2005, studio: "Quantic Dream", loves: ["mystery"], rating: 8.1, copies: 4 },
  { name: "Under the Waves", year: 2023, studio: "Parallel Studio", loves: ["ocean"], rating: 8.0, copies: 2 },
  { name: "Nomad Soul", year: 1999, studio: "Quantic Dream", loves: ["cyberpunk"], rating: 7.8, copies: 3 },
  { name: "Detroit: Become Human (PC)", year: 2019, studio: "Quantic Dream", loves: ["choice", "pc"], rating: 9.4, copies: 7 },
  { name: "Heavy Rain (PS4)", year: 2016, studio: "Quantic Dream", loves: ["thriller", "remaster"], rating: 8.6, copies: 5 },
  { name: "Beyond: Two Souls (PS4)", year: 2015, studio: "Quantic Dream", loves: ["drama", "remaster"], rating: 8.3, copies: 4 },
  { name: "Fahrenheit Remastered", year: 2016, studio: "Quantic Dream", loves: ["mystery", "remaster"], rating: 7.9, copies: 3 },
  { name: "Sea of Solitude", year: 2019, studio: "Jo-Mei Games", loves: ["ocean", "drama"], rating: 8.2, copies: 2 },
  { name: "Dustborn", year: 2024, studio: "Red Thread Games", loves: ["story", "road"], rating: 7.5, copies: 1 }
]);

console.log("db.getName() =>", db.databaseName);
console.log("db.getCollectionNames() =>", (await db.listCollections().toArray()).map((c) => c.name));
console.log("db.games.count() =>", await games.countDocuments());

// Посмотреть документ с _id и датой
console.log(await games.findOne({ name: "Detroit: Become Human" }));

await db.dropDatabase();
console.log("База learn удалена (db.dropDatabase())");
await client.close();
