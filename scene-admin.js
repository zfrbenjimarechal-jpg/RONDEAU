"use strict";
const SceneAdmin = (() => {
  let pending;
  function preparer(info, uid) {
    pending = { info, uid };
  }
  // relie la création en attente à une fiche précise, même si son nom a changé
  function renommer(pid) {
    if (pending) pending.pid = pid;
  }
  function vider() {
    pending = null;
  }
  const shell = () =>
    heading(
      "Vitrine 3D",
      "Choisissez une pièce et personnalisez sa présentation.",
    ) + '<section id="rn-editor" aria-live="polite">Chargement…</section>';
  async function encode(f) {
    validateFile(f);
    const image = await createImageBitmap(f);
    try {
      if (
        !image.width ||
        !image.height ||
        image.width * image.height > 32000000
      )
        throw Error("Image trop grande. Réduisez-la à moins de 32 mégapixels.");
      const c = document.createElement("canvas");
      for (let n of [1200, 880, 640, 480]) {
        const r = Math.min(1, n / Math.max(image.width, image.height));
        c.width = Math.max(1, Math.round(image.width * r));
        c.height = Math.max(1, Math.round(image.height * r));
        c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/webp", 0.94);
        if (url.startsWith("data:image/webp;base64,") && url.length <= 560000)
          return url;
      }
      throw Error("Motif trop lourd ou WebP indisponible.");
    } finally {
      image.close();
    }
  }
  /** Écrit la 3D d'une fiche existante. Même contrôle de version pour la Vitrine 3D et l'Atelier. */
  async function transmettre(payload, secours, rev, vivant = () => true) {
    const envoyer = () =>
      db.rpc(payload.studio ? "rn_atelier_save" : "rn_scene_save", { payload, expected: rev });
    let { data, error } = await envoyer(),
      simplifie = false;
    // Migration 07 absente : version simplifiée, seulement avec l'accord explicite de l'administrateur.
    if (vivant() && error?.code === "23514" && payload.studio && secours) {
      if (
        !(await ask(
          "Enregistrer une version simplifiée ?",
          "La migration 07 n’est pas installée. Les manches imprimées, les matières et les techniques multiples ne seront pas reprises en vitrine.",
          "Version simplifiée",
        )) ||
        !vivant()
      )
        throw Error("Aucun réglage enregistré. Installez la migration 07 pour garder toute la création.");
      Object.assign(payload, secours);
      ({ data, error } = await envoyer());
      simplifie = true;
    }
    if (error || !Number.isInteger(data))
      throw Error(
        error?.code === "PGRST202" && payload.studio
          ? "L’extension de transfert Atelier 04 est absente. Aucun réglage enregistré."
          : error?.code === "40001"
            ? "Réglages modifiés par votre associé. Rechargez avant de recommencer."
            : "Enregistrement impossible. Vérifiez vos droits et la connexion.",
      );
    return { rev: data, simplifie };
  }
  async function mount() {
    const root = $("#rn-editor"),
      owner = user.id;
    const live = () => root.isConnected && user?.id === owner;
    if (!items.length) {
      root.innerHTML =
        '<a href="#produits">Créez d’abord une fiche produit →</a>';
      return;
    }
    let settings,
      online = true,
      unsaved = false,
      seq = 0;
    try {
      settings = await Immersion.read(true);
    } catch {
      online = false;
      settings = { models: {}, motion: true, brush: true, hero: null };
    }
    if (!live()) return;
    const variants = (p) =>
      p.colors?.length
        ? p.colors
        : [
            {
              id: p.id,
              name: p.color || "Standard",
              hex: "#ffffff",
              main: true,
              images: p.images || [],
            },
          ];
    // la fiche créée depuis l'Atelier porte le même nom : elle est proposée d'emblée
    const initial =
      (pending?.uid === owner &&
        (items.find((a) => a.id === pending.pid) ||
          items.find((a) => a.name.trim() === pending.info.name.trim()))) ||
      items.find((a) => a.id === settings.hero) ||
      items.find((a) => Immersion.config(a.id, settings).preset === "x3") ||
      items[0];
    const choices = (id) =>
      items
        .map((a) => opt(a.id, a.name + (a.active ? "" : " · brouillon"), id))
        .join("");
    root.innerHTML = `${online ? "" : '<p class="box pad">Aperçu local uniquement. Réglages partagés indisponibles. Vérifiez la connexion et l’extension 3D.</p>'}
  <div class="rn-grid"><div class="box pad stack"><label>Article à régler<select id="rn-id">${choices(initial.id)}</select></label>
  ${pending?.uid === owner ? `<div class="stack pad box"><strong>Depuis l’Atelier · ${esc(pending.info.name)}</strong><small>Choisissez la fiche ci-dessus, puis appliquez le volume avant d’enregistrer.</small><button type="button" id="rn-apply">Appliquer à cette fiche</button></div>` : ""}
  <div id="rn-sel" class="stack"></div></div><div class="stack rn-sticky"><div id="rn-preview"></div>
  <div class="box pad stack"><h2>Accueil et animations</h2>
  <label>Pièce en vedette<select id="rn-home">${opt("", "Automatique", settings.hero)}${choices(settings.hero)}</select></label>
  <small>La vitrine affiche uniquement les articles visibles dont la 3D est activée.</small>
  ${check("spin", "Rotation automatique et entrées animées", settings.motion)}
  ${check("stroke", "Transition au pinceau", settings.brush)}
  <button type="button" class="primary" id="rn-save" disabled>Enregistrer les réglages</button>
  <small role="status" id="rn-state"></small></div></div></div>`;
    const q = (s) => root.querySelector(s),
      slot = q("#rn-sel"),
      save = q("#rn-save"),
      picker = q("#rn-id"),
      home = q("#rn-home");
    let chosen = initial,
      art = {},
      projet = null,
      secours = null;
    const mark = () => {
      unsaved = true;
      q("#rn-state").textContent = online
        ? "Modifications à enregistrer"
        : "Prévisualisation uniquement";
    };
    const values = () => ({
      enabled: q("[name=enable]").checked,
      preset: q("#rn-print").value,
      mode: q("#rn-mode").value,
      color: q("#rn-color").value,
      custom: !!(art.front || art.back),
    });
    function preview() {
      if (!live() || !q("#rn-print")) return;
      const info = q("#rn-source");
      if (info)
        info.textContent = art.studio
          ? "Création Atelier · " + art.studio.model + " · " + art.studio.effect +
            (secours ? " · avec manches ou finitions avancées" : "")
          : "";
      const m = values(),
        tone =
          variants(chosen).find((c) => c.id === q("#rn-tone").value) ||
          variants(chosen)[0];
      const photo = tone.images?.[0]
        ? img(tone.images[0], "rn-photo", "Photo de la variante")
        : '<img class="rn-photo" src="images/wordmark.webp" alt="RONDEAU">';
      q("#rn-preview").innerHTML = Immersion.viewer(photo, chosen.name);
      q("#rn-color").disabled = m.mode === "cloth";
      q("#rn-hex").disabled = m.mode === "cloth";
      q("#rn-mode option[value=ink]").disabled = m.preset !== "x3";
      Immersion.show(
        q(".rn-view"),
        Immersion.options(chosen, tone, m, q("[name=spin]").checked),
        () => art,
      );
      for (const key of ["front", "back"]) {
        q("#rn-" + key).hidden = !art[key];
        if (art[key]) q("#rn-" + key).src = art[key];
        else q("#rn-" + key).removeAttribute("src");
        q('[data-clear="' + key + '"]').hidden = !art[key];
      }
    }
    async function load(p) {
      const token = ++seq;
      chosen = p;
      projet = null;
      Immersion.stop();
      save.disabled = true;
      q("#rn-preview").replaceChildren();
      slot.textContent = "Chargement…";
      unsaved = false;
      const m = Immersion.config(p.id, settings);
      try {
        const motifs = m.custom
          ? await rpc("rn_scene_art", { pid: p.id, editing: true })
          : {};
        if (!live() || token !== seq) return;
        if (m.custom && !motifs?.front && !motifs?.back) throw Error();
        art = {
          front: motifs.front || null,
          back: motifs.back || null,
          studio: motifs.studio || null,
        };
        secours = null;
      } catch {
        if (live() && token === seq)
          slot.textContent =
            "Lecture des motifs impossible. Rechargez la page.";
        return;
      }
      slot.innerHTML = `${check("enable", "Activer la 3D sur cette fiche", m.enabled)}
   <label>Variante à prévisualiser<select id="rn-tone">${variants(p)
     .map((t) =>
       opt(t.id, t.name + " · " + t.hex, variants(p).find((c) => c.main)?.id),
     )
     .join("")}</select></label>
   <strong id="rn-source"></strong>
   <button type="button" id="rn-atelier">Modifier dans l’Atelier</button>
   <label>Imprimé<select id="rn-print">${Object.entries(Immersion.names)
     .map(([v, n]) => opt(v, n, m.preset))
     .join("")}</select></label>
   <label>Couleurs<select id="rn-mode">${opt("cloth", "Tissu selon la variante", m.mode) + opt("fixed", "Tissu de couleur fixe", m.mode) + opt("ink", "Encre X3 selon la variante", m.mode)}</select></label>
   <div class="studio-row"><label>Tissu<input id="rn-color" type="color" value="${m.color}"></label>
   <label>Code HEX<input id="rn-hex" maxlength="7" pattern="#?[a-fA-F0-9]{6}" value="${m.color}" required></label></div>
   <h2>Motifs personnalisés</h2><small>PNG transparent conseillé, JPG ou WebP, 5 Mo maximum. Chaque import remplace l’imprimé de cette face pour tous les coloris. Les photos produit restent inchangées.</small>
   ${[
     ["front", "Devant"],
     ["back", "Dos"],
   ]
     .map(
       ([key, l]) =>
         `<label>${l}<input type="file" accept="image/png,image/webp,image/jpeg" data-art="${key}"></label><div class="studio-row"><img hidden class="rn-sample" id="rn-${key}" alt="${l}"><button type="button" data-clear="${key}" hidden>Retirer le motif</button></div>`,
     )
     .join("")}`;
      q("#rn-state").textContent = "";
      save.disabled = !online;
      preview();
    }
    if (q("#rn-apply"))
      q("#rn-apply").onclick = () => {
        if (!live() || !q("#rn-print") || pending?.uid !== owner) return;
        const v = pending.info;
        projet = v.doc;
        art = { front: v.front, back: v.back, studio: v.studio };
        secours = v.secours || null;
        q("[name=enable]").checked = true;
        q("#rn-print").value = "plain";
        q("#rn-mode").value = "fixed";
        q("#rn-hex").value = q("#rn-color").value = v.color;
        mark();
        preview();
      };
    async function modifier() {
      if (
        unsaved &&
        !(await ask("Ouvrir l’Atelier ?", "Les réglages non enregistrés seront perdus.", "Ouvrir"))
      )
        return;
      if (live()) Atelier.ouvrirArticle(chosen.id);
    }
    picker.onchange = async () => {
      const p = items.find((a) => a.id === picker.value);
      if (
        unsaved &&
        !(await ask(
          "Changer de produit ?",
          "Les réglages non enregistrés seront perdus.",
          "Changer",
        ))
      ) {
        picker.value = chosen.id;
        return;
      }
      if (!live()) return;
      home.value = settings.hero || "";
      q("[name=spin]").checked = settings.motion;
      q("[name=stroke]").checked = settings.brush;
      load(p);
    };
    root.onchange = async (e) => {
      const t = e.target,
        key = t.dataset.art;
      if (t === picker || !q("#rn-print")) return;
      if (key) {
        const f = t.files[0];
        if (!f) return;
        root.inert = true;
        try {
          const result = await encode(f);
          if (!live()) return;
          art[key] = result;
        } catch (err) {
          toast(err.message, true);
          return;
        } finally {
          t.value = "";
          root.inert = false;
        }
      }
      if (t.id === "rn-hex") {
        if (!t.reportValidity()) return;
        q("#rn-color").value = "#" + t.value.replace(/^#/, "");
      }
      if (t.id === "rn-color") q("#rn-hex").value = t.value;
      if (t.id === "rn-print" && t.value !== "plain" && art.studio) {
        if (
          !(await ask(
            "Revenir au préréglage ?",
            "La coupe et les deux motifs Atelier seront remplacés dans cet aperçu.",
            "Continuer",
          ))
        ) {
          t.value = "plain";
          return;
        }
        art = { front: null, back: null, studio: null };
      }
      if (
        t.id === "rn-print" &&
        t.value !== "x3" &&
        q("#rn-mode").value === "ink"
      )
        q("#rn-mode").value = "cloth";
      if (t.id !== "rn-tone") mark();
      preview();
    };
    slot.onclick = (e) => {
      if (e.target.id === "rn-atelier") return modifier();
      const key = e.target.dataset.clear;
      if (key) {
        art[key] = null;
        mark();
        preview();
      }
    };
    save.onclick = async () => {
      if (!online || busy || !live() || !q("#rn-hex").reportValidity()) return;
      const m = values(),
        hero = home.value || null;
      if (
        hero &&
        !(hero === chosen.id ? m : Immersion.config(hero, settings)).enabled
      )
        return toast(
          "Activez la 3D de la vedette ou choisissez Automatique.",
          true,
        );
      if (art.studio && !art.front && !art.back)
        return toast(
          "Conservez au moins une face Atelier ou choisissez un autre imprimé.",
          true,
        );
      if (
        !document.body.hasAttribute("data-essai") &&
        art.studio &&
        chosen.active &&
        !(await ask(
          "Enregistrer cette pièce en ligne ?",
          "La vue 3D de " + chosen.name + " sera modifiée pour les clients.",
          "Enregistrer",
        ))
      )
        return;
      if (!live()) return;
      const payload = {
        ...m,
        ...art,
        pid: chosen.id,
        hero,
        motion: q("[name=spin]").checked,
        brush: q("[name=stroke]").checked,
      };
      root.inert = true;
      busy = true;
      try {
        const { rev: data, simplifie } = await transmettre(payload, secours, settings.rev, live);
        if (!live()) return;
        if (simplifie) {
          Object.assign(art, secours);
          preview();
        }
        settings.models[chosen.id] = m;
        Object.assign(settings, {
          hero,
          rev: data,
          motion: payload.motion,
          brush: payload.brush,
        });
        unsaved = false;
        q("#rn-state").textContent = "Réglages enregistrés.";
        toast("Vitrine 3D enregistrée.");
        if (projet)
          await Atelier.archiver(projet, chosen).catch((e) => toast("Vitrine enregistrée, mais pas le projet Atelier : " + e.message, true));
      } catch (err) {
        if (live()) toast(err.message, true);
      } finally {
        busy = false;
        root.inert = false;
      }
    };
    await load(initial);
  }
  return { shell, mount, transmettre, preparer, renommer, vider };
})();
