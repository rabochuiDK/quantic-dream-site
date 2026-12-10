// Код, который выполняется и в браузере, и в Node.js.
var games = [
  { name: "Detroit: Become Human", year: 2018 },
  { name: "Heavy Rain", year: 2010 },
  { name: "Beyond: Two Souls", year: 2013 },
  { name: "Fahrenheit: Indigo Prophecy", year: 2005 },
  { name: "Under the Waves", year: 2023 }
];

console.log("Всего игр:", games.length);
games.forEach(function (game) {
  console.log(game.year + " — " + game.name);
});

var average = games.reduce(function (sum, game) {
  return sum + game.year;
}, 0) / games.length;

console.log("Средний год выхода:", Math.round(average));
