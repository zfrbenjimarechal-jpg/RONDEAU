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
  visit: "M14 4h6v6M20 4 9 15M10 5H4v15h15v-6",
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
  produits: "Produits",
  stocks: "Stocks",
  collections: "Collections",
  promotions: "Promotions",
  boutique: "Personnalisation",
  commandes: "Commandes et clients",
  equipe: "Équipe",
  activite: "Historique",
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
    if (!(await rpc("is_admin"))) {
      await db.auth.signOut({ scope: "local" });
      throw Error("Ce compte n’a pas accès à l’administration.");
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
  if (event === "SIGNED_OUT" || (user && session && session.user.id !== user.id)) lock();
});
async function chargerProduits() {
  const uid = user?.id;
  const next = await rpc("rn_admin");
  if (!uid || user?.id !== uid) throw Error("Session fermée.");
  if (next.version !== 14) throw Error("Installez la migration V1.4 avant de modifier les produits.");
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
        (state.role === "stock" && !["accueil", "stocks", "activite"].includes(k))
      ),
  );
  section = available.includes(location.hash.slice(1).split("?")[0])
    ? location.hash.slice(1).split("?")[0]
    : "accueil";
  const groups = { accueil: "Vue générale", produits: "Catalogue", boutique: "Boutique", equipe: "Administration" };
  $("#navigation").innerHTML = available
    .map(
      (k) =>
        `${groups[k] ? `<small>${groups[k]}</small>` : ""}<a href="#${k}" ${k === section ? 'aria-current="page"' : ""}>${icon(k)}${labels[k]}${k === "produits" ? `<b>${items.length}</b>` : ""}</a>`,
    )
    .join("");
  $("#identity").innerHTML =
    `<div class="avatar">${esc(user.email.slice(0, 2).toUpperCase())}</div><div style="min-width:0;flex:1"><b class="truncate" title="${esc(user.email)}">${esc(user.email.split("@")[0])}</b><small>${names[state.role]}</small></div>${mini("logout", "Se déconnecter", "logout")}`;
  $("#trail").textContent = labels[section];
  document.title = labels[section] + " — RONDEAU";
  document.body.classList.remove("menu");
  const pages = {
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
      `<div class="box pad">${activity(state.events)}</div>`,
    commandes: future,
  };
  view.innerHTML = pages[section]();
  if ($("#results")) {
    const q = new URLSearchParams(location.hash.split("?")[1]);
    if (q.has("filter")) $("#filter").value = q.get("filter");
    $("#filters").oninput = fillList;
    fillList();
  }
}
function activity(events) {
  return events.length
    ? events
        .map(
          (e) =>
            `<div class="event"><div class="avatar">${icon(e.action === "stock" ? "stocks" : e.action === "product" ? "produits" : "activite")}</div><div><b>${esc(actions[e.action])}</b><span>${esc(e.action === "member" ? e.detail.replace(/(owner|editor|stock)$/, (k) => names[k]) : e.detail)}</span><time>${esc(e.actor)} · ${date(e.at)}</time></div></div>`,
        )
        .join("")
    : empty("Pas encore d’activité", "Les prochains changements apparaîtront ici.", "activite");
}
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
function overview() {
  const n = items.length,
    live = items.filter((p) => p.active).length,
    qty = items.reduce((x, p) => x + sum(p), 0),
    none = items.filter((p) => !sum(p)).length,
    low = items.filter((p) => sum(p) > 0 && sum(p) <= state.threshold).length,
    alerts = items.filter((p) => sum(p) <= state.threshold).sort((a, b) => sum(a) - sum(b)),
    editor = state.role !== "stock",
    where = editor ? "produits" : "stocks";
  const stats = [
    ["Produits", n, live + " en ligne · " + (n - live) + " en brouillon", "produits", where],
    ["Stock total", qty, "Toutes tailles confondues", "stocks", "stocks"],
    [
      "Stock faible",
      low,
      state.threshold ? "De 1 à " + state.threshold + " unités" : "Alerte désactivée",
      "warning",
      "stocks?filter=low",
    ],
    ["En rupture", none, "Aucune unité disponible", "commandes", "stocks?filter=out"],
  ];
  const part = (x) => (n ? (x * 100) / n : 0);
  const more = (k, t) => `<a href="#${k}" class="row" style="font-size:13px">${t} ${icon("arrow")}</a>`;
  const latest = items
    .slice(0, 5)
    .map(
      (p) =>
        `<tr><td>${cell(p)}</td><td>${money(p.sale ?? p.price)}</td><td>${status(p)}</td><td>${mini(editor ? "edit" : "stock", "Modifier", "edit", p.id)}</td></tr>`,
    );
  return (
    heading(
      "Tableau de bord",
      new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      editor ? btn("new", "Ajouter un produit", "plus", "", "primary") : more("stocks", "Gérer les stocks"),
    ) +
    `<div class="cards">${stats.map(([t, v, sub, i, k]) => `<a class="stat" href="#${k}"><div class="metric">${t}${icon(i)}</div><strong>${v.toLocaleString("fr-FR")}</strong><small>${esc(sub)}</small></a>`).join("")}</div>
 <div class="split"><div class="stack"><section class="box">${topBar("Derniers produits", more(where, "Tout voir"))}${latest.length ? table(["Produit", "Prix", "Statut", ""], latest) : empty("Catalogue vide", "Ajoutez votre premier produit.")}</section>
 <section class="box">${topBar("Articles à réapprovisionner", more("stocks", "Gérer les stocks"))}${
   alerts.length
     ? table(
         ["Produit", "Disponibilité", ""],
         alerts
           .slice(0, 6)
           .map(
             (p) =>
               `<tr><td>${cell(p)}</td><td>${stockStatus(p)}</td><td>${btn("stock", "Ajuster", "", p.id)}</td></tr>`,
           ),
       )
     : empty("Aucune alerte", "Le seuil est fixé à " + state.threshold + " unités par produit.", "check")
 }</section></div>
 <div class="stack"><section class="box dark">${topBar("État des stocks", icon("stocks"))}<div class="pad distribution">
 <div class="ring" style="background:conic-gradient(#fff 0 ${part(n - low - none)}%,#a7a9b0 0 ${part(n - none)}%,#55555e 0)"><div><strong>${n}</strong><small>Produits</small></div></div>
 <div class="legend">${[
   ["Disponible", n - low - none, "#fff"],
   ["Stock faible", low, "#a7a9b0"],
   ["Rupture", none, "#55555e"],
 ]
   .map(
     ([t, v, c]) =>
       `<div class="between"><span><i class="dot" style="background:${c}"></i>${t}</span><b>${v}</b></div>`,
   )
   .join("")}</div></div></section>
 <section class="box">${topBar("Activité récente", more("activite", "Tout voir"))}<div class="pad">${activity(state.events.slice(0, 5))}</div></section></div></div>`
  );
}
function listing(stock) {
  return (
    heading(
      stock ? "Stocks" : "Produits",
      stock
        ? "Quantités par article, couleur et taille. Seuil d’alerte par article de " + state.threshold + " unités."
        : "Gérez les fiches et leur visibilité en boutique.",
      stock ? "" : btn("new", "Ajouter un produit", "plus", "", "primary"),
    ) +
    `<div class="box"><div id="filters" class="tools">
 <label class="search">${icon("search")}<input id="term" placeholder="Rechercher un produit, une couleur…" type="search" aria-label="Rechercher"></label>
 <select id="group" aria-label="Catégorie">${opt("", "Toutes les catégories")}${state.categories.map((c) => opt(c.id, c.name)).join("")}</select>
 <select id="filter" aria-label="Filtrer">${opt("", "Tous les produits")}${opt("low", "Stock faible")}${opt("out", "Rupture")}${opt("active", "En ligne")}${opt("draft", "Brouillons")}${stock ? "" : opt("removed", "Corbeille")}</select>
 </div><div id="results"></div></div>`
  );
}
function fillList() {
  const q = $("#term").value.trim().toLowerCase(),
    f = $("#filter").value,
    c = $("#group").value,
    stock = section === "stocks";
  const list = state.products.filter(
    (p) =>
      p.removed === (f === "removed") &&
      (!c || p.categoryId === c) &&
      [p.name, ...p.colors.map((c) => c.name), p.category].join(" ").toLowerCase().includes(q) &&
      ({ low: sum(p) > 0 && sum(p) <= state.threshold, out: sum(p) === 0, active: p.active, draft: !p.active }[f] ??
        true),
  );
  const rows = list.map(
    (p) =>
      `<tr><td>${cell(p)}</td>${
        stock
          ? `<td class="stock-cell">${p.colors
              .map(
                (c) =>
                  `<div class="stock-detail">${chip(c.hex)}<b>${esc(c.name)}</b> <span>${esc(
                    Object.entries(c.stock)
                      .map(([k, v]) => k + " × " + v)
                      .join(" · ") || "—",
                  )}</span></div>`,
              )
              .join("")}
</td><td>${stockStatus(p)}</td><td>${btn("stock", "Ajuster", "edit", p.id)}</td>`
          : `<td>${p.sale != null ? `<s class="muted">${money(p.price)}</s> ` : ""}${money(p.sale ?? p.price)}</td><td>${sum(p)}</td><td>${p.removed ? "Corbeille" : status(p)}</td><td><div class="actions">${
              p.removed
                ? btn("restore", "Restaurer", "reload", p.id)
                : mini("edit", "Modifier", "edit", p.id) +
                  mini("copy", "Dupliquer", "copy", p.id) +
                  mini("publish", p.active ? "Dépublier" : "Publier", p.active ? "hide" : "eye", p.id) +
                  mini("trash", "Supprimer", "trash", p.id, "danger")
            }</div></td>`
      }</tr>`,
  );
  $("#results").innerHTML = rows.length
    ? table(
        stock
          ? ["Article", "Tailles", "Disponibilité", "Action"]
          : ["Article", "Prix", "Stock", "Statut", "Actions"],
        rows,
      )
    : empty("Aucun article", "Vérifiez les filtres ou ajoutez un produit.");
}

