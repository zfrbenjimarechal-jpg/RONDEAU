"use strict";
async function cropPhoto(i) {
  const entry = files[i],
    url = entry.url || (await medias.get(entry.path)),
    pic = new Image();
  pic.src = url;
  await pic.decode();
  if (!modal.open || files[i] !== entry) return;
  const dialog = document.createElement("dialog");
  dialog.id = "cropper";
  dialog.innerHTML = `<div class="stack pad"><h2>Recadrer · 3:4</h2><canvas width="900" height="1200"></canvas>
 <label>Zoom<input type="range" min=".25" max="4" step=".01" value="1"></label>
 <div class="row"><button id="fit">Tout voir</button><button id="resetCrop">Centrer</button></div>
 <small>Glissez la photo. Une nouvelle copie JPEG de 900 × 1200 px sera utilisée.</small>
 <div class="row"><button id="skipCrop">Annuler</button><button id="applyCrop" class="primary">Appliquer</button></div></div>`;
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  const c = dialog.querySelector("canvas"),
    g = c.getContext("2d"),
    zoom = dialog.querySelector("input"),
    s = Math.max(900 / pic.width, 1200 / pic.height);
  let x = 0,
    y = 0,
    from = null;
  function draw() {
    let w = pic.width * s * zoom.value,
      h = pic.height * s * zoom.value;
    g.fillStyle = "white";
    g.fillRect(0, 0, 900, 1200);
    g.drawImage(pic, (900 - w) / 2 + x, (1200 - h) / 2 + y, w, h);
  }
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    from = [x, y, e.clientX, e.clientY];
  };
  c.onpointermove = (e) => {
    if (!from) return;
    x = from[0] + ((e.clientX - from[2]) * 900) / c.clientWidth;
    y = from[1] + ((e.clientY - from[3]) * 1200) / c.clientHeight;
    draw();
  };
  c.onlostpointercapture = () => (from = null);
  zoom.oninput = draw;
  $("#resetCrop").onclick = () => {
    x = y = 0;
    zoom.value = 1;
    draw();
  };
  $("#fit").onclick = () => {
    x = y = 0;
    zoom.value = Math.min(900 / pic.width, 1200 / pic.height) / s;
    draw();
  };
  $("#skipCrop").onclick = () => dialog.close();
  $("#applyCrop").onclick = () =>
    c.toBlob(
      (blob) => {
        if (blob && files[i] === entry) {
          attach([new File([blob], "recadrage.jpg", { type: "image/jpeg" })], i);
          dialog.close();
        }
      },
      "image/jpeg",
      0.94,
    );
  draw();
}
const adminV2 = (() => {
  const pages = {
    ventes: "Statistiques",
    commandes: "Commandes",
    clients: "Clients",
    livraison: "Livraison",
    drops: "Drops",
  };
  const busyBox = () =>
    '<div id="r2desk" class="stack" role="region"><p role="status" class="lecteur">Chargement…</p><div class="attente"><i></i><i></i><i></i></div></div>';
  const commands = (op, payload = {}) => rpc("r2_manage", { op, payload });
  let range = 30,
    term = "",
    seq = 0;
  function matching(data) {
    return data.filter((x) => JSON.stringify(x).toLowerCase().includes(term.toLowerCase()));
  }
  const jour = (t) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(t);
  const net = (arr) => arr.reduce((s, o) => s + o.total_cents - o.refunded, 0);
  const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
  const ton = { paid: "warn", preparing: "warn", shipped: "neutre", delivered: "good", failed: "bad", refunded: "bad", partial: "bad" };
  const etatCommande = (o) => badge(Commerce.label(o.status), ton[o.status] || "");
  let statut = "";
  function listOrders(data) {
    const customers = new Map(data.customers.map((c) => [c.id, c.email])),
      toutes = matching(data.orders.map((o) => ({ ...o, email: customers.get(o.customer) }))),
      groupes = [...new Set(toutes.map((o) => o.status))];
    if (statut && !groupes.includes(statut)) statut = "";
    const liste = toutes.filter((o) => !statut || o.status === statut);
    return (
      (toutes.length
        ? `<div class="onglets" role="group" aria-label="Filtrer par état">${[["", "Toutes", toutes.length], ...groupes.map((s) => [s, Commerce.label(s), toutes.filter((o) => o.status === s).length])].map(([k, t, n]) => `<button type="button" data-statut="${k}" aria-pressed="${k === statut}">${t}${compte(n)}</button>`).join("")}</div>`
        : "") +
      (liste.map(commande).join("") ||
        `<div class="box">${empty("Aucune commande", term ? "Aucun résultat pour cette recherche." : "Les commandes apparaîtront ici.", "commandes")}</div>`)
    );
  }
  function commande(o) {
    const next = { paid: "preparing", preparing: "shipped", shipped: "delivered" }[o.status],
      q = o.snapshot,
      pieces = q.lines.reduce((n, l) => n + l.qty, 0);
    return `<details class="box dossier"><summary><i class="pastille">${icon("commandes")}</i><span class="cell"><b>${esc(o.reference)}</b><small>${date(o.created_at)}</small></span><span class="cell qui"><span class="truncate">${esc(o.email)}</span><small>${pluriel(pieces, "article")}</small></span>${etatCommande(o)}<strong>${money(o.total_cents / 100)}</strong>${icon("right")}</summary>
 <div class="contenu"><section><h3>Articles</h3>${q.lines.map((l) => `<div class="between ligne"><span><b>${esc(l.name)}</b><small>${esc(l.color)} · ${esc(l.size)} × ${l.qty}</small></span><b>${money((l.unit * l.qty) / 100)}</b></div>`).join("")}
 ${q.saving ? `<div class="between ligne"><span>Remise</span><span>− ${money(q.saving / 100)}</span></div>` : ""}<div class="between ligne"><span>${esc(q.zone)}<small>${esc(q.eta)}</small></span><span>${money(q.fee / 100)}</span></div><div class="between ligne total"><span>Total</span><strong>${money(o.total_cents / 100)}</strong></div>${o.refunded ? `<div class="between ligne"><span>Remboursé</span><span>− ${money(o.refunded / 100)}</span></div>` : ""}</section>
 <section><h3>Livraison</h3><p>${esc(o.email)}</p><p>${esc(Commerce.address(o.address))}</p>${o.tracking ? `<p>Suivi · ${esc(o.carrier)} <b>${esc(o.tracking)}</b></p>` : ""}<h3>Suivi</h3><ol class="etapes">${o.history.map((h) => `<li><b>${esc(Commerce.label(h.status))}</b><time>${date(h.at)}</time></li>`).join("")}</ol></section></div>
 ${next ? `<form class="suite" data-send="status"><input type="hidden" name="id" value="${o.id}"><input type="hidden" name="status" value="${next}">${next === "shipped" ? field("carrier", "Transporteur", "", "text", "required") + field("tracking", "Suivi", "", "text", "required") : ""}<button class="primary">Passer à l’état « ${Commerce.label(next)} »</button></form>` : ""}
 ${o.paid_at && o.total_cents > o.refunded ? `<details class="aide"><summary>Préparer un remboursement test</summary><p>Dans Stripe en mode test, ouvrez le paiement associé à la commande ${esc(o.reference)}. Vérifiez le montant et la référence interne avant de rembourser. Aucun débit ou remboursement depuis ce bouton.</p><p>Référence interne · ${esc(o.id)}<br>Reste remboursable · ${money((o.total_cents - o.refunded) / 100)}</p><p>Après confirmation par Stripe, contrôlez le remboursement dans le suivi. En cas de retour physique, réintégrez le stock uniquement après contrôle.</p></details>` : ""}
 <small class="note">Les paiements, expirations et remboursements sont confirmés côté serveur.</small></details>`;
  }
  function clients(data) {
    return (
      matching(data.customers)
        .map((c) => {
          const siennes = data.orders.filter((x) => x.customer === c.id),
            payees = siennes.filter((x) => x.paid_at),
            nom = c.full_name || c.email;
          return `<details class="box dossier"><summary><span class="avatar">${esc(nom.slice(0, 2).toUpperCase())}</span><span class="cell"><b class="truncate">${esc(nom)}</b><small class="truncate">${esc(c.email)}</small></span><span class="cell qui"><span>${pluriel(siennes.length, "commande")}</span><small>Contact commercial ${c.marketing ? "autorisé" : "non autorisé"}</small></span>${c.erase_at ? badge(c.reviewed_at ? "Demande prise en charge" : "Suppression demandée", "warn") : ""}<strong>${money(net(payees) / 100)}</strong>${icon("right")}</summary>
 <div class="contenu une"><section><h3>Commandes</h3>${siennes.map((o) => `<div class="between ligne"><span><b>${esc(o.reference)}</b><small>${date(o.created_at)}</small></span><span class="row">${etatCommande(o)}<b>${money(o.total_cents / 100)}</b></span></div>`).join("") || "<p>Aucune commande</p>"}</section></div>
 ${c.erase_at && !c.reviewed_at ? `<form class="suite" data-send="review"><input name="id" type="hidden" value="${c.id}"><button>Marquer la demande comme prise en charge</button></form>` : ""}</details>`;
        })
        .join("") || `<div class="box">${empty("Aucun client", term ? "Aucun résultat pour cette recherche." : "", "clients")}</div>`
    );
  }
  function resume(tab, data) {
    const n = (...s) => data.orders.filter((o) => s.includes(o.status)).length,
      payees = data.orders.filter((o) => o.paid_at);
    return `<div class="cards">${
      tab === "clients"
        ? chiffre("Clients", data.customers.length, "Comptes enregistrés", "clients") +
          chiffre("Acheteurs", new Set(payees.map((o) => o.customer)).size, "Au moins une commande payée", "commandes") +
          chiffre("Contact autorisé", data.customers.filter((c) => c.marketing).length, "Actualités par e-mail", "check") +
          chiffre("Demandes à traiter", data.customers.filter((c) => c.erase_at && !c.reviewed_at).length, "Suppression de compte", "warning")
        : chiffre("À préparer", n("paid"), "Payées, pas encore traitées", "warning") +
          chiffre("En préparation", n("preparing"), "À expédier", "stocks") +
          chiffre("Expédiées", n("shipped"), "En cours de livraison", "livraison") +
          chiffre("Livrées", n("delivered"), pluriel(data.orders.length, "commande") + " au total", "check")
    }</div>`;
  }
  function bilan(data, duree) {
    const days = Array.from({ length: duree }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - duree + 1 + i);
      return jour(d);
    });
    const orders = data.orders.filter((x) => days.includes(jour(new Date(x.created_at)))),
      paid = data.orders.filter((x) => x.paid_at && days.includes(jour(new Date(x.paid_at)))),
      hits = data.traffic.filter((x) => days.includes(x.day)),
      top = new Map();
    for (const o of paid)
      if (o.status !== "refunded")
        for (const l of o.snapshot.lines) top.set(l.name, (top.get(l.name) || 0) + l.qty);
    const court = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    const series = days.map((day) => {
      const v = net(paid.filter((o) => jour(new Date(o.paid_at)) === day)) / 100,
        vues = hits.find((x) => x.day === day)?.views || 0;
      return { t: court(day), v, vues, info: court(day) + " · " + money(v) + " · " + vues + " pages vues" };
    });
    return { orders, paid, hits, top, series, total: net(paid) / 100 };
  }
  const euros = (v) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  function stats(data) {
    const b = bilan(data, range),
      vues = b.hits.reduce((s, t) => s + t.views, 0),
      etats = [...new Set(b.orders.map((o) => o.status))].map((s) => [Commerce.label(s), b.orders.filter((o) => o.status === s).length]);
    return `<div class="between barre"><div class="onglets" role="group" aria-label="Période">${[7, 30, 90].map((x) => `<button type="button" data-duree="${x}" aria-pressed="${x === range}">${x} jours</button>`).join("")}</div><button id="csv">${icon("upload")}Exporter les commandes CSV</button></div>
 <div class="cards">${
   chiffre("CA net test", money(b.total), "Remboursements déduits", "ventes") +
   chiffre("Commandes créées", b.orders.length, pluriel(b.paid.length, "payée"), "commandes") +
   chiffre("Panier moyen net", b.paid.length ? money(b.total / b.paid.length) : "—", "Par commande payée", "promotions") +
   chiffre("Pages vues avec accord", vues.toLocaleString("fr-FR"), "Comptage agrégé", "eye")
 }</div>
 <section class="box"><div class="sectionTop"><div><h2>Encaissements test</h2><p>Par date de paiement, livraison comprise, remboursements déduits. Heure de Paris.</p></div><output id="point">${esc(b.series.at(-1).info)}</output></div><div class="pad grand">${graphique(b.series, { format: euros })}</div></section>
 <div class="duo"><section class="box">${topBar("Pièces les plus vendues")}<div class="pad">${
   b.top.size
     ? rangs([...b.top].sort((a, c) => c[1] - a[1]).slice(0, 10), (v) => v + " u.")
     : empty("Aucune vente sur cette période", "", "produits")
 }</div></section><section class="box">${topBar("Commandes par état")}<div class="pad">${etats.length ? rangs(etats.sort((a, c) => c[1] - a[1])) : empty("Aucune commande sur cette période", "", "commandes")}</div></section></div>`;
  }
  /** Ventes du tableau de bord : même lecture que la page Statistiques, sans rien écrire. */
  async function apercu() {
    const el = $("#apercuVentes");
    if (!el) return;
    try {
      const data = await commands("list");
      if (!el.isConnected || !user) return;
      const b = bilan(data, 30),
        attente = data.orders.filter((o) => ["paid", "preparing"].includes(o.status)).length;
      el.innerHTML = `<div class="sectionTop"><div><h2>Encaissements test · 30 jours</h2><p class="gros">${money(b.total)}</p></div><a href="#commandes" class="lien">${attente ? pluriel(attente, "commande") + " à traiter" : "Commandes"} ${icon("arrow")}</a></div><div class="pad">${graphique(b.series, { format: euros })}</div>`;
    } catch (err) {
      if (el.isConnected) el.innerHTML = empty("Ventes indisponibles", err.message, "ventes");
    }
  }
  function csv(data) {
    const cell = (x) =>
      '"' +
      String(x ?? "")
        .replace(/^[\s]*[=+\-@]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const first = new Date();
    first.setDate(first.getDate() - range + 1);
    first.setHours(0, 0, 0, 0);
    let rows = [
      ["Commande", "Créée", "Statut", "TTC (€)", "Remboursé (€)", "Articles"],
      ...data.orders
        .filter((o) => new Date(o.created_at) >= first)
        .map((o) => [
          o.reference,
          o.created_at,
          Commerce.label(o.status),
          money(o.total_cents / 100),
          money(o.refunded / 100),
          o.snapshot.lines.map((l) => l.name + " / " + l.color + " / " + l.size + " × " + l.qty).join(", "),
        ]),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF" + rows.map((r) => r.map(cell).join(";")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    a.download = "RONDEAU-commandes.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function mount() {
    const el = $("#r2desk");
    const token = ++seq;
    if (!el) return;
    let tab = section;
    term = statut = "";
    try {
      const data = await commands("list");
      if (token !== seq || !el.isConnected || !user) return;
      function show() {
        el.innerHTML =
          heading(
            pages[tab],
            tab === "ventes"
              ? "Indicateurs de test, sans ventes fictives."
              : "Rechercher par nom, e-mail ou référence.",
          ) +
          (tab === "ventes"
            ? stats(data)
            : resume(tab, data) +
              `<label class="search">${icon("search")}<input id="r2search" type="search" placeholder="Rechercher…" aria-label="Rechercher"></label><div class="dossiers" id="r2rows"></div>`);
        if (tab === "ventes") {
          $$("[data-duree]").forEach(
            (b) =>
              (b.onclick = () => {
                range = +b.dataset.duree;
                show();
                $(`[data-duree="${range}"]`).focus();
              }),
          );
          $("#csv").onclick = () => csv(data);
          $$("[data-point]").forEach(
            (x) =>
              (x.onclick = x.onfocus = x.onmouseenter = () => ($("#point").textContent = x.dataset.point)),
          );
        } else {
          const paint = () => ($("#r2rows").innerHTML = tab === "clients" ? clients(data) : listOrders(data));
          $("#r2search").oninput = (e) => {
            term = e.target.value;
            paint();
          };
          $("#r2rows").onclick = (e) => {
            const b = e.target.closest("[data-statut]");
            if (!b) return;
            statut = b.dataset.statut;
            paint();
          };
          paint();
        }
      }
      el.onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        f.inert = true;
        try {
          await commands(f.dataset.send, Object.fromEntries(new FormData(f)));
          toast("Enregistré.");
          await chargerProduits();
        } catch (err) {
          toast(err.message, true);
        } finally {
          f.inert = false;
        }
      };
      show();
    } catch (err) {
      el.textContent = err.message;
    }
  }
  function zone(id) {
    const z = state.zones.find((q) => q.id === id) || {};
    openEditor(
      "zone",
      "Zone de livraison",
      field("name", "Mode de livraison", z.name, "text", "required maxlength=100") +
        field(
          "countries",
          "Pays · codes séparés par des virgules",
          z.countries?.join(", "),
          "text",
          'placeholder="FR, BE" required',
        ) +
        field("fee", "Frais (€)", z.fee == null ? "" : z.fee / 100, "number", "min=0 required step=0.01") +
        field(
          "free_from",
          "Gratuite dès (€), facultatif",
          z.free_from == null ? "" : z.free_from / 100,
          "number",
          "min=0 step=0.01",
        ) +
        field("eta", "Délai estimé, facultatif", z.eta, "text", "maxlength=120") +
        check("enabled", "Activer", z.enabled),
      id || null,
    );
  }
  function shipping() {
    return (
      heading(
        "Livraison",
        "Une commande exige une zone active compatible avec le pays de livraison.",
        btn("zone", "Créer une zone", "plus", "", "primary"),
      ) +
      (state.zones.length
        ? `<div class="cartes">${state.zones
            .map(
              (z) =>
                `<article class="box pad reglage"><div class="between"><i class="pastille">${icon("livraison")}</i>${z.enabled ? badge("Active", "good") : badge("Désactivée")}</div><h2>${esc(z.name)}</h2><p class="pays">${z.countries.map((c) => `<code>${esc(c)}</code>`).join("")}</p><p><b>${money(z.fee / 100)}</b>${z.free_from != null ? " · offerte dès " + money(z.free_from / 100) : ""}${z.eta ? "<br>" + esc(z.eta) : ""}</p>${btn("zone", "Modifier", "edit", z.id)}</article>`,
            )
            .join("")}</div>`
        : `<div class="box">${empty("Aucune zone", "Sans zone active, aucune commande n’est possible.", "livraison")}</div>`)
    );
  }
  function drops() {
    return (
      heading(
        "Drops",
        "Programmez la collection avant d’activer ses articles. Les horaires sont ceux de cet appareil.",
        btn("collection", "Créer", "plus", "", "primary"),
      ) +
      (state.collections.length
        ? `<div class="collections">${[...state.collections]
            .sort((a, b) => (Date.parse(b.opens) || 0) - (Date.parse(a.opens) || 0))
            .map((c) => {
              const reste = c.opens ? Math.ceil((Date.parse(c.opens) - Date.now()) / 86400000) : 0;
              return `<article class="box collection"><div class="photo">${img(couverture(c), "visuel", c.name)}<div class="haut">${etatCollection(c)}${c.limited ? '<span class="promo">Édition limitée</span>' : ""}</div>${reste > 0 ? `<div class="rebours"><strong>J − ${reste}</strong></div>` : ""}</div><div class="infos"><h2 class="truncate" title="${esc(c.name)}">${esc(c.name)}</h2><small>${periode(c.opens, c.closes)}</small></div><div class="actions">${btn("collection", "Configurer", "edit", c.id)}</div></article>`;
            })
            .join("")}</div>`
        : `<div class="box">${empty("Aucun drop", "Créez une collection avec une date d’ouverture.", "drops")}</div>`)
    );
  }
  return { busyBox, mount, apercu, zone, shipping, drops };
})();
