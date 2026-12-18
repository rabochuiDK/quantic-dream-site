// Пункт 7.2: явная Schema и собственный метод модели.
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/testMongoose2026');

var catSchema = new mongoose.Schema({
  name: { type: String, required: true },
  created: { type: Date, default: Date.now }
});

// Собственный метод схемы: вызывается у документа.
catSchema.methods.meow = function () {
  return this.name + " сказал мяу";
};

const Cat = mongoose.model('Cat', catSchema);

(async function () {
  await Cat.deleteMany({});
  const kitty = new Cat({ name: 'Пушок' });
  await kitty.save();
  console.log(kitty.meow());

  // Обязательное поле проверяется валидатором.
  try {
    await new Cat({}).save();
    console.log('Сохранилось без имени — валидатор не сработал');
  } catch (err) {
    console.log('Сработал валидатор:', err.message);
  }
  await mongoose.disconnect();
})();
