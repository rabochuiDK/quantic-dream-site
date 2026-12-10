"use strict";
/**
 * Шаблоны в оформлении сайта Quantic Dream (как в quantic-dream-site-main):
 * одностраничная вёрстка с разделами «Вселенные», «Игротека», «Обложки»,
 * «Скриншоты», «О студии», модальными окнами и картинками.
 *
 * Здесь только заготовки страниц; данные и связи с базой добавляет build.js.
 */

/** Подключение layout (ejs-locals) — так же, как в пособии. */
const LAYOUT = "<% layout('./layout/page.ejs') %>";

const HEAD_ASSETS = `  <link rel="stylesheet" href="/stylesheets/templatemo-electric-xtra.css">
  <link rel="stylesheet" href="/stylesheets/cdpr.css">
  <link rel="stylesheet" href="/stylesheets/qd-project.css">`;

/** Навигация: либо статические разделы одностраничника, либо меню из базы (пункт 9.5). */
function nav(o) {
  const links = o.navFromDb
    ? `        <ul class="nav-links" id="navLinks">
          <% if (typeof nav !== "undefined" && nav && nav.length) { nav.forEach(function (item) { %>
          <li><a class="nav-link" href="<%= item.href %>"><%= item.title %></a></li>
          <% }); } %>
        </ul>`
    : `        <ul class="nav-links" id="navLinks">
          <li><a class="nav-link" href="#worlds">Вселенные</a></li>
          <li><a class="nav-link" href="#games">Игры</a></li>
          <li><a class="nav-link" href="#gallery">Обложки</a></li>
          <li><a class="nav-link" href="#screenshots">Скриншоты</a></li>
          <li><a class="nav-link" href="#about">О студии</a></li>
        </ul>`;
  return links;
}

/** Верхняя часть страницы: шапка, первый экран, полоса и разделы «Вселенные» + «Игротека». */
function top(o) {
  return `${LAYOUT}

<section class="hero" id="home">
  <div class="hero-art" aria-hidden="true"></div>
  <div class="hero-content">
    <p class="eyebrow hero-eyebrow"><span></span> ИСТОРИИ, КОТОРЫЕ ЧУВСТВУЕШЬ.</p>
    <h1 class="glitch-text">ИСТОРИИ, КОТОРЫЕ<br>МЕНЯЮТ <em>ТЕБЯ.</em></h1>
    <p class="hero-description">От дождливых улиц до футуристического Детройта.<br>Открой истории QUANTIC DREAM, в которых<br class="desktop-break"> каждое решение имеет свою цену.</p>
    <div class="hero-actions">
      <a class="cta-button cta-primary" href="#games">Исследовать игры <span>↗</span></a>
      <a class="quiet-link" href="#worlds">Выбрать свою вселенную <span>↓</span></a>
    </div>
${o.userBlock || ""}  </div>
  <div class="hero-bottom">
    <span>01 / ВХОД В МИР</span>
    <span class="hero-location"><i></i> Детройт · Beyond: Two Souls</span>
    <a href="#worlds">Листай дальше ↓</a>
  </div>
</section>

<div class="identity-strip">
  <span>QUANTIC DREAM</span>
  <span>ИСТОРИИ С ХАРАКТЕРОМ</span>
  <span>ВЫБОР С ПОСЛЕДСТВИЯМИ</span>
  <span>МИРЫ ДЛЯ ИССЛЕДОВАНИЯ</span>
</div>

<section class="section" id="worlds">
  <div class="section-head">
    <div>
      <p class="eyebrow">01 / ВСЕЛЕННЫЕ</p>
      <h2>Решения или <em>последствия?</em></h2>
    </div>
    <p>Каждая история — отдельная реальность.<br>Каждый выбор имеет значение.</p>
  </div>
  <div class="world-grid">
${o.worldCards}
  </div>
</section>

<section class="section games-section" id="games">
  <div class="section-head">
    <div>
      <p class="eyebrow">02 / ИГРОТЕКА</p>
      <h2>Твоя следующая <em>история.</em></h2>
    </div>
    <p>Кинематографичные приключения и непростые решения.<br>Выбирай историю, чтобы узнать больше.</p>
  </div>
  <div class="catalog-tools">
    <div class="filters" role="group" aria-label="Фильтр по вселенной">
      <button class="filter active" data-filter="all" aria-pressed="true">Все игры <span>05</span></button>
      <button class="filter" data-filter="detroit" aria-pressed="false">Detroit</button>
      <button class="filter" data-filter="heavyrain" aria-pressed="false">Heavy Rain</button>
      <button class="filter" data-filter="beyond" aria-pressed="false">Beyond</button>
      <button class="filter" data-filter="fahrenheit" aria-pressed="false">Fahrenheit</button>
      <button class="filter" data-filter="underwaves" aria-pressed="false">Under the Waves</button>
    </div>
    <span id="resultCount" aria-live="polite">Показано: 5</span>
  </div>
  <div class="game-grid">
${o.gameCards}
  </div>
</section>
`;
}

