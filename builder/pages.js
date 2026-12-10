"use strict";
/** Сборка страниц в оформлении сайта из данных site-cards.js. */

const V = require("./views-original");
const C = require("./site-cards");

/** HTML карточек раздела «Вселенные». */
function worldCardsHtml() {
  return C.WORLD_CARDS.map((g) =>
    V.worldCard({
      worldClass: g.worldClass,
      image: g.image,
      fallback: g.fallback,
      cdn: g.cdn,
      title: g.title,
      eyebrow: g.worldEyebrow,
      text: g.worldText,
      world: g.world,
      label: g.worldLabel,
    })
  ).join("\n");
}

/** HTML карточек раздела «Игротека». */
function gameCardsHtml() {
  return C.GAMES.map((g) =>
    V.gameCard({
      world: g.world,
      game: g.game,
      title: g.title,
      image: g.image,
      fallback: g.fallback,
      cdn: g.cdn,
      year: g.year,
      eyebrow: g.eyebrow,
      text: g.text,
    })
  ).join("\n");
}

/** HTML галереи обложек. */
function galleryHtml() {
  return C.GALLERY.map((g) =>
    V.galleryItem({
      image: g.image,
      fallback: g.fallback,
      cdn: g.cdn,
      caption: g.caption,
      short: g.short,
      subtitle: g.subtitle,
    })
  ).join("\n");
}

/**
 * Главная страница в оформлении сайта.
 * opts.userBlock — блок приветствия, opts.counterBlock — счётчик посещений.
 */
function indexEjs(opts) {
  const o = opts || {};
  return (
    V.top({
      worldCards: worldCardsHtml(),
      gameCards: gameCardsHtml(),
      userBlock: o.userBlock || "",
    }) +
    V.bottom({
      galleryItems: galleryHtml(),
      counterBlock: o.counterBlock || "",
    })
  );
}

/** Блок аккаунта в шапке (пункты 10.5–10.7). */
function accountBlock(kind) {
  if (kind === "user") {
    return `      <div class="account-actions">
        <% if (typeof user !== "undefined" && user) { %>
        <span class="account-name"><%= user.username %></span>
        <form action="/logout" method="post"><button type="submit" class="account-logout">Выйти</button></form>
        <% } else { %>
        <a class="account-login" href="/logreg">Войти</a>
        <% } %>
      </div>
`;
  }
  if (kind === "login") {
    return `      <div class="account-actions"><a class="account-login" href="/logreg">Войти</a></div>
`;
  }
  return "";
}

module.exports = {
  worldCardsHtml,
  gameCardsHtml,
  galleryHtml,
  indexEjs,
  accountBlock,
};
