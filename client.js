"use strict";
const Client = (() => {
  const api = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      storageKey: "rondeau-client-2",
      detectSessionInUrl: document.body.hasAttribute("data-account"),
      persistSession: true,
    },
  });
  async function call(op = "read", payload = {}) {
    const { data, error } = await api.rpc("r2_account", { op, payload });
    if (error)
      throw Error(
        error.code === "P0001"
          ? error.message
          : "Impossible de mettre le compte à jour. Vérifiez la session et les champs.",
      );
    return data;
  }
  async function session() {
    let {
      data: { session },
    } = await api.auth.getSession();
    return session;
  }
  const local = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem("rn2." + k);
      if (v === null) localStorage.removeItem("rn2." + k);
      else localStorage.setItem("rn2." + k, v);
    } catch {
      return null;
    }
  };
  function consent() {
    if (document.getElementById("consent")) return;
    const el = document.createElement("section");
    el.id = "consent";
    el.className = "r2";
    el.setAttribute("aria-label", "Confidentialité");
    el.innerHTML =
      '<strong>Vos choix de confidentialité</strong><p>Le panier, les favoris et la session utilisent ce navigateur. Autorisez-vous l’historique des articles sur cet appareil et, si activé, le comptage agrégé des pages vues ?</p><div class="rrow"><button id="decline">Refuser</button><button id="agree">Accepter</button></div><a href="informations.html#confidentialite">Détails</a>';
    document.body.append(el);
    el.onclick = (e) => {
      if (!["decline", "agree"].includes(e.target.id)) return;
      local("consent", e.target.id);
      if (e.target.id === "decline") {
        local("recent", null);
        document.querySelector("[data-recent]")?.remove();
      }
      el.remove();
    };
  }
  function count() {
    if (local("consent") === "agree" && RONDEAU_CONFIG.analytics)
      db.rpc("r2_view").then(
        () => {},
        () => {},
      );
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-consent]")) consent();
  });
  if (!local("consent")) consent();
  return { api, call, session, local, count };
})();