function groupsView() {
  const group = (kind, title, list) =>
    `<section class="box">${topBar(title, btn(kind, "Créer", "plus"))}${
      !list.length
        ? empty("Aucune collection", "Regroupez plusieurs produits pour les présenter ensemble.", "collections")
        : table(
            ["Nom", "Articles", "Ordre", "Actions"],
            list.map(
              (
                c,
              ) => `<tr><td><div class="row">${kind === "collection" ? img(c.cover) : ""}<div><strong>${esc(c.name)}</strong>${kind === "collection" ? `<br><small>${c.published ? (c.featured ? "À la une" : "En ligne") : "Brouillon"}</small>` : ""}</div></div></td>
 <td>${items.filter((p) => (kind === "category" ? p.categoryId === c.id : c.items.includes(p.id))).length}</td><td>${c.position}</td><td>${mini(kind, "Modifier", "edit", c.id) + mini(kind === "category" ? "dropCategory" : "dropCollection", "Supprimer", "trash", c.id, "danger")}</td></tr>`,
            ),
          )
    }</section>`;
  return (
    heading(
      "Collections et catégories",
      "Les collections publiées et à la une apparaissent sur l’accueil. Les deux collections principales ouvrent la liste.",
    ) +
    `<div class="stack">${group("collection", "Collections", state.collections)}${group("category", "Catégories", state.categories)}</div>`
  );
}
function promotions() {
  return (
    heading(
      "Promotions",
      "Le meilleur prix entre le tarif de la fiche et les remises applicables est retenu. Les avantages ne se cumulent pas.",
      btn("promo", "Créer une promotion", "plus", "", "primary"),
    ) +
    `<div class="box">${
      !state.promos.length
        ? empty("Aucune promotion", "Créez une remise automatique ou un code panier.", "promotions")
        : table(
            ["Nom", "Remise", "Application", "Période", "État", "Actions"],
            state.promos.map((p) => {
              const now = Date.now(),
                s = !p.enabled
                  ? badge("Désactivée")
                  : p.ends && Date.parse(p.ends) <= now
                    ? badge("Terminée")
                    : p.starts && Date.parse(p.starts) > now
                      ? badge("Prévue", "warn")
                      : badge("Active", "good");
              return `<tr><td><strong>${esc(p.name)}</strong></td><td>${p.percent} %</td><td>${esc(p.code || "Automatique")}</td><td>${esc(p.starts ? date(p.starts) : "Immédiate")} → ${esc(p.ends ? date(p.ends) : "Sans fin")}</td><td>${s}</td><td>${mini("promo", "Modifier", "edit", p.id) + mini("dropPromo", "Supprimer", "trash", p.id, "danger")}</td></tr>`;
            }),
          )
    }</div>`
  );
}
function team() {
  return (
    heading(
      "Équipe",
      "Attribuez un rôle à un compte confirmé dans Supabase Auth.",
      btn("member", "Ajouter un membre", "plus", "", "primary"),
    ) +
    `<div class="stack"><div class="box">
 ${table(
   ["Compte", "Rôle", "Actions"],
   state.members.map(
     (m) =>
       `<tr><td>${esc(m.email)}</td><td>${names[m.role]}</td><td>${m.id === user.id ? "Vous" : mini("member", "Modifier le rôle", "edit", m.id) + mini("revoke", "Retirer l’accès", "trash", m.id, "danger")}</td></tr>`,
   ),
 )}</div>
 <div class="box pad stack"><h2>Droits de l’équipe</h2><p><b>Propriétaire</b> · Catalogue, boutique, paramètres et gestion des accès.</p><p><b>Éditeur</b> · Produits, stocks, collections, promotions et personnalisation.</p><p><b>Gestionnaire de stock</b> · Lecture de l’inventaire et modification des quantités uniquement.</p></div></div>`
  );
}
function settings(appearance) {
  const s = state.site;
  const box = (title, desc, op, key) =>
    `<div class="box pad"><div class="between"><div><h2>${title}</h2><p>${esc(desc)}</p></div>${btn(op, "Modifier", key)}</div></div>`;
  return (
    heading(
      appearance ? "Personnalisation" : "Paramètres",
      appearance
        ? "Personnalisez les contenus de votre boutique en conservant sa mise en page."
        : "Gérez les informations publiques et les règles de votre boutique.",
    ) +
    `<div class="stack">${
      appearance
        ? box("Accueil", s.title || "RONDEAU", "home", "edit") +
          box("Logo et bannières", "Le logo d’origine reste disponible à tout moment.", "images", "boutique") +
          box("Annonce et pied de page", s.footer || "© RONDEAU", "footer", "edit")
        : box("Informations de la boutique", s.store || "RONDEAU", "info", "edit") +
          box(
            "Livraison et options",
            "Seuil de stock faible par produit · " + state.threshold + " unités",
            "rules",
            "parametres",
          )
    }</div>`
  );
}
function future() {
  return (
    heading("Commandes et clients", "Aucun service d’encaissement n’est relié à cette boutique.") +
    `<section class="box pad stack">${icon("lock")}<h2>Vente en ligne non configurée</h2><p>Le panier calcule les prix et les réductions. Aucune commande, fiche client ou expédition n’est créée.</p><p>Pour activer les ventes, il faudra connecter un paiement côté serveur, vérifier chaque transaction et relier le suivi des expéditions. Les statistiques de ventes seront disponibles après cette intégration.</p></section>`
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
const chip = (hex) => `<i class="color-chip" style="--swatch:${/^#[\da-f]{6}$/i.test(hex) ? hex : "#999999"}"></i>`;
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
 <label>Pastille<input type="color" id="toneHex" value="${esc(c.hex)}" aria-label="Couleur de la pastille"></label>
<label>Code HEX<input type="text" id="toneHexText" value="${esc(c.hex)}" placeholder="#FFFFFF" maxlength="7" pattern="#?[0-9a-fA-F]{6}" required></label>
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

const syncColor = () => {
  $("#toneHexText").value = $("#toneHex").value.toUpperCase();
  change();
};

$("#toneHex").oninput = syncColor;
$("#toneHex").onchange = syncColor;

$("#toneHexText").oninput = () => {
  const value = $("#toneHexText").value.trim();
  if (/^#?[0-9a-fA-F]{6}$/.test(value)) {
    $("#toneHex").value = "#" + value.replace("#", "");
    change();
  }
};

$("#toneHexText").onblur = () => {
  syncColor();
};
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
          (tones[i].name || "Cette couleur") + " et ses tailles disparaîtront de la fiche après enregistrement.",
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
     (c) => `<section class="stack"><b class="row">${chip(c.hex)}${esc(c.name)} ${c.main ? "· Principale" : ""}</b>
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
     return assigned ? `<option disabled>${title} (${esc(assigned.name)})</option>` : opt(key, title, c.signature);
   })
   .join(
     "",
   )}</select><small>Pour libérer un emplacement occupé, choisissez « Menu complet uniquement » sur l’autre collection.</small></label>` +
      `<div class="wide cover-block"><div id="coverPreview"></div><div class="stack">
 ${field("coverFile", "Image de présentation", "", "file", 'accept="image/jpeg,image/png,image/webp"')}
 <small>Sans image, la première photo d’un article publié est utilisée, puis le logo RONDEAU.</small>
 ${btn("clearCover", "Retirer l’image", "trash", "", "danger")}</div></div>` +
      check("published", "Publier la collection", c.published) +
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
 <button type="button" data-crop="${i}" title="Recadrer la photo">Recadrer</button>
${mini("replace", "Remplacer", "edit", i)}${mini("remove", "Retirer la photo", "trash", i, "danger")}</div></figure>`,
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
    p = state.promos.find((x) => x.id === id) || {},
    m = state.members.find((x) => x.id === id) || {};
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
          field("percent", "Réduction (%)", p.percent, "number", "min=0.01 max=100 step=0.01 required") +
          field(
            "code",
            "Code panier, facultatif",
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
    case "member":
      return ed(
        op,
        "Accès de l’équipe",
        field("email", "E-mail du compte confirmé", m.email, "email", m.id ? "readonly" : "required", true) +
          `<label class="wide">Rôle<select name="role">${Object.entries(names)
            .map(([k, v]) => opt(k, v, m.role || "stock"))
            .join("")}</select></label>`,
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
            (k, i) => `<div class="stack"><h3>${["Logo", "Bannière d’accueil", "Bannière de fin de page"][i]}</h3>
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
          field("shippingCost", "Frais de livraison (€)", s.shippingCost, "number", "min=0 step=0.01") +
          field("freeFrom", "Livraison offerte dès (€)", s.freeFrom, "number", "min=0 step=0.01") +
          field("threshold", "Seuil de stock faible", state.threshold, "number", "min=0 max=1000000 required") +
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
    if (op === "member" && !(await ask("Confirmer l’accès", data.email + " · " + names[data.role]))) return;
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
    if (op === "promo") {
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
    await write(op, data, rev);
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
    (!dirty || (await ask("Quitter la fiche ?", "Les changements non enregistrés seront perdus.", "Quitter", true)))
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
      case "dropPromo":
      case "revoke": {
        const title = {
          trash: "Mettre à la corbeille",
          restore: "Restaurer en brouillon",
          publish: p?.active ? "Dépublier" : "Publier",
          dropCategory: "Supprimer la catégorie",
          dropCollection: "Supprimer la collection",
          dropPromo: "Supprimer la promotion",
          revoke: "Retirer l’accès",
        }[op];
        const record =
          p ||
          [...state.categories, ...state.collections, ...state.promos, ...state.members].find((x) => x.id === id);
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
  if (dirty || busy) {
    e.preventDefault();
    e.returnValue = "";
  }
});
document.addEventListener("visibilitychange", async () => {
  if (!document.hidden && user && !busy) {
    try {
      if (!(await rpc("is_admin"))) {
        lock();
        message.textContent = "Accès révoqué.";
      }
    } catch {
      toast("Impossible de vérifier les droits. Reconnectez-vous.", true);
    }
  }
});
$("#hamburger").innerHTML = icon("menu");
$("#reload").innerHTML = icon("reload");
$("#visit").innerHTML += icon("visit");
verifierAdmin();


// RONDEAU V1.4 - Recadrage des photos
document.addEventListener("click", async (e) => {
  const button = e.target.closest("#gallery [data-crop]");
  if (!button) return;

  e.preventDefault();
  const index = Number(button.dataset.crop);
  button.disabled = true;

  try {
    await openCropEditor(index);
  } catch (error) {
    alert("Recadrage impossible : " + error.message);
  } finally {
    button.disabled = false;
  }
});

async function openCropEditor(index) {
  const targetFiles = files;
  const entry = targetFiles[index];
  if (!entry) return;

  let source = entry.file;

  if (!source) {
    const { data, error } = await db.storage
      .from("products")
      .download(entry.path);

    if (error) throw error;
    source = data;
  }

  const url = URL.createObjectURL(source);
  const image = new Image();

  try {
    image.src = url;
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }

  const dialog = document.createElement("dialog");
  dialog.id = "cropDialog";

  dialog.innerHTML = `
    <h2>Recadrer la photo</h2>
    <p>Déplacez la photo et ajustez le zoom.</p>

    <div class="crop-stage">
      <canvas width="900" height="1200"></canvas>
    </div>

    <div class="crop-controls">
      <label>Zoom
        <input type="range" min="1" max="4"
          step="0.01" value="1">
      </label>

      <div class="crop-buttons">
        <button type="button" data-reset>
          Réinitialiser
        </button>
        <button type="button" data-cancel>
          Annuler
        </button>
        <button type="button" class="primary" data-save>
          Valider
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  const canvas = dialog.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const zoom = dialog.querySelector("input");
  const base = Math.max(
    900 / image.naturalWidth,
    1200 / image.naturalHeight
  );

  let x = 0;
  let y = 0;
  let drag = null;

  function draw() {
    const scale = base * Number(zoom.value);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;

    const maxX = Math.max(0, (w - 900) / 2);
    const maxY = Math.max(0, (h - 1200) / 2);

    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 900, 1200);

    ctx.drawImage(
      image,
      (900 - w) / 2 + x,
      (1200 - h) / 2 + y,
      w,
      h
    );
  }

  zoom.oninput = draw;

  canvas.onpointerdown = (e) => {
    drag = {
      x: e.clientX,
      y: e.clientY
    };

    canvas.setPointerCapture(e.pointerId);
  };

  canvas.onpointermove = (e) => {
    if (!drag) return;

    const rect = canvas.getBoundingClientRect();

    x += (e.clientX - drag.x) * 900 / rect.width;
    y += (e.clientY - drag.y) * 1200 / rect.height;

    drag = {
      x: e.clientX,
      y: e.clientY
    };

    draw();
  };

  canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture = () => {
    drag = null;
  };

  dialog.querySelector("[data-reset]").onclick = () => {
    zoom.value = 1;
    x = 0;
    y = 0;
    draw();
  };

  dialog.querySelector("[data-cancel]").onclick = () => {
    dialog.close();
  };

  dialog.querySelector("[data-save]").onclick = () => {
    const save = dialog.querySelector("[data-save]");
    save.disabled = true;

    canvas.toBlob((blob) => {
      if (!blob) {
        save.disabled = false;
        alert("Impossible de créer la photo.");
        return;
      }

      const file = new File(
        [blob],
        "photo-recadree.jpg",
        { type: "image/jpeg" }
      );

      try {
        validateFile(file);

        targetFiles[index] = {
          file,
          url: localUrl(file)
        };

        dirty = true;
        gallery();
        dialog.close();
      } catch (error) {
        save.disabled = false;
        alert(error.message);
      }
    }, "image/jpeg", 0.94);
  };

  dialog.onclose = () => dialog.remove();

  dialog.showModal();
  draw();
}