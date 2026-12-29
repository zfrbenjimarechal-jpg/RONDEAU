"use strict";
// La seule source commerciale reste le catalogue V2. Les identifiants
// correspondent aux cinq motifs et aux deux encres du modèle X3.
const Immersion = (() => {
  const ids = {
    "cb6cc468-82b8-482d-8257-b15490baf392": "x3",
    "133b8da8-b9a7-4738-acc8-77b6903e555f": "np",
    "635d9504-1c5d-49dd-a539-42a241c4b8e1": "fck",
    "51f6b437-d173-4c62-9f0f-5f229014c65a": "corner",
    "98dcd11e-c177-44e5-909b-0175e3b5e73e": "bp",
  };
  const names = {
    x3: "Rondeau X3",
    np: "Not Perfection",
    fck: "FCK YOU",
    corner: "Corner Beer",
    bp: "Beer Pong",
    plain: "Uni / motifs importés",
  };
  const safe = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[x],
    );
  const hex = (v) => /^#[0-9a-f]{6}$/i.test(v);
  const defaults = {
    motion: true,
    brush: true,
    hero: null,
    models: {},
    rev: 0,
  };
  let missingUntil = 0;
  let prefs = defaults,
    controller,
    observer,
    heroIndex = 0,
    previous = "",
    swipe,
    request;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function config(id, settings = prefs) {
    const m = settings.models?.[id] || {},
      preset = Object.hasOwn(names, m.preset) ? m.preset : ids[id] || "plain";
    return {
      enabled: m.enabled ?? !!ids[id],
      preset,
      mode: m.mode || (preset === "x3" ? "ink" : "cloth"),
      color: hex(m.color) ? m.color : "#FFFFFF",
      custom: !!m.custom,
    };
  }
  function options(p, t, m = config(p.id), motion = prefs.motion) {
    const hue = hex(t.hex) ? t.hex : "#FFFFFF",
      ink =
        m.preset === "x3" && m.mode === "ink"
          ? hue
          : { corner: "#ffbe5c", np: "#ffd200", x3: "#ffd200" }[m.preset] ||
            "#0b0b0b";
    return { ...m, ink, color: m.mode === "cloth" ? hue : m.color, motion };
  }
  // Réserver les photos éditoriales et les vues de secours aux coloris
  // correspondants. Sinon, respecter le média de la variante dans la V2.
  function code(a, m = config(a.id)) {
    const key = ids[a.id];
    if (!key || m.custom || m.preset !== key) return "";
    const style = options(a, a, m);
    if (style.color.toUpperCase() !== "#FFFFFF") return "";
    if (key !== "x3") return key;
    const accent = style.ink.toUpperCase();
    if (accent === "#E2A9F1") return "x3rose";
    return accent === "#FFD200" ? "x3" : "";
  }
  function poster(a, m) {
    const key = code(a, m);
    if (key)
      return (
        '<img src="images/3d/' +
        key +
        '-dos.webp" alt="' +
        safe(a.nom) +
        ' de dos">'
      );
    if (a.photos?.length)
      return (
        '<img class="rn-photo" data-asset="' +
        safe(a.photos[0]) +
        '" src="images/wordmark.webp" alt="' +
        safe(a.nom) +
        '">'
      );
    return '<img class="rn-photo" src="images/wordmark.webp" alt="RONDEAU">';
  }
  function viewer(image, desc, hero = false) {
    return `<div class="rn-view"><div class="rn-stage" role="group" aria-label="${safe(desc)}. Flèches gauche et droite pour tourner, plus ou moins pour zoomer."><div class="rn-poster">${image}</div></div>
 ${hero ? "" : `<div class="rn-tools"><button type="button" data-spin aria-label="Mettre en pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/><path d="M7 4L20 12 7 20Z"/></svg></button><button type="button" data-flip title="Retourner le tee-shirt" aria-label="Retourner le tee-shirt">180°</button><button type="button" data-minus aria-label="Dézoomer">−</button><button type="button" data-plus aria-label="Zoomer">+</button></div>`}
 <span class="rn-status" role="status">Chargement 3D…</span></div>`;
  }
  function stop() {
    controller?.abort();
    controller = null;
    observer?.disconnect?.();
    document
      .querySelectorAll(".rn-wait")
      .forEach((el) => el.classList.remove("rn-wait"));
  }
  async function show(root, m, art) {
    if (!root) return;
    controller?.abort();
    const control = (controller = new AbortController()),
      signal = control.signal;
    function failed() {
      if (signal.aborted) return;
      control.abort();
      root.classList.remove("is-live");
      if (root.closest(".rn-volume")) root.classList.add("rn-fallback");
      root.querySelector(".rn-stage").tabIndex = -1;
      const message = root.querySelector(".rn-status");
      const img = root.querySelector(".rn-poster img"),
        stage = root.querySelector(".rn-stage");
      stage.setAttribute("aria-label", "Aperçu photo");
      message.textContent = "Vue photo · 3D indisponible";
      const base = img
        ?.getAttribute("src")
        ?.match(/^(images\/3d\/[a-z0-9]+)-dos\.webp$/)?.[1];
      if (base) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Voir le devant";
        let back = true;
        button.onclick = () => {
          back = !back;
          img.src = base + (back ? "-dos.webp" : "-devant.webp");
          img.alt = back ? "Tee-shirt vu de dos" : "Tee-shirt vu de face";
          button.textContent = back ? "Voir le devant" : "Voir le dos";
        };
        message.append(" · ", button);
      }
    }
    if (
      !("DecompressionStream" in window) ||
      (!window.WebGL2RenderingContext && !art) ||
      new URLSearchParams(location.search).has("sans3d")
    )
      return failed();
    // Le bandeau seul reprend sa rotation après le geste, sans déplacer la caméra.
    if (root.closest(".rn-hero")) {
      const stage = root.querySelector(".rn-stage");
      let fin = -Infinity;
      const reprise = () => { fin = performance.now(); };
      for (const type of ["pointerup", "pointercancel", "lostpointercapture", "keydown", "dblclick"])
        stage.addEventListener(type, reprise, { signal });
      m = { ...m, vitesseAccueil: now => Math.max(0, Math.min(1, (now - fin - 450) / 550)) };
    }
    const timeout = setTimeout(failed, 15000);
    signal.addEventListener("abort", () => clearTimeout(timeout), {
      once: true,
    });
    try {
      const extra = art ? await art() : null;
      if (signal.aborted || !root.isConnected) return;
      if (m.custom && !extra?.front && !extra?.back)
        throw Error("Motif absent");
      if (extra?.studio) {
        const { montrer } = await import("./images/scene/studio.js?accueil");
        if (!signal.aborted) await montrer(root, m, extra, signal, failed);
        return;
      }
      const module = await import("./images/scene/lecteur.js?accueil");
      if (signal.aborted) return;
      await module.play(
        root,
        { ...m, front: extra?.front, back: extra?.back },
        signal,
        failed,
      );
    } catch {
      failed();
    } finally {
      clearTimeout(timeout);
    }
  }
  async function read(admin = false) {
    const { data, error } = await db.rpc("rn_scene_index", { editing: admin });
    if (!admin && error?.code === "PGRST202")
      missingUntil = Date.now() + 300000;
    if (error || !data?.models)
      throw Error(
        error?.code === "PGRST202"
          ? "Extension SQL 3D absente."
          : "Réglages 3D indisponibles.",
      );
    return { ...defaults, ...data };
  }
  async function fetchSettings() {
    if (Date.now() < missingUntil) return prefs;
    if (request) return request;
    request = Promise.race([
      read(),
      new Promise((_, no) => setTimeout(no, 2600)),
    ])
      .catch(() => prefs)
      .finally(() => {
        request = null;
      });
    return request;
  }
  function startView(a, node) {
    const m = options(a, a);
    return show(
      node,
      { ...m, intro: !!node.closest(".rn-hero") },
      m.custom
        ? () => rpc("rn_scene_art", { pid: a.id, editing: false })
        : null,
    );
  }
  function models() {
    return ARTICLES.filter((a) => config(a.id).enabled).sort(
      (a, b) => rank(a) - rank(b),
    );
  }
  function rank(a) {
    return a.id === prefs.hero
      ? -1
      : ids[a.id] === "x3"
        ? 0
        : ids[a.id] === "np"
          ? 1
          : 2;
  }
  // En attendant la liaison au catalogue, l’identité de marque reste visible.
  // Ce visuel sans prix, identifiant ni lien ne crée jamais un article à la vente.
  function editorial() {
    return prefs.rev === 0 && Object.keys(prefs.models).length === 0;
  }
  function hero() {
    const choices = models(),
      a = choices[heroIndex % choices.length];
    const target = COLLECTIONS.find((c) => c.id === SITE.target);
    const title = SITE.title || "RONDEAU";
    const index = (n) => String(n).padStart(2, "0");
    const tags =
      choices.length > 1
        ? `<div class="rn-arrows"><button type="button" data-model="-1" aria-label="Modèle précédent">←</button><button type="button" data-model="1" aria-label="Modèle suivant">→</button></div>`
        : "";
    return `<section class="rn-hero" aria-label="Collection Rondeau">
 <h1 class="rn-word" ${title.toUpperCase() !== "RONDEAU" ? "data-custom" : ""}>${safe(title)}</h1>
 <div class="rn-meta"><span>${safe(SITE.subtitle || "Collection de tee-shirts")}</span><span>${a ? index(choices.indexOf(a) + 1) + " / " + index(choices.length) : "RONDEAU"}</span></div>
 ${a ? viewer(poster(a, config(a.id)), a.nom, true) : editorial() ? viewer('<img src="images/3d/x3-dos.webp" alt="Visuel de marque RONDEAU">', "Visuel de marque RONDEAU", true) : '<div class="rn-flat"><img src="images/wordmark.webp" alt=""></div>'}
 <div class="rn-bottom"><div class="rn-selected">${tags}${a ? `<a href="${productHash(a)}">${safe(a.nom)} <span>↗</span></a>` : ""}</div>
 <a class="rn-shop" href="#${target ? routeCollection(target) : "catalogue"}">${safe(SITE.button || "Découvrir la collection")} <span>↗</span></a></div>
 </section>`;
  }
  function heroMount() {
    const container = document.querySelector(".rn-hero");
    if (!container) return;
    const list = models(),
      a = list[heroIndex % list.length];
    if (!a) {
      if (editorial())
        show(container.querySelector(".rn-view"), {
          preset: "x3",
          ink: "#ffd200",
          color: "#ffffff",
          motion: prefs.motion,
          intro: true,
        });
      else container.classList.add("is-flat");
      return;
    }
    startView(a, container.querySelector(".rn-view"));
    container.querySelectorAll("[data-model]").forEach(
      (btn) =>
        (btn.onclick = () => {
          heroIndex =
            (heroIndex + Number(btn.dataset.model) + list.length) % list.length;
          container.outerHTML = hero();
          heroMount();
          document
            .querySelector('[data-model="' + btn.dataset.model + '"]')
            ?.focus({ preventScroll: true });
        }),
    );
  }
  function gallery(a, html) {
    if (!config(a.id).enabled) return html;
    return `<div class="rn-tabs"><button type="button" data-tab="photos" aria-pressed="true">Photos</button><button type="button" data-tab="3d" aria-pressed="false">Vue 3D</button></div><div class="rn-pics">${html}</div><div class="rn-volume" hidden></div>`;
  }
  function galleryMount(a, open = false) {
    const root = document.querySelector(".gallery"),
      volume = root?.querySelector(".rn-volume");
    if (!volume) return;
    function switchTo(active) {
      if (active && !volume.hidden && volume.querySelector(".rn-view:not(.rn-fallback)")) return;
      root
        .querySelectorAll("[data-tab]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String((b.dataset.tab === "3d") === active),
          ),
        );
      root.querySelector(".rn-pics").hidden = active;
      volume.hidden = !active;
      if (!active) {
        controller?.abort();
        volume.replaceChildren();
        return;
      }
      volume.innerHTML = viewer(poster(a, config(a.id)), a.nom);
      startView(a, volume.firstElementChild);
    }
    root
      .querySelectorAll("[data-tab]")
      .forEach((b) => (b.onclick = () => switchTo(b.dataset.tab === "3d")));
    // Préparer le lecteur au survol ou au focus, sans charger de données client.
    const tab = root.querySelector('[data-tab="3d"]');
    const prepare = () => {
      if (navigator.connection?.saveData || !volume.hidden) return;
      const module = config(a.id).custom
        ? import("./images/scene/studio.js?accueil")
        : import("./images/scene/lecteur.js?accueil");
      module.catch(() => {});
    };
    tab?.addEventListener("pointerenter", prepare, {once:true});
    tab?.addEventListener("focus", prepare, {once:true});
    if (open) switchTo(true);
  }
  function lookbook() {
    const seen = new Set(),
      looks = [];
    for (const a of models()) {
      const key = code(a);
      if (
        !key ||
        seen.has(key) ||
        config(a.id).custom ||
        config(a.id).preset !== ids[a.id]
      )
        continue;
      seen.add(key);
      looks.push(
        `<a href="${productHash(a)}"><img loading="lazy" src="images/photos/${key}-porte.webp" alt="${safe(a.nom)} porté"><span>${safe(a.nom)} ↗</span></a>`,
      );
      if (looks.length === 3) break;
    }
    return looks.length
      ? `<section class="section rn-looks"><h2>Portés</h2><div>${looks.join("")}</div></section>`
      : "";
  }
  async function transition() {
    if (
      !prefs.brush ||
      reduce() ||
      !window.requestAnimationFrame ||
      !window.Path2D
    )
      return;
    swipe?.remove();
    const c = (swipe = document.createElement("canvas"));
    try {
      const { Peinture } = await import("./images/scene/trait.js");
      if (c !== swipe || reduce()) return;
      c.className = "rn-stroke";
      c.setAttribute("aria-hidden", "true");
      document.body.append(c);
      const p = new Peinture(c);
      p.taille(innerWidth, innerHeight, 1);
      const start = performance.now();
      function frame(t) {
        const k = Math.max(0, (t - start) / 390);
        if (k >= 1 || c !== swipe || reduce()) {
          c.remove();
          return;
        }
        p.trace(
          { x: innerWidth * 0.22, y: innerHeight * 0.65, e: 0.15, angle: 0.6 },
          ["#111111"],
          Math.min(1, k * 1.5),
        );
        c.style.opacity = 0.23 * Math.sin(Math.PI * k);
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    } catch {
      c.remove();
    }
  }
  function mount(page, a, keep) {
    if (!keep && previous && previous !== page) transition();
    previous = page;
    if (page === "accueil") heroMount();
    if (page === "article" && a) galleryMount(a, keep);
    if (!prefs.motion || reduce() || !window.IntersectionObserver) return;
    observer = new IntersectionObserver(
      (list, self) =>
        list.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.remove("rn-wait");
            self?.unobserve?.(e.target);
          }
        }),
      { rootMargin: "100px" },
    );
    document
      .querySelectorAll("#contenu>.section:not(.product)")
      .forEach((el) => {
        if (el.getBoundingClientRect().top > innerHeight) {
          el.classList.add("rn-wait");
          observer.observe(el);
        }
      });
  }
  return {
    hero,
    show,
    stop,
    viewer,
    options,
    config,
    names,
    read,
    fetchSettings,
    mount,
    lookbook,
    gallery,
    galleryMount,
    code,
    apply(v) {
      if (v.hero !== prefs.hero) heroIndex = 0;
      prefs = v;
    },
  };
})();
