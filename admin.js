"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const login = $("#login"),
  dashboard = $("#dashboard"),
  message = $("#message"),
  modal = $("#modal"),
  view = $("#view");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const money = (v) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(v);
const date = (v) =>
  new Date(v).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const toneTotal = (c) => Object.values(c.stock).reduce((a, b) => a + Number(b), 0);
const sum = (p) => p.colors.reduce((n, c) => n + toneTotal(c), 0);
const names = { owner: "Propriétaire", editor: "Éditeur", stock: "Gestionnaire de stock" };
const actions = {
  zone: "Livraison",
  saveDesign: "Projet enregistré",
  archive: "Projet archivé",
  status: "Commande",
  review: "Demande prise en charge",
  product: "Fiche produit",
  stock: "Stock modifié",
  publish: "Visibilité",
  trash: "Mise à la corbeille",
  restore: "Restauration",
  category: "Catégorie",
  dropCategory: "Catégorie supprimée",
  collection: "Collection",
  dropCollection: "Collection supprimée",
  promo: "Promotion",
  dropPromo: "Promotion supprimée",
  member: "Accès accordé ou modifié",
  revoke: "Accès retiré",
  appearance: "Personnalisation",
  settings: "Paramètres",
};
const paths = {
  lookbook: "M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4 M15 8h1",
  documents: "M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8 M8 16h8",
  scene: "M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10",
  atelier: "M3 19l1-5L16 2l6 6-12 12-7 1Z M13 5l6 6 M4 14l6 6",
  ventes: "M4 20V9 M11 20V4 M18 20V13",
  drops: "M12 2v10l6 3M6 4a10 10 0 1 0 12 0",
  clients: "M9 4a4 4 0 1 0 .01 0M2 21v-2q0-4 7-4t7 4v2",
  livraison: "M3 6h12v10H3z M15 9h4l3 4v3h-7 M7 18v1 M18 18v1",
  accueil: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  produits: "M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3Q12 10 8 3Z",
  stocks: "M3 7l9-5 9 5v10l-9 5-9-5Z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
  collections: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  promotions: "M3 3h10l9 9-10 10-9-9ZM8 7a1 1 0 1 0 .1 0",
  boutique: "M3 4h18v16H3z M3 9h18M10 9v11",
  equipe: "M9 4a4 4 0 1 0 .01 0M2 21v-2q0-4 7-4t7 4v2M16 4q6 4 0 8M18 15q4 1 4 6",
  activite: "M3 12a9 9 0 1 0 3-6L3 9M3 4v5h5M12 7v5l3 2",
  parametres: "M3 7h3m5 0h10M3 17h10m5 0h3M8.5 4.5a2.5 2.5 0 1 0 .1 0M15.5 14.5a2.5 2.5 0 1 0 .1 0",
  commandes: "M4 7h16l1 14H3ZM8 9V6a4 4 0 1 1 8 0v3",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M6 18 18 6",
  menu: "M3 6h18M3 12h18M3 18h18",
  reload: "M20 9a9 9 0 1 0 0 7M20 3v6h-6",
  logout: "M10 4H4v16h6M10 12h12m-5-5 5 5-5 5",
  edit: "M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4",
  copy: "M8 8h13v13H8zM15 5V3H3v12h2",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  eye: "M2 12Q12 -3 22 12 12 27 2 12ZM12 9a3 3 0 1 0 .01 0",
  hide: "M3 3l18 18M4 9l-2 3q5 8 13 6M8 6q8-3 14 6l-2 3",
  search: "M10 3a7 7 0 1 1-.01 0M15 15l6 6",
  upload: "M12 16V3M6 9l6-6 6 6M3 15v6h18v-6",
  star: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
  warning: "M12 3 2 21h20ZM12 9v5m0 3v.2",
  check: "M4 12l5 5L20 6",
  lock: "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3",
};
const icon = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k] || paths.activite}"/></svg>`;
const btn = (op, text, key = "", id = "", cls = "") =>
  `<button type="button" class="${cls}" data-op="${op}" data-id="${esc(id)}" title="${esc(text)}" aria-label="${esc(text)}">${key ? icon(key) : ""}${cls.includes("icon") ? "" : esc(text)}</button>`;
const mini = (op, text, key, id, cls = "") => btn(op, text, key, id, "icon " + cls);
const img = (path, cls = "thumb", alt = "") =>
  `<img class="${cls}" alt="${esc(alt)}" src="images/logo.webp" ${path ? `data-asset="${esc(path)}"` : ""}>`;
const badge = (label, kind = "") => `<span class="badge ${kind}">${esc(label)}</span>`;
const status = (p) => (p.active ? badge("En ligne", "good") : badge("Brouillon"));
const table = (heads, rows) =>
  `<div class="table"><table><thead><tr>${heads.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => {
      let i = 0;
      return row.replace(/<td>/g, () => `<td data-label="${esc(heads[i++])}">`);
    })
    .join("")}</tbody></table></div>`;
const empty = (title, text = "", key = "produits") =>
  `<div class="empty">${icon(key)}<strong>${esc(title)}</strong>${esc(text)}</div>`;
const opt = (v, t, sel) =>
  `<option value="${esc(v)}" ${String(v) === String(sel) ? "selected" : ""}>${esc(t)}</option>`;
const field = (key, label, v = "", type = "text", extra = "", wide = false) =>
  `<label class="${wide ? "wide" : ""}">${esc(label)}<input name="${key}" type="${type}" value="${esc(v)}" ${extra}></label>`;
const area = (key, label, v) =>
  `<label class="wide">${label}<textarea name="${key}" maxlength="5000">${esc(v)}</textarea></label>`;
const check = (key, label, v) =>
  `<label class="check"><input type="checkbox" name="${key}" ${v ? "checked" : ""}>${esc(label)}</label>`;
const topBar = (title, extra = "") => `<div class="sectionTop"><h2>${title}</h2>${extra}</div>`;
const heading = (title, desc, buttons = "") =>
  `<div class="heading"><div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div><div class="row">${buttons}</div></div>`;
const labels = {
  accueil: "Tableau de bord",
  ventes: "Statistiques",
  produits: "Produits",
  atelier: "Atelier",
  scene: "Vitrine 3D",
  drops: "Drops",
  stocks: "Stocks",
  collections: "Collections",
  promotions: "Promotions",
  boutique: "Personnalisation",
  lookbook: "Lookbook",
  commandes: "Commandes",
  clients: "Clients",
  livraison: "Livraison",
  equipe: "Équipe",
  activite: "Historique",
  documents: "Documents",
  parametres: "Paramètres",
};
let state,
  user,
  items = [],
  section = "accueil",
  busy = false,
  timer,
  editing,
  files = [],
  objectURLs = [],
  dirty = false;