/** Вторая половина: цитата, обложки, скриншоты, о студии и счётчик в самом низу. */
function bottom(o) {
  return `
<section class="quote-band">
  <span class="eyebrow">В ЦЕНТРЕ КАЖДОЙ ИСТОРИИ</span>
  <h2>Не просто играть.<br><em>Прожить историю.</em></h2>
  <p>Кем стать, кому доверять и какую цену заплатить.<br>Твои решения меняют ход истории.</p>
</section>
<section class="section" id="gallery">
  <div class="section-head">
    <div>
      <p class="eyebrow">03 / В ОБЪЕКТИВЕ</p>
      <h2>Образы и <em>атмосфера.</em></h2>
    </div>
    <p>Обложки игр для знакомства с каталогом. Для настоящих игровых скриншотов открой официальные галереи ниже.</p>
  </div>
  <div class="gallery-grid">
${o.galleryItems}
  </div>
</section>

<section class="section screenshot-sources" id="screenshots">
  <div class="section-head">
    <div>
      <p class="eyebrow">04 / ИГРОВЫЕ КАДРЫ</p>
      <h2>Решения и <em>последствия.</em></h2>
    </div>
    <p>Открой официальные галереи с полноразмерными кадрами из игр — без размытых магазинных обложек.</p>
  </div>
  <div class="screenshot-links">
    <a class="screenshot-link" href="https://www.quanticdream.com/en/media-view-all/detroit-become-human-screenshots-b0ec77ac34ef6" target="_blank" rel="noopener">
      <span class="screenshot-index">01</span>
      <span><b>Detroit: Become Human</b><small>Коннор · Кара · Маркус · сцены и развилки</small></span>
      <i>↗</i>
    </a>
    <a class="screenshot-link" href="https://www.quanticdream.com/en/media-detail/our-games-93137919bb901" target="_blank" rel="noopener">
      <span class="screenshot-index">02</span>
      <span><b>Heavy Rain</b><small>Официальная страница игры и медиа</small></span>
      <i>↗</i>
    </a>
    <a class="screenshot-link" href="https://www.quanticdream.com/en/media-detail/our-games-93137919bb901" target="_blank" rel="noopener">
      <span class="screenshot-index">03</span>
      <span><b>Beyond: Two Souls</b><small>Официальная страница игры и медиа</small></span>
      <i>↗</i>
    </a>
  </div>
  <p class="source-note">Примечание: ссылки ведут к материалам Quantic Dream. Магазинные баннеры в каталоге оставлены как обложки, а не выдаются за игровые скриншоты.</p>
</section>

<section class="section" id="about">
  <div class="about-layout">
    <div class="studio-visual">
      <img src="/images/qd-logo.png" alt="Логотип Quantic Dream" width="300" height="125">
      <span>СОЗДАТЕЛИ ИНТЕРАКТИВНЫХ ДРАМ</span>
      <div class="studio-lines" aria-hidden="true"></div>
    </div>
    <div class="studio-text">
      <p class="eyebrow">04 / ЗА ИСТОРИЯМИ</p>
      <h2>Истории с <em>человеческим лицом.</em></h2>
      <p>QUANTIC DREAM создаёт ролевые игры, в которых мир раскрывается через людей, конфликты и последствия решений игрока.</p>
      <p>Detroit: Become Human рассказывает о мире недалёкого будущего, где андроиды начинают осознавать себя. Beyond: Two Souls — история Джоди Холмс и загадочной сущности Эйдена. У каждой игры свой мир, но обе предлагают не наблюдать за историей, а участвовать в ней.</p>
      <div class="studio-values">
        <span>Сильные персонажи</span>
        <span>Решения и последствия</span>
        <span>Кинематографичные миры</span>
      </div>
    </div>
  </div>
  <div class="faq">
    <details>
      <summary>С какой игры начать?<span>+</span></summary>
      <p>Для начала отлично подойдёт Detroit: Become Human — интерактивная драма о Конноре, Каре и Маркусе, где решения влияют на судьбы героев. Если хочется мистической истории о связи человека с потусторонним, попробуй Beyond: Two Souls. А любителям напряжённого детектива стоит начать с Heavy Rain.</p>
    </details>
    <details>
      <summary>Это официальный сайт студии?<span>+</span></summary>
      <p>Нет, это учебный фанатский проект. Названия игр и связанные материалы принадлежат их правообладателям. Основа оформления - Electric Xtra от TemplateMo.</p>
    </details>
    <details>
      <summary>Куда ведут карточки игр?<span>+</span></summary>
      <p>Они открывают описание поверх этой страницы. Галерея работает так же. Чтобы вернуться, нажми кнопку закрытия или клавишу Esc.</p>
    </details>
  </div>
</section>
${o.counterBlock || ""}
`;
}

