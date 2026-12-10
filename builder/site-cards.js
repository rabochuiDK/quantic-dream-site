"use strict";
/**
 * Каталог игр Quantic Dream для шаблонов: из него строятся карточки, галерея,
 * страницы и меню в оформлении сайта.
 */

const CDN = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/";

/** Игры в порядке каталога сайта. */
const CARDS = [
  {
    game: "detroit",
    world: "detroit",
    worldClass: "witcher-world",
    appId: "1222140",
    fallback: "/images/detroit.svg",
    title: "Detroit: Become Human",
    short: "Детройт",
    subtitle: "Город на пороге перемен",
    caption: "Детройт: Город на пороге перемен",
    eyebrow: "ИНТЕРАКТИВНАЯ ДРАМА",
    worldEyebrow: "ЧЕЛОВЕК. МАШИНА. СВОБОДА.",
    worldText:
      "Будущее, где андроиды обретают сознание, а человечество вынуждено пересмотреть само понятие свободы.",
    worldLabel: "Исследовать Детройт",
    text:
      "В Детройте 2038 года андроиды начинают проявлять собственную волю. Следи за историями Коннора, Кары и Маркуса — решения определят их судьбы.",
    year: "2018",
    genre: "Интерактивная драма",
    tagline: "Кто решает, что значит быть человеком?",
    detail:
      "Принимай решения, исследуй места, находи улики и наблюдай, как выбор влияет на сюжет. История может развиваться по множеству путей.",
    facts: ["Коннор, Кара и Маркус", "Футуристический Детройт", "Разветвлённый сюжет"],
    slug: "detroit",
  },
  {
    game: "heavyrain",
    world: "heavyrain",
    worldClass: "cyber-world",
    appId: "960910",
    fallback: "/images/heavyrain.svg",
    title: "Heavy Rain",
    short: "Heavy Rain",
    subtitle: "Дождь скрывает правду",
    caption: "Heavy Rain: Дождь скрывает правду",
    eyebrow: "ПСИХОЛОГИЧЕСКИЙ ТРИЛЛЕР",
    year: "2010",
    genre: "Психологический триллер",
    tagline: "Четыре судьбы. Одна тайна.",
    text: "Четыре героя пытаются раскрыть тайну Убийцы Оригами. Время ограничено, а каждое решение может изменить расследование.",
    detail: "Кинематографичный триллер, в котором важны наблюдательность, время и непростые решения.",
    facts: ["Детективная история", "Четыре игровых персонажа", "Множество развилок"],
    slug: "heavyr",
  },
  {
    game: "beyond",
    world: "beyond",
    worldClass: "cyber-world",
    appId: "960990",
    fallback: "/images/beyond.svg",
    title: "Beyond: Two Souls",
    short: "Beyond: Two Souls",
    subtitle: "Между двумя мирами",
    caption: "Beyond: Two Souls: Между двумя мирами",
    eyebrow: "ПАРАНОРМАЛЬНАЯ ДРАМА",
    worldEyebrow: "ТАЙНА. ПАМЯТЬ. ВЫБОР.",
    worldText:
      "Джоди Холмс связана с загадочной сущностью по имени Эйден. Её жизнь — путь между реальностью и неизвестным.",
    worldLabel: "Узнать историю Джоди",
    year: "2013",
    genre: "Паранормальная драма",
    tagline: "Жизнь между двумя мирами",
    text: "Джоди Холмс с детства связана с невидимой сущностью Эйденом. Проживи ключевые моменты её необычной жизни.",
    detail: "История охватывает разные этапы жизни Джоди и сочетает драму, приключение и сверхъестественные способности.",
    facts: ["Джоди и Эйден", "Паранормальные способности", "Кинематографичный сюжет"],
    slug: "beyond",
  },
  {
    game: "fahrenheit",
    world: "fahrenheit",
    appId: "312840",
    fallback: "/images/fahrenheit.svg",
    title: "Fahrenheit: Indigo Prophecy",
    short: "Fahrenheit",
    subtitle: "Тайна, которая меняет всё",
    caption: "Fahrenheit: Тайна, которая меняет всё",
    eyebrow: "МИСТИЧЕСКИЙ ТРИЛЛЕР",
    year: "2005",
    genre: "Мистический триллер",
    tagline: "Тайна начинается с невозможного",
    text: "Обычный человек оказывается в центре загадочного убийства и необъяснимых событий. История соединяет детектив, мистику и выбор.",
    detail: "Интерактивный триллер объединяет детектив, мистику и историю, рассказанную с нескольких точек зрения.",
    facts: ["Мистический детектив", "Несколько точек зрения", "Ранний хит студии"],
    slug: "fahrenheit",
  },
  {
    game: "underwaves",
    world: "underwaves",
    appId: "1975440",
    fallback: "/images/underwaves.svg",
    title: "Under the Waves",
    short: "Under the Waves",
    subtitle: "Тишина глубин",
    caption: "Under the Waves: Тишина глубин",
    eyebrow: "АТМОСФЕРНОЕ ПРИКЛЮЧЕНИЕ",
    year: "2023",
    genre: "Атмосферное приключение",
    tagline: "Тишина глубин хранит воспоминания",
    text: "Погружение в глубины Северного моря становится путешествием сквозь одиночество, память и личные переживания.",
    detail: "Исследуй морское дно, выполняй задания и постепенно раскрывай эмоциональную историю Стэна.",
    facts: ["Северное море", "Исследование под водой", "История о переживаниях"],
    slug: "waves",
  },
];

/** Картинки: обложка лежит локально в public/images, поэтому работает всегда.
 *  Внешний CDN остаётся в data-cdn как дополнительный вариант. */
function withImages(game) {
  const cover = "/images/" + game.game + ".jpg";
  return Object.assign({}, game, {
    image: cover,
    cover: cover,
    cdn: CDN + game.appId + "/header.jpg",
  });
}

const GAMES = CARDS.map(withImages);

/** Данные для базы и для шаблонов, где нужны просто игры. */
function forViews(linkBase) {
  return GAMES.map((g) => ({
    id: g.game,
    nick: g.slug,
    world: g.world,
    title: g.title,
    genre: g.genre,
    year: g.year,
    image: g.image,
    cover: g.cover,
    fallback: g.fallback,
    desc: g.text,
    detail: g.detail,
    facts: g.facts,
    tagline: g.tagline,
    href: (linkBase || "/games/") + g.slug,
  }));
}

/** Данные для монго-посева и моделей. */
function forDb() {
  return GAMES.map((g) => ({
    title: g.title,
    nick: g.slug,
    world: g.world,
    tagline: g.tagline,
    genre: g.genre,
    year: g.year,
    avatar: "/images/" + g.game + ".jpg",
    cover: "/images/" + g.game + ".jpg",
    desc: g.text,
    detail: g.detail,
    facts: g.facts,
  }));
}

const WORLD_CARDS = GAMES.filter((g) => g.worldEyebrow);
const GALLERY = GAMES.slice(0, 4);

module.exports = { GAMES, WORLD_CARDS, GALLERY, forViews, forDb, CDN };