function toast(text, err = false) {
  clearTimeout(timer);
  const box = $("#toast");
  box.textContent = text;
  box.className = err ? "err on" : "on";
  timer = setTimeout(() => (box.className = ""), err ? 7500 : 3200);
}
function lock() {
  Immersion.stop();
  SceneAdmin.vider();
  Atelier.reset();
  $("#printStudio")?.remove();
  state = null;
  items = [];
  user = null;
  login.hidden = false;
  dashboard.hidden = true;
  $$("dialog").forEach((el) => {
    el.close();
    el.replaceChildren();
  });
  view.replaceChildren();
  $("#identity").replaceChildren();
  medias.clear();
  document.body.classList.remove("menu");
  refuser(false);
}
/** Compte connecté sans droits : sa session de client est conservée, rien n'est chargé. */
function refuser(refus) {
  $("#loginForm").hidden = refus;
  $("#versCompte").hidden = !refus;
  $("#invite").textContent = refus
    ? "Cet espace est réservé à l’équipe RONDEAU."
    : "Connectez-vous avec votre compte d’équipe.";
}
async function verifierAdmin() {
  try {
    const {
      data: { session },
      error,
    } = await db.auth.getSession();
    if (error || !session) {
      lock();
      message.textContent = "";
      return;
    }
    if ((await rpc("is_admin")) !== true) {
      lock();
      refuser(true);
      message.textContent = "Ce compte n’a pas accès à l’administration.";
      return;
    }
    if (!session.user.email) throw Error("Compte sans adresse e-mail.");
    user = session.user;
    await chargerProduits();
    login.hidden = true;
    dashboard.hidden = false;
    message.textContent = "";
  } catch (e) {
    lock();
    message.textContent = e.message;
  }
}
$("#loginForm").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  button.disabled = true;
  message.textContent = "Connexion…";
  try {
    const { error } = await db.auth.signInWithPassword({
      email: $("#email").value.trim(),
      password: $("#password").value,
    });
    $("#password").value = "";
    if (error) throw Error("Connexion impossible. Vérifiez vos identifiants.");
    await verifierAdmin();
  } catch (err) {
    message.textContent = err.message;
  } finally {
    button.disabled = false;
  }
};
db.auth.onAuthStateChange((event, session) => {
  // Déconnexion ou changement de compte, y compris depuis un onglet de la boutique.
  if (event === "SIGNED_OUT") {
    lock();
    message.textContent = "";
  } else if (user && session && session.user.id !== user.id) {
    lock();
    // hors du rappel : Supabase y garde la main sur la session
    setTimeout(verifierAdmin);
  }
});
async function chargerProduits() {
  const uid = user?.id;
  const next = await rpc("rn_admin");
  if (!uid || user?.id !== uid) throw Error("Session fermée.");
  if (next.version !== 20) throw Error("Installez la migration V2.0 avant de modifier les produits.");
  state = next;
  items = state.products.filter((p) => !p.removed);
  render();
}
function render() {
  if (!state) return;
  const available = Object.keys(labels).filter(
    (k) =>
      !(
        (state.role !== "owner" && ["equipe", "parametres"].includes(k)) ||
        (state.role === "stock" && !["accueil", "stocks", "activite", "documents"].includes(k))
      ),
  );
  section = available.includes(location.hash.slice(1).split("?")[0])
    ? location.hash.slice(1).split("?")[0]
    : "accueil";
  const alertes = items.filter((p) => sum(p) <= state.threshold).length;
  const groups = {
    accueil: "Vue générale",
    produits: "Catalogue",
    boutique: "Boutique",
    equipe: "Administration",
  };
  $("#navigation").innerHTML = available
    .map(
      (k) =>
        `${groups[k] ? `<small>${groups[k]}</small>` : ""}<a href="#${k}" ${k === section ? 'aria-current="page"' : ""}>${icon(k)}<span>${labels[k]}</span>${k === "produits" ? `<b>${items.length}</b>` : k === "stocks" && alertes ? `<b class="alerte" title="À réapprovisionner">${alertes}</b>` : ""}</a>`,
    )
    .join("");
  $("#identity").innerHTML =
    `<div class="avatar">${esc(user.email.slice(0, 2).toUpperCase())}</div><div style="min-width:0;flex:1"><b class="truncate" title="${esc(user.email)}">${esc(user.email.split("@")[0])}</b><small>${names[state.role]}</small></div>${mini("logout", "Se déconnecter", "logout")}`;
  $("#trail").textContent = labels[section];
  document.title = labels[section] + " — RONDEAU";
  document.body.classList.remove("menu");
  const pages = {
    documents: () => DocumentsRondeau.page(available),
    accueil: overview,
    produits: () => listing(false),
    stocks: () => listing(true),
    collections: groupsView,
    promotions: promotions,
    boutique: () => settings(true),
    parametres: () => settings(false),
    equipe: team,
    activite: () =>
      heading("Historique", "Les 100 dernières actions accessibles à votre rôle.") +
      `<div class="stack">${journal(state.events)}</div>`,
    commandes: adminV2.busyBox,
    clients: adminV2.busyBox,
    ventes: adminV2.busyBox,
    livraison: adminV2.shipping,
    drops: adminV2.drops,
    atelier: Atelier.shell,
    scene: SceneAdmin.shell,
    lookbook: Editorial.shell,
  };
  Immersion.stop();
  if(section!=="atelier")Atelier.pause();
  view.innerHTML = pages[section]();
  if (section === "documents") DocumentsRondeau.mount(view);
  if(section==="scene")SceneAdmin.mount();
  if(section==="lookbook")Editorial.mount();
  if (section === "atelier") Atelier.mount();
  adminV2.mount();
  if (section === "accueil") adminV2.apercu();
  if ($("#results")) brancherListe();
  // L'entrée animée ne joue qu'au changement de page, pas après chaque enregistrement.
  if (view.dataset.page !== section) {
    view.dataset.page = section;
    view.classList.remove("entree");
    void view.offsetWidth;
    view.classList.add("entree");
    window.scrollTo(0, 0);
  }
}