/** Карточка вселенной (раздел «Вселенные»). */
function worldCard(g) {
  return `    <article class="world-card ${g.worldClass}">
      <img src="${g.image}" data-fallback="${g.fallback}" data-cdn="${g.cdn}" alt="Обложка ${g.title}" loading="lazy">
      <div>
        <span class="eyebrow">${g.eyebrow}</span>
        <h3>${g.title}</h3>
        <p>${g.text}</p>
        <button class="world-link" data-world-filter="${g.world}">${g.label} <span>↗</span></button>
      </div>
    </article>`;
}

/** Карточка игры (раздел «Игротека»). */
function gameCard(g) {
  return `    <article class="game-card" data-world="${g.world}">
      <button class="card-open" data-game="${g.game}" data-image="${g.image}" data-cdn="${g.cdn}" aria-label="Подробнее: ${g.title}">
        <div class="card-image">
          <img src="${g.image}" data-fallback="${g.fallback}" data-cdn="${g.cdn}" alt="${g.title}" loading="lazy" width="460" height="215">
          <span class="card-year">${g.year}</span>
        </div>
        <div class="card-body">
          <span class="eyebrow">${g.eyebrow}</span>
          <h3>${g.title}</h3>
          <p>${g.text}</p>
          <span class="card-action">Об игре <span aria-hidden="true">↗</span></span>
        </div>
      </button>
    </article>`;
}

/** Элемент галереи обложек. */
function galleryItem(g) {
  return `    <button class="gallery-item" data-image="${g.image}" data-fallback="${g.fallback}" data-cdn="${g.cdn}" data-caption="${g.caption}" aria-label="Увеличить: ${g.short}">
      <img src="${g.image}" data-fallback="${g.fallback}" data-cdn="${g.cdn}" alt="${g.caption}" loading="lazy">
      <span><b>${g.short}</b><small>${g.subtitle}</small></span>
      <i aria-hidden="true">↗</i>
    </button>`;
}

