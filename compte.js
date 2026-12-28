"use strict";
(() => {
  const $ = (q) => document.querySelector(q),
    out = $("#space"),
    msg = $("#msg"),
    esc = (s) =>
      String(s ?? "").replace(
        /[<>"'&]/g,
        (k) => ({ "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "&": "&amp;" })[k],
      );
  const eur = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
  const api = Client.api,
    auth = api.auth,
    params = new URLSearchParams(location.search),
    checkout = params.has("panier"),
    returnURL = new URL("compte.html", location.href);
  let ready = false;
  let recovery = params.has("reset") || location.hash.includes("type=recovery"),
    me,
    gestion = false,
    zones = [],
    req,
    attempt,
    quote,
    addr,
    editing,
    working = false,
    refreshTimer,
    generation = 0;
  const say = (m) => {
    msg.textContent = m;
    msg.scrollIntoView({ block: "nearest" });
  };
  const field = (n, l, val = "", extra = "", t = "text") =>
    `<label>${l}<input name="${n}" type="${t}" value="${esc(val)}" ${extra}></label>`;
  const btn = (a, t, id = "") =>
    `<button type="button" class="plain" data-cmd="${a}" data-id="${id}">${t}</button>`;
  const form = (op, html, title) =>
    `<form data-mode="${op}" method="post">${html}<button class="solid">${title}</button></form>`;
  function authPage(mode = "login") {
    const pwd = field(
      "password",
      "Mot de passe",
      "",
      'required minlength="8" autocomplete="' + (mode === "login" ? "current" : "new") + '-password"',
      "password",
    );
    out.innerHTML = `<section class="rnbox login"><h1>${{ login: "Mon compte", register: "Créer un compte", lost: "Mot de passe oublié", reset: "Nouveau mot de passe" }[mode]}</h1>
 ${form(mode, (mode === "reset" ? "" : field("email", "E-mail", "", 'required autocomplete="email"', "email")) + (mode === "lost" ? "" : pwd), { register: "Créer mon compte", lost: "Envoyer un lien", login: "Se connecter", reset: "Enregistrer" }[mode])}
 <div class="rrow">${mode === "login" ? btn("register", "Créer un compte") + btn("lost", "Mot de passe oublié ?") : btn("login", "Connexion")}</div></section>`;
  }
  const select = (key, label, rows) =>
    `<label>${label}<select name="${key}" required><option value="">Choisir</option>${rows.map(([id, text]) => `<option value="${id}">${esc(text)}</option>`).join("")}</select></label>`;
  function delivery() {
    const a = editing || {};
    return `<section class="rnbox" id="adresses"><h2>Mes adresses</h2>${me.addresses.map((x) => `<div>${esc(Commerce.address(x))} ${btn("edit", "Modifier", x.id) + btn("remove", "Retirer", x.id)}</div>`).join("")}
 <details ${editing || !me.addresses.length ? "open" : ""}><summary>${editing ? "Modifier une adresse" : "Ajouter une adresse"}</summary>
 ${form("address", field("recipient", "Nom du destinataire", a.recipient, 'required maxlength=140 autocomplete="shipping name"') + field("street", "Adresse et complément", a.street, 'required maxlength=250 autocomplete="shipping street-address"') + field("postal", "Code postal", a.postal, 'required maxlength=20 autocomplete="shipping postal-code"') + field("city", "Ville", a.city, 'required maxlength=120 autocomplete="shipping address-level2"') + field("country", "Pays · code à deux lettres", a.country, 'required pattern="[a-zA-Z]{2}" maxlength=2 placeholder="FR" autocomplete="shipping country"'), "Enregistrer")}</details></section>`;
  }
  function paymentBox() {
    if (!checkout) return "";
    return `<section class="rnbox"><h2>Livraison · test</h2><p>Aucun débit réel. Utilisez des données de test.</p>
 ${
   !me.addresses.length
     ? '<a href="#adresses">Enregistrer une adresse ↓</a>'
     : !zones.length
       ? "<p>Aucune zone de livraison configurée.</p>"
       : form(
           "quote",
           select(
             "address",
             "Adresse",
             me.addresses.map((x) => [x.id, Commerce.address(x)]),
           ) +
             select(
               "zone",
               "Mode",
               zones.map((z) => [
                 z.id,
                 [
                   z.name,
                   z.countries.join(", "),
                   eur(z.fee / 100),
                   z.free_from != null ? "offerte dès " + eur(z.free_from / 100) : "",
                   z.eta,
                 ]
                   .filter(Boolean)
                   .join(" · "),
               ]),
             ) +
             field("code", "Code promotionnel", params.get("code"), "maxlength=32"),
           "Calculer le total",
         )
 }
 <div id="quote"></div></section>`;
  }
  function draw() {
    const p = me.profile;
    out.innerHTML = `<div class="rrow title"><h1>Mon compte</h1><div class="rrow">${gestion ? '<a class="gestion" href="admin.html">Accéder à la gestion</a>' : ""}${btn("logout", "Déconnexion")}</div></div><p>${esc(p.email)} · <a href="index.html#favoris">Mes favoris ↗</a></p>
 <div class="account-grid"><div>${paymentBox() + delivery()}
 <section class="rnbox"><h2>Profil</h2>${form("profile", field("name", "Prénom et nom", p.full_name, "maxlength=140") + `<label class="inline"><input name="marketing" type="checkbox" ${p.marketing ? "checked" : ""}>Je souhaite recevoir les actualités par e-mail.</label>`, "Mettre à jour")}
 ${p.erase_at ? "<p>Demande de suppression enregistrée.</p>" : btn("erase", "Demander la suppression du compte")}</section>
 <section class="rnbox"><h2>Mes alertes</h2>${me.alerts.map((x) => `<p>${esc(x.label)} ${btn("unsubscribe", "Annuler", x.id)}</p>`).join("") || "Aucune alerte en cours."}</section></div>
 <div><section class="rnbox"><h2>Mes commandes</h2>${btn("reload", "Actualiser")}
 ${
   me.orders
     .map(
       (
         o,
       ) => `<details ${o.id === params.get("retour") ? "open" : ""}><summary>${esc(o.reference)} · ${Commerce.label(o.status)} · ${eur(o.total_cents / 100)}</summary>
 ${Commerce.order(o, esc, eur)}${o.status === "pending" && RONDEAU_CONFIG.checkoutTest ? btn("resume", "Reprendre le paiement test", o.id) + btn("cancel", "Annuler la commande en attente", o.id) : ""}</details>`,
     )
     .join("") || "<p>Pas encore de commande.</p>"
 }</section></div></div>`;
  }
  /** Seule la réponse du serveur compte. Le bouton n'ouvre aucun droit : l'administration revérifie tout. */
  async function droits() {
    try {
      const { data, error } = await api.rpc("is_admin");
      return !error && data === true;
    } catch {
      return false;
    }
  }
  async function load() {
    let g = ++generation;
    if (!ready) {
      try {
        ready = (await rpc("rn_catalogue")).version === 20;
      } catch {
        ready = false;
      }
      if (!ready) {
        out.textContent = "Espace client indisponible. Connectez la base de test V2 avant toute inscription.";
        return;
      }
    }
    if (!(await Client.session())) {
      me = null;
      gestion = false;
      authPage();
      return;
    }
    if (recovery) {
      authPage("reset");
      return;
    }
    const [data, admin] = await Promise.all([Client.call(), droits()]);
    if (checkout) zones = (await rpc("rn_catalogue")).zones || [];
    if (g !== generation) return;
    me = data;
    gestion = admin;
    draw();
    let o = me.orders.find((x) => x.id === params.get("retour"));
    if (o) {
      if (o.status === "pending") {
        say(
          params.has("interrompu")
            ? "Paiement interrompu. Reprenez la session ou annulez la commande ci-dessous."
            : "Confirmation en attente. Revenez actualiser le suivi.",
        );
        clearTimeout(refreshTimer);
        if (!params.has("interrompu"))
          refreshTimer = setTimeout(() => {
            if (!working && !document.querySelector("input:focus") && !document.hidden) safe(load);
          }, 12000);
      } else if (o.paid_at) {
        try {
          if (
            JSON.stringify(o.snapshot.lines.map((l) => [l.id, l.colorId, l.size, l.qty])) ===
            JSON.stringify(cart().map((l) => [l.id, l.colorId, l.size, l.qty]))
          )
            localStorage.removeItem("rondeau.v1.panier");
        } catch {}
        say("Paiement test confirmé par le serveur. " + Commerce.label(o.status));
      }
    }
  }
  function cart() {
    return JSON.parse(localStorage.getItem("rondeau.v1.panier") || "[]");
  }
  async function pay(body) {
    if (!RONDEAU_CONFIG.checkoutTest) throw Error("Le paiement test est désactivé.");
    const { data, error } = await api.functions.invoke("checkout", { body });
    if (error) {
      let e = await error.context?.json?.().catch(() => null);
      throw Error(e?.error || "Paiement test indisponible. Vérifiez les commandes en attente.");
    }
    if (data?.cancelled) {
      say("Session expirée. Actualisez le suivi.");
      return load();
    }
    const url = new URL(data.url);
    if (url.origin !== "https://checkout.stripe.com") throw Error("Redirection refusée.");
    location.assign(url.href);
  }
  async function handle(k, x, id) {
    const email = x.email?.trim(),
      password = x.password;
    if (k === "loginForm" || k === "registerForm" || k === "lostForm" || k === "resetForm") {
      let r;
      if (k === "loginForm") r = await auth.signInWithPassword({ email, password });
      if (k === "registerForm")
        r = await auth.signUp({ email, password, options: { emailRedirectTo: returnURL.href } });
      if (k === "lostForm")
        r = await auth.resetPasswordForEmail(email, { redirectTo: returnURL.href + "?reset=1" });
      if (k === "resetForm") r = await auth.updateUser({ password });
      if (r.error)
        throw Error("Échec. Vérifiez vos identifiants, la validité du lien ou les règles de mot de passe.");
      if (k === "lostForm" || (k === "registerForm" && !r.data.session)) {
        authPage();
        say("Si la demande est recevable, consultez vos e-mails.");
        return;
      }
      if (k === "resetForm") {
        location.replace(returnURL.href);
        return;
      }
      await load();
      return;
    }
    if (["login", "register", "lost"].includes(k)) {
      recovery = false;
      authPage(k);
      return;
    }
    if (k === "logout") {
      const { error } = await auth.signOut({ scope: "local" });
      if (error) throw error;
      location.replace(returnURL.href);
      return;
    }
    if (k === "edit") {
      editing = me.addresses.find((a) => a.id === id);
      draw();
      $("#adresses").scrollIntoView();
      return;
    }
    if (k === "reload") return load();
    if (k === "resume" || k === "cancel") {
      if (k === "cancel" && !confirm("Fermer la session de paiement et libérer les articles ?")) return;
      return pay({ action: k, id });
    }
    if (k === "quote") {
      req = { ...x, lines: cart() };
      attempt = crypto.randomUUID();
      const { data, error } = await api.rpc("r2_quote", { payload: req });
      if (error)
        throw Error(error.code === "P0001" ? error.message : "Calcul impossible. Vérifiez le panier.");
      quote = data;
      let { id: ignore, ...copy } = me.addresses.find((a) => a.id === x.address);
      addr = copy;
      $("#quote").innerHTML =
        `<div class="rnbox"><strong>${esc(Commerce.address(addr))}</strong>${data.lines.map((l) => `<p>${esc(l.name)} · ${esc(l.color)} · ${esc(l.size)} × ${l.qty} — ${eur((l.unit * l.qty) / 100)}</p>`).join("")}
  <p>Remise − ${eur(data.saving / 100)} · Livraison ${eur(data.fee / 100)} · ${esc(data.eta)}</p><h3>Total ${eur(data.total / 100)}</h3>${RONDEAU_CONFIG.checkoutTest ? btn("pay", "Payer avec Stripe · TEST") : "Paiement test désactivé."}</div>`;
      return;
    }
    if (k === "pay" && JSON.stringify(cart()) !== JSON.stringify(req.lines))
      throw Error("Le panier a changé. Recalculez le total.");
    if (k === "pay") return pay({ action: "reserve", request: req, quote, address: addr, attempt });
    if (k === "profile") x.marketing = !!x.marketing;
    if (k === "address" && editing) x.id = editing.id;
    if (k === "remove" || k === "unsubscribe") x.id = id;
    if (k === "erase" && !confirm("Envoyer une demande de suppression à l’équipe et retirer vos alertes ?"))
      return;
    me = await Client.call(k, x);
    editing = null;
    draw();
    say("Enregistré.");
  }
  async function safe(fn) {
    if (working) return;
    working = true;
    out.inert = true;
    msg.textContent = "";
    try {
      await fn();
    } catch (err) {
      say(err.message || "Action impossible.");
      if (!me && !out.querySelector("form")) authPage();
    } finally {
      working = false;
      out.inert = false;
    }
  }
  out.onclick = (e) => {
    const b = e.target.closest("[data-cmd]");
    if (b) safe(() => handle(b.dataset.cmd, {}, b.dataset.id));
  };
  out.onsubmit = (e) => {
    e.preventDefault();
    let k = e.target.dataset.mode;
    safe(() =>
      handle(
        ["login", "register", "reset", "lost"].includes(k) ? k + "Form" : k,
        Object.fromEntries(new FormData(e.target)),
      ),
    );
  };
  out.oninput = (e) => {
    if (e.target.closest("[data-mode=quote]")) $("#quote").replaceChildren();
  };
  auth.onAuthStateChange((event, s) => {
    // Un autre compte vient d'être ouvert dans un autre onglet, boutique ou administration.
    if (me && s && s.user.email !== me.profile.email) return location.reload();
    if (event === "SIGNED_OUT") {
      generation++;
      me = null;
      gestion = false;
      clearTimeout(refreshTimer);
      authPage();
    }
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  safe(load);
})();
