"use strict";

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const main = $("#contenu"),
  panel = $("#panneau");
const item = (id) => ARTICLES.find((a) => a.id === id);
const money = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
const escapeText = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const clean = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-’']/g, " ")
    .trim();
const unique = (array) => [...new Set(array)];
const icons = {
  search: '<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.2 16.2 5 5"/>',
  bag: '<path d="M4.2 7.5h15.6l1 13.5H3.2zM8.2 8.3V6a3.8 3.8 0 0 1 7.6 0v2.3"/>',
  heart: '<path d="M12 20.8 3.8 13C-2 7.2 5.2-.5 11 4.9l1 1 1-1C18.8-.5 26 7.2 20.2 13Z"/>',
  menu: '<path d="M2 5.5h20M2 12h20M2 18.5h20"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  filter:
    '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  look: '<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="3.5"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  zoom: '<circle cx="10" cy="10" r="7"/><path d="m15.4 15.4 6 6M7 10h6M10 7v6"/>',
};
function icon(name) {
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
$$("[data-icon]").forEach((b) => (b.innerHTML = icon(b.dataset.icon)));

function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem("rondeau.v1." + key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
let cart = [],
  favorites = [],
  code = "",
  percent = 0;
function restoreCart() {
  const lines = load("panier");
  cart = [];
  for (const l of lines) {
    if (!item(l?.id)?.tailles.includes(l.size) || !Number.isInteger(l.qty) || l.qty <= 0) continue;
    const match = cart.find((x) => x.id === l.id && x.size === l.size);
    const qty = Math.min(99, item(l.id).stock[l.size], (match?.qty || 0) + l.qty);
    if (match) match.qty = qty;
    else cart.push({ id: l.id, size: l.size, qty });
  }
  favorites = unique(load("favoris").filter((id) => item(id)));
}
let alertTimer;
function notify(msg) {
  const box = $("#alerte");
  box.textContent = msg;
  box.classList.add("shown");
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => box.classList.remove("shown"), 2100);
}
function refresh(save = false) {
  if (save) {
    try {
      localStorage.setItem("rondeau.v1.panier", JSON.stringify(cart));
      localStorage.setItem("rondeau.v1.favoris", JSON.stringify(favorites));
    } catch {
      notify("Enregistrement limité à cette page.");
    }
  }
  const count = cart.reduce((n, l) => n + l.qty, 0);
  $("#sac").innerHTML = icon("bag") + (count ? `<span class="count">${count}</span>` : "");
  $("#sac").setAttribute("aria-label", `Panier, ${count} article${count === 1 ? "" : "s"}`);
  $(".favorite-nav").classList.toggle("marked", !!favorites.length);
  $$(".heart").forEach((button) => {
    const active = favorites.includes(button.dataset.id);
    button.setAttribute("aria-pressed", active);
    button.setAttribute(
      "aria-label",
      (active ? "Retirer des favoris, " : "Ajouter aux favoris, ") + item(button.dataset.id).nom,
    );
  });
}
function heart(a) {
  return `<button type="button" class="ic heart" data-action="favorite" data-id="${a.id}" aria-pressed="${favorites.includes(a.id)}" aria-label="Favoris">${icon("heart")}</button>`;
}
function picture(a, idx = 0) {
  return `<img src="images/logo.webp" ${a.photos[idx] ? `data-asset="${escapeText(a.photos[idx])}"` : ""} alt="${escapeText(a.nom)} — ${escapeText(a.couleur)}" loading="lazy">`;
}
const showPrice = (a) => (a.prix < a.initial ? `<s>${money(a.initial)}</s> ${money(a.prix)}` : money(a.prix));
const net = (a) => Math.min(a.prix, discounted(a.initial, percent));
function card(a) {
  return `<article class="card">
    <a href="#article/${a.id}">
      <div class="visual">${picture(a)}</div>
      <div class="card-text"><h3>${escapeText(a.nom)}</h3><span>${showPrice(a)}</span></div>
      <p>${escapeText(a.couleur)}${a.tailles.length ? "" : " · Épuisé"}</p>
    </a>${heart(a)}
  </article>`;
}
function rail(products, title, route = "catalogue") {
  if (!products.length) return "";
  return `<section class="section rail">
    <div class="row heading"><h2>${title}</h2><div class="row controls">
      <a class="under" href="#${route}">Tout voir</a>
      <div class="row steps"><button class="ic circle" data-action="prev" aria-label="Articles précédents">${icon("left")}</button>
      <button class="ic circle" data-action="next" aria-label="Articles suivants">${icon("right")}</button></div>
    </div></div>
    <div class="track">${products.map(card).join("")}</div>
  </section>`;
}
let sections = {};
const banner = (k) =>
  SITE[k] ? `<img class="shop-banner" data-asset="${escapeText(SITE[k])}" alt="" src="images/logo.webp">` : "";
function home() {
  const target = COLLECTIONS.find((c) => c.id === SITE.target);
  return `${banner("banner")}<section class="intro section"><h1>${escapeText(SITE.title || "RONDEAU")}</h1>${SITE.subtitle ? `<p>${escapeText(SITE.subtitle)}</p>` : ""}<a class="btn" href="#${target ? routeCollection(target) : "catalogue"}">${escapeText(SITE.button || "Découvrir la collection")}</a></section>
   ${
     SITE.showNew !== false
       ? rail(
           ARTICLES.filter((a) => a.nouveau),
           "Nouveautés",
         )
       : ""
   }
   ${COLLECTIONS.filter((c) => c.featured)
     .map((c) =>
       rail(
         ARTICLES.filter((a) => c.items.includes(a.id)),
         escapeText(c.name),
         routeCollection(c),
       ),
     )
     .join("")}
   ${
     SITE.showCats !== false && ARTICLES.length
       ? `<section class="categories section">
    <h2>Par catégorie</h2><div class="cat-list">${CATEGORIES.map((c) => {
      const products = ARTICLES.filter((a) => a.categorie === c.name);
      return products.length
        ? `<a href="#${routeCat(c)}"><div class="cat-img">${picture(products.at(-1))}</div><h3>${escapeText(c.name)}</h3></a>`
        : "";
    }).join("")}</div></section>`
       : ""
   }
   ${banner("banner2")}`;
}
function personalize() {
  sections = { catalogue: "Tous les articles", nouveautes: "Nouveautés" };
  CATEGORIES.forEach((c) => (sections[routeCat(c)] = c.name));
  COLLECTIONS.forEach((c) => (sections[routeCollection(c)] = c.name));
  Object.assign(sections, { favoris: "Mes favoris", recherche: "Recherche" });
  const nav = $(".desktop");
  nav.innerHTML = `<a href="#nouveautes">Nouveautés</a>${CATEGORIES.slice(0, 3)
    .map((c) => `<a href="#${routeCat(c)}">${escapeText(c.name)}</a>`)
    .join("")}${CATEGORIES.length > 3 || COLLECTIONS.length ? '<button data-action="menu">Plus</button>' : ""}`;
  $$(".logo img").forEach((image) => {
    if (SITE.logo) {
      image.src = "images/wordmark.webp";
      image.dataset.asset = SITE.logo;
    } else {
      delete image.dataset.asset;
      image.src = "images/wordmark.webp";
    }
  });
  $("#announcement")?.remove();
  if (SITE.announcement) {
    const b = document.createElement("div");
    b.id = "announcement";
    b.textContent = SITE.announcement;
    $("#entete").before(b);
  }
  $(".foot-end").innerHTML =
    `<span>${escapeText(SITE.footer || "© " + (SITE.store || "RONDEAU"))}</span><span>France / EUR €</span>`;
  $("#extra")?.remove();
  const extra = document.createElement("div");
  extra.id = "extra";
  [SITE.contact, SITE.phone, SITE.address].filter(Boolean).forEach((text) => {
    const el = document.createElement("span");
    el.textContent = text;
    extra.append(el);
  });
  for (const [key, label] of [
    ["instagram", "Instagram"],
    ["tiktok", "TikTok"],
  ]) {
    if (!SITE[key]) continue;
    try {
      const u = new URL(SITE[key]);
      if (u.protocol !== "https:") continue;
      const a = document.createElement("a");
      a.href = u.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = label;
      extra.append(a);
    } catch {}
  }
  if (extra.childNodes.length) $(".foot-end").before(extra);
}
function shipping() {
  return escapeText(
    [
      SITE.shipping,
      SITE.shippingCost ? "Livraison " + money(Number(SITE.shippingCost)) : "",
      SITE.freeFrom ? "Offerte dès " + money(Number(SITE.freeFrom)) : "",
      "La prise de commande et le paiement ne sont pas encore disponibles.",
    ]
      .filter(Boolean)
      .join(" · "),
  );
}
let page = "accueil",
  query = "",
  currentId = "",
  selected = "",
  photoIndex = 0;
const sortNames = { default: "Sélection", low: "Prix croissant", high: "Prix décroissant", new: "Nouveautés" };
function matches(a, term) {
  const full = clean([a.nom, a.couleur, a.categorie, a.matiere, a.description, a.id].join(" "));
  return clean(term)
    .split(/\s+/)
    .every((t) => full.includes(t));
}
function source() {
  switch (page) {
    case "favoris":
      return ARTICLES.filter((a) => favorites.includes(a.id));
    case "nouveautes":
      return ARTICLES.filter((a) => a.nouveau);
    case "recherche":
      return ARTICLES.filter((a) => matches(a, query));
    case "catalogue":
      return ARTICLES.slice();
    default: {
      const col = COLLECTIONS.find((c) => routeCollection(c) === page);
      return col
        ? ARTICLES.filter((a) => col.items.includes(a.id))
        : ARTICLES.filter((a) => a.categorie === sections[page]);
    }
  }
}
function filterList(list, options) {
  const found = list.filter(
    (a) =>
      (!options.cat.length || options.cat.includes(a.categorie)) &&
      (!options.color.length || options.color.includes(a.couleur)) &&
      (!options.size.length || options.size.some((v) => a.tailles.includes(v))) &&
      (!options.price || a.prix <= Number(options.price)),
  );
  if (options.sort === "low") found.sort((a, b) => a.prix - b.prix);
  if (options.sort === "high") found.sort((a, b) => b.prix - a.prix);
  if (options.sort === "new") found.sort((a, b) => Number(b.nouveau) - Number(a.nouveau));
  return found;
}
function readOptions(params) {
  return {
    cat: params.getAll("cat"),
    color: params.getAll("color"),
    size: params.getAll("size"),
    price: params.get("price") || "",
    sort: params.get("sort") || "default",
  };
}
let options = readOptions(new URLSearchParams());
function changeOptions(o) {
  const params = new URLSearchParams();
  if (page === "recherche") params.set("q", query);
  for (const key of ["cat", "color", "size"]) o[key].forEach((v) => params.append(key, v));
  if (o.price) params.set("price", o.price);
  if (o.sort !== "default") params.set("sort", o.sort);
  go(page + (params.size ? "?" + params.toString() : ""));
}
function empty(title, subtitle, action) {
  return `<div class="empty"><h2>${title}</h2><p>${subtitle}</p>${action}</div>`;
}
const shopLink = '<a href="#catalogue" class="btn">Voir la boutique</a>';
function listing() {
  const list = source(),
    filtered = filterList(list, options);
  const title = page === "recherche" ? `Résultats pour « ${escapeText(query)} »` : escapeText(sections[page]);
  const chips = ["cat", "color", "size", "price"].flatMap((key) =>
    []
      .concat(options[key])
      .filter(Boolean)
      .map(
        (v, i) =>
          `<button data-action="removeFilter" data-key="${key}" data-index="${i}">${key === "price" ? "Jusqu’à " + money(Number(v)) : escapeText(v)} ${icon("close")}</button>`,
      ),
  );
  let content = `<div class="grid">${filtered.map(card).join("")}</div>`;
  if (!filtered.length) {
    if (!list.length && page === "favoris")
      content = empty("Aucun favori", "Utilise le cœur sur une fiche pour retrouver tes articles ici.", shopLink);
    else if (!list.length && page === "recherche")
      content = empty(
        "Aucun résultat",
        "Essaie un autre nom ou une couleur.",
        '<button class="btn" data-action="search">Nouvelle recherche</button>',
      );
    else if (!list.length) content = empty("Aucun article", "Cette sélection est vide.", shopLink);
    else
      content = empty(
        "Aucun article trouvé",
        "Modifie les critères de ta sélection.",
        '<button class="btn" data-action="reset">Effacer les filtres</button>',
      );
  }
  return `<section class="section listing">
    <div class="row titlebar"><h1>${title} <small>(${filtered.length})</small></h1>
    ${
      list.length
        ? `<div class="row filter-actions">
      <button class="outline" data-action="filters">${icon("filter")} Filtres${chips.length ? " (" + chips.length + ")" : ""}</button>
      <label class="sorting"><select id="sort" aria-label="Trier par">${Object.entries(sortNames)
        .map(
          ([v, t]) =>
            `<option value="${v}" ${v === options.sort ? "selected" : ""}>${v === "default" ? "Trier par" : t}</option>`,
        )
        .join("")}</select>${icon("down")}</label>
    </div>`
        : ""
    }</div>
    ${chips.length ? `<div class="chips">${chips.join("")}<button class="under" data-action="reset">Effacer tout</button></div>` : ""}
    ${content}</section>`;
}
function product(a) {
  const cat = routeCat(CATEGORIES.find((c) => c.name === a.categorie));
  selected = a.tailles.length === 1 ? a.tailles[0] : "";
  photoIndex = 0;
  const recs = ARTICLES.filter((p) => p.id !== a.id).slice(0, 4);
  return `<section class="section product">
    <nav class="crumb"><a href="#catalogue">Boutique</a> / <a href="#${cat}">${escapeText(a.categorie)}</a></nav>
    <div class="product-main">
      <div class="gallery">
        <button class="primary-photo" data-action="zoom" aria-label="Agrandir la photo">${picture(a)}<span>${icon("zoom")}</span></button>
        ${a.photos.length > 1 ? `<div class="thumbs">${a.photos.map((_, i) => `<button data-action="photo" data-index="${i}" aria-label="Photo ${i + 1}" aria-pressed="${i === 0}">${picture(a, i)}</button>`).join("")}</div>` : ""}
      </div>
      <div class="details">
        <h1>${escapeText(a.nom)}</h1><p class="price">${showPrice(a)}</p>
        <p>Couleur <strong>${escapeText(a.couleur)}</strong></p>
        <div class="row size-title"><strong>Taille</strong>${a.tailles[0] !== "Unique" ? '<button class="under" data-action="guide">Guide des tailles</button>' : ""}</div>
        <div class="sizes" role="group" aria-label="Choisir la taille">${a.tailles.map((s) => `<button aria-pressed="${selected === s}" data-action="size" data-size="${escapeText(s)}">${escapeText(s)}</button>`).join("")}</div>
        <p id="sizeError" role="alert"></p>
        <div class="row buy"><button class="btn" data-action="add" ${a.tailles.length ? "" : "disabled"}>${a.tailles.length ? "Ajouter au panier" : "Rupture de stock"}</button>${heart(a)}</div>
        <p class="desc">${escapeText(a.description)}</p>
        <details><summary>Composition et entretien</summary><p>${escapeText([a.matiere, a.entretien].filter(Boolean).join(" · ") || "Informations à venir.")}</p></details>
        <details><summary>Livraison et retours</summary><p>${shipping()}</p></details>
      </div>
    </div></section>${rail(recs, "À découvrir aussi")}`;
}

function openPanel(title, html, footer = "", type = "") {
  panel.className = type;
  panel.innerHTML = `<div class="row panel-head"><h2 id="titrePanneau">${title}</h2><button class="ic" aria-label="Fermer" data-action="close">${icon("close")}</button></div>
    <div class="panel-body">${html}</div>${footer ? `<div class="panel-foot">${footer}</div>` : ""}`;
  if (!panel.open) panel.showModal();
  else $(".panel-head button", panel).focus({ preventScroll: true });
  if (type === "search") $("#query").focus();
}
function menu() {
  openPanel(
    "Menu",
    `<div class="menu-links">${[["accueil", "Accueil"], ...Object.entries(sections).filter(([id]) => id !== "recherche")].map(([key, title]) => `<a href="#${key}">${escapeText(title)} ${icon("right")}</a>`).join("")}</div>`,
  );
}
function mini(a) {
  return `<a class="mini" href="#article/${a.id}">${picture(a)}<div><strong>${escapeText(a.nom)}</strong><p>${escapeText(a.couleur)}</p>${showPrice(a)}</div></a>`;
}
function search() {
  openPanel(
    "Recherche",
    `<form id="searchForm"><label class="query">${icon("search")}<input type="search" id="query" aria-label="Rechercher un article" maxlength="100" placeholder="Nom, catégorie, couleur…" value="${page === "recherche" ? escapeText(query) : ""}" autocomplete="off"></label>
    <button type="submit" class="btn">Rechercher</button></form>
    <div id="results"></div>`,
    "",
    "search",
  );
  $("#query").select();
  results();
}
function results() {
  const term = $("#query").value.trim();
  const found = term ? ARTICLES.filter((a) => matches(a, term)) : ARTICLES.filter((a) => a.nouveau);
  $("#results").innerHTML =
    `<p class="meta" role="status">${!term ? "Nouveautés" : found.length ? found.length + " résultat" + (found.length > 1 ? "s" : "") : "Aucun résultat. Essaie une autre recherche."}</p>${found.map(mini).join("")}`;
}
function filters() {
  const list = source();
  const max = Math.ceil(Math.max(...list.map((a) => a.prix)));
  const sizes = unique(list.flatMap((a) => a.tailles));
  const order = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "Unique"];
  sizes.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  function group(label, key, values) {
    return `<fieldset><legend>${label}</legend><div class="checks">${values
      .map(
        (v) => `<label>
      <input type="checkbox" name="${key}" value="${escapeText(v)}" ${options[key].includes(v) ? "checked" : ""}><span>${escapeText(v)}</span></label>`,
      )
      .join("")}</div></fieldset>`;
  }
  openPanel(
    "Filtres",
    `<form id="options">
    ${group("Catégorie", "cat", unique(list.map((a) => a.categorie)))}
    ${group("Taille", "size", sizes)}
    ${group("Couleur", "color", unique(list.map((a) => a.couleur)))}
    <fieldset><legend>Prix maximal</legend><div class="row range">
    <input id="max" type="range" min="0" max="${max}" name="price" value="${escapeText(options.price || max)}" aria-label="Prix maximal en euros"><output for="max"></output>
    </div></fieldset></form>`,
    `<div class="row apply"><button class="under" data-action="clearFilters">Réinitialiser</button>
    <button class="btn" type="submit" form="options" id="apply"></button></div>`,
  );
  updateFilters();
}
function draftFilters() {
  const o = readOptions(new FormData($("#options")));
  if (o.price === $("#max").max) o.price = "";
  o.sort = options.sort;
  return o;
}
function updateFilters() {
  const n = filterList(source(), draftFilters()).length;
  $("output", panel).textContent = money($("#max").valueAsNumber);
  $("#apply").textContent = `Afficher ${n} article${n === 1 ? "" : "s"}`;
}
function showCart(added = false, review = false, feedback = "") {
  const sum = cart.reduce((total, l) => total + Math.round(net(item(l.id)) * 100) * l.qty, 0) / 100;
  const count = cart.reduce((n, l) => n + l.qty, 0);
  if (!count) {
    openPanel("Panier", empty("Ton panier est vide", "Retrouve toute la collection en boutique.", shopLink));
    return;
  }
  const lines = cart
    .map((line, i) => {
      const a = item(line.id);
      return `<article class="line" data-line="${i}">
      <a href="#article/${a.id}">${picture(a)}</a>
      <div class="line-body"><div class="row"><a href="#article/${a.id}"><strong>${escapeText(a.nom)}</strong></a><span>${money(net(a) * line.qty)}</span></div>
      <p>${escapeText(a.couleur)} · Taille ${escapeText(line.size)}</p>
      ${
        review
          ? `<p>Quantité ${line.qty}</p>`
          : `<div class="row line-actions">
        <div class="qty"><button data-action="less" aria-label="Diminuer la quantité" ${line.qty === 1 ? "disabled" : ""}>${icon("minus")}</button><span>${line.qty}</span><button data-action="more" aria-label="Augmenter la quantité" ${line.qty >= Math.min(99, a.stock[line.size]) ? "disabled" : ""}>${icon("plus")}</button></div>
        <button class="under" data-action="delete">Retirer</button>
      </div>`
      }</div>
    </article>`;
    })
    .join("");
  const shippingAmount =
    SITE.shippingCost && !(SITE.freeFrom && sum >= Number(SITE.freeFrom)) ? Number(SITE.shippingCost) : 0;
  const form =
    SITE.codes !== false && !review
      ? `<form id="coupon"><input name="code" type="text" aria-label="Code promo" maxlength="32" placeholder="Code promo" value="${escapeText(code)}"><button class="under">Appliquer</button></form><p role="status">${escapeText(feedback)}</p>`
      : "";
  openPanel(
    review ? "Récapitulatif" : `Panier (${count})`,
    (added ? `<p class="added" role="status">${icon("check")} Article ajouté au panier</p>` : "") +
      lines +
      form +
      (code
        ? `<p>${escapeText(code)} · ${percent} % sur le prix initial si plus avantageux. <button data-action="uncode" class="under">Retirer</button></p>`
        : ""),
    `<div class="row amount"><strong>Sous-total</strong><strong>${money(sum)}</strong></div>
    ${review && SITE.shippingCost ? `<div class="row"><span>Livraison</span><span>${money(shippingAmount)}</span></div><div class="row"><b>Total estimé</b><b>${money(sum + shippingAmount)}</b></div>` : ""}
    <p class="meta">${review ? shipping() : "Paiement indisponible pour le moment."}</p>
    <button class="btn" data-action="${review ? "cart" : "review"}">${review ? "Modifier le panier" : "Voir le récapitulatif"}</button>
    <button class="under" data-action="close">Continuer mes achats</button>`,
  );
}
async function coupon(text, review = false) {
  try {
    const result = await rpc("rn_coupon", { coupon: text });
    percent = Number(result) || 0;
    code = percent ? text : "";
    if (panel.open)
      showCart(false, review && !!percent, percent ? "Code appliqué." : "Code inconnu, désactivé ou expiré.");
  } catch {
    percent = 0;
    code = "";
    if (panel.open) showCart(false, false, "Code non vérifié. Réessayez.");
  }
}

