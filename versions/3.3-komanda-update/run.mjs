// Пункт 3.3. Команда UPDATE — $inc, $push, $set, $pull, $mul
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017");
await client.connect();
const games = client.db("learn").collection("games");

await games.deleteMany({});
await games.insertMany([
  { name: "Horny", loves: ["carrot", "papaya"], weight: 600, color: "black", vampires: 63 },
  { name: "Aurora", loves: ["carrot", "grape"], weight: 450, color: "white", vampires: 43 },
  { name: "Unicrom", loves: ["energon", "redbull"], weight: 984, color: "black", vampires: 182 },
  { name: "Roodles", loves: ["apple"], weight: 575, color: "black", vampires: 99 },
  { name: "Pilot", loves: ["apple", "watermelon"], weight: 650, color: "black", vampires: 54 },
  { name: "Dunx", loves: ["grape", "watermelon"], weight: 704, color: "black", vampires: 165 }
]);

const show = async (name) => {
  const doc = await games.findOne({ name }, { projection: { _id: 0 } });
  console.log(name, "=>", JSON.stringify(doc));
};

console.log("До изменений:");
await show("Roodles");
await games.updateOne({ name: "Roodles" }, { $inc: { weight: -10 } });
console.log("11. Roodles похудел на 10:");
await show("Roodles");

await games.updateOne({ name: "Pilot" }, { $inc: { vampires: 2 } });
console.log("12. Pilot убил ещё 2 вампиров:");
await show("Pilot");

await games.updateOne({ name: "Aurora" }, { $push: { loves: "sugar" } });
console.log("13. Aurora полюбила сахар:");
await show("Aurora");

await games.updateOne({ name: "Aurora" }, { $set: { vaccinated: true } });
console.log("14. Aurora привита:");
await show("Aurora");

console.log("15. Привитые единороги:", (await games.find({ vaccinated: true }).toArray()).map((g) => g.name).join(", "));

await games.updateOne({ name: "Dunx" }, { $pull: { loves: "grape" } });
console.log("16. Dunx разлюбил виноград:");
await show("Dunx");

await games.updateOne({ name: "Aurora" }, { $mul: { weight: 2 } });
console.log("17. Вес Aurora увеличился в два раза:");
await show("Aurora");

await client.close();
