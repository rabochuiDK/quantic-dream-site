"use strict";
/** Данные игр Quantic Dream — они используются во всех версиях проекта. */

const GAMES = [
  {
    id: "detroit",
    slug: "detroit",
    name: "Detroit: Become Human",
    world: "detroit",
    year: "2018",
    artist: "Quantic Dream",
    tag: "ИНТЕРАКТИВНАЯ ДРАМА",
    genre: "Интерактивная драма",
    steam: "https://store.steampowered.com/app/1222140/Detroit_Become_Human/",
    image: "public/images/detroit.svg",
    short:
      "Детройт 2038 года. Андроиды обретают волю, а три героя — Коннор, Кара и Маркус — ищут своё место в мире людей.",
    tagline: "Кто решает, что значит быть человеком?",
    desc:
      "Детройт 2038 года. Андроиды всё чаще ведут себя как люди: ошибаются, боятся, надеются. Коннор, Кара и Маркус проходят каждый свой путь — и каждый выбор меняет не только их судьбу, но и мир вокруг.",
    detail:
      "Принимай решения, исследуй места, находи улики и наблюдай, как выбор влияет на сюжет. История может развиваться по множеству путей.",
    facts: ["Коннор, Кара и Маркус", "Футуристический Детройт", "Разветвлённый сюжет"],
  },
  {
    id: "heavyrain",
    slug: "heavyr",
    name: "Heavy Rain",
    world: "heavyrain",
    year: "2010",
    artist: "Quantic Dream",
    tag: "ПСИХОЛОГИЧЕСКИЙ ТРИЛЛЕР",
    genre: "Психологический триллер",
    steam: "https://store.steampowered.com/app/960910/Heavy_Rain/",
    image: "public/images/heavyrain.svg",
    short:
      "Дождь идёт неделями. Четыре героя ищут Убийцу Оригами — и каждый заплатит за свои решения свою цену.",
    tagline: "Четыре судьбы. Одна тайна.",
    desc:
      "Город тонет в дожде, а вместе с ним — в страхе. Похищения, поиски и отчаяние сводят четыре судьбы; каждая развилка ставит под сомнение, кем ты готов быть.",
    detail:
      "Кинематографичный триллер, в котором важны наблюдательность, время и непростые решения.",
    facts: ["Детективная история", "Четыре игровых персонажа", "Множество развилок"],
  },
  {
    id: "beyond",
    slug: "beyond",
    name: "Beyond: Two Souls",
    world: "beyond",
    year: "2013",
    artist: "Quantic Dream",
    tag: "ПАРАНОРМАЛЬНАЯ ДРАМА",
    genre: "Паранормальная драма",
    steam: "https://store.steampowered.com/app/960990/Beyond_Two_Souls/",
    image: "public/images/beyond.svg",
    short:
      "Джоди Холмс связана с сущностью по имени Эйден. Её жизнь — путь между двумя мирами и долгая попытка понять себя.",
    tagline: "Жизнь между двумя мирами.",
    desc:
      "Джоди с детства не одна: рядом с ней Эйден — сущность, которую никто, кроме неё, не видит. Детство в лаборатории, побег, взрослая жизнь — её история охватывает разные этапы жизни и разные ответы на один вопрос.",
    detail:
      "История охватывает разные этапы жизни Джоди и сочетает драму, приключение и сверхъестественные способности.",
    facts: ["Джоди и Эйден", "Паранормальные способности", "Кинематографичный сюжет"],
  },
  {
    id: "fahrenheit",
    slug: "fahrenheit",
    name: "Fahrenheit: Indigo Prophecy",
    world: "fahrenheit",
    year: "2005",
    artist: "Quantic Dream",
    tag: "МИСТИЧЕСКИЙ ТРИЛЛЕР",
    genre: "Мистический триллер",
    steam: "https://store.steampowered.com/app/312840/Fahrenheit_Indigo_Prophecy_Remastered/",
    image: "public/images/fahrenheit.svg",
    short:
      "Одно убийство в обычной квартире запускает цепочку событий, которую не объяснить логикой и не остановить.",
    tagline: "Тайна начинается с невозможного.",
    desc:
      "Лукас совершает невозможное — и не помнит об этом. Пока он пытается понять, что с ним происходит, город погружается в холод, а следователи идут по его следу и по следу тайны.",
    detail:
      "Интерактивный триллер объединяет детектив, мистику и историю, рассказанную с нескольких точек зрения.",
    facts: ["Мистический детектив", "Несколько точек зрения", "Ранний хит студии"],
  },
  {
    id: "underwaves",
    slug: "waves",
    name: "Under the Waves",
    world: "underwaves",
    year: "2023",
    artist: "Parallel Studio / Quantic Dream",
    tag: "АТМОСФЕРНОЕ ПРИКЛЮЧЕНИЕ",
    genre: "Атмосферное приключение",
    steam: "https://store.steampowered.com/app/1975440/Under_The_Waves/",
    image: "public/images/underwaves.svg",
    short:
      "Северное море, тишина глубин и подводная станция: тихое приключение о памяти, одиночестве и силе воды.",
    tagline: "Тишина глубин хранит воспоминания.",
    desc:
      "Стэн работает подводным инженером. Когда море становится единственным собеседником, всё, что осталось позади, поднимается из глубины — буквально и метафорически.",
    detail:
      "Исследуй морское дно, выполняй задания и постепенно раскрывай эмоциональную историю Стэна.",
    facts: ["Северное море", "Исследование под водой", "История о переживаниях"],
  },
];

const WORLD_NAMES = {
  detroit: "Детройт",
  heavyrain: "Дождь",
  beyond: "Между мирами",
  fahrenheit: "Тайна",
  underwaves: "Глубины",
};

/** Массив для data.js в версиях про MongoDB/Mongoose. */
function dataModule() {
  const rows = GAMES.map((g) => ({
    title: g.name,
    nick: g.slug,
    world: (GAMES.find((x) => x.slug === g.slug) || g).world,
    tagline: g.tagline,
    genre: g.genre,
    year: g.year,
    avatar: "/images/" + g.id + ".svg",
    page: "public/pages/" + g.slug + ".html",
    desc: g.short,
    text: g.desc,
    detail: g.detail,
    facts: g.facts,
    steam: g.steam,
  }));
  return (
    "// Данные игр Quantic Dream для базы данных.\n" +
    "var data = " +
    JSON.stringify(rows, null, 2) +
    ";\n\nmodule.exports.data = data;\n"
  );
}

const MENU = GAMES.map((g) => ({ title: g.name, nick: g.slug }));

module.exports = { GAMES, MENU, WORLD_NAMES, dataModule };