function guide() {
  openPanel(
    "Guide des tailles",
    `<div class="prose"><p>Mesures du corps en centimètres, données à titre indicatif.</p>
    <table><thead><tr><th>Taille</th><th>Poitrine</th><th>Tour de taille</th></tr></thead><tbody>
    ${[
      ["XS", "80–86", "64–70"],
      ["S", "86–92", "70–76"],
      ["M", "92–98", "76–82"],
      ["L", "98–104", "82–88"],
      ["XL", "104–112", "88–96"],
      ["XXL", "112–120", "96–104"],
    ]
      .map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`)
      .join("")}
    </tbody></table><h3>Prendre ses mesures</h3><p>Place le mètre à l’horizontale, sans serrer, au niveau le plus large de la poitrine et au creux de la taille.</p></div>`,
  );
}
function add() {
  const a = item(currentId);
  if (!selected || !a.tailles.includes(selected)) {
    $("#sizeError").textContent = "Choisis une taille pour ajouter cet article.";
    $(".sizes button")?.focus({ preventScroll: true });
    return;
  }
  const line = cart.find((l) => l.id === a.id && l.size === selected);
  if (line && line.qty >= Math.min(99, a.stock[line.size])) return notify("Quantité maximale atteinte.");
  if (line) line.qty++;
  else cart.push({ id: a.id, size: selected, qty: 1 });
  refresh(true);
  showCart(true);
}
function moveLine(action, b) {
  const i = Number(b.closest("[data-line]").dataset.line);
  const position = $(".panel-body").scrollTop;
  if (action === "delete") cart.splice(i, 1);
  else
    cart[i].qty = Math.min(
      99,
      item(cart[i].id).stock[cart[i].size],
      Math.max(1, cart[i].qty + (action === "more" ? 1 : -1)),
    );
  refresh(true);
  showCart();
  $(".panel-body").scrollTop = position;
  const next = $(`[data-line="${Math.min(i, cart.length - 1)}"] [data-action="${action}"]`, panel);
  if (next && !next.disabled) next.focus({ preventScroll: true });
}
function updateRail() {
  $$(".rail").forEach((root) => {
    const rail = $(".track", root);
    const limit = rail.scrollWidth - rail.clientWidth;
    $(".steps", root).hidden = limit < 2;
    $('[data-action="prev"]', root).disabled = rail.scrollLeft <= 1;
    $('[data-action="next"]', root).disabled = rail.scrollLeft >= limit - 1;
  });
}
function go(hash) {
  panel.close();
  if (location.hash === "#" + hash) render();
  else location.hash = hash;
}
function render(keep = false) {
  if (!loaded) return;
  panel.close();
  const [route, params] = location.hash.slice(1).split("?");
  const [name, id] = route.split("/");
  page = name || "accueil";
  currentId = id;
  const search = new URLSearchParams(params);
  query = (search.get("q") || "").slice(0, 100);
  options = readOptions(search);
  let title = "Boutique";
  if (page === "article" && item(id)) {
    main.innerHTML = product(item(id));
    title = item(id).nom;
  } else if (page === "article") {
    main.innerHTML = empty("Article indisponible", "Cet article ne figure pas au catalogue.", shopLink);
  } else if (Object.hasOwn(sections, page)) {
    title = sections[page];
    main.innerHTML = listing();
  } else {
    page = "accueil";
    main.innerHTML = home();
  }
  document.title = (SITE.store || "RONDEAU") + " — " + title;
  $$("header nav a").forEach((a) =>
    a.hash === "#" + page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"),
  );
  refresh();
  $$(".track").forEach((r) => r.addEventListener("scroll", updateRail, { passive: true }));
  updateRail();
  if (keep === true) return;
  window.scrollTo({ top: 0, behavior: "instant" });
  main.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='#']");
  if (link) {
    if (link.classList.contains("skip")) {
      e.preventDefault();
      main.focus();
      return;
    }
    if (panel.open) panel.close();
    if (link.hash === location.hash && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      render();
    }
    return;
  }
  if (e.target === panel) {
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) panel.close();
    return;
  }
  const b = e.target.closest("[data-action]");
  if (!b || b.disabled) return;
  if (!loaded && b.dataset.action !== "retry") return notify("Le catalogue n’est pas encore disponible.");
  const { action, id, index, key, size } = b.dataset;
  switch (action) {
    case "menu":
      menu();
      break;
    case "close":
      panel.close();
      break;
    case "retry":
      sync();
      break;
    case "search":
      search();
      break;
    case "guide":
      guide();
      break;
    case "info":
      openPanel("Commandes et livraison", `<div class="prose"><p>${shipping()}</p></div>`);
      break;
    case "data":
      openPanel(
        "Mes données",
        '<div class="prose"><p>Ton panier et tes favoris restent dans ce navigateur lorsque le stockage local est disponible.</p><p>Tu peux les effacer sur cet appareil.</p></div>',
        '<button class="btn" data-action="clearData">Effacer mon panier et mes favoris</button>',
      );
      break;
    case "clearData":
      code = "";
      percent = 0;
      cart = [];
      favorites = [];
      refresh(true);
      panel.close();
      if (page === "favoris") render();
      notify("Panier et favoris effacés.");
      break;
    case "favorite": {
      const was = favorites.includes(id);
      favorites = was ? favorites.filter((f) => f !== id) : [...favorites, id];
      refresh(true);
      if (page === "favoris") {
        const y = window.scrollY;
        main.innerHTML = listing();
        refresh();
        window.scrollTo(0, y);
      }
      notify(was ? "Retiré des favoris" : "Ajouté aux favoris");
      break;
    }
    case "next":
    case "prev": {
      const track = $(".track", b.closest(".rail"));
      const step = $(".card", track).offsetWidth + parseFloat(getComputedStyle(track).columnGap);
      track.scrollBy({
        left: step * (action === "next" ? 1 : -1),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
      break;
    }
    case "filters":
      filters();
      break;
    case "clearFilters":
      $$("#options input[type=checkbox]").forEach((el) => (el.checked = false));
      $("#max").value = $("#max").max;
      updateFilters();
      break;
    case "removeFilter":
      if (key === "price") options.price = "";
      else options[key].splice(Number(index), 1);
      changeOptions(options);
      break;
    case "reset":
      changeOptions({ ...readOptions(new URLSearchParams()), sort: options.sort });
      break;
    case "size":
      selected = size;
      $$(".sizes button").forEach((btn) => btn.setAttribute("aria-pressed", btn === b));
      $("#sizeError").textContent = "";
      break;
    case "photo":
      photoIndex = Number(index);
      $(".primary-photo img").outerHTML = picture(item(currentId), photoIndex);
      $$(".thumbs button").forEach((btn) => btn.setAttribute("aria-pressed", btn === b));
      break;
    case "zoom":
      openPanel(escapeText(item(currentId).nom), picture(item(currentId), photoIndex), "", "zoom");
      break;
    case "add":
      add();
      break;
    case "cart":
      showCart();
      break;
    case "more":
    case "less":
    case "delete":
      moveLine(action, b);
      break;
    case "review":
      if (code) coupon(code, true);
      else showCart(false, true);
      break;
    case "uncode":
      code = "";
      percent = 0;
      showCart();
      break;
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "query") results();
  if (e.target.closest("#options")) updateFilters();
});
document.addEventListener("change", (e) => {
  if (e.target.id === "sort") changeOptions({ ...options, sort: e.target.value });
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "coupon") coupon(e.target.elements.code.value.trim().toUpperCase());
  if (e.target.id === "options") changeOptions(draftFilters());
  if (e.target.id === "searchForm") {
    const term = $("#query").value.trim();
    go(term ? "recherche?q=" + encodeURIComponent(term) : "catalogue");
  }
});
window.addEventListener("resize", updateRail);
window.addEventListener("hashchange", () => render());
let snapshot = "",
  syncing = false;
async function sync() {
  if (syncing) return;
  syncing = true;
  try {
    const doc = await rpc("rn_catalogue");
    const next = JSON.stringify(doc);
    if (code) {
      const value = Number(await rpc("rn_coupon", { coupon: code })) || 0;
      if (value !== percent) {
        percent = value;
        if (!value) code = "";
        if (panel.open && $(".amount", panel))
          showCart(false, false, value ? "Code actualisé." : "Le code a expiré.");
      }
    }
    if (loaded && next === snapshot) return;
    const keep = loaded;
    const prev = selected;
    if (keep) medias.clear();
    const hadCart = panel.open && !!$(".amount", panel);
    importCatalogue(doc);
    personalize();
    restoreCart();
    if (SITE.codes === false) {
      code = "";
      percent = 0;
    }
    loaded = true;
    render(keep);
    snapshot = next;
    if (keep && page === "article" && prev && item(currentId)?.tailles.includes(prev)) {
      $$(".sizes button")
        .find((b) => b.dataset.size === prev)
        ?.click();
    }
    if (hadCart) showCart();
  } catch (e) {
    if (!loaded) {
      main.innerHTML = empty(
        "Catalogue indisponible",
        "La boutique n’a pas pu charger les articles.",
        '<button class="btn" data-action="retry">Réessayer</button>',
      );
    } else notify("Actualisation impossible.");
  } finally {
    syncing = false;
  }
}
main.innerHTML = '<div class="empty" role="status">Chargement de la collection…</div>';
sync();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) sync();
});
window.addEventListener("focus", () => sync());
setInterval(() => {
  if (!document.hidden) sync();
}, 30000);
