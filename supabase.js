const SUPABASE_URL = "https://naedhncmqkvkorjplgfh.supabase.co";

const SUPABASE_KEY = "sb_publishable_gxpVlF8vuWGRx7BD_obj2w_0X8D2AMZ";

const backOffice = document.documentElement.hasAttribute("data-admin");
// Une seule session pour tout le site : le compte de la boutique (client.js) et l'administration
// partagent la même clé. Le catalogue public, lui, reste lu de façon anonyme.
const SESSION_KEY = "rondeau-client-2";
// L'ancienne session, propre à l'administration, est reprise une fois puis retirée.
try {
  const ancienne = localStorage.getItem("rondeau-admin-v13");
  if (ancienne && !localStorage.getItem(SESSION_KEY)) localStorage.setItem(SESSION_KEY, ancienne);
  localStorage.removeItem("rondeau-admin-v13");
} catch {}
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: backOffice,
    autoRefreshToken: backOffice,
    detectSessionInUrl: false,
    storageKey: backOffice ? SESSION_KEY : "rondeau-public-v13",
  },
});
async function rpc(name, args = {}) {
  const { data, error } = await db.rpc(name, args);
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883")
      throw Error("La migration V2.0 est nécessaire. Consultez LIRE-MOI.txt.");
    if (error.code === "23505") throw Error("Ce nom, cette taille ou ce code existe déjà.");
    if (error.code === "23514") throw Error("Vérifiez les valeurs, le format et les dates.");
    if (error.code === "42501") throw Error("Accès refusé. Vérifiez vos droits et reconnectez-vous.");
    if (!error.code || /failed to fetch/i.test(error.message))
      throw Error("Connexion à Supabase impossible. Vérifiez le réseau puis réessayez.");
    throw error;
  }
  return data;
}
// Téléchargements privés. Le chemin en base ne permet pas de contourner les règles Storage.
const medias = (() => {
  const cache = new Map();
  function clear() {
    for (const v of cache.values()) v.then((url) => URL.revokeObjectURL(url)).catch(() => {});
    cache.clear();
  }
  function get(path) {
    if (!cache.has(path)) {
      const task = db.storage
        .from("products")
        .download(path)
        .then(({ data, error }) => {
          if (error || !data) throw Error("Photo indisponible");
          return URL.createObjectURL(data);
        })
        .catch((e) => {
          cache.delete(path);
          throw e;
        });
      cache.set(path, task);
    }
    return cache.get(path);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target: img, isIntersecting } of entries)
        if (isIntersecting) {
          observer.unobserve(img);
          const path = img.dataset.asset;
          if (!path) continue;
          get(path)
            .then((url) => {
              if (img.dataset.asset === path && img.isConnected) img.src = url;
            })
            .catch(() => {
              if (img.dataset.asset === path) img.title = "Photo indisponible. Vérifiez le stockage.";
            });
        }
    },
    { rootMargin: "250px" },
  );
  function track(node) {
    if (node.nodeType !== 1) return;
    if (node.matches("img[data-asset]")) observer.observe(node);
    node.querySelectorAll("img[data-asset]").forEach((img) => observer.observe(img));
  }
  new MutationObserver((list) => {
    for (const change of list) {
      if (change.type === "attributes") track(change.target);
      else change.addedNodes.forEach(track);
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-asset"],
  });
  return { clear, get };
})();
