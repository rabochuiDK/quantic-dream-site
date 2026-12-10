/* Клиентские взаимодействия сайта Quantic Dream.
   Диалог с описанием игры, галерея обложек, фильтр каталога и мобильное меню.
   Картинки берутся из локальной папки public/images, поэтому работают без интернета. */

(function () {
  "use strict";

  // Меню на мобильных
  var menu = document.getElementById("menuToggle");
  var nav = document.getElementById("navLinks");

  function closeMenu() {
    if (!menu || !nav) return;
    menu.setAttribute("aria-expanded", "false");
    nav.classList.remove("active");
  }

  if (menu && nav) {
    menu.addEventListener("click", function () {
      var open = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("active", open);
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Фильтр каталога по вселенной
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".game-card");
  var counter = document.getElementById("resultCount");

  function applyFilter(value) {
    var shown = 0;
    filters.forEach(function (b) {
      var on = b.getAttribute("data-filter") === value;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    cards.forEach(function (card) {
      var visible = value === "all" || card.getAttribute("data-world") === value;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    if (counter) counter.textContent = "Показано: " + shown;
  }

  filters.forEach(function (b) {
    b.addEventListener("click", function () {
      applyFilter(b.getAttribute("data-filter"));
    });
  });

  document.querySelectorAll("[data-world-filter]").forEach(function (b) {
    b.addEventListener("click", function () {
      applyFilter(b.getAttribute("data-world-filter"));
      var games = document.getElementById("games");
      if (games) games.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Диалог с описанием игры
  var gameDialog = document.getElementById("gameDialog");
  var imageDialog = document.getElementById("imageDialog");

  function show(dialog) {
    if (!dialog) return;
    dialog.showModal();
    document.body.classList.add("modal-open");
  }

  if (gameDialog) {
    document.querySelectorAll("[data-game]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-game");
        var game = window.QD_GAMES ? window.QD_GAMES.find(function (g) { return g.id === id; }) : null;

        var image = document.getElementById("dialogImage");
        if (image) {
          // Локальная обложка карточки — надёжнее внешних CDN.
          var src = btn.getAttribute("data-image") || (game && game.image) || "";
          image.src = src;
          image.alt = btn.getAttribute("aria-label") || (game && game.name) || "";
          image.hidden = !src.replace(/^.*\//, "");
        }

        if (game) {
          var map = {
            dialogTitle: game.name,
            dialogTag: game.tag + " / " + game.year,
            dialogSubtitle: game.title,
            dialogText: game.text,
            dialogDetail: game.detail
          };
          Object.keys(map).forEach(function (key) {
            var el = document.getElementById(key);
            if (el) el.textContent = map[key];
          });

          var facts = document.getElementById("dialogFacts");
          if (facts) {
            facts.innerHTML = "";
            (game.facts || []).forEach(function (fact) {
              var li = document.createElement("li");
              li.textContent = fact;
              facts.appendChild(li);
            });
          }
        }

        show(gameDialog);
      });
    });

    var closeGame = gameDialog.querySelector(".dialog-close");
    if (closeGame) closeGame.addEventListener("click", function () { gameDialog.close(); });
  }

  // Галерея обложек
  if (imageDialog) {
    document.querySelectorAll("[data-image]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var large = document.getElementById("largeImage");
        if (large) {
          large.src = btn.getAttribute("data-image");
          large.alt = btn.getAttribute("data-caption") || "";
        }
        var caption = document.getElementById("imageCaption");
        if (caption) caption.textContent = btn.getAttribute("data-caption") || "";
        show(imageDialog);
      });
    });

    var closeImage = imageDialog.querySelector(".dialog-close");
    if (closeImage) closeImage.addEventListener("click", function () { imageDialog.close(); });
  }

  [gameDialog, imageDialog].filter(Boolean).forEach(function (dialog) {
    dialog.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
  });

  // Мягкий подъём картинок, если локальный файл не нашёлся
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.addEventListener("error", function () {
      if (img.dataset.fallbackUsed) return;
      img.dataset.fallbackUsed = "1";
      var fb = img.getAttribute("data-fallback");
      if (fb) img.src = fb;
    });
  });
})();
