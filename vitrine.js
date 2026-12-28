"use strict";
const Vitrine = (() => {
  let drops = [],
    zones = [],
    signed = false,
    fav = [],
    queue = Promise.resolve(),
    last = 0;
  const norm = (t) =>
    t
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  function near(word, token) {
    if (token.length < 4 || Math.abs(word.length - token.length) > 1) return false;
    if (word.length < token.length) return near(token, word);
    let i = 0;
    while (i < token.length && word[i] === token[i]) i++;
    return (
      word.slice(i + 1) === token.slice(i + (word.length === token.length ? 1 : 0)) ||
      (word.length === token.length &&
        word[i] === token[i + 1] &&
        word[i + 1] === token[i] &&
        word.slice(i + 2) === token.slice(i + 2))
    );
  }
  function fuzzy(full, t) {
    return (
      t.length > 3 &&
      norm(full)
        .split(/\W+/)
        .some((w) => near(w, norm(t)))
    );
  }
  function catalog(doc) {
    drops = doc.upcoming || [];
    zones = doc.zones || [];
  }
  function shippingText() {
    return zones
      .map(
        (z) =>
          z.name +
          " (" +
          z.countries.join(", ") +
          ") · " +
          money(z.fee / 100) +
          (z.free_from != null ? " · offerte dès " + money(z.free_from / 100) : "") +
          (z.eta ? " · " + z.eta : ""),
      )
      .join(" / ");
  }
  function upcoming() {
    return `<section class="section r2 releases"><h1>Prochaines sorties</h1>${drops.map((c) => `<article class="release"><small>${c.limited ? "ÉDITION LIMITÉE" : "NOUVELLE COLLECTION"}</small><h2>${escapeText(c.name)}</h2><p>${new Date(c.opens).toLocaleString("fr-FR")}</p><time data-count="${Date.parse(c.opens)}"></time><button class="plain" data-alert="${c.id}">Me prévenir à la sortie</button></article>`).join("") || "<p>Aucune prochaine sortie annoncée.</p>"}
 <a href="#catalogue" class="btn">Voir la collection</a></section>`;
  }
  function tick() {
    for (const el of $$("time[data-count]")) {
      let n = Math.max(0, Math.ceil((+el.dataset.count - Date.now()) / 1000));
      el.textContent = n
        ? Math.floor(n / 86400) +
          " j " +
          [Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60]
            .map((x) => ("0" + x).slice(-2))
            .join(" : ")
        : "Vérification de la sortie…";
      if (!n && Date.now() - last > 10000) {
        last = Date.now();
        sync();
      }
    }
  }
  setInterval(tick, 1000);
  function recent(id) {
    if (Client.local("consent") !== "agree") return "";
    try {
      let old = JSON.parse(Client.local("recent") || "[]")
        .filter((x) => x !== id && item(x))
        .slice(0, 8);
      if (id) Client.local("recent", JSON.stringify([id, ...old].slice(0, 8)));
      return old.length ? "<div data-recent>" + rail(old.map(item), "Vus récemment") + "</div>" : "";
    } catch {
      return "";
    }
  }
  function seo(a) {
    $("#structured")?.remove();
    $("#canonical")?.remove();
    if (RONDEAU_CONFIG.baseUrl) {
      try {
        let base = new URL(RONDEAU_CONFIG.baseUrl);
        if (base.protocol === "https:" && base.href.endsWith("/")) {
          const link = document.createElement("link");
          link.id = "canonical";
          link.rel = "canonical";
          link.href = new URL(
            a ? "?article=" + a.id : page.startsWith("collection-") ? "?collection=" + page.slice(11) : "",
            base,
          ).href;
          document.head.append(link);
        }
      } catch {}
    }
    const description = $("meta[name=description]");
    if (!description.dataset.default) description.dataset.default = description.content;
    description.content = a ? (a.nom + " · " + a.description).slice(0, 156) : description.dataset.default;
    if (!a) return;
    let node = document.createElement("script");
    node.type = "application/ld+json";
    node.id = "structured";
    node.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: a.nom,
      description: a.description,
      sku: a.colorId,
      color: a.couleur,
      brand: { "@type": "Brand", name: "RONDEAU" },
      offers: {
        "@type": "Offer",
        price: a.prix.toFixed(2),
        priceCurrency: "EUR",
        availability: "https://schema.org/" + (a.tailles.length ? "InStock" : "OutOfStock"),
        url: $("#canonical")?.href || location.href,
      },
    });
    document.head.append(node);
  }
  async function start() {
    const s = await Client.session();
    signed = !!s;
    fav = [];
    if (signed)
      try {
        fav = (await Client.call("likes")).likes;
      } catch {
        notify("Favoris non synchronisés. Vérifiez le compte.");
      }
  }
  async function update() {
    try {
      const pending = queue;
      await pending;
      const fresh = (await Client.call("likes")).likes;
      if (queue !== pending || (fresh.length === fav.length && fresh.every((id) => fav.includes(id))))
        return false;
      fav = fresh;
      return true;
    } catch {
      return false;
    }
  }
  function favorite(id, yes) {
    if (!signed) return;
    fav = id ? (yes ? [...fav, id] : fav.filter((x) => x !== id)) : [];
    queue = queue
      .then(() => Client.call(id ? "like" : "clear", id ? { id, yes } : {}))
      .catch(() => notify("Synchronisation des favoris impossible."));
  }
  Client.api.auth.onAuthStateChange((event, s) => {
    if (loaded && ["SIGNED_OUT", "SIGNED_IN"].includes(event) && signed !== !!s) location.reload();
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-alert]");
    if (!b) return;
    if (!signed) {
      openPanel(
        "Alertes",
        "<p>Connectez-vous puis revenez sur cette page pour activer votre alerte.</p>",
        '<a class="btn" href="compte.html">Me connecter</a>',
      );
      return;
    }
    const { alert: id, size } = b.dataset;
    openPanel(
      "Une alerte par e-mail",
      '<form class="r2" id="alertForm"><label class="inline"><input name="ok" type="checkbox" required>J’accepte de recevoir un e-mail pour ' +
        (size ? "le retour en stock de cette taille." : "cette sortie.") +
        '</label><p>Retrait possible depuis mon compte. L’envoi dépend de l’activation du service e-mail.</p><button class="solid">Activer mon alerte</button><p role="status"></p></form>',
    );
    $("#alertForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      f.inert = true;
      try {
        await Client.call("notify", { id, size, consent: f.elements.ok.checked });
        if (f.isConnected) {
          panel.close();
          notify("Alerte enregistrée.");
        }
      } catch (err) {
        f.querySelector("[role=status]").textContent = err.message;
      } finally {
        f.inert = false;
      }
    };
  });
  function guide() {
    const html = `<form class="r2" id="mesures"><label>Tour de poitrine (cm)<input type="number" step=".1" min="1" max="300" required name="chest"></label><label>Tour de taille (cm)<input type="number" step=".1" min="1" max="300" required name="waist"></label><button class="solid">Trouver ma taille</button><output role="status"></output></form>`;
    $(".panel-body").insertAdjacentHTML("afterbegin", html);
    $("#mesures").onsubmit = (e) => {
      e.preventDefault();
      let f = e.target;
      const size = (n, t) =>
        n < t[0] || n > t.at(-1)
          ? "hors guide"
          : ["XS", "S", "M", "L", "XL", "XXL"][t.slice(1).findIndex((x) => n <= x)];
      $("output", f).textContent =
        "Poitrine · " +
        size(+f.elements.chest.value, [80, 86, 92, 98, 104, 112, 120]) +
        " / Taille · " +
        size(+f.elements.waist.value, [64, 70, 76, 82, 88, 96, 104]) +
        " — estimation indicative.";
    };
  }
  return {
    start,
    update,
    catalog,
    recent,
    seo,
    upcoming,
    nextDrop: () => drops.slice().sort((a,b)=>Date.parse(a.opens)-Date.parse(b.opens))[0],
    guide,
    tick,
    shippingText,
    fuzzy,
    favorite,
    cloud: () => signed,
    likes: () => fav.slice(),
  };
})();