function activity(events) {
  if (!events.length)
    return empty("Pas encore d’activité", "Les prochains changements apparaîtront ici.", "activite");
  const symbole = {
    stock: "stocks",
    product: "produits",
    publish: "eye",
    trash: "trash",
    collection: "collections",
    category: "collections",
    promo: "promotions",
    saveDesign: "atelier",
    status: "commandes",
    zone: "livraison",
    member: "equipe",
    appearance: "boutique",
    settings: "parametres",
  };
  return events
    .map(
      (e) =>
        `<div class="event"><div class="avatar">${icon(symbole[e.action] || "activite")}</div><div><b>${esc(actions[e.action])}</b><span>${esc(e.action === "member" ? e.detail.replace(/(owner|editor|stock)$/, (k) => names[k]) : e.detail)}</span><time>${esc(e.actor)} · ${date(e.at)}</time></div></div>`,
    )
    .join("");
}
function journal(events) {
  const jours = new Map();
  for (const e of events) {
    const k = new Date(e.at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    jours.set(k, [...(jours.get(k) || []), e]);
  }
  return jours.size
    ? [...jours]
        .map(
          ([jour, liste]) =>
            `<section class="box jour"><div class="sectionTop"><h2>${esc(jour)}</h2>${compte(liste.length)}</div><div class="pad">${activity(liste)}</div></section>`,
        )
        .join("")
    : `<div class="box">${activity([])}</div>`;
}
const compte = (n) => `<span class="compte">${n.toLocaleString("fr-FR")}</span>`;
const ordreTaille = (a, b) => {
  const r = (k) => (usual.includes(k) ? usual.indexOf(k) : 50);
  return r(a) - r(b) || a.localeCompare(b, "fr", { numeric: true });
};
const niveau = (n) => (n === 0 ? "vide" : n <= state.threshold ? "faible" : "plein");
/** Courbe ou barres d'une seule mesure. Chaque point reste lisible au survol, au doigt et au clavier. */
function graphique(serie, { barres = false, format = (v) => v.toLocaleString("fr-FR") } = {}) {
  const haut = Math.max(0, ...serie.map((x) => x.v)),
    p = 10 ** Math.floor(Math.log10(haut || 1)),
    max = haut ? [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= haut) : 1,
    n = serie.length,
    y = (v) => 100 - (v / max) * 100,
    pts = serie.map((x, i) => `${(((i + 0.5) / n) * 100).toFixed(2)},${y(x.v).toFixed(2)}`),
    reperes = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
  return `<div class="graphe ${barres ? "barres" : ""}"><div class="axe"><span>${format(haut ? max : 0)}</span><span>${haut ? format(max / 2) : ""}</span><span>${haut ? format(0) : ""}</span></div>
 <div class="trace">${barres ? "" : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${pts[0].split(",")[0]},100 ${pts.join(" ")} ${pts.at(-1).split(",")[0]},100"/><polyline points="${pts.join(" ")}"/></svg>`}
 <div class="colonnes">${serie.map((x, i) => `<button type="button" class="${i < n / 2 ? "" : "fin"}" data-point="${esc(x.info)}" aria-label="${esc(x.info)}"><i style="${barres ? "height" : "bottom"}:${100 - y(x.v)}%"></i></button>`).join("")}</div></div>
 <div class="reperes">${barres ? serie.map((x) => `<span>${esc(x.t)}</span>`).join("") : reperes.map((i) => `<span>${esc(serie[i].t)}</span>`).join("")}</div></div>`;
}
const rangs = (lignes, format = (v) => v) => {
  const max = Math.max(1, ...lignes.map(([, v]) => v));
  return `<div class="rangs">${lignes.map(([t, v, s]) => `<div><span class="truncate" title="${esc(t)}">${esc(t)}</span><b>${esc(format(v))}</b>${s ? `<small>${esc(s)}</small>` : ""}<i style="width:${Math.max(v ? 2 : 0, (v / max) * 100)}%"></i></div>`).join("")}</div>`;
};
const chiffre = (titre, valeur, detail, key, lien = "", part = null) =>
  `<${lien ? `a href="#${lien}"` : "div"} class="stat"><div class="metric">${esc(titre)}<i class="pastille">${icon(key)}</i></div><strong>${esc(valeur)}</strong><small>${esc(detail)}</small>${part === null ? "" : `<div class="jauge"><i style="width:${Math.round(part * 100)}%"></i></div>`}</${lien ? "a" : "div"}>`;
const puces = (p, max = 5) =>
  `<span class="puces" title="${esc(p.colors.map((c) => c.name).join(", "))}">${p.colors
    .slice(0, max)
    .map((c) => chip(c.hex))
    .join("")}${p.colors.length > max ? `<small>+${p.colors.length - max}</small>` : ""}</span>`;
function cell(p) {
  return `<div class="row">${img(p.images[0])}<div class="cell"><b class="truncate" title="${esc(p.name)}">${esc(p.name)}</b><small class="truncate">${esc(p.category)} · ${esc(p.color)}${p.colors.length > 1 ? " + " + (p.colors.length - 1) : ""}</small></div></div>`;
}
function stockStatus(p) {
  const n = sum(p);
  return n === 0
    ? badge("Rupture", "bad")
    : n <= state.threshold
      ? badge(n + " en stock", "warn")
      : badge(n + " en stock", "good");
}
const prix = (p) =>
  `${p.sale != null ? `<s class="muted">${money(p.price)}</s> ` : ""}<b>${money(p.sale ?? p.price)}</b>`;
function overview() {
  const n = items.length,
    live = items.filter((p) => p.active).length,
    qty = items.reduce((x, p) => x + sum(p), 0),
    none = items.filter((p) => !sum(p)).length,
    low = items.filter((p) => sum(p) > 0 && sum(p) <= state.threshold).length,
    alerts = items.filter((p) => sum(p) <= state.threshold).sort((a, b) => sum(a) - sum(b)),
    editor = state.role !== "stock",
    where = editor ? "produits" : "stocks",
    part = (x) => (n ? x / n : 0),
    valeur = items.reduce((x, p) => x + sum(p) * (p.sale ?? p.price), 0);
  const more = (k, t) => `<a href="#${k}" class="lien">${t} ${icon("arrow")}</a>`;
  const tailles = new Map(),
    familles = new Map();
  for (const p of items) {
    familles.set(p.category || "Sans catégorie", (familles.get(p.category || "Sans catégorie") || 0) + sum(p));
    for (const c of p.colors)
      for (const [k, v] of Object.entries(c.stock)) tailles.set(k, (tailles.get(k) || 0) + Number(v));
  }
  const parTaille = [...tailles]
    .sort((a, b) => ordreTaille(a[0], b[0]))
    .map(([t, v]) => ({ t, v, info: `Taille ${t} · ${v} unité${v > 1 ? "s" : ""}` }));
  return (
    heading(
      "Tableau de bord",
      new Date().toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      editor ? btn("new", "Ajouter un produit", "plus", "", "primary") : more("stocks", "Gérer les stocks"),
    ) +
    `<div class="cards">${
      chiffre("Produits", n.toLocaleString("fr-FR"), live + " en ligne · " + (n - live) + " en brouillon", "produits", where, part(live)) +
      chiffre("Stock total", qty.toLocaleString("fr-FR"), money(valeur) + " au prix de vente", "stocks", "stocks") +
      chiffre("Stock faible", low, state.threshold ? "De 1 à " + state.threshold + " unités" : "Alerte désactivée", "warning", "stocks?filter=low", part(low)) +
      chiffre("En rupture", none, "Aucune unité disponible", "commandes", "stocks?filter=out", part(none))
    }</div>
 <div class="split">${editor ? '<section class="box" id="apercuVentes" aria-live="polite"><div class="attente"><i></i><i></i><i></i></div></section>' : `<section class="box">${topBar("Activité récente", more("activite", "Tout voir"))}<div class="pad">${activity(state.events.slice(0, 4))}</div></section>`}
 <section class="box dark">${topBar("Santé du catalogue", more("stocks", "Stocks"))}<div class="pad distribution">
 <div class="ring" style="background:conic-gradient(#fff 0 ${part(n - low - none) * 100}%,#9a9ca5 0 ${part(n - none) * 100}%,#3d3d45 0)"><div><strong>${Math.round(part(n - low - none) * 100)} %</strong><small>disponible</small></div></div>
 <div class="legend">${[
   ["Disponible", n - low - none, "#fff"],
   ["Stock faible", low, "#9a9ca5"],
   ["Rupture", none, "#3d3d45"],
 ]
   .map(
     ([t, v, c]) =>
       `<div class="between"><span><i class="dot" style="background:${c}"></i>${t}</span><b>${v}</b></div>`,
   )
   .join("")}</div></div></section></div>
 <section class="box">${topBar("Derniers produits", more(where, "Tout voir"))}${
   n
     ? `<div class="bande">${items
         .slice(0, 6)
         .map(
           (p) =>
             `<button type="button" data-op="${editor ? "edit" : "stock"}" data-id="${p.id}">${img(p.images[0], "visuel")}<span class="between"><b class="truncate">${esc(p.name)}</b></span><span class="between"><small>${money(p.sale ?? p.price)}</small><i class="etat ${p.active ? "on" : ""}" title="${p.active ? "En ligne" : "Brouillon"}"></i></span></button>`,
         )
         .join("")}</div>`
     : empty("Catalogue vide", "Ajoutez votre premier produit.")
 }</section>
 <div class="trio"><section class="box">${topBar("À réapprovisionner", more("stocks?filter=low", "Voir"))}${
   alerts.length
     ? `<div class="pad liste">${alerts
         .slice(0, 5)
         .map(
           (p) => `<div class="between">${cell(p)}<div class="row">${stockStatus(p)}${mini("stock", "Ajuster", "edit", p.id)}</div></div>`,
         )
         .join("")}</div>`
     : empty("Aucune alerte", "Le seuil est fixé à " + state.threshold + " unités par produit.", "check")
 }</section>
 <section class="box">${topBar("Stock par taille", compte(qty))}<div class="pad">${parTaille.length ? graphique(parTaille, { barres: true }) : empty("Aucune taille", "", "stocks")}</div></section>
 <section class="box">${topBar("Stock par catégorie")}<div class="pad">${familles.size ? rangs([...familles].sort((a, b) => b[1] - a[1]).slice(0, 6), (v) => v + " u.") : empty("Aucune catégorie", "", "collections")}</div></section></div>
 ${editor ? `<section class="box">${topBar("Activité récente", more("activite", "Tout voir"))}<div class="pad flux">${activity(state.events.slice(0, 6))}</div></section>` : ""}`
  );
}
// Préférence d'affichage de cet appareil. Aucune donnée de la boutique.
let affichage = "grille";
try {
  if (localStorage.getItem("rondeau-admin-vue") === "tableau") affichage = "tableau";
} catch {}
function filtres(stock) {
  const vifs = state.products.filter((p) => !p.removed);
  return [
    ["", "Tous", vifs.length],
    ...(stock ? [] : [["active", "En ligne", vifs.filter((p) => p.active).length], ["draft", "Brouillons", vifs.filter((p) => !p.active).length]]),
    ["low", "Stock faible", vifs.filter((p) => sum(p) > 0 && sum(p) <= state.threshold).length],
    ["out", "Rupture", vifs.filter((p) => !sum(p)).length],
    ...(stock
      ? [["active", "En ligne", vifs.filter((p) => p.active).length], ["draft", "Brouillons", vifs.filter((p) => !p.active).length]]
      : [["removed", "Corbeille", state.products.length - vifs.length]]),
  ];
}
function listing(stock) {
  return (
    heading(
      stock ? "Stocks" : "Produits",
      stock
        ? "Quantités par article, couleur et taille. Seuil d’alerte par article de " +
            state.threshold +
            " unités."
        : "Gérez les fiches et leur visibilité en boutique.",
      stock ? "" : btn("new", "Ajouter un produit", "plus", "", "primary"),
    ) +
    `<div id="filters"><input type="hidden" id="filter"><div class="onglets" role="group" aria-label="Filtrer">${filtres(stock)
      .map(([k, t, n]) => `<button type="button" data-filtre="${k}">${t}${compte(n)}</button>`)
      .join("")}</div>
 <div class="tools">
 <label class="search">${icon("search")}<input id="term" placeholder="Rechercher un produit, une couleur…" type="search" aria-label="Rechercher"></label>
 <select id="group" aria-label="Catégorie">${opt("", "Toutes les catégories")}${state.categories.map((c) => opt(c.id, c.name)).join("")}</select>
 <select id="tri" aria-label="Trier">${opt("", "Ordre du catalogue")}${opt("nom", "Nom, A à Z")}${opt("bas", "Stock croissant")}${opt("haut", "Stock décroissant")}${stock ? "" : opt("prix", "Prix croissant")}</select>
 <div class="bascule" role="group" aria-label="Affichage">${[
   ["grille", "Vue grille", "accueil"],
   ["tableau", "Vue tableau", "menu"],
 ]
   .map(([k, t, i]) => `<button type="button" data-vue="${k}" title="${t}" aria-label="${t}">${icon(i)}</button>`)
   .join("")}</div>
 </div></div>${stock ? `<p class="legende"><span class="plein">Disponible</span><span class="faible">Faible${state.threshold ? " · 1 à " + state.threshold : ""}</span><span class="vide">Rupture</span><span class="absent">Non proposée</span></p>` : ""}<div id="results"></div>`
  );
}
function actionsProduit(p, carte = false) {
  return p.removed
    ? btn("restore", "Restaurer", "reload", p.id)
    : mini("edit", "Modifier", "edit", p.id) +
        (carte ? "" : mini("atelier", "Modifier dans l’Atelier", "scene", p.id)) +
        mini("copy", "Dupliquer", "copy", p.id) +
        mini("publish", p.active ? "Dépublier" : "Publier", p.active ? "hide" : "eye", p.id) +
        mini("trash", "Supprimer", "trash", p.id, "danger");
}
/** Une ligne par couleur, une colonne par taille. */
function matrice(p) {
  const tailles = [...new Set(p.colors.flatMap((c) => Object.keys(c.stock)))].sort(ordreTaille);
  if (!tailles.length) return '<p class="vierge">Aucune taille proposée.</p>';
  return `<div class="matrice"><table><thead><tr><th scope="col">Couleur</th>${tailles.map((t) => `<th scope="col">${esc(t)}</th>`).join("")}</tr></thead><tbody>${p.colors
    .map(
      (c) =>
        `<tr><th scope="row"><span>${chip(c.hex)}<em class="truncate" title="${esc(c.name)}">${esc(c.name)}</em></span></th>${tailles
          .map((t) => {
            const n = c.stock[t];
            return n === undefined
              ? '<td><i class="absent" title="Non proposée">—</i></td>'
              : `<td><i class="${niveau(Number(n))}" title="${esc(c.name + " · " + t + " · " + n)}">${n}</i></td>`;
          })
          .join("")}</tr>`,
    )
    .join("")}</tbody></table></div>`;
}
function carteProduit(p) {
  return `<article class="fiche ${p.active ? "" : "brouillon"}"><div class="photo">${img(p.images[0], "visuel", p.name)}<div class="haut">${p.removed ? badge("Corbeille") : status(p)}${p.sale != null ? '<span class="promo">Promo</span>' : p.fresh ? '<span class="promo">Nouveau</span>' : ""}</div>${p.removed ? "" : `<button type="button" class="voile" data-op="edit" data-id="${p.id}" aria-label="Modifier ${esc(p.name)}"></button>`}</div>
 <div class="infos"><div><b class="truncate" title="${esc(p.name)}">${esc(p.name)}</b><small class="truncate">${esc(p.category)}</small></div><div class="between"><span class="prix">${prix(p)}</span>${puces(p)}</div>
 <div class="between">${stockStatus(p)}<small>${[...new Set(p.colors.flatMap((c) => Object.entries(c.stock).filter(([, v]) => v > 0).map(([k]) => k)))].sort(ordreTaille).map(esc).join(" ")}</small></div></div>${p.removed ? "" : btn("atelier", "Modifier dans l’Atelier", "scene", p.id, "vers-atelier")}<div class="actions">${actionsProduit(p, true)}</div></article>`;
}
function carteStock(p) {
  return `<article class="box reserve"><div class="between">${cell(p)}${stockStatus(p)}</div>${matrice(p)}<div class="between"><small>${p.active ? "En ligne" : "Brouillon"} · ${p.colors.length} couleur${p.colors.length > 1 ? "s" : ""}</small>${btn("stock", "Ajuster", "edit", p.id)}</div></article>`;
}
function fillList() {
  const q = $("#term").value.trim().toLowerCase(),
    f = $("#filter").value,
    c = $("#group").value,
    tri = $("#tri").value,
    stock = section === "stocks";
  const list = state.products.filter(
    (p) =>
      p.removed === (f === "removed") &&
      (!c || p.categoryId === c) &&
      [p.name, ...p.colors.map((c) => c.name), p.category].join(" ").toLowerCase().includes(q) &&
      ({
        low: sum(p) > 0 && sum(p) <= state.threshold,
        out: sum(p) === 0,
        active: p.active,
        draft: !p.active,
      }[f] ??
        true),
  );
  const ordre = {
    nom: (a, b) => a.name.localeCompare(b.name, "fr"),
    bas: (a, b) => sum(a) - sum(b),
    haut: (a, b) => sum(b) - sum(a),
    prix: (a, b) => (a.sale ?? a.price) - (b.sale ?? b.price),
  }[tri];
  if (ordre) list.sort(ordre);
  $$("[data-filtre]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.filtre === f));
  $$("[data-vue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.vue === affichage));
  const rows = list.map(
    (p) =>
      `<tr><td>${cell(p)}</td>${
        stock
          ? `<td class="stock-cell">${matrice(p)}</td><td>${stockStatus(p)}</td><td>${btn("stock", "Ajuster", "edit", p.id)}</td>`
          : `<td>${prix(p)}</td><td>${puces(p)}</td><td>${stockStatus(p)}</td><td>${p.removed ? "Corbeille" : status(p)}</td><td><div class="actions">${actionsProduit(p)}</div></td>`
      }</tr>`,
  );
  $("#results").innerHTML = !list.length
    ? `<div class="box">${empty("Aucun article", "Vérifiez les filtres ou ajoutez un produit.")}</div>`
    : affichage === "grille"
      ? `<div class="${stock ? "reserves" : "fiches"}">${list.map(stock ? carteStock : carteProduit).join("")}</div>`
      : `<div class="box">${table(
          stock
            ? ["Article", "Tailles et couleurs", "Disponibilité", "Action"]
            : ["Article", "Prix", "Couleurs", "Stock", "Statut", "Actions"],
          rows,
        )}</div>`;
}
function brancherListe() {
  const q = new URLSearchParams(location.hash.split("?")[1]),
    zone = $("#filters");
  if (q.has("filter")) $("#filter").value = q.get("filter");
  zone.oninput = fillList;
  zone.onclick = (e) => {
    const b = e.target.closest("[data-filtre],[data-vue]");
    if (!b) return;
    if (b.dataset.vue) {
      affichage = b.dataset.vue;
      try {
        localStorage.setItem("rondeau-admin-vue", affichage);
      } catch {}
    } else $("#filter").value = b.dataset.filtre;
    fillList();
  };
  fillList();
}
const periode = (a, b) => `${esc(a ? date(a) : "Immédiate")} → ${esc(b ? date(b) : "Sans fin")}`;
function etatCollection(c) {
  const now = Date.now();
  return !c.published
    ? badge("Brouillon")
    : c.closes && Date.parse(c.closes) <= now
      ? badge("Terminée")
      : c.opens && Date.parse(c.opens) > now
        ? badge("Programmée", "warn")
        : badge(c.featured ? "À la une" : "En ligne", "good");
}
/** Couverture choisie, sinon première photo d'un article, comme en boutique. */
function couverture(c) {
  const pieces = items.filter((p) => c.items.includes(p.id));
  return c.cover || pieces.find((p) => p.active && p.images[0])?.images[0] || pieces.find((p) => p.images[0])?.images[0];
}
function groupsView() {
  const total = (c) => items.filter((p) => c.items.includes(p.id)).length,
    dans = (c) => items.filter((p) => p.categoryId === c.id).length;
  return (
    heading(
      "Collections et catégories",
      "Les collections publiées et à la une apparaissent sur l’accueil. Les deux collections principales ouvrent la liste.",
      btn("collection", "Créer une collection", "plus", "", "primary"),
    ) +
    (state.collections.length
      ? `<div class="collections">${state.collections
          .map(
            (c) =>
              `<article class="box collection"><div class="photo">${img(couverture(c), "visuel", c.name)}<div class="haut">${etatCollection(c)}${c.limited ? '<span class="promo">Édition limitée</span>' : ""}</div></div><div class="infos"><div class="between"><h2 class="truncate" title="${esc(c.name)}">${esc(c.name)}</h2><small>Ordre ${c.position}</small></div><small>${total(c)} article${total(c) > 1 ? "s" : ""}${c.opens || c.closes ? " · " + periode(c.opens, c.closes) : ""}</small></div><div class="actions">${btn("collection", "Modifier", "edit", c.id) + mini("dropCollection", "Supprimer", "trash", c.id, "danger")}</div></article>`,
          )
          .join("")}</div>`
      : `<div class="box">${empty("Aucune collection", "Regroupez plusieurs produits pour les présenter ensemble.", "collections")}</div>`) +
    `<section class="box">${topBar("Catégories", btn("category", "Créer", "plus"))}${
      state.categories.length
        ? table(
            ["Nom", "Articles", "Part du catalogue", "Ordre", "Actions"],
            state.categories.map(
              (c) =>
                `<tr><td><strong>${esc(c.name)}</strong></td><td>${dans(c)}</td><td><div class="jauge"><i style="width:${items.length ? (dans(c) / items.length) * 100 : 0}%"></i></div></td><td>${c.position ?? ""}</td><td>${mini("category", "Modifier", "edit", c.id) + mini("dropCategory", "Supprimer", "trash", c.id, "danger")}</td></tr>`,
            ),
          )
        : empty("Aucune catégorie", "Créez-en une avant d’ajouter un produit.", "collections")
    }</section>`
  );
}
function promotions() {
  const now = Date.now(),
    etat = (p) =>
      !p.enabled
        ? ["Désactivée", ""]
        : p.ends && Date.parse(p.ends) <= now
          ? ["Terminée", ""]
          : p.starts && Date.parse(p.starts) > now
            ? ["Prévue", "warn"]
            : ["Active", "good"],
    actives = state.promos.filter((p) => etat(p)[0] === "Active").length;
  return (
    heading(
      "Promotions",
      "Le meilleur prix entre le tarif de la fiche et les remises applicables est retenu. Les codes en euros s’appliquent après les remises automatiques.",
      btn("promo", "Créer une promotion", "plus", "", "primary"),
    ) +
    (state.promos.length
      ? `<div class="cards trois">${
          chiffre("Actives", actives, "Appliquées en ce moment", "check") +
          chiffre("Codes panier", state.promos.filter((p) => p.code).length, "Saisis par le client", "promotions") +
          chiffre("Automatiques", state.promos.filter((p) => !p.code).length, "Sans code à saisir", "reload")
        }</div><div class="bons">${state.promos
          .map((p) => {
            const [t, c] = etat(p);
            return `<article class="box bon ${t === "Active" ? "actif" : ""}"><div class="valeur"><strong>${p.kind === "fixed" ? money(p.cents / 100) : p.kind === "shipping" ? icon("livraison") : p.percent + " %"}</strong><small>${p.kind === "shipping" ? "Livraison offerte" : "de remise"}</small></div><div class="infos"><div class="between"><h3 class="truncate" title="${esc(p.name)}">${esc(p.name)}</h3>${badge(t, c)}</div><p>${p.code ? `<code>${esc(p.code)}</code>` : "Automatique"}</p><small>${periode(p.starts, p.ends)}</small><div class="actions">${btn("promo", "Modifier", "edit", p.id) + mini("dropPromo", "Supprimer", "trash", p.id, "danger")}</div></div></article>`;
          })
          .join("")}</div>`
      : `<div class="box">${empty("Aucune promotion", "Créez une remise automatique ou un code panier.", "promotions")}</div>`)
  );
}
function team() {
  return (
    heading("Équipe", "Accès verrouillé aux deux comptes d’origine.") +
    `<div class="cartes">${state.members
      .map(
        (m) =>
          `<article class="box pad membre"><div class="avatar">${esc(m.email.slice(0, 2).toUpperCase())}</div><div class="cell"><b class="truncate" title="${esc(m.email)}">${esc(m.email)}</b><small>${esc(names[m.role])}</small></div>${m.email === user.email ? badge("Vous", "good") : icon("lock")}</article>`,
      )
      .join("")}</div>`
  );
}
function settings(appearance) {
  const s = state.site;
  const box = (title, desc, op, key, symbole) =>
    `<article class="box pad reglage"><i class="pastille">${icon(symbole)}</i><h2>${title}</h2><p>${esc(desc)}</p>${btn(op, "Modifier", key)}</article>`;
  return (
    heading(
      appearance ? "Personnalisation" : "Paramètres",
      appearance
        ? "Personnalisez les contenus de votre boutique en conservant sa mise en page."
        : "Gérez les informations publiques et les règles de votre boutique.",
    ) +
    `<div class="cartes">${
      appearance
        ? box("Accueil", s.title || "RONDEAU", "home", "edit", "boutique") +
          box("Logo et bannières", "Le logo d’origine reste disponible à tout moment.", "images", "edit", "upload") +
          box("Annonce et pied de page", s.footer || "© RONDEAU", "footer", "edit", "menu")
        : box("Informations de la boutique", s.store || "RONDEAU", "info", "edit", "boutique") +
          box(
            "Livraison et options",
            "Seuil de stock faible par produit · " + state.threshold + " unités",
            "rules",
            "edit",
            "parametres",
          )
    }</div>`
  );
}
function ask(title, text, yes = "Confirmer", danger = false) {
  const dialog = $("#confirm");
  dialog.innerHTML = `<h2 id="confirmTitle">${esc(title)}</h2><p>${esc(text)}</p><form method="dialog" class="actions"><button value="no" autofocus>Annuler</button><button value="yes" class="${danger ? "danger" : "primary"}">${esc(yes)}</button></form>`;
  dialog.returnValue = "no";
  dialog.showModal();
  return new Promise((resolve) => (dialog.onclose = () => resolve(dialog.returnValue === "yes")));
}
function openEditor(op, title, content, id = null, wide = false) {
  editing = { op, id, rev: state.rev };
  dirty = false;
  modal.className = wide ? "large" : "";
  modal.innerHTML = `<form id="editForm"><div class="head"><h2 id="modalTitle">${esc(title)}</h2>${mini("cancel", "Fermer", "close")}</div><div class="body fields">${content}</div>
 <div class="foot"><div class="error" role="alert"></div>${op === "product" ? btn("preview", "Aperçu", "eye") : ""}${btn("cancel", "Annuler")}<button class="primary" type="submit">Enregistrer</button></div></form>`;
  $("#editForm").oninput = () => (dirty = true);
  $("#editForm").onsubmit = submit;
  modal.showModal();
  modal.scrollTop = 0;
}
// État local d'une fiche. Les fichiers restent rattachés à la couleur tant que la fenêtre est ouverte.
let tones = [],
  toneIndex = 0;
const usual = ["XS", "S", "M", "L", "XL", "XXL", "Unique"];
const chip = (hex) =>
  `<i class="color-chip" style="--swatch:${/^#[\da-f]{6}$/i.test(hex) ? hex : "#999999"}"></i>`;
function newTone(first = false) {
  return { id: null, main: first, name: "", hex: "#191919", stock: {}, files: [] };
}
function toneFrom(c, copy) {
  const stock = Object.fromEntries(Object.entries(c.stock).map(([k, v]) => [k, copy ? 0 : v]));
  return { ...c, id: copy ? null : c.id, stock, files: c.images.map((path) => ({ path })) };
}
function drawTabs() {
  $("#toneTabs").innerHTML = tones
    .map(
      (c, i) =>
        `<button type="button" class="tone-tab" data-op="tone" data-id="${i}" aria-pressed="${toneIndex === i}">${chip(c.hex)}<span>${esc(c.name || "Couleur " + (i + 1))}</span>${c.main ? icon("star") : ""}</button>`,
    )
    .join("");
}
function sizeControl(key, v, required = false) {
  return `<label>${esc(key)}<input type="number" inputmode="numeric" min="0" max="2147483647" step="1" value="${esc(v ?? "")}" data-size="${esc(key)}" placeholder="—" ${required ? "required" : ""}></label>`;
}
function drawTone(i) {
  toneIndex = i;
  const c = tones[i];
  files = c.files;
  drawTabs();
  $("#toneFields").innerHTML = `<div class="tone-tools">
 <label>Nom de la couleur<input id="toneName" value="${esc(c.name)}" required maxlength="160" placeholder="Nom de la couleur"></label>
 <label>Code HEX<input type="text" id="colorCode" required maxlength="7" value="${esc(c.hex)}" pattern="#?[A-Fa-f0-9]{6}"></label>
 <button type="button" id="copyColor">Copier</button><label>Pastille<input type="color" id="toneHex" value="${esc(c.hex)}" aria-label="Couleur de la pastille"></label>
 ${c.main ? '<strong class="main-tone">Couleur principale</strong>' : btn("mainTone", "Définir comme principale", "star")}
 ${tones.length > 1 ? mini("removeTone", "Supprimer cette couleur", "trash", i, "danger") : ""}</div>
 <div class="tone-stock"><h3>Tailles et stocks</h3>
 <p>Champ vide pour une taille non proposée. Saisissez 0 pour afficher une rupture.</p>
 <div class="sizes" id="toneSizes">${[...new Set([...usual, ...Object.keys(c.stock)])].map((k) => sizeControl(k, c.stock[k])).join("")}</div>
 <div class="row new-size"><input id="sizeName" maxlength="32" aria-label="Autre taille" placeholder="Autre taille">${btn("addSize", "Ajouter la taille", "plus")}</div></div>`;
  const change = () => {
    c.name = $("#toneName").value;
    c.hex = $("#toneHex").value;
    drawTabs();
  };
  $("#toneName").oninput = change;
  const hexField = $("#colorCode");
  hexField.oninput = () => {
    if (hexField.checkValidity()) {
      $("#toneHex").value = "#" + hexField.value.replace(/^#/, "");
      change();
    }
  };
  $("#copyColor").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("#toneHex").value);
      $("#copyColor").textContent = "Copié";
    } catch {
      hexField.select();
      document.execCommand("copy");
    }
  };
  $("#toneHex").oninput = () => {
    hexField.value = $("#toneHex").value;
    change();
  };
  $("#toneHex").onchange = change;
  $("#sizeName").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSize();
    }
  };
  gallery();
}
function addSize() {
  const k = $("#sizeName").value.trim();
  if (!k || ["constructor", "prototype", "__proto__"].includes(k)) return $("#sizeName").focus();
  const input = $$("#toneSizes [data-size]").find((x) => x.dataset.size.toLowerCase() === k.toLowerCase());
  if (input) return input.focus();
  $("#toneSizes").insertAdjacentHTML("beforeend", sizeControl(k, 0));
  $("#sizeName").value = "";
  dirty = true;
  $("#toneSizes label:last-child input").focus();
}
function stockInputs(root) {
  const q = [...root.querySelectorAll("input[data-size]")];
  if (q.some((x) => !x.checkValidity())) throw Error("Saisissez des quantités entières positives ou nulles.");
  return Object.fromEntries(q.filter((x) => x.value !== "").map((x) => [x.dataset.size, Number(x.value)]));
}
function rememberTone() {
  if (!$("#colorCode").checkValidity()) throw Error("Saisissez un code HEX à six chiffres.");
  const c = tones[toneIndex];
  c.name = $("#toneName").value.trim();
  c.hex = $("#toneHex").value;
  c.stock = stockInputs($("#toneSizes"));
}
async function toneAction(op, i) {
  const err = $(".foot .error");
  err.textContent = "";
  try {
    if (op === "addSize") {
      addSize();
      return;
    }
    rememberTone();
    if (op === "tone") {
      drawTone(i);
      return;
    }
    if (op === "removeTone") {
      if (tones.length === 1) return;
      if (
        !(await ask(
          "Retirer cette couleur ?",
          (tones[i].name || "Cette couleur") +
            " et ses tailles disparaîtront de la fiche après enregistrement.",
          "Retirer",
          true,
        ))
      )
        return;
      const [removed] = tones.splice(i, 1);
      if (removed.main) tones[0].main = true;
      drawTone(Math.max(0, i - 1));
    } else if (op === "mainTone") {
      tones.forEach((v, j) => (v.main = j === toneIndex));
      drawTone(toneIndex);
    } else if (op === "addTone") {
      tones.push(newTone());
      drawTone(tones.length - 1);
      $("#toneName").focus();
    }
    dirty = true;
  } catch (e) {
    err.textContent = e.message;
  }
}
function openStock(p) {
  const html = p.colors
    .map(
      (
        c,
      ) => `<div class="wide variant-qty" data-qty-id="${c.id}"><div class="between"><b class="row">${chip(c.hex)}${esc(c.name)}</b><small data-total aria-live="polite">${toneTotal(c)} en stock</small></div>
 <div class="sizes">${
   Object.entries(c.stock)
     .map(([k, v]) => sizeControl(k, v, true))
     .join("") || "<small>Aucune taille proposée. Ajoutez-la dans la fiche produit.</small>"
 }</div></div>`,
    )
    .join("");
  openEditor("stock", "Stocks · " + p.name, html, p.id, true);
  for (const row of $$("[data-qty-id]")) {
    row.oninput = () => {
      const fields = [...row.querySelectorAll("[data-size]")];
      row.querySelector("[data-total]").textContent = fields.some((input) => !input.validity.valid)
        ? "Quantité à vérifier"
        : fields.reduce((n, input) => n + Number(input.value), 0) + " en stock";
    };
  }
}
function openProduct(p = {}, copy = false) {
  if (!state.categories.length) throw Error("Créez une catégorie dans Collections.");
  tones = p.colors ? p.colors.map((c) => toneFrom(c, copy)) : [newTone(true)];
  openEditor(
    "product",
    copy ? "Dupliquer le produit" : p.id ? "Modifier le produit" : "Ajouter un produit",
    field("name", "Nom de l’article", copy ? p.name + " (copie)" : p.name, "text", "required maxlength=160") +
      `<label>Catégorie<select name="categoryId" required>${state.categories.map((c) => opt(c.id, c.name, p.categoryId)).join("")}</select></label>` +
      field("price", "Prix TTC (€)", p.price, "number", "required min=0.01 step=0.01 max=9999999") +
      field("sale", "Prix promotionnel (€), facultatif", p.sale, "number", "min=0 step=0.01") +
      area("description", "Description", p.description) +
      `<div class="wide color-head between"><h3>Couleurs de l’article</h3>${btn("addTone", "Ajouter une couleur", "plus")}</div>
 ${copy ? '<p class="wide">La copie commence en brouillon avec toutes ses quantités à zéro.</p>' : ""}
 <div id="toneTabs" class="wide"></div>
 <div id="toneFields" class="wide"></div>
 <h3 class="wide">Photos de cette couleur</h3>
 <div id="gallery" class="gallery wide"></div><label id="drop" class="drop wide">${icon("upload")}Glissez vos photos ici ou sélectionnez-les <small>JPG, PNG ou WEBP · 5 Mo par image</small><input type="file" id="photos" accept="image/jpeg,image/png,image/webp" multiple></label>
 <div class="wide">${field("material", "Matière", p.material)}</div>` +
      area("care", "Entretien", p.care) +
      check("fresh", "Marquer comme nouveauté", p.fresh) +
      check("active", "Publier dans la boutique", !copy && p.active),
    copy ? null : p.id,
    true,
  );
  drawTone(0);
  $("#photos").onchange = (e) => {
    attach(e.target.files);
    e.target.value = "";
  };
  const zone = $("#drop");
  zone.ondragover = (e) => {
    e.preventDefault();
    zone.classList.add("over");
  };
  zone.ondragleave = () => zone.classList.remove("over");
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("over");
    attach(e.dataTransfer.files);
  };
}
async function prepareColors(send) {
  rememberTone();
  const distinct = new Set();
  for (const [i, t] of tones.entries()) {
    const key = t.name.trim().toLocaleLowerCase("fr");
    if (!key || distinct.has(key)) {
      drawTone(i);
      $("#toneName").focus();
      throw Error(!key ? "Donnez un nom à chaque couleur." : "Deux couleurs portent le même nom.");
    }
    distinct.add(key);
  }
  const result = [];
  for (const c of tones) {
    const images = [];
    for (const [index, f] of c.files.entries()) {
      if (!f.path) send.textContent = `${c.name} · ${index + 1} / ${c.files.length}`;
      images.push(await upload(f));
    }
    result.push({ id: c.id, name: c.name.trim(), hex: c.hex, main: c.main, stock: c.stock, images });
  }
  send.textContent = "Enregistrement…";
  return result;
}
function preview() {
  try {
    rememberTone();
  } catch (e) {
    $(".foot .error").textContent = e.message;
    return;
  }
  const f = new FormData($("#editForm")),
    p = $("#preview");
  p.innerHTML = `<div class="head"><h2>Aperçu de la fiche</h2>${mini("back", "Fermer", "close")}</div><div class="body stack">
 <h1>${esc(f.get("name") || "Nom du produit")}</h1>
 <h2>${money(Number(f.get("sale") || f.get("price")))}</h2>
 ${tones
   .map(
     (
       c,
     ) => `<section class="stack"><b class="row">${chip(c.hex)}${esc(c.name)} ${c.main ? "· Principale" : ""}</b>
 <div class="gallery">${c.files.map((f) => photo(f)).join("") || img("", "sample")}</div>
 <div class="row" style="flex-wrap:wrap">${
   Object.entries(c.stock)
     .map(([k, n]) => badge(k + (n ? " · " + n : " · Rupture"), n ? "good" : "bad"))
     .join("") || "Aucune taille"
 }</div></section>`,
   )
   .join("")}
 <p>${esc(f.get("description"))}</p><p>${esc(f.get("material"))} · ${esc(f.get("care"))}</p></div>`;
  p.showModal();
}
let coverEntry;
function collectionEditor(c, id, named) {
  coverEntry = c.cover ? { path: c.cover } : null;
  openEditor(
    "collection",
    id ? "Modifier la collection" : "Nouvelle collection",
    named(c) +
      area("description", "Description de la collection", c.description) +
      `<label class="wide">Accès direct dans la navigation
 <select name="signature">${opt("", "Menu complet uniquement", c.signature)}
 ${[
   ["games", "Collection principale · fond noir"],
   ["basics", "Collection principale · fond clair"],
 ]
   .map(([key, title]) => {
     const assigned = state.collections.find((x) => x.signature === key && x.id !== c.id);
     return assigned
       ? `<option disabled>${title} (${esc(assigned.name)})</option>`
       : opt(key, title, c.signature);
   })
   .join(
     "",
   )}</select><small>Pour libérer un emplacement occupé, choisissez « Menu complet uniquement » sur l’autre collection.</small></label>` +
      `<div class="wide cover-block"><div id="coverPreview"></div><div class="stack">
 ${field("coverFile", "Image de présentation", "", "file", 'accept="image/jpeg,image/png,image/webp"')}
 <small>Sans image, la première photo d’un article publié est utilisée, puis le logo RONDEAU.</small>
 ${btn("clearCover", "Retirer l’image", "trash", "", "danger")}</div></div>` +
      field("opens", "Ouverture · heure locale", localTime(c.opens), "datetime-local") +
      field("closes", "Fermeture", localTime(c.closes), "datetime-local") +
      check("limited", "Édition limitée", c.limited) +
      '<p class="wide">Laissez les dates vides pour une collection permanente. Avec des dates, les pièces sont masquées partout hors période et tant que la collection reste en brouillon. Activez aussi les fiches produits. Le nom du drop activé est annoncé avant ouverture.</p>' +
      check("published", "Activer la collection", c.published) +
      check("featured", "Mettre à la une", c.featured) +
      `<div class="wide stack"><h3>Articles associés</h3><div class="picklist">${items.map((i) => `<label class="check"><input type="checkbox" name="items" value="${i.id}" ${c.items?.includes(i.id) ? "checked" : ""}>${img(i.images[0])}${esc(i.name)} · ${esc(i.colors.map((x) => x.name).join(" / "))} ${i.active ? "" : "(brouillon)"}</label>`).join("") || "Aucun produit"}</div></div>`,
    id || null,
  );
  showCover();
  $("#editForm [name=coverFile]").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      validateFile(file);
      coverEntry = { file, url: localUrl(file) };
      showCover();
      $(".foot .error").textContent = "";
    } catch (err) {
      e.target.value = "";
      $(".foot .error").textContent = err.message;
    }
  };
}
function showCover() {
  $("#coverPreview").innerHTML = coverEntry
    ? photo(coverEntry, "sample")
    : '<img class="sample" src="images/wordmark.webp" alt="Logo par défaut">';
  $("#editForm [data-op=clearCover]").hidden = !coverEntry;
}

