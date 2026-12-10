// Пункт 3.2. Команда FIND — 10 упражнений
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
const db = client.db("learn");
const games = db.collection("games");
await games.deleteMany({});

await games.insertMany([
  { name: "Horny", birthday: new Date(1992, 2, 13), loves: ["carrot", "papaya"], weight: 600, color: "black", vampires: 63 },
  { name: "Aurora", birthday: new Date(1991, 0, 24), loves: ["carrot", "grape"], weight: 450, color: "white", vampires: 43 },
  { name: "Unicrom", birthday: new Date(1973, 1, 9), loves: ["energon", "redbull"], weight: 984, color: "black", vampires: 182 },
  { name: "Roodles", birthday: new Date(1979, 7, 18), loves: ["apple"], weight: 575, color: "black", vampires: 99 },
  { name: "Solnara", birthday: new Date(1985, 6, 4), loves: ["apple", "carrot", "chocolate"], weight: 550, color: "white", vampires: 80 },
  { name: "Ayna", birthday: new Date(1998, 2, 7), loves: ["strawberry", "lemon"], weight: 733, color: "white", vampires: 40 },
  { name: "Kenny", birthday: new Date(1997, 6, 1), loves: ["grape", "lemon"], weight: 690, color: "black", vampires: 39 },
  { name: "Raleigh", birthday: new Date(2005, 4, 3), loves: ["apple", "sugar"], weight: 421, color: "black", vampires: 2 },
  { name: "Leia", birthday: new Date(2001, 9, 8), loves: ["apple", "watermelon"], weight: 601, color: "white", vampires: 33 },
  { name: "Pilot", birthday: new Date(1997, 2, 1), loves: ["apple", "watermelon"], weight: 650, color: "black", vampires: 54 },
  { name: "Nimue", birthday: new Date(1999, 11, 20), loves: ["grape", "carrot"], weight: 540, color: "white" },
  { name: "Dunx", birthday: new Date(1976, 6, 18), loves: ["grape", "watermelon"], weight: 704, color: "black", vampires: 165 }
]);

const queries = [
  ["1. Чёрные тяжелее 700", { color: "black", weight: { $gt: 700 } }],
  ["2. Не чёрные, вес не меньше 701", { color: { $ne: "black" }, weight: { $gte: 701 } }],
  ["3. Без статистики вампиров", { vampires: { $exists: false } }],
  ["4. Белые легче 500", { color: "white", weight: { $lt: 500 } }],
  ["5. Сколько не весят 600", { weight: { $ne: 600 } }],
  ["6. Чёрные + арбузы или вес > 900", { color: "black", $or: [{ loves: "watermelon" }, { weight: { $gt: 900 } }] }],
  ["7. Сколько любят яблоки или морковку", { $or: [{ loves: "apple" }, { loves: "carrot" }] }],
  ["8. Не любят ни яблок, ни морковки", { $nor: [{ loves: "apple" }, { loves: "carrot" }] }],
  ["9. Любят виноград или морковку", { $or: [{ loves: "grape" }, { loves: "carrot" }] }],
  ["10. Яблоки или убили вампиров >= 63", { $or: [{ loves: "apple" }, { vampires: { $gte: 63 } }] }]
];

for (const [label, query] of queries) {
  const found = await games.find(query).toArray();
  console.log(label + " → " + found.length + " шт.: " + found.map((g) => g.name).join(", "));
}

await client.close();