/** Страница игры: тот же одностраничник открывается на нужном разделе. */
function gamePage() {
  return `${LAYOUT}
<div class="game-detail">
  <div class="detail-head">
    <p class="eyebrow">СТРАНИЦА ИГРЫ</p>
    <h1><%= title %></h1>
    <h2 class="detail-subtitle"><%= desc %></h2>
  </div>
  <div class="detail-media">
    <img src="<%= picture %>" alt="<%= title %>" width="460" height="215">
  </div>
  <div class="detail-copy">
    <% if (typeof genre !== "undefined" && genre) { %><p class="eyebrow"><%= genre %> · <%= year %></p><% } %>
    <% if (typeof detail !== "undefined" && detail) { %><p><%= detail %></p><% } %>
    <% if (typeof facts !== "undefined" && facts && facts.length) { %>
    <ul class="detail-facts"><% facts.forEach(function (fact) { %><li><%= fact %></li><% }); %></ul>
    <% } %>
    <a class="cta-button cta-primary" href="/#games">Вернуться в игротеку <span>↗</span></a>
  </div>
</div>
`;
}

/** Страница входа и регистрации в оформлении сайта. */
function logregPage(o) {
  const errorBlock = o.error
    ? `      <% if (typeof error !== "undefined" && error) { %>
      <div class="alert alert-danger"><%= error %></div>
      <% } %>
`
    : "";
  return `${LAYOUT}
<section class="section">
  <div class="section-head">
    <div>
      <p class="eyebrow">ДОСТУП К ИСТОРИЯМ</p>
      <h2>Регистрация и <em>вход.</em></h2>
    </div>
    <p>Введите имя и пароль. Если такого пользователя нет — он будет создан,<br>и ты сразу попадёшь на главную.</p>
  </div>
  <div class="auth-panel">
    <form class="auth-form" action="/logreg" method="post">
      <div class="auth-field">
        <label for="username">Имя пользователя</label>
        <input id="username" name="username" type="text" placeholder="Например, Connor" required autocomplete="username">
      </div>
      <div class="auth-field">
        <label for="password">Пароль</label>
        <input id="password" name="password" type="password" placeholder="Пароль" required autocomplete="current-password">
      </div>
${errorBlock}      <button class="cta-button cta-primary" type="submit">Войти <span>↗</span></button>
    </form>
    <p class="source-note">Пароль хранится в базе только как хеш с солью — открытого пароля в базе нет.</p>
  </div>
</section>
`;
}

/** Страница ошибки в оформлении сайта. */
function errorPage() {
  return `${LAYOUT}
<section class="section error-section">
  <div class="section-head">
    <div>
      <p class="eyebrow">ОШИБКА <%= typeof status !== "undefined" ? status : "" %></p>
      <h2><em><%= message %></em></h2>
    </div>
    <p>Такой страницы нет. Вернись к историям Quantic Dream.</p>
  </div>
  <pre class="error-stack"><%= typeof error !== "undefined" && error && error.stack ? error.stack : "" %></pre>
  <a class="cta-button cta-primary" href="/">На главную <span>↗</span></a>
</section>
`;
}

/** Счётчик посещений — в самом низу страницы, после всех разделов. */
function counterBlock() {
  return `\n<section class="section counter-section">
  <div class="counter-card">
    <div>
      <p class="eyebrow">СЕССИЯ</p>
      <p class="counter-value"><%= counter %></p>
    </div>
    <p class="counter-note">Просмотров страниц в текущей сессии. Значение хранится в session на сервере
      и увеличивается при каждом запросе; через час без запросов сессия истекает, и счёт начинается с 1.</p>
  </div>
</section>`;
}

/** Приветствие пользователя: строка внизу первого экрана, а не отдельный блок. */
function userBlock() {
  return `    <p class="hero-greeting">
      <% if (typeof user !== "undefined" && user) { %>
      Привет, <strong><%= user.username %></strong> · все страницы открыты
      <% } else { %>
      <a href="/logreg">Войди</a>, чтобы открыть страницы игр
      <% } %>
    </p>
`;
}

