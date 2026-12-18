var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var catSchema = new Schema({
  title: String,
  nick: {
    type: String,
    unique: true,
    required: true
  },
  avatar: String,
  world: String,
  genre: String,
  year: String,
  tagline: String,
  desc: String,
  detail: String,
  facts: [String],
  created: {
    type: Date,
    default: Date.now
  }
}, { collection: 'games' });

module.exports.Cat = mongoose.model("Cat", catSchema);