function validateFile(f) {
  if (!["image/jpeg", "image/webp", "image/png"].includes(f.type) || !f.size || f.size > 5242880)
    throw Error("Utilisez des photos JPG, PNG ou WEBP de 5 Mo maximum.");
}
function localUrl(f) {
  const url = URL.createObjectURL(f);
  objectURLs.push(url);
  return url;
}
function attach(list, index) {
  try {
    Array.from(list).forEach(validateFile);
    for (const file of list) {
      const value = { file, url: localUrl(file) };
      if (index != null) files[index] = value;
      else files.push(value);
    }
    dirty = true;
    gallery();
    $(".foot .error").textContent = "";
  } catch (e) {
    $(".foot .error").textContent = e.message;
  }
}
function photo(f, cls = "") {
  return f.url ? `<img class="${cls}" src="${esc(f.url)}" alt="">` : img(f.path, cls);
}
function gallery() {
  $("#gallery").hidden = !files.length;
  $("#gallery").innerHTML = files
    .map(
      (f, i) => `<figure>${photo(f)}${i === 0 ? "<small>Principale</small>" : ""}<div class="row">
 ${i ? mini("first", "Choisir comme principale", "star", i) + mini("left", "Déplacer à gauche", "left", i) : ""}
 ${i < files.length - 1 ? mini("right", "Déplacer à droite", "right", i) : ""}
 ${mini("crop", "Recadrer", "boutique", i)}${mini("replace", "Remplacer", "edit", i)}${mini("remove", "Retirer la photo", "trash", i, "danger")}</div></figure>`,
    )
    .join("");
}
async function upload(entry) {
  if (entry.path) return entry.path;
  const f = entry.file;
  validateFile(f);
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[f.type];
  const path = `v13/${user.id}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from("products").upload(path, f, { upsert: false, cacheControl: "0" });
  if (error) throw Error("Import impossible. " + error.message);
  entry.path = path;
  return path;
}

function localTime(v) {
  if (!v) return "";
  const d = new Date(v);
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function otherEditor(op, id) {
  const s = state.site,
    c = state.collections.find((x) => x.id === id) || {},
    cat = state.categories.find((x) => x.id === id) || {},
    p = state.promos.find((x) => x.id === id) || {};
  const named = (obj) =>
    field("name", "Nom", obj.name, "text", "required maxlength=80") +
    field("position", "Ordre", obj.position ?? 1, "number", "required min=0 max=9999");
  const ed = (type, t, h) => openEditor(type, t, h, id || null);
  switch (op) {
    case "category":
      return ed(op, "Catégorie", named(cat));
    case "collection":
      return collectionEditor(c, id, named);
    case "promo":
      return ed(
        op,
        "Promotion",
        field("name", "Nom interne", p.name, "text", "required maxlength=80") +
          `<label>Avantage<select name="kind">${opt("percent", "Pourcentage", p.kind) + opt("fixed", "Montant fixe", p.kind) + opt("shipping", "Livraison offerte", p.kind)}</select></label>` +
          field("percent", "Réduction (%)", p.percent, "number", "min=0.01 max=100 step=0.01") +
          field("cents", "Remise fixe (€)", p.cents ? p.cents / 100 : "", "number", "min=0.01 step=0.01") +
          field("minimum", "Minimum panier (€)", p.minimum / 100 || 0, "number", "min=0 step=0.01") +
          field("cap", "Utilisations maximum", p.cap, "number", "min=1") +
          `<label>Produit<select name="article">${opt("", "Tous") + items.map((x) => opt(x.id, x.name, p.article)).join("")}</select></label><label>Ou collection<select name="edition">${opt("", "Toutes") + state.collections.map((x) => opt(x.id, x.name, p.edition)).join("")}</select></label>` +
          field(
            "code",
            "Code (obligatoire sauf % global simple)",
            p.code,
            "text",
            'pattern="[A-Za-z0-9_\\-]{3,32}" maxlength=32 title="3 à 32 lettres sans accent, chiffres, _ ou -"',
            true,
          ) +
          '<p class="wide">Sans code, la remise s’applique automatiquement à tout le catalogue. Les horaires sont ceux de cet appareil.</p>' +
          field("starts", "Début", localTime(p.starts), "datetime-local") +
          field("ends", "Fin", localTime(p.ends), "datetime-local") +
          check("enabled", "Activer la promotion", p.enabled),
      );
    case "home":
      return ed(
        "appearance",
        "Accueil",
        field("title", "Titre", s.title ?? "RONDEAU") +
          field("subtitle", "Sous-titre", s.subtitle) +
          field("button", "Bouton", s.button ?? "Découvrir la collection") +
          `<label>Destination<select name="target">${opt("", "Catalogue complet")}${state.collections
            .filter((x) => x.published)
            .map((x) => opt(x.id, x.name, s.target))
            .join("")}</select></label>` +
          check("showNew", "Afficher les nouveautés", s.showNew !== false) +
          check("showCats", "Afficher les catégories", s.showCats !== false) +
          check("watermark", "Afficher le logo en arrière-plan", s.watermark !== false),
      );
    case "images":
      ed(
        "appearance",
        "Identité visuelle",
        ["logo", "banner", "banner2"]
          .map(
            (
              k,
              i,
            ) => `<div class="stack"><h3>${["Logo", "Bannière d’accueil", "Bannière de fin de page"][i]}</h3>
  ${s[k] ? img(s[k], "sample") : i ? "Aucune image" : '<img class="sample" src="images/wordmark.webp" alt="Logo actuel">'}
  ${field(k, "Choisir une image", "", "file", 'accept="image/jpeg,image/png,image/webp"') + check("clear_" + k, i ? "Retirer la bannière" : "Rétablir le logo d’origine", false)}</div>`,
          )
          .join(""),
      );
      $$("#editForm input[type=file]").forEach(
        (x) =>
          (x.onchange = () => {
            if (!x.files[0]) return;
            let pic = x.closest(".stack").querySelector("img");
            if (!pic) {
              pic = document.createElement("img");
              pic.className = "sample";
              x.closest("label").before(pic);
            }
            delete pic.dataset.asset;
            pic.src = localUrl(x.files[0]);
          }),
      );
      return;
    case "footer":
      return ed(
        "appearance",
        "Annonce et pied de page",
        field("announcement", "Annonce en haut du site", s.announcement, "text", "maxlength=180", true) +
          area("footer", "Pied de page", s.footer ?? "© RONDEAU"),
      );
    case "info":
      return ed(
        "settings",
        "Coordonnées publiques",
        field("store", "Nom de la boutique", s.store ?? "RONDEAU", "text", "required") +
          field("contact", "E-mail de contact", s.contact, "email") +
          field("phone", "Téléphone", s.phone, "tel") +
          field("address", "Adresse publique", s.address) +
          field("instagram", "Lien Instagram", s.instagram, "url", 'pattern="https://.+"') +
          field("tiktok", "Lien TikTok", s.tiktok, "url", 'pattern="https://.+"'),
      );
    case "rules":
      return ed(
        "settings",
        "Livraison et options",
        area("shipping", "Livraison et retours", s.shipping) +
          field(
            "shippingCost",
            "Ancienne indication (€) · sans zone active",
            s.shippingCost,
            "number",
            "min=0 step=0.01",
          ) +
          field("freeFrom", "Ancien seuil (€) · sans zone active", s.freeFrom, "number", "min=0 step=0.01") +
          field(
            "threshold",
            "Seuil de stock faible",
            state.threshold,
            "number",
            "min=0 max=1000000 required",
          ) +
          check("codes", "Accepter les codes dans le panier", s.codes !== false),
      );
  }
}

async function write(op, payload, expected) {
  await rpc("rn_write", { op, payload, expected });
  if (modal.open) modal.close();
  try {
    await chargerProduits();
    toast("Modifications enregistrées.");
  } catch (e) {
    lock();
    message.textContent = "Enregistrement effectué. Rechargez la page pour actualiser les données.";
  }
}
async function submit(e) {
  e.preventDefault();
  if (busy) return;
  const form = e.target,
    fd = new FormData(form),
    { op, id, rev } = editing;
  const data = Object.fromEntries(fd);
  if (id) data.id = id;
  for (const x of form.querySelectorAll("input[type=checkbox]"))
    if (x.name && x.name !== "items") data[x.name] = x.checked;
  const send = form.querySelector("button[type=submit]");
  const err = $(".foot .error");
  err.textContent = "";
  busy = true;
  try {
    if (
      op === "product" &&
      data.active &&
      !state.products.find((p) => p.id === id)?.active &&
      !(await ask("Publier cet article ?", data.name + " deviendra visible dans le catalogue.", "Publier"))
    )
      return;
    form.inert = true;
    send.textContent = "Enregistrement…";
    if (op === "stock")
      data.colors = $$("[data-qty-id]").map((row) => ({ id: row.dataset.qtyId, stock: stockInputs(row) }));
    if (op === "product") {
      if (data.sale !== "" && Number(data.sale) >= Number(data.price))
        throw Error("Le prix promotionnel doit être inférieur au prix normal.");
      data.colors = await prepareColors(send);
    }
    if (op === "collection") {
      delete data.coverFile;
      data.cover = coverEntry ? await upload(coverEntry) : null;
    }
    if (op === "collection")
      data.items = [
        ...fd.getAll("items"),
        ...(state.collections.find((c) => c.id === id)?.items || []).filter((key) =>
          state.products.some((p) => p.removed && p.id === key),
        ),
      ];
    if (op === "collection")
      for (const k of ["opens", "closes"]) if (data[k]) data[k] = new Date(data[k]).toISOString();
    if (op === "promo" && data.kind !== "fixed") data.cents = "";
    if (op === "promo" || op === "zone")
      for (const k of ["cents", "minimum", "fee", "free_from"])
        if (data[k]) data[k] = Math.round(Number(data[k]) * 100);
    if (op === "promo") {
      if (
        (data.kind === "percent" && !data.percent) ||
        (data.kind === "fixed" && !data.cents) ||
        (data.article && data.edition)
      )
        throw Error("Vérifiez la valeur de la remise et sélectionnez une seule cible.");
      for (const k of ["starts", "ends"]) if (data[k]) data[k] = new Date(data[k]).toISOString();
      if (data.starts && data.ends && data.starts >= data.ends)
        throw Error("La fin doit être postérieure au début.");
    }
    if (op === "appearance")
      for (const k of ["logo", "banner", "banner2"])
        if (fd.has(k)) {
          if (data["clear_" + k]) data[k] = "";
          else if (fd.get(k).size) data[k] = await upload({ file: fd.get(k) });
          else delete data[k];
        }
    if (op === "settings") data.threshold ??= state.threshold;
    const creation = op === "product" && !id ? Atelier.publication(editing) : null,
      avant = new Set(state.products.map((p) => p.id));
    await write(op, data, rev);
    if (creation) {
      const neufs = state.products.filter((p) => !avant.has(p.id)),
        fiche = neufs.length === 1 ? neufs[0] : neufs.find((p) => p.name === data.name.trim());
      try {
        if (!fiche) throw Error("fiche introuvable");
        await Atelier.archiver(creation, fiche);
        toast("Produit enregistré. Son projet Atelier est sauvegardé avec tous ses calques.");
      } catch (e) {
        toast("Produit enregistré, mais pas son projet Atelier (" + e.message + "). Cliquez sur Enregistrer dans l’Atelier.", true);
      }
    }
  } catch (error) {
    err.textContent = error.message;
  } finally {
    busy = false;
    form.inert = false;
    send.textContent = "Enregistrer";
  }
}
modal.onclose = () => {
  tones = [];
  coverEntry = null;
  files = [];
  objectURLs.forEach((u) => URL.revokeObjectURL(u));
  objectURLs = [];
  editing = null;
  dirty = false;
  modal.replaceChildren();
};
async function cancel() {
  if (
    !busy &&
    (!dirty ||
      (await ask("Quitter la fiche ?", "Les changements non enregistrés seront perdus.", "Quitter", true)))
  )
    modal.close();
}
modal.oncancel = (e) => {
  e.preventDefault();
  cancel();
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-op]");
  if (e.target.closest("nav a,.brand")) document.body.classList.remove("menu");
  if (!b || busy) return;
  const { op, id } = b.dataset,
    i = Number(id),
    p = state?.products.find((x) => x.id === id);
  try {
    switch (op) {
      case "menu":
        document.body.classList.toggle("menu");
        if (document.body.classList.contains("menu")) $("#navigation a").focus();
        return;
      case "logout": {
        if (
          Atelier.dirty() &&
          !(await ask(
            "Se déconnecter ?",
            "Les changements non enregistrés de l’atelier seront perdus.",
            "Quitter",
          ))
        )
          return;
        const { error } = await db.auth.signOut({ scope: "local" });
        if (error) throw error;
        lock();
        message.textContent = "";
        return;
      }
      case "reload":
        return await verifierAdmin();
      case "new":
        return openProduct();
      case "edit":
      case "copy":
        return openProduct(p, op === "copy");
      case "stock":
        return openStock(p);
      case "atelier":
        return Atelier.ouvrirArticle(id);
      case "tone":
      case "addTone":
      case "removeTone":
      case "mainTone":
      case "addSize":
        return await toneAction(op, i);
      case "clearCover":
        coverEntry = null;
        dirty = true;
        $("#editForm [name=coverFile]").value = "";
        showCover();
        return;
      case "cancel":
        return await cancel();
      case "preview":
        return preview();
      case "back":
        return $("#preview").close();
      case "zone":
        return adminV2.zone(id);
      case "crop":
        return await cropPhoto(i);
      case "replace": {
        const x = document.createElement("input");
        x.type = "file";
        x.accept = "image/jpeg,image/webp,image/png";
        x.onchange = () => attach(x.files, i);
        x.click();
        return;
      }
      case "remove":
      case "first":
      case "left":
      case "right": {
        const [f] = files.splice(i, 1);
        if (op !== "remove") files.splice(op === "first" ? 0 : i + (op === "left" ? -1 : 1), 0, f);
        dirty = true;
        gallery();
        return;
      }
      case "trash":
      case "restore":
      case "publish":
      case "dropCategory":
      case "dropCollection":
      case "dropPromo": {
        const title = {
          trash: "Mettre à la corbeille",
          restore: "Restaurer en brouillon",
          publish: p?.active ? "Dépublier" : "Publier",
          dropCategory: "Supprimer la catégorie",
          dropCollection: "Supprimer la collection",
          dropPromo: "Supprimer la promotion",
        }[op];
        const record =
          p ||
          [...state.categories, ...state.collections, ...state.promos, ...state.members].find(
            (x) => x.id === id,
          );
        if (
          !(await ask(
            title + " ?",
            (record.name || record.email) +
              (op === "trash"
                ? " sera retiré de la boutique. Vous pourrez le restaurer depuis le filtre Corbeille."
                : ""),
            title,
            !["restore", "publish"].includes(op),
          ))
        )
          return;
        busy = true;
        try {
          await write(op, op === "publish" ? { id, active: !p.active } : { id }, state.rev);
        } finally {
          busy = false;
        }
        return;
      }
      default:
        otherEditor(op, id);
    }
  } catch (err) {
    toast(err.message, true);
  }
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.body.classList.remove("menu");
});
window.addEventListener("beforeunload", (e) => {
  if (dirty || busy || Atelier.dirty()) {
    e.preventDefault();
    e.returnValue = "";
  }
});
document.addEventListener("visibilitychange", async () => {
  if (!document.hidden && user && !busy) {
    try {
      if ((await rpc("is_admin")) !== true) {
        lock();
        await verifierAdmin();
      }
    } catch {
      toast("Impossible de vérifier les droits. Reconnectez-vous.", true);
    }
  }
});
// Page ressortie de l'historique du navigateur : les droits sont revérifiés avant tout affichage.
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
$("#hamburger").innerHTML = icon("menu");
$("#reload").innerHTML = icon("reload");
$("#visit").insertAdjacentHTML("afterbegin", icon("left"));
verifierAdmin();