/** Каркас страницы: шапка сайта, обёртка ejs-locals, подвал, диалоги и скрипты. */
function shell(o, body) {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#0a0c10">
  <meta name="description" content="Игры QUANTIC DREAM: Detroit, Beyond: Two Souls, Heavy Rain и Fahrenheit. Истории, галерея и учебный проект на JavaScript.">
  <title><%= title %> — Quantic Dream</title>
${HEAD_ASSETS}
</head>
<body>
  <a class="skip-link" href="#games">Перейти к играм</a>
  <div class="grid-bg" aria-hidden="true"></div>
  <div class="scanlines" aria-hidden="true"></div>
  <div id="particles" aria-hidden="true"></div>

  <nav id="navbar" aria-label="Главное меню">
    <div class="nav-container">
      <a href="/#home" class="logo-link" aria-label="QUANTIC DREAM - к началу">
        <img src="/images/qd-logo.png" width="150" height="63" alt="QUANTIC DREAM">
        <span class="fan-label">МИРЫ И ИСТОРИИ<br><small>ФАНАТСКИЙ ПРОЕКТ</small></span>
      </a>
${nav(o)}
      <a class="nav-explore" href="/#games">Выбрать историю <span>↗</span></a>
${o.account || ""}      <button class="menu-toggle" id="menuToggle" aria-expanded="false" aria-controls="navLinks" aria-label="Открыть меню"><span></span><span></span><span></span></button>
    </div>
  </nav>

  <main>
${body}
  </main>

  <footer class="site-footer">
    <div>
      <img src="/images/qd-logo.png" width="125" height="52" alt="QUANTIC DREAM">
      <p>Истории, которые остаются с тобой.</p>
    </div>
    <div>
      <p>Учебный фанатский проект · 2026</p>
      <p>Игры и изображения © QUANTIC DREAM и их правообладатели.</p>
      <p>Дизайн на основе <a href="https://templatemo.com/tm-596-electric-xtra" target="_blank" rel="noopener">Electric Xtra / TemplateMo ↗</a></p>
    </div>
    <a class="back-top" href="/#home" aria-label="Вернуться к началу">↑</a>
  </footer>

  <dialog id="gameDialog" aria-labelledby="dialogTitle">
    <button class="dialog-close" aria-label="Закрыть описание">✕</button>
    <img id="dialogImage" alt="">
    <div class="dialog-copy">
      <span class="eyebrow" id="dialogTag"></span>
      <h2 id="dialogTitle"></h2>
      <h3 id="dialogSubtitle"></h3>
      <p id="dialogText"></p>
      <p id="dialogDetail"></p>
      <ul id="dialogFacts"></ul>
    </div>
  </dialog>
  <dialog id="imageDialog" aria-labelledby="imageCaption">
    <button class="dialog-close" aria-label="Закрыть изображение">✕</button>
    <img id="largeImage" alt="">
    <p id="imageCaption"></p>
  </dialog>

  <script src="/javascripts/games.js"></script>
  <script>
    // Данные игр из games.js доступны диалогу как window.QD_GAMES.
    window.QD_GAMES = typeof games !== "undefined" ? games : [];
  </script>
  <script src="/javascripts/cdpr.js"></script>
</body>
</html>
`;
}

/** Каркас с подключением layout (пункт 4.4 и далее). */
function layoutPage(o) {
  return shell(o, "<%- body %>");
}

/** Каркас без layout (пункты 4.2–4.3: содержимое страницы внутри самого файла). */
function fullPage(o, bodyHtml) {
  return shell(o, bodyHtml);
}

module.exports = {
  LAYOUT,
  nav,
  top,
  bottom,
  worldCard,
  gameCard,
  galleryItem,
  gamePage,
  logregPage,
  errorPage,
  counterBlock,
  userBlock,
  layoutPage,
  fullPage,
};
