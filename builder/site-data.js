"use strict";
/**
 * Общая «визитная карточка» проекта Quantic Dream для серверных версий.
 * Этот файл подключают data.js, createDB.js, модели и посев данных —
 * чтобы во всех версиях были одни и те же игры.
 */

const path = require("path");
const { GAMES, MENU, dataModule } = require("./builder/games-data");

/** Плоские данные для MongoDB (коллекция games). */
function gamesForDb() {
  return GAMES.map(function (g) {
    return {
      title: g.name,
      nick: g.slug,
      tagline: g.tagline,
      genre: g.genre,
      year: g.year,
      avatar: "/images/" + g.id + ".svg",
      page: "/pages/" + g.slug + ".html",
      desc: g.short,
      detail: g.detail,
      facts: g.facts,
      steam: g.steam,
      created: new Date()
    };
  });
}

module.exports = { GAMES: GAMES, MENU: MENU, gamesForDb: gamesForDb, dataModule: dataModule };
