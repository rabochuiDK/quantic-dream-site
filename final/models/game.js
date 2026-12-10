var mongoose = require('mongoose');
var Schema = mongoose.Schema;

// Модель игры: коллекция games в базе tc2024.
var gameSchema = new Schema({
  title: { type: String, required: true },
  nick: { type: String, unique: true, required: true },
  world: String,
  avatar: String,
  genre: String,
  year: String,
  tagline: String,
  desc: String,
  detail: String,
  facts: [String],
  steam: String,
  created: { type: Date, default: Date.now }
}, { collection: 'games' });

module.exports.Game = mongoose.model('Game', gameSchema);
