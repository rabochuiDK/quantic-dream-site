const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/testMongoose2024');

var Cat = require('./models/cat').Cat;

(async function () {
  // Чтобы файл можно было запускать повторно, чистим тестовую коллекцию.
  await Cat.deleteMany({});

  // Проверка валидатора: у модели обязательное поле nick.
  try {
    await new Cat({ title: "Detroit: Become Human" }).save();
    console.log("Сохранилось без nick — валидатор не сработал");
  } catch (err) {
    console.log("Сработал валидатор:", err.message);
  }

  var cat = new Cat({
    title: "Detroit: Become Human",
    nick: "detroit",
    avatar: "/images/detroit.svg",
    desc: "Детройт 2038 года: андроиды обретают волю."
  });
  await cat.save();
  console.log("Сохранено:", cat.title, "/", cat.nick);

  const all = await Cat.find({}, { _id: 0, __v: 0 });
  console.log("В коллекции games:", JSON.stringify(all));
  await mongoose.disconnect();
})();
