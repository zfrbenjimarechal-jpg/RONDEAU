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
  const busyBox = () => '<div id="r2desk" class="stack" role="region"><p role="status">Chargement…</p></div>';
  const commands = (op, payload = {}) => rpc("r2_manage", { op, payload });
  let range = 30,
    term = "",
    seq = 0;
  function matching(data) {
    return data.filter((x) => JSON.stringify(x).toLowerCase().includes(term.toLowerCase()));
  }
  function listOrders(data) {
    const customers = new Map(data.customers.map((c) => [c.id, c.email]));
    return (
      matching(data.orders.map((o) => ({ ...o, email: customers.get(o.customer) })))
        .map((o) => {
          const next = { paid: "preparing", preparing: "shipped", shipped: "delivered" }[o.status];
          return `<details class="box pad"><summary>${esc(o.reference)} · ${date(o.created_at)} · ${esc(Commerce.label(o.status))} · ${money(o.total_cents / 100)}</summary><p>${esc(o.email)}</p>${Commerce.order(o, esc, money)}
 ${next ? `<form class="stack" data-send="status"><input type="hidden" name="id" value="${o.id}"><input type="hidden" name="status" value="${next}">${next === "shipped" ? field("carrier", "Transporteur", "", "text", "required") + field("tracking", "Suivi", "", "text", "required") : ""}<button class="primary">Passer à l’état « ${Commerce.label(next)} »</button></form>` : ""}
 ${o.paid_at && o.total_cents > o.refunded ? `<details><summary>Préparer un remboursement test</summary><p>Dans Stripe en mode test, ouvrez le paiement associé à la commande ${esc(o.reference)}. Vérifiez le montant et la référence interne avant de rembourser. Aucun débit ou remboursement depuis ce bouton.</p><p>Référence interne · ${esc(o.id)}<br>Reste remboursable · ${money((o.total_cents - o.refunded) / 100)}</p><p>Après confirmation par Stripe, contrôlez le remboursement dans le suivi. En cas de retour physique, réintégrez le stock uniquement après contrôle.</p></details>` : ""}
 <small>Les paiements, expirations et remboursements sont confirmés côté serveur.</small></details>`;
        })
        .join("") || empty("Aucune commande")
    );
  }
  function clients(data) {
    return (
      matching(data.customers)
        .map(
          (
            c,
          ) => `<details class="box pad"><summary>${esc(c.full_name || c.email)} ${c.erase_at ? badge(c.reviewed_at ? "Demande prise en charge" : "Suppression demandée", "warn") : ""}</summary>
 <p>${esc(c.email)} · Contact commercial ${c.marketing ? "autorisé" : "non autorisé"}</p><p>${
   data.orders
     .filter((x) => x.customer === c.id)
     .map((x) => esc(x.reference))
     .join(", ") || "Aucune commande"
 }</p>
 ${c.erase_at && !c.reviewed_at ? `<form data-send="review"><input name="id" type="hidden" value="${c.id}"><button>Marquer la demande comme prise en charge</button></form>` : ""}</details>`,
        )
        .join("") || empty("Aucun client")
    );
  }
  function stats(data) {
    const key = (t) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(t);
    let days = Array.from({ length: range }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - range + 1 + i);
      return key(d);
    });
    let orders = data.orders.filter((x) => days.includes(key(new Date(x.created_at)))),
      paid = data.orders.filter((x) => x.paid_at && days.includes(key(new Date(x.paid_at))));
    const sales = (arr) => arr.reduce((s, o) => s + o.total_cents - o.refunded, 0);
    let hits = data.traffic.filter((x) => days.includes(x.day)),
      total = sales(paid),
      top = new Map();
    for (let o of paid)
      if (o.status !== "refunded")
        for (let l of o.snapshot.lines) top.set(l.name, (top.get(l.name) || 0) + l.qty);
    const series = days.map((day) => ({
      day,
      total: sales(paid.filter((o) => key(new Date(o.paid_at)) === day)),
      views: hits.find((x) => x.day === day)?.views || 0,
    }));
    const max = Math.max(1, ...series.map((x) => x.total));
    const detail = (x) => x.day + " · " + money(x.total / 100) + " · " + x.views + " pages vues";
    return `<div class="between"><select id="range" aria-label="Période">${[7, 30, 90].map((x) => opt(x, x + " jours", range)).join("")}</select><button id="csv">Exporter les commandes CSV</button></div>
 <div class="cards">${[
   ["CA net test", money(total / 100)],
   ["Commandes créées", orders.length],
   ["Panier moyen net", paid.length ? money(total / paid.length / 100) : "—"],
   ["Pages vues avec accord", hits.reduce((s, t) => s + t.views, 0)],
 ]
   .map(([l, v]) => `<div class="stat">${l}<strong>${v}</strong></div>`)
   .join("")}</div>
 <section class="box pad stack"><h2>Encaissements test</h2><small>Par date de paiement, livraison comprise, remboursements déduits. Heure de Paris.</small><div class="rnchart">${series.map((x) => `<button data-point="${esc(detail(x))}" aria-label="${esc(detail(x))}" style="height:${Math.max(2, (x.total / max) * 100)}%"></button>`).join("")}</div><output id="point">${detail(series.at(-1))}</output></section>
 <div class="box pad stack"><h2>Pièces les plus vendues</h2>${
   [...top]
     .sort((a, b) => b[1] - a[1])
     .slice(0, 10)
     .map(([k, v]) => `<p>${esc(k)} · ${v}</p>`)
     .join("") || "<p>Aucune vente sur cette période.</p>"
 }</div>`;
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
    term = "";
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
            : '<input id="r2search" placeholder="Rechercher…" aria-label="Rechercher"><div class="stack" id="r2rows"></div>');
        if (tab === "ventes") {
          $("#range").onchange = (e) => {
            range = +e.target.value;
            show();
          };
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
      state.zones
        .map(
          (z) =>
            `<div class="box pad between"><div><b>${esc(z.name)}</b> · ${z.enabled ? "Active" : "Désactivée"}<p>${esc(z.countries.join(", "))} · ${money(z.fee / 100)} · ${esc(z.eta)}</p></div>${btn("zone", "Modifier", "edit", z.id)}</div>`,
        )
        .join("")
    );
  }
  function drops() {
    return (
      heading(
        "Drops",
        "Programmez la collection avant d’activer ses articles. Les horaires sont ceux de cet appareil.",
        btn("collection", "Créer", "plus", "", "primary"),
      ) +
      state.collections
        .map(
          (c) =>
            `<div class="box pad between"><div><b>${esc(c.name)}</b> · ${c.published ? "Activée" : "Brouillon"}<p>${c.opens ? date(c.opens) : "Immédiate"} → ${c.closes ? date(c.closes) : "Sans fin"} ${c.limited ? "· Édition limitée" : ""}</p></div>${btn("collection", "Configurer", "edit", c.id)}</div>`,
        )
        .join("")
    );
  }
  return { busyBox, mount, zone, shipping, drops };
})();
