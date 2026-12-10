// Пункт 3.4. Упражнения: исправляем ошибки в запросах
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
const games = client.db("learn").collection("games");

await games.deleteMany({});
await games.insertMany([
  { name: "Roodles", loves: ["apple"], weight: 575, color: "black" },
  { name: "Kenny", loves: ["grape", "lemon"], weight: 690, color: "black" },
  { name: "Pilot", loves: ["apple", "watermelon"], weight: 650, color: "black" },
  { name: "Aurora", loves: ["carrot", "grape"], weight: 450, color: "white" }
]);

const fixes = [
  ["1", '{name:"Roodles"}', () => games.updateOne({ name: "Roodles" }, { $inc: { weight: -10 } })],
  ["2", '{name:"Kenny"}', () => games.updateOne({ name: "Kenny" }, { $set: { weight: 603 } })],
  ["3", '{color:"black",weight:{$gt:500}}', () => games.countDocuments({ color: "black", weight: { $gt: 500 } })],
  ["4", '.sort({vampires:-1})', () => games.find().sort({ vampires: -1 }).limit(1).toArray()],
  ["5", '{name:"Pilot"}', () => games.countDocuments({ name: "Pilot" })],
  ["6", '{name:"Pilot"},{$pull:{loves:"apple"}}', () => games.updateOne({ name: "Pilot" }, { $pull: { loves: "apple" } })],
  ["7", '{color:"white",weight:{$lt:500}}', () => games.countDocuments({ color: "white", weight: { $lt: 500 } })],
  ["8", '{name:"Pilot"},{$inc:{vampires:2}}', () => games.updateOne({ name: "Pilot" }, { $inc: { vampires: 2 } })],
  ["9", '{name:"Roodles"},{$inc:{weight:-10}}', () => games.updateOne({ name: "Roodles" }, { $inc: { weight: -10 } })],
  ["10", '{color:"white",weight:{$gt:500}}', () => games.countDocuments({ color: "white", weight: { $gt: 500 } })],
  ["11", '{$or:[{loves:"apple"},{vampires:{$gte:63}}]}', () => games.countDocuments({ $or: [{ loves: "apple" }, { vampires: { $gte: 63 } }] })]
];

for (const [n, fixed, run] of fixes) {
  const result = await run();
  console.log("Задание " + n + " → " + fixed + " → OK", JSON.stringify(result).slice(0, 120));
}

await client.close();
