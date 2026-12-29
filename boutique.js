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
const seoQuery = new URLSearchParams(location.search);
if (!location.hash) {
  for (const [key, prefix] of [
    ["article", "article/"],
    ["collection", "collection-"],
  ]) {
    const id = seoQuery.get(key);
    if (/^[a-f0-9-]{36}$/i.test(id || ""))
      history.replaceState(null, "", location.pathname + "#" + prefix + id);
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
    if (!l || !Number.isInteger(l.qty) || l.qty <= 0) continue;
    const a = variantLine(l);
    if (!a || !a.tailles.includes(l.size)) continue;
    const match = cart.find((x) => x.id === l.id && x.colorId === a.colorId && x.size === l.size);
    const qty = Math.min(99, a.stock[l.size], (match?.qty || 0) + l.qty);
    if (match) match.qty = qty;
    else cart.push({ id: l.id, colorId: a.colorId, size: l.size, qty });
  }
  favorites = Vitrine.cloud() ? Vitrine.likes() : unique(load("favoris").filter((id) => item(id)));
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
      if (!Vitrine.cloud()) localStorage.setItem("rondeau.v1.favoris", JSON.stringify(favorites));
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
const net = (a) => Math.min(a.prix, discounted(a.initial, Math.max(0, percent)));
function swatches(a, compact = false) {
  const action = compact ? "cardTone" : "chooseTone";
  return `<div class="swatches ${compact ? "compact" : ""}" role="group" aria-label="Couleurs de ${escapeText(a.nom)}">${a.colors.map((c) => `<button type="button" class="swatch" data-action="${action}" data-id="${a.id}" data-tone="${c.colorId}" title="${escapeText(c.couleur)}${c.tailles.length ? "" : " · Épuisé"}" aria-label="${escapeText(c.couleur)}${c.tailles.length ? "" : " · Épuisé"}" aria-pressed="${a.colorId === c.colorId}"><span style="--ink-swatch:${c.hex}"></span></button>`).join("")}</div>`;
}
function pair(a) {
  const hover = matchMedia("(any-hover: hover)").matches;
  return picture(a) + (hover && a.photos.length > 1 ? picture(a, 1).replace('<img ', '<img aria-hidden="true" ') : '');
}
function card(a) {
  return `<article class="card">
    <a class="open-product" href="${productHash(a)}">
      <div class="visual">${pair(a)}</div>
      <div class="card-text"><h3>${escapeText(a.nom)}</h3><span>${showPrice(a)}</span></div>
      <p>${escapeText(a.couleur)}${a.tailles.length ? "" : " · Épuisé"}</p>
    </a>${a.colors.length > 1 ? swatches(a, true) : ""}${heart(a)}
  </article>`;
}
function changeCard(b) {
  const a = variant(item(b.dataset.id), b.dataset.tone);
  if (!a) return;
  const root = b.closest(".card");
  $(".open-product", root).href = productHash(a);
  $(".visual", root).innerHTML = pair(a);
  $("p", root).textContent = a.couleur + (a.tailles.length ? "" : " · Épuisé");
  $$(".swatch", root).forEach((node) => node.setAttribute("aria-pressed", node === b));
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
  SITE[k]
    ? `<img class="shop-banner" data-asset="${escapeText(SITE[k])}" alt="" src="images/logo.webp">`
    : "";
function editionLink(c, number, detail = false) {
  const first = c.items.map(item).find((x) => x?.photos?.length);
  const path = c.cover || first?.photos[0];
  const tag = detail ? "section" : "a";
  const label = detail ? "h1" : "h3";
  const title = escapeText(c.name);
  const tone = c.signature === "games" ? "dark-edition" : "light-edition";
  return `<${tag} class="edition ${tone} ${detail ? "edition-lead" : ""}" ${detail ? "" : `href="#${routeCollection(c)}"`}>
 <div class="edition-copy">
 <span class="kicker">${c.limited ? "Édition limitée" : "Collection"} ${String(number).padStart(2, "0")}</span>
 <${label}>${title}</${label}>
 ${c.description ? `<p>${escapeText(c.description)}</p>` : ""}
 ${detail ? "" : `<span class="edition-action">Découvrir ${icon("right")}</span>`}</div>
 <div class="edition-art ${path ? "" : "fallback"}"><img ${path ? `data-asset="${escapeText(path)}"` : ""} src="images/wordmark.webp" alt=""></div>
 </${tag}>`;
}
function editions() {
  const groups = featuredCollections();
  if (!groups.length) return "";
  return `<section class="section editions"><h2>Collections</h2><div class="edition-grid">${groups.map((c, i) => editionLink(c, i + 1)).join("")}</div></section>`;
}
function home() {
  const next=Vitrine.nextDrop();
  const live=COLLECTIONS.filter(c=>c.closes&&Date.parse(c.closes)>Date.now()).sort((a,b)=>Date.parse(a.closes)-Date.parse(b.closes))[0];
  const drop=(c,up)=>c?`<section class="rn-drop"><div><small>${up?"Prochaine sortie":"Fin du drop"}</small><h2>${escapeText(c.name)}</h2></div><time data-count="${Date.parse(up?c.opens:c.closes)}"></time><a href="#${up?'sorties':routeCollection(c)}">${up?'Toutes les sorties':'Voir la collection'} ↗</a></section>`:"";
  const fresh=ARTICLES.filter(a=>a.nouveau);
  return `${Immersion.hero()}${banner("banner")}
  ${SITE.showNew!==false?(fresh.length?rail(fresh,"Nouveautés","nouveautes"):rail(ARTICLES.slice(0,6),"La sélection")):""}
  ${drop(live,false)}${editions()}${drop(next,true)}
  ${Immersion.lookbook()}${Lookbook.shell(true)}
  ${
   SITE.showCats !== false && ARTICLES.length
     ? `<section class="categories section">
 <h2>Par catégorie</h2><div class="cat-list">${CATEGORIES.map((c) => {
   const products = ARTICLES.filter((a) => a.categorie === c.name);
   if (!products.length) return "";
   const cover = products.slice().reverse().find(a => a.photos.length) || products.at(-1);
   // Les galeries de démo proposent aussi une photo portée. Conserver l’ordre du catalogue réel.
   const worn = cover.photos.findIndex(path => /^images\/photos\/[\w-]+-porte\.webp$/.test(path));
   return `<a href="#${routeCat(c)}"><div class="cat-img" aria-hidden="true">${picture(cover, Math.max(worn, 0))}</div><h3>${escapeText(c.name)}</h3></a>`;
 }).join("")}</div></section>`
     : ""
 }
 ${Vitrine.recent()}${banner("banner2")}`;
}
function navigation() {
  document.body.classList.toggle("watermark", SITE.watermark !== false);
  const lead = COLLECTIONS.filter((c) => c.signature);
  const links = lead.map((c) => `<a href="#${routeCollection(c)}">${escapeText(c.name)}</a>`).join("");
  const cats = CATEGORIES.slice(0, 3)
    .map((c) => `<a href="#${routeCat(c)}">${escapeText(c.name)}</a>`)
    .join("");
  $(".desktop").innerHTML =
    `<a href="#catalogue">Catalogue</a>${links || cats}<a class="rn-news" href="#nouveautes">Nouveautés</a><a href="#sorties">Drops</a><a href="#lookbook">Lookbook</a><button type="button" data-action="menu">Plus ${icon("down")}</button>`;
  $("#mobile-collections")?.remove();
  $("#entete").insertAdjacentHTML(
      "beforeend",
      `<nav id="mobile-collections" aria-label="Collections">${links}<a href="#lookbook">Lookbook</a></nav>`,
    );
}

function personalize() {
  sections = { catalogue: "Tous les articles", nouveautes: "Nouveautés" };
  CATEGORIES.forEach((c) => (sections[routeCat(c)] = c.name));
  COLLECTIONS.forEach((c) => (sections[routeCollection(c)] = c.name));
  Object.assign(sections, { favoris: "Mes favoris", recherche: "Recherche" });
  navigation();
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
      Vitrine.shippingText(),
      !Vitrine.shippingText() && SITE.shippingCost ? "Livraison " + money(Number(SITE.shippingCost)) : "",
      !Vitrine.shippingText() && SITE.freeFrom ? "Offerte dès " + money(Number(SITE.freeFrom)) : "",
      "Simulation uniquement. Aucun paiement réel.",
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
const sortNames = {
  default: "Sélection",
  low: "Prix croissant",
  high: "Prix décroissant",
  new: "Nouveautés",
};
function matches(a, term) {
  const full = clean(
    [a.nom, ...a.colors.map((c) => c.couleur), a.categorie, a.matiere, a.description, a.id].join(" "),
  );
  return clean(term)
    .split(/\s+/)
    .every((t) => full.includes(t) || Vitrine.fuzzy(full, t));
}
// Lorsqu’une recherche nomme une couleur, présenter sa photo dès la liste.
function matchingTone(colors, term) {
  const request = " " + clean(term).replace(/\s+/g, " ") + " ";
  return (
    colors
      .filter((c) => request.includes(" " + clean(c.couleur) + " "))
      .sort((a, b) => b.couleur.length - a.couleur.length)[0] || colors[0]
  );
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
      a.colors.some((c) => compatible(c, options)) &&
      (!options.price || a.prix <= Number(options.price)),
  );
  if (options.sort === "low") found.sort((a, b) => a.prix - b.prix);
  if (options.sort === "high") found.sort((a, b) => b.prix - a.prix);
  if (options.sort === "new") found.sort((a, b) => Number(b.nouveau) - Number(a.nouveau));
  return found.map((a) => {
    const eligible = a.colors.filter((c) => compatible(c, options));
    const c = page === "recherche" ? matchingTone(eligible, query) : eligible[0];
    return variant(a, c.colorId);
  });
}
function readOptions(params) {
  return {
    cat: params.getAll("cat"),
    color: params.getAll("color"),
    size: params.getAll("size"),
    dispo: params.get("dispo") === "1",
    price: params.get("price") || "",
    sort: params.get("sort") || "default",
  };
}
let options = readOptions(new URLSearchParams());
function changeOptions(o) {
  const params = new URLSearchParams();
  if (page === "recherche") params.set("q", query);
  for (const key of ["cat", "color", "size"]) o[key].forEach((v) => params.append(key, v));
  if (o.dispo) params.set("dispo", "1");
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
  if (options.dispo)
    chips.push(`<button data-action="removeFilter" data-key="dispo">En stock ${icon("close")}</button>`);
  let content = `<div class="grid">${filtered.map(card).join("")}</div>`;
  if (!filtered.length) {
    if (!list.length && page === "favoris")
      content = empty(
        "Aucun favori",
        "Utilise le cœur sur une fiche pour retrouver tes articles ici.",
        shopLink,
      );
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
  const group = COLLECTIONS.find((c) => routeCollection(c) === page);
  const number = group
    ? [...featuredCollections(), ...COLLECTIONS.filter((c) => !c.featured)].indexOf(group) + 1
    : 0;
  return `<section class="section listing">
    ${group ? editionLink(group, number, true) : ""}
    <div class="row titlebar">${group ? `<h2>Articles <small>(${filtered.length})</small></h2>` : `<h1>${title} <small>(${filtered.length})</small></h1>`}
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
let currentTone = "";
function chosen() {
  return variant(item(currentId), currentTone);
}
function galleryArrows(a) {
  if (a.photos.length < 2) return "";
  return `<button type="button" class="pic-arrow back" data-action="picPrev" aria-label="Photo précédente">${icon("left")}</button>
 <button type="button" class="pic-arrow forward" data-action="picNext" aria-label="Photo suivante">${icon("right")}</button>
 <span class="pic-count" aria-live="polite">${photoIndex + 1} / ${a.photos.length}</span>`;
}
function galleryView(a) {
  return `<div class="pic-stage" data-swipe>
 <button type="button" class="primary-photo" data-action="zoom" aria-label="Agrandir la photo">${picture(a, photoIndex)}<span>${icon("zoom")}</span></button>
 ${galleryArrows(a)}</div>
 ${a.photos.length > 1 ? `<div class="thumbs">${a.photos.map((_, i) => `<button data-action="photo" data-index="${i}" aria-label="Photo ${i + 1}" aria-pressed="${i === photoIndex}">${picture(a, i)}</button>`).join("")}</div>` : ""}`;
}
function sizesMarkup(a) {
  const sold = a.offered.filter((s) => !a.tailles.includes(s));
  return `<p class="chosen-color" aria-live="polite">Couleur <strong>${escapeText(a.couleur)}</strong></p>
 ${swatches(a)}
 <div class="row size-title"><strong>Taille</strong>${a.offered[0] !== "Unique" ? '<button class="under" data-action="guide">Guide des tailles</button>' : ""}</div>
 <div class="sizes" role="group" aria-label="Choisir la taille">${a.offered.map((s) => `<button type="button" aria-pressed="${selected === s}" data-action="size" data-size="${escapeText(s)}" ${a.stock[s] > 0 ? "" : 'disabled aria-label="' + escapeText(s) + ' en rupture"'}>${escapeText(s)}</button>`).join("")}</div>
 ${sold.length ? `<p class="sold-sizes">En rupture · ${sold.map(escapeText).join(", ")}</p>` : ""}
 ${sold.map((s) => `<button class="under rn-alert" data-alert="${a.colorId}" data-size="${escapeText(s)}">M’avertir · ${escapeText(s)}</button>`).join("")}
 <p id="sizeError" role="alert"></p>
 <div class="row buy"><button class="btn" data-action="add" ${a.tailles.length ? "" : "disabled"}>${a.tailles.length ? "Ajouter au panier" : "Rupture de stock"}</button>${heart(a)}</div>`;
}
function defaultSize(a) {
  return a.offered.length === 1 && a.tailles.length === 1 ? a.tailles[0] : "";
}
function changeColor(id) {
  const a = variant(item(currentId), id);
  if (!a || id === currentTone) return;
  currentTone = id;
  photoIndex = 0;
  if (!a.tailles.includes(selected)) selected = defaultSize(a);
  const was3d=!!$(".rn-volume:not([hidden])");
  Immersion.stop();
  $(".gallery").innerHTML = Immersion.gallery(a,galleryView(a));
  Immersion.galleryMount(a,was3d);
  $("#choice").innerHTML = sizesMarkup(a);
  history.replaceState(null, "", productHash(a));
  Vitrine.seo(a);
  refresh();
  $("#choice [aria-pressed=true].swatch")?.focus({ preventScroll: true });
}
function showPhoto(n) {
  const a = chosen();
  if (!a || a.photos.length < 2) return;
  photoIndex = (n + a.photos.length) % a.photos.length;
  $(".primary-photo img").outerHTML = picture(a, photoIndex);
  $$(".thumbs button").forEach((el, i) => {
    el.setAttribute("aria-pressed", i === photoIndex);
    if (i === photoIndex) {
      const row = el.parentElement;
      const dx = el.getBoundingClientRect().left - row.getBoundingClientRect().left;
      if (dx < 0 || dx + el.offsetWidth > row.clientWidth)
        row.scrollLeft += dx - row.clientWidth / 2 + el.offsetWidth / 2;
    }
  });
  if (panel.open && panel.classList.contains("zoom")) {
    $(".zoom-image").classList.remove("magnified");
    $(".zoom-image").setAttribute("aria-pressed", "false");
    $(".zoom-image").innerHTML = picture(a, photoIndex);
  }
  $$(".pic-count").forEach((e) => (e.textContent = photoIndex + 1 + " / " + a.photos.length));
}
function zoomGallery() {
  const a = chosen();
  openPanel(
    escapeText(a.nom) + " · " + escapeText(a.couleur),
    `<div class="zoom-stage" data-swipe><button class="zoom-image" aria-label="Zoom" aria-pressed="false" data-action="magnify">${picture(a, photoIndex)}</button>${galleryArrows(a)}</div>`,
    "",
    "zoom",
  );
}
let swipe = null,
  ignoreTapUntil = 0;
document.addEventListener(
  "touchstart",
  (e) => {
    const root = e.target.closest("[data-swipe]");
    swipe =
      root && e.touches.length === 1 && !e.target.closest(".pic-arrow") && !e.target.closest(".magnified")
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, root }
        : null;
  },
  { passive: true },
);
document.addEventListener("touchcancel", () => (swipe = null), { passive: true });
document.addEventListener(
  "touchend",
  (e) => {
    const start = swipe;
    swipe = null;
    if (!start || e.touches.length || !start.root.isConnected) return;
    const dx = e.changedTouches[0].clientX - start.x,
      dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      ignoreTapUntil = performance.now() + 360;
      showPhoto(photoIndex + (dx < 0 ? 1 : -1));
    }
  },
  { passive: true },
);
document.addEventListener("keydown", (e) => {
  if (page !== "article" || !chosen() || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if ($(".rn-volume:not([hidden])")) return;
  if (panel.open && !panel.classList.contains("zoom")) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    showPhoto(photoIndex + (e.key === "ArrowRight" ? 1 : -1));
  }
});

function product(a) {
  currentTone = a.colorId;
  const cat = routeCat(CATEGORIES.find((c) => c.name === a.categorie));
  selected = defaultSize(a);
  photoIndex = 0;
  const recs = ARTICLES.filter((p) => p.id !== a.id)
    .sort((x, y) => Number(y.categorie === a.categorie) - Number(x.categorie === a.categorie))
    .slice(0, 4);
  return `<section class="section product">
    <nav class="crumb"><a href="#catalogue">Boutique</a> / <a href="#${cat}">${escapeText(a.categorie)}</a></nav>
    <div class="product-main">
      <div class="gallery">${Immersion.gallery(a,galleryView(a))}</div>
      <div class="details">
        <h1>${escapeText(a.nom)}</h1><p class="price">${showPrice(a)}</p>
        <div id="choice">${sizesMarkup(a)}</div>
        <p class="desc">${escapeText(a.description)}</p>
        <details><summary>Composition et entretien</summary><p>${escapeText([a.matiere, a.entretien].filter(Boolean).join(" · ") || "Informations à venir.")}</p></details>
        <details><summary>Livraison et retours</summary><p>${shipping()}</p></details>
      </div>
    </div></section>${rail(recs, "À découvrir aussi")}${Vitrine.recent(a.id)}`;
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
    `<div class="menu-links">${[["accueil", "Accueil"], ["lookbook", "Lookbook"], ["sorties", "Prochaines sorties"], ...Object.entries(sections).filter(([id]) => id !== "recherche")].map(([key, title]) => `<a href="#${key}">${escapeText(title)} ${icon("right")}</a>`).join("")}</div>`,
  );
}
function mini(a) {
  return `<a class="mini" href="${productHash(a)}">${picture(a)}<div><strong>${escapeText(a.nom)}</strong><p>${escapeText(a.couleur)}</p>${showPrice(a)}</div></a>`;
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
  const found = term
    ? ARTICLES.filter((a) => matches(a, term)).map((a) => variant(a, matchingTone(a.colors, term).colorId))
    : ARTICLES.filter((a) => a.nouveau);
  $("#results").innerHTML =
    `<p class="meta" role="status">${!term ? "Nouveautés" : found.length ? found.length + " résultat" + (found.length > 1 ? "s" : "") : "Aucun résultat. Essaie une autre recherche."}</p>${found.map(mini).join("")}`;
}
function filters() {
  const list = source();
  const max = Math.ceil(Math.max(...list.map((a) => a.prix)));
  const sizes = unique(list.flatMap((a) => a.colors.flatMap((c) => c.tailles)));
  sizes.sort(compareSizes);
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
    `<form id="options"><fieldset><legend>Disponibilité</legend><div class="checks"><label><input type="checkbox" name="dispo" value="1" ${options.dispo ? "checked" : ""}><span>En stock</span></label></div></fieldset>
    ${group("Catégorie", "cat", unique(list.map((a) => a.categorie)))}
    ${group("Taille", "size", sizes)}
    ${group("Couleur", "color", unique(list.flatMap((a) => a.colors.map((c) => c.couleur))))}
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
      const a = variantLine(line);
      return `<article class="line" data-line="${i}">
      <a href="${productHash(a)}">${picture(a)}</a>
      <div class="line-body"><div class="row"><a href="${productHash(a)}"><strong>${escapeText(a.nom)}</strong></a><span>${money(net(a) * line.qty)}</span></div>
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
        ? `<p>${escapeText(code)} · ${percent < 0 ? "Code à valider avec la livraison." : percent + " % sur le prix initial si plus avantageux."} <button data-action="uncode" class="under">Retirer</button></p>`
        : ""),
    `<div class="row amount"><strong>Sous-total</strong><strong>${money(sum)}</strong></div>
    ${review && !Vitrine.shippingText() && SITE.shippingCost ? `<div class="row"><span>Livraison</span><span>${money(shippingAmount)}</span></div><div class="row"><b>Total estimé</b><b>${money(sum + shippingAmount)}</b></div>` : ""}
    <p class="meta">${review ? shipping() : "Adresse et remises vérifiées à l’étape suivante."}</p>
    ${review ? `<a class="btn" href="compte.html?panier=1&code=${encodeURIComponent(code)}">Livraison et total · test</a>` : ""}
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
      showCart(
        false,
        review && !!percent,
        percent < 0
          ? "Code reçu. Validation au récapitulatif de livraison."
          : percent
            ? "Code appliqué."
            : "Code inconnu, désactivé ou expiré.",
      );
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
  const a = chosen();
  if (!selected || !a.tailles.includes(selected)) {
    $("#sizeError").textContent = "Choisis une taille pour ajouter cet article.";
    $(".sizes button")?.focus({ preventScroll: true });
    return;
  }
  const line = cart.find((l) => l.id === a.id && l.colorId === a.colorId && l.size === selected);
  if (line && line.qty >= Math.min(99, a.stock[line.size])) return notify("Quantité maximale atteinte.");
  if (line) line.qty++;
  else cart.push({ id: a.id, colorId: a.colorId, size: selected, qty: 1 });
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
      variantLine(cart[i]).stock[cart[i].size],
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
  const keep3D = keep && !!$(".rn-volume:not([hidden])");
  Immersion.stop();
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
    main.innerHTML = product(variant(item(id), search.get("couleur")) || item(id));
    title = item(id).nom;
  } else if (page === "article") {
    main.innerHTML = empty("Article indisponible", "Cet article ne figure pas au catalogue.", shopLink);
  } else if (page === "lookbook") {
    title = "Lookbook";
    main.innerHTML = Lookbook.shell(false);
  } else if (page === "sorties") {
    title = "Prochaines sorties";
    main.innerHTML = Vitrine.upcoming();
    Vitrine.tick();
  } else if (Object.hasOwn(sections, page)) {
    title = sections[page];
    main.innerHTML = listing();
  } else {
    page = "accueil";
    main.innerHTML = home();
  }
  Immersion.mount(page,page==="article"?chosen():null,keep3D || (!keep && search.get("vue")==="3d"));
  Lookbook.mount(page==="accueil");
  Vitrine.tick();
  Vitrine.seo(page === "article" ? chosen() : null);
  if (!keep) Client.count();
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
      Vitrine.guide();
      break;
    case "info":
      openPanel("Commandes et livraison", `<div class="prose"><p>${shipping()}</p></div>`);
      break;
    case "data":
      openPanel(
        "Mes données",
        '<div class="prose"><p>Ton panier reste sur cet appareil. Si tu es connecté, tes favoris sont synchronisés avec ton compte. Cette action efface aussi les favoris du compte et l’historique local.</p></div>',
        '<button class="btn" data-action="clearData">Effacer mon panier et mes favoris</button>',
      );
      break;
    case "clearData":
      code = "";
      percent = 0;
      cart = [];
      favorites = [];
      Vitrine.favorite(null);
      Client.local("recent", null);
      refresh(true);
      panel.close();
      if (page === "favoris") render();
      notify("Panier et favoris effacés.");
      break;
    case "favorite": {
      const was = favorites.includes(id);
      Vitrine.favorite(id, !was);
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
      if (key === "dispo") options.dispo = false;
      else if (key === "price") options.price = "";
      else options[key].splice(Number(index), 1);
      changeOptions(options);
      break;
    case "reset":
      changeOptions({ ...readOptions(new URLSearchParams()), sort: options.sort });
      break;
    case "size":
      selected = size;
      if (!chosen()?.tailles.includes(size)) return;
      $$(".sizes button").forEach((btn) => btn.setAttribute("aria-pressed", btn === b));
      $("#sizeError").textContent = "";
      break;
    case "chooseTone":
      changeColor(b.dataset.tone);
      break;
    case "cardTone":
      changeCard(b);
      break;
    case "photo":
      showPhoto(Number(index));
      break;
    case "picPrev":
      showPhoto(photoIndex - 1);
      break;
    case "picNext":
      showPhoto(photoIndex + 1);
      break;
    case "zoom":
      if (performance.now() >= ignoreTapUntil) zoomGallery();
      break;
    case "magnify": {
      if (performance.now() < ignoreTapUntil) break;
      const on = b.classList.toggle("magnified");
      b.setAttribute("aria-pressed", on);
      if (on) {
        b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2;
        b.scrollTop = (b.scrollHeight - b.clientHeight) / 2;
      }
      break;
    }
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
    const [doc,visual] = await Promise.all([rpc("rn_catalogue"),Immersion.fetchSettings()]);
    if (loaded && Vitrine.cloud() && (await Vitrine.update())) {
      favorites = Vitrine.likes();
      if (page === "favoris") render(true);
      else refresh();
    }
    const next = JSON.stringify([doc,visual]);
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
    const prev = selected,
      previousTone = currentTone,
      previousPhoto = photoIndex;
    if (keep) medias.clear();
    const hadCart = panel.open && !!$(".amount", panel);
    Immersion.apply(visual);
    Vitrine.catalog(doc);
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
    if (
      keep &&
      page === "article" &&
      previousTone === currentTone &&
      chosen() &&
      previousPhoto < chosen().photos.length
    )
      showPhoto(previousPhoto);
    if (
      keep &&
      page === "article" &&
      prev &&
      previousTone === currentTone &&
      chosen()?.tailles.includes(prev)
    ) {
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
Vitrine.start()
  .catch(() => {})
  .finally(sync);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) sync();
});
window.addEventListener("focus", () => sync());
setInterval(() => {
  if (!document.hidden) sync();
}, 30000);
