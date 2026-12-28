"use strict";
// Atelier RONDEAU · création 2D et 3D sur un même volume.
// Repère de marquage : plan de 900 × 1200 unités par face, 10 unités = 1 cm.
const Atelier = (() => {
  const models = {
    "T-shirt":
      "M350 205 Q450 245 550 205 L689 257 Q735 278 847 453 L695 533 L650 457 L660 975 Q450 1003 240 975 L250 457 L205 533 L53 453 Q165 278 211 257Z",
    "T-shirt oversize":
      "M338 195 Q450 242 562 195 L730 258 L872 518 L705 599 L681 548 L700 1000 Q450 1026 200 1000 L219 548 L195 599 L28 518 L170 258Z",
    Sweat:
      "M350 189 Q450 225 550 189 L672 236 Q726 266 745 385 L847 906 L726 938 L653 550 L666 1010 Q450 1030 234 1010 L247 550 L174 938 L53 906 L155 385 Q174 266 228 236Z",
    Hoodie:
      "M338 255 L562 255 L689 300 Q720 310 743 437 L844 959 L723 985 L658 602 L670 1050 Q450 1070 230 1050 L242 602 L177 985 L56 959 L157 437 Q180 310 211 300Z",
    Jogging:
      "M235 121 Q450 99 665 121 Q708 477 656 1077 L488 1077 L450 486 L412 1077 L244 1077 Q192 477 235 121Z",
    Short: "M218 305 Q450 273 682 305 L749 848 L479 880 L450 635 L421 880 L151 848Z",
  };
  const fonts = ["Inter", "Bebas", "Georgia", "monospace"],
    hex = /^#[0-9A-Fa-f]{6}$/;
  const FACES = { front: "Devant", back: "Dos", left: "Manche gauche", right: "Manche droite" };
  const TISSUS = { jersey: "Jersey", molleton: "Molleton", gratte: "Molleton gratté", pique: "Piqué", cotele: "Velours côtelé", serge: "Sergé", technique: "Tissu technique" };
  const TECHNIQUES = { impression: "Impression", broderie: "Broderie", flocage: "Flocage", gonflant: "Encre gonflante", vinyle: "Vinyle brillant" };
  const LUMIERES = { doux: "Studio doux", face: "Face", gauche: "Gauche", droite: "Droite", plongeante: "Plongeante", dramatique: "Contrastée", contre: "Contre-jour" };
  // Les canaux de la carte technique, lus par le rendu du tissu.
  const CANAL = { impression: "#000000", broderie: "#ff0000", flocage: "#00ff00", gonflant: "#0000ff", vinyle: "#ffff00" };
  const shades = ["T-shirt", "T-shirt oversize", "Sweat", "Hoodie"];
  const manches = () => shades.includes(d.model);
  // Points hauts réels des patrons : épaule contre l'encolure, ou couture de ceinture.
  const haut = () => (side === "left" || side === "right" ? 200 : { Sweat: 215, Hoodie: 215, Jogging: 160, Short: 357 }[d.model] || 206);
  const blank = () => ({ model: "T-shirt", color: "#1B1B1C", colorName: "", name: "", notes: "", front: [], back: [] });
  let d = blank(), ref = {}, side = "front", index = -1, changed = false, stack = [], future = [], epoch = 0;
  let mode3d = false, plein = false, grille = true, fondTransparent = false, taille = "2400", vue = "vue";
  let run, task, studio, renderNumber = 0, refresh3d = 0, dernier, poseVoulue, envoye = {}, geste = null, survole = null, saisie = null;
  let bitmaps = new Map(), traites = new Map(), attendu = null, fichePrete = null;
  // Sans décodage d'image ou sans moteur, la maquette dessinée d'origine prend le relais.
  let classique = typeof Image.prototype.decode !== "function";
  const root = () => $("#atelier"), calques = (f = side) => d[f] || [], active = () => calques()[index];
  const cmd = (k, l, cl = "", extra = "") => `<button type="button" class="${cl}" data-tool="${k}" ${extra}>${l}</button>`;
  const control = (key, label, value, kind = "text", extra = "") => `<label>${label}<input data-bind="${key}" type="${kind}" value="${esc(value)}" ${extra}></label>`;
  const options = (a, v) => (Array.isArray(a) ? a.map((k) => opt(k, k, v)) : Object.entries(a).map(([k, t]) => opt(k, t, v))).join("");
  const nombre = (v) => (Math.round(v) / 10).toFixed(1).replace(".", ",");
  const makeCanvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const borne = (v, l, h) => Math.max(l, Math.min(h, v));
  // Les images sont partagées entre les étapes : l'historique reste léger même avec de gros visuels.
  const copie = (o) => ({ ...o, ...Object.fromEntries(Object.keys(FACES).filter((f) => o[f]).map((f) => [f, o[f].map((a) => ({ ...a }))])), ...(o.studio ? { studio: { ...o.studio } } : {}) });
  const shot = () => ({ d: copie(d), side, index });
  const settings = () => ({
    effect: "impression", light: "doux", exposure: 1, bg: "#ecebe7", ...d.studio, model: d.model, color: d.color,
    sleeve: manches() ? d.sleeveColor || d.color : d.color, collar: d.collarColor || d.color, rib: d.ribColor || d.color, cord: d.cordColor || d.collarColor || d.color, plan: !mode3d,
  });
  const matiere = () => d.studio?.fabric || (/^T-shirt/.test(d.model) ? "jersey" : "molleton");
  const technique = (a) => (Object.hasOwn(TECHNIQUES, a.tech) ? a.tech : d.studio?.effect || "impression");

  // ---------------------------------------------------------------- historique et brouillon
  function saveStep(avant = shot()) {
    stack.push(avant);
    if (stack.length > 60) stack.shift();
    future = [];
    mark();
  }
  let minuterie;
  function mark() {
    changed = true;
    if ($("#studioState")) $("#studioState").textContent = "Modifications locales";
    clearTimeout(minuterie);
    // tant qu'un ancien brouillon attend une réponse, il n'est pas remplacé
    minuterie = setTimeout(() => { if ($("#reprise")?.hidden !== false) brouillon("put").catch(() => {}); }, 1500);
  }
  function restore(src, dst) {
    if (!src.length) return;
    dst.push(shot());
    ({ d, side, index } = src.pop());
    mark();
    mount();
  }
  /** Copie de secours sur cet appareil uniquement, effacée après enregistrement. */
  async function brouillon(op) {
    if (typeof indexedDB === "undefined" || !user) return null;
    const cle = String(user.id), base = await new Promise((ok, no) => { const r = indexedDB.open("rondeau-atelier-secours", 1); r.onupgradeneeded = () => r.result.createObjectStore("brouillon"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    try {
      return await new Promise((ok, no) => {
        const t = base.transaction("brouillon", op === "get" ? "readonly" : "readwrite"), s = t.objectStore("brouillon"), r = op === "get" ? s.get(cle) : op === "delete" ? s.delete(cle) : s.put({ quand: Date.now(), d: copie(d), ref }, cle);
        t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error);
      });
    } finally { base.close(); }
  }
  async function proposer() {
    if (changed || ref.id || !$("#reprise")) return;
    const b = await brouillon("get").catch(() => null);
    if (!b || changed || ref.id || !$("#reprise") || !valide(b.d)) return;
    $("#reprise").hidden = false;
    $("#reprise").innerHTML = `<span>Création non enregistrée du ${esc(new Date(b.quand).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }))}${b.d.name ? " · " + esc(b.d.name) : ""}</span>${cmd("reprendre", "Reprendre", "primary") + cmd("oublier", "Effacer")}`;
  }
  function pause() {
    renderNumber++;
    cancelAnimationFrame(refresh3d); refresh3d = 0;
    run?.abort(); run = null; task = null; studio = null; dernier = null; envoye = {}; geste = null; survole = null;
    document.body.classList.remove("atelier-plein");
  }
  function reset(obj = blank(), meta = {}) {
    pause(); clearTimeout(minuterie);
    mode3d = false; epoch++; d = copie(obj);
    if (!hex.test(d.color)) d.color = "#1B1B1C";
    for (const key of ["sleeveColor", "collarColor", "ribColor", "cordColor"]) if (!hex.test(d[key])) delete d[key];
    if (d.studio) {
      const s = d.studio, cam = s.camera, n = (v, l, h, f) => (Number.isFinite(+v) ? borne(+v, l, h) : f);
      d.studio = {
        bg: hex.test(s.bg) ? s.bg : "#ecebe7", effect: Object.hasOwn(TECHNIQUES, s.effect) ? s.effect : "impression", light: Object.hasOwn(LUMIERES, s.light) ? s.light : "doux", exposure: n(s.exposure || 1, 0.5, 1.7, 1),
        ...(Object.hasOwn(TISSUS, s.fabric) ? { fabric: s.fabric } : {}), chine: n(s.chine ?? 0, 0, 1, 0), lavage: n(s.lavage ?? 0, 0, 1, 0), angle: n(s.angle ?? 0, -180, 180, 0), contraste: n(s.contraste ?? 0.5, 0, 1, 0.5),
        ...(cam && typeof cam === "object" ? { camera: { spin: +cam.spin || 0, tilt: +cam.tilt || 0, zoom: +cam.zoom || 1, x: +cam.x || 0, y: +cam.y || 0, auto: cam.auto === true } } : {}),
      };
    }
    ref = meta; side = "front"; index = -1; changed = false; stack = []; future = []; bitmaps.clear(); traites.clear(); saisie = null;
  }
  const FINITIONS = { Standard: "", Broderie: "broderie", Relief: "gonflant", "Métallisé": "vinyle", Vintage: "impression" };
  /**
   * Relit un projet enregistré par un ancien Atelier et le traduit dans le format actuel.
   * L'objet reçu n'est pas modifié ; la base ne l'est que si l'administrateur enregistre ensuite.
   */
  function moderniser(source) {
    if (!source || typeof source !== "object" || !Array.isArray(source.front) || !Array.isArray(source.back)) return { data: source, notes: [] };
    const o = copie(source), notes = new Set(), num = (v, l, h, f) => (v !== null && v !== "" && Number.isFinite(+v) ? borne(+v, l, h) : f);
    for (const k of ["name", "notes", "colorName"]) if (typeof o[k] !== "string") o[k] = "";
    for (const f of Object.keys(FACES)) if (Array.isArray(o[f])) o[f] = o[f].map((x) => {
      if (!x || typeof x !== "object") return x;
      const a = { ...x }, pris = (k) => { const v = a[k]; delete a[k]; return v; };
      for (const [k, n] of [["hidden", "cache"], ["locked", "verrou"], ["flip", "miroir"]]) if (k in a && pris(k)) a[n] = true;
      const forme = pris("toolShape"), encre = pris("tint");
      if (forme && hex.test(encre)) a.teinte = encre;
      a.x = num(a.x, 0, 900, 450); a.y = num(a.y, 0, 1200, 448); a.w = num(a.w, 10, 900, 210); a.angle = num(a.angle, -180, 180, 0); a.opacity = num(a.opacity, 0, 100, 100);
      if (!a.src && typeof a.text === "string") {
        if (!fonts.includes(a.font)) { notes.add(`police « ${a.font || "inconnue"} » remplacée par Inter`); a.font = "Inter"; }
        if (!hex.test(a.ink)) a.ink = "#111111";
      }
      const finition = pris("finish"), force = pris("finishPower");
      if (finition && finition !== "Standard") {
        if (FINITIONS[finition]) a.tech ||= FINITIONS[finition];
        a.ancien = { ...a.ancien, finition, force: force ?? 65 };
        if (finition !== "Broderie") notes.add(finition === "Vintage" ? "finition « Vintage » rendue en impression simple" : `finition « ${finition} » → ${TECHNIQUES[a.tech] || finition}`);
      }
      const motif = pris("repeat"), pas = pris("spacing");
      if (motif === "Grille" || motif === "Décalé") { a.motif = motif === "Grille" ? "grille" : "decale"; a.pas = num(pas, 0, 400, 50); }
      const courbe = pris("curve"), etire = num(pris("stretch"), 30, 200, 100);
      if (etire !== 100) a.etire = etire;
      if (!a.src && (courbe === "Arc" || courbe === "Cercle") && a.text) courber(a, courbe === "Cercle");
      return a;
    });
    return { data: o, notes: [...notes] };
  }
  /** Ancienne courbure : lettres réparties sur un cercle de rayon 0,36 × largeur. Même rayon, même corps, même place. */
  function courber(a, cercle) {
    const n = [...a.text].length, part = cercle ? Math.PI * 2 : Math.PI * 0.85, rayon = a.w * 0.36, corps = Math.min(a.w * 0.18, ((rayon * part) / n) * 1.3), k = corps / 100, g = mesure.getContext("2d");
    g.font = font(a);
    const brut = g.measureText(a.text).width, pas = (rayon * part) / n / k;
    a.esp = n > 1 ? Math.round(pas - brut / n) : 0;
    a.arc = Math.round(((brut + a.esp * (n - 1)) * k * 180) / rayon / Math.PI);
    const m = gabarit(a), e = (a.etire ?? 100) / 100, dy = ((cercle ? 0 : rayon * 0.55) - (m.yc || 0) * k) * e, t = (a.angle * Math.PI) / 180;
    a.w = borne(m.W * k, 10, 870); a.x = borne(a.x - dy * Math.sin(t), 0, 900); a.y = borne(a.y + dy * Math.cos(t), 0, 1200);
  }
  const calqueValide = (x) => (x.src ? x.src === "images/wordmark.webp" || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.src) : fonts.includes(x.font) && typeof x.text === "string");
  const valide = (o) => !!o && Object.hasOwn(models, o.model) && Array.isArray(o.front) && Array.isArray(o.back) && Object.keys(FACES).every((f) => o[f] === undefined || (Array.isArray(o[f]) && o[f].length <= 24 && o[f].every(calqueValide)));

  // ---------------------------------------------------------------- dessin des calques
  function bitmap(src) {
    let b = bitmaps.get(src);
    if (!b) { b = new Image(); bitmaps.set(src, b); b.onload = () => draw(); b.src = src; }
    return b;
  }
  /** Visuel prêt à poser : inversion, encre unique ou fond uni retiré, calculés une seule fois. */
  function visuel(a) {
    const b = bitmap(a.src);
    if (!b.naturalWidth || !(a.negative || a.teinte || a.detoure)) return b;
    const cle = a.src.length + a.src.slice(-60) + [!!a.negative, a.teinte || "", !!a.detoure, a.seuil];
    if (traites.has(cle)) return traites.get(cle);
    const c = makeCanvas(b.naturalWidth, b.naturalHeight), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(b, 0, 0);
    if (a.detoure) {
      const im = g.getImageData(0, 0, c.width, c.height), p = im.data, [r, v, e] = p, seuil = a.seuil ?? 8;
      if (p[3] > 250) for (let i = 0; i < p.length; i += 4) {
        // démêle l'encre du fond : les contours restent nets, sans liseré
        const o = borne((Math.hypot(p[i] - r, p[i + 1] - v, p[i + 2] - e) - seuil * 3.4) / 110, 0, 1); if (!o) { p[i + 3] = 0; continue; }
        p[i] = r + (p[i] - r) / o; p[i + 1] = v + (p[i + 1] - v) / o; p[i + 2] = e + (p[i + 2] - e) / o; p[i + 3] *= o;
      }
      g.putImageData(im, 0, 0);
    }
    if (a.negative) { const m = makeCanvas(c.width, c.height), q = m.getContext("2d"); q.drawImage(c, 0, 0); g.globalCompositeOperation = "difference"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "destination-in"; g.drawImage(m, 0, 0); }
    if (a.teinte) { g.globalCompositeOperation = "source-in"; g.fillStyle = a.teinte; g.fillRect(0, 0, c.width, c.height); }
    if (traites.size > 40) traites.clear();
    traites.set(cle, c);
    return c;
  }
  const font = (a) => `${a.font === "Bebas" ? 400 : 700} 100px ${a.font}`;
  const mesure = makeCanvas(1, 1);
  /** Encombrement d'un texte pour un corps de 100 : interlettrage et arc compris. */
  function gabarit(a) {
    const g = mesure.getContext("2d");
    g.font = font(a);
    const esp = +a.esp || 0, l = [...a.text], larg = g.measureText(a.text).width + esp * Math.max(0, l.length - 1), t = ((+a.arc || 0) * Math.PI) / 180;
    if (Math.abs(t) < 0.05) return { l, larg, W: Math.max(100, larg), H: 105, esp, t: 0 };
    const R = larg / Math.abs(t), m = Math.min(Math.abs(t) / 2, Math.PI);
    return { l, larg, esp, t, R, W: Math.max(100, m > Math.PI / 2 ? 2 * (R + 42) : 2 * (R + 42) * Math.sin(m)), H: R * (1 - Math.cos(m)) + 105, yc: (R * (1 + Math.cos(m))) / 2 };
  }
  function height(a) {
    const e = (a.etire ?? 100) / 100;
    if (a.src) { const b = bitmap(a.src); return (b.naturalWidth ? (a.w * b.naturalHeight) / b.naturalWidth : a.w) * e; }
    const m = gabarit(a);
    return ((a.w * m.H) / m.W) * e;
  }
  function tracer(g, a) {
    g.save();
    g.translate(a.x, a.y);
    g.rotate((a.angle * Math.PI) / 180);
    if (a.miroir) g.scale(-1, 1);
    g.globalAlpha = a.opacity / 100;
    if (a.src) {
      const b = visuel(a), h = height(a);
      if (b.naturalWidth || b.width) g.drawImage(b, -a.w / 2, -h / 2, a.w, h);
    } else {
      const m = gabarit(a), k = a.w / m.W;
      g.fillStyle = a.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(a); g.scale(k, (k * (a.etire ?? 100)) / 100);
      if (!m.esp && !m.t) g.fillText(a.text, 0, 0);
      else {
        let x = -m.larg / 2;
        for (const c of m.l) {
          const w = g.measureText(c).width, p = x + w / 2; x += w + m.esp;
          if (!m.t) { g.fillText(c, p, 0); continue; }
          const f = p / m.R, s = Math.sign(m.t);
          g.save(); g.translate(m.R * Math.sin(f), s * (m.yc - m.R * Math.cos(f))); g.rotate(s * f); g.fillText(c, 0, 0); g.restore();
        }
      }
    }
    g.restore();
  }
  /** Un calque répété couvre toute la face ; un calque simple reste seul. */
  function copies(a) {
    if (a.motif !== "grille" && a.motif !== "decale") return [a];
    const dx = Math.max(45, a.w + (a.pas ?? 50)), dy = Math.max(45, height(a) + (a.pas ?? 50)), out = [], I = Math.min(20, Math.ceil(900 / dx) + 1), J = Math.min(27, Math.ceil(1200 / dy) + 1);
    for (let j = -J; j <= J; j++) for (let i = -I; i <= I; i++) {
      const x = a.x + i * dx + (a.motif === "decale" && j % 2 ? dx / 2 : 0), y = a.y + j * dy;
      if (x > -dx / 2 && x < 900 + dx / 2 && y > -dy / 2 && y < 1200 + dy / 2) out.push({ ...a, x, y });
    }
    return out;
  }
  function paintLayers(g, face) { for (const a of calques(face)) if (!a.cache) for (const c of copies(a)) tracer(g, c); }
  /** Marquage d'une face : couleurs en haute définition et carte des techniques. */
  function peindre(face, k) {
    const l = calques(face).filter((a) => !a.cache);
    if (!l.length || (!manches() && (face === "left" || face === "right"))) return null;
    const encre = makeCanvas(Math.round(900 * k), Math.round(1200 * k)), g = encre.getContext("2d");
    g.scale(k, k); g.imageSmoothingQuality = "high"; paintLayers(g, face);
    if (l.every((a) => technique(a) === "impression")) return { encre, tech: null };
    const tech = makeCanvas(900, 1200), t = tech.getContext("2d"), tampon = makeCanvas(900, 1200), q = tampon.getContext("2d");
    for (const a of l) {
      q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, 900, 1200); for (const c of copies(a)) tracer(q, { ...c, opacity: 100 });
      q.globalCompositeOperation = "source-in"; q.fillStyle = CANAL[technique(a)]; q.fillRect(0, 0, 900, 1200); t.drawImage(tampon, 0, 0);
    }
    return { encre, tech };
  }
  const finesse = () => (geste ? 1 : matchMedia("(pointer: coarse)").matches ? 1.6 : 2.4);
  function prints(k = finesse(), tout = false) {
    const out = {};
    for (const f of Object.keys(FACES)) {
      const cle = k + d.model + (d.studio?.effect || "") + JSON.stringify(calques(f).map((a) => (a.src ? { ...a, src: a.src.length + a.src.slice(-40), pret: !!bitmap(a.src).naturalWidth } : a)));
      if (tout || envoye[f] !== cle) { envoye[f] = cle; out[f] = peindre(f, k); }
    }
    return out;
  }
  async function charger() {
    await document.fonts.ready;
    for (const f of Object.keys(FACES)) for (const a of calques(f)) if (a.src) await bitmap(a.src).decode();
  }

  // ---------------------------------------------------------------- scène commune 2D et 3D
  const SPIN = { front: 0, back: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };
  function failed3d() {
    if (!root()) return;
    pause(); classique = true; mode3d = false; mount();
    toast("Le rendu réaliste est indisponible sur cet appareil. La maquette simplifiée reste active.", true);
  }
  function creer() {
    const ctrl = (run = new AbortController());
    return import("./images/scene/studio.js").then(({ createStudio }) => createStudio({
      signal: ctrl.signal, onError: failed3d, onFrame: surcouche, outil,
      onChange: (camera) => { if (!ctrl.signal.aborted && mode3d) d.studio = { ...d.studio, camera }; },
    }));
  }
  function sync3d(pose) {
    if (!root() || classique) return;
    if (pose) poseVoulue = pose;
    if (refresh3d) return;
    const turn = renderNumber;
    refresh3d = requestAnimationFrame(async () => {
      refresh3d = 0;
      try {
        const r = await (task ??= creer());
        if (!r || turn !== renderNumber || !root()) return;
        const el = $("#rn-studio"), neuf = dernier !== el;
        const p = poseVoulue || (neuf ? (mode3d && d.studio?.camera) || { spin: SPIN[side] } : null);
        poseVoulue = null; dernier = el; studio = r;
        await r.update(el, settings(), prints(), p);
      } catch (e) { if (turn === renderNumber) { console.error(e); failed3d(); } }
    });
  }
  function draw(face = side, mode = "edit") {
    if (classique) return drawClassic(face, mode);
    sync3d();
  }
  /** Cadre d'un calque projeté sur le vêtement : il suit exactement les plis et la perspective. */
  function cadre(a, face) {
    const h = height(a), r = (a.angle * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), p = (u, v) => studio.ecran(face, a.x + u * c - v * s, a.y + u * s + v * c), w2 = a.w / 2, h2 = h / 2;
    const centre = p(0, 0); if (!centre) return null;
    const C = [[-w2, -h2], [w2, -h2], [w2, h2], [-w2, h2]], bords = [];
    C.forEach(([x, y], i) => { const [X, Y] = C[(i + 1) % 4]; for (let k = 0; k < 6; k++) bords.push(p(x + ((X - x) * k) / 6, y + ((Y - y) * k) / 6)); });
    if (bords.some((q) => !q)) return null;
    const m = p(0, -h2), n = Math.hypot(m.x - centre.x, m.y - centre.y) || 1;
    return { centre, bords, coins: [0, 6, 12, 18].map((i) => bords[i]), attache: m, rot: { x: m.x + ((m.x - centre.x) / n) * 26, y: m.y + ((m.y - centre.y) / n) * 26 } };
  }
  function surcouche(g, w, h, plan) {
    if (!studio?.pret) return;
    const ligne = (pts, couleur, ep = 1, tirets = []) => { g.beginPath(); let leve = true, avant; const pas = pts.map((q, i) => (i && q && pts[i - 1] && !q.hors && !pts[i - 1].hors ? Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) : 0)).filter(Boolean).sort((a, b) => a - b), saut = (pas[pas.length >> 1] || 20) * 1.9; for (const q of pts) { if (!q || q.hors || !q.devant) { leve = true; continue; } if (!leve && Math.hypot(q.x - avant.x, q.y - avant.y) > saut) leve = true; avant = q; if (leve) g.moveTo(q.x, q.y); else g.lineTo(q.x, q.y); leve = false; } g.setLineDash(tirets); g.strokeStyle = couleur; g.lineWidth = ep; g.stroke(); g.setLineDash([]); };
    const B = studio.boite(side), clair = parseInt(d.color.slice(1, 3), 16) + parseInt(d.color.slice(3, 5), 16) + parseInt(d.color.slice(5, 7), 16) > 330, t = clair ? "0,0,0" : "255,255,255";
    if (plan && grille && B && B[0] < B[2]) {
      const y0 = haut();
      for (let x = 450 - 50 * Math.floor((450 - B[0]) / 50); x <= B[2]; x += 50) { const pts = []; for (let y = B[1]; y <= B[3]; y += 22) pts.push(studio.ecran(side, x, y)); ligne(pts, `rgba(${t},${x === 450 ? 0.42 : 0.13})`, 1, x === 450 ? [6, 5] : []); }
      for (let y = y0 - 50 * Math.floor((y0 - B[1]) / 50); y <= B[3]; y += 50) { const pts = []; for (let x = B[0]; x <= B[2]; x += 22) pts.push(studio.ecran(side, x, y)); ligne(pts, `rgba(${t},${y === y0 ? 0.32 : 0.13})`); }
    }
    if (geste?.guides) for (const [axe, v] of geste.guides) { const pts = []; if (axe === "x") for (let y = B[1]; y <= B[3]; y += 18) pts.push(studio.ecran(side, v, y)); else for (let x = B[0]; x <= B[2]; x += 18) pts.push(studio.ecran(side, x, v)); ligne(pts, "#ff3d81", 1.4); }
    const contour = (c, couleur, ep) => { g.beginPath(); c.bords.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); g.strokeStyle = couleur; g.lineWidth = ep; g.stroke(); };
    const a = active();
    if (survole && survole.a !== a && calques(survole.face).includes(survole.a)) { const c = cadre(survole.a, survole.face); if (c?.centre.devant) contour(c, "rgba(47,123,255,.6)", 1.2); }
    if (!a || a.cache) return;
    const c = cadre(a, side); if (!c) return;
    g.globalAlpha = c.centre.devant ? 1 : 0.22;
    contour(c, "rgba(255,255,255,.75)", 3); contour(c, "#2f7bff", 1.5);
    if (c.centre.devant && !a.verrou) {
      g.beginPath(); g.moveTo(c.attache.x, c.attache.y); g.lineTo(c.rot.x, c.rot.y); g.strokeStyle = "#2f7bff"; g.lineWidth = 1.5; g.stroke();
      const rond = (q, r) => { g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 1.8; g.strokeStyle = "#2f7bff"; g.stroke(); };
      c.coins.forEach((q) => rond(q, 5)); rond(c.rot, 6);
    }
    if (geste?.bouge) {
      const texte = geste.type === "tour" ? Math.round(a.angle) + "°" : geste.type === "taille" ? `${nombre(a.w)} × ${nombre(height(a))} cm` : `${Math.abs(a.x - 450) < 0.6 ? "centré" : (a.x > 450 ? "→ " : "← ") + nombre(Math.abs(a.x - 450)) + " cm"} · ${nombre(a.y - height(a) / 2 - haut())} cm sous ${manches() ? (side === "left" || side === "right" ? "l’épaule" : "l’encolure") : "la ceinture"}`;
      g.font = "600 12px Inter, Arial"; const l = g.measureText(texte).width + 20, x = borne(c.centre.x - l / 2, 6, w - l - 6), y = borne(Math.max(...c.coins.map((q) => q.y)) + 16, 6, h - 32);
      g.fillStyle = "#111d"; g.beginPath(); g.roundRect(x, y, l, 26, 13); g.fill(); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(texte, x + 10, y + 13.5);
    }
    g.globalAlpha = 1;
  }
  const dedans = (a, x, y, marge = 5) => { const r = (-a.angle * Math.PI) / 180, u = x - a.x, v = y - a.y; return Math.abs(u * Math.cos(r) - v * Math.sin(r)) <= a.w / 2 + marge && Math.abs(u * Math.sin(r) + v * Math.cos(r)) <= height(a) / 2 + marge; };
  function sous(sx, sy) {
    const t = studio?.toucher(sx, sy);
    if (!t?.face) return null;
    const i = calques(t.face).findLastIndex((a) => !a.cache && !a.verrou && dedans(a, t.x, t.y));
    return { ...t, i, a: calques(t.face)[i] };
  }
  function poignee(sx, sy, r) {
    const a = active(); if (!a || a.cache || a.verrou || !studio?.pret) return null;
    const c = cadre(a, side); if (!c?.centre.devant) return null;
    const pres = (q) => Math.hypot(q.x - sx, q.y - sy) < r;
    return pres(c.rot) ? { type: "tour", c } : c.coins.some(pres) ? { type: "taille", c } : null;
  }
  /** Manipulation directe : la souris vise le tissu, jamais un plan parallèle à l'écran. */
  const outil = {
    debut(sx, sy, e) {
      if (!studio?.pret) return false;
      const p = poignee(sx, sy, e.pointerType === "touch" ? 24 : 13), avant = shot();
      if (p) {
        const a = active(), o = p.c.centre;
        geste = { type: p.type, avant, o, w: a.w, angle: a.angle, dist: Math.max(4, Math.hypot(sx - o.x, sy - o.y)), dep: Math.atan2(sy - o.y, sx - o.x) };
        return true;
      }
      const t = sous(sx, sy);
      if (!t?.a) { if (index >= 0) { index = -1; layers(); studio.request(); } return false; }
      if (side !== t.face) { side = t.face; barre(); }
      if (index !== t.i) { index = t.i; layers(); }
      const c = studio.ecran(side, t.a.x, t.a.y);
      geste = { type: "place", avant, dx: c.x - sx, dy: c.y - sy, sx, sy };
      studio.request();
      return true;
    },
    bouge(sx, sy, e) {
      const a = active(), G = geste; if (!a || !G) return;
      if (G.type === "place") {
        if (!G.bouge && Math.hypot(sx - G.sx, sy - G.sy) < 3) return;
        const t = studio.toucher(sx + G.dx, sy + G.dy);
        if (!t?.face) return;
        if (t.face !== side) {
          // la création passe d'une pièce de tissu à l'autre : devant, dos ou manche
          if (calques(t.face).length >= 24) return;
          calques().splice(index, 1); (d[t.face] ||= []).push(a); side = t.face; index = d[side].length - 1; barre();
        }
        let { x, y } = t; G.guides = [];
        if (!e.altKey) {
          for (const v of [450, ...calques().filter((b) => b !== a && !b.cache).map((b) => b.x)]) if (Math.abs(x - v) < 6) { x = v; G.guides.push(["x", v]); break; }
          for (const b of calques()) if (b !== a && !b.cache && Math.abs(y - b.y) < 6) { y = b.y; G.guides.push(["y", y]); break; }
        }
        a.x = Math.round(borne(x, 0, 900) * 10) / 10; a.y = Math.round(borne(y, 0, 1200) * 10) / 10;
      } else if (G.type === "taille") a.w = Math.round(borne((G.w * Math.hypot(sx - G.o.x, sy - G.o.y)) / G.dist, 10, 870));
      else {
        let v = G.angle + ((Math.atan2(sy - G.o.y, sx - G.o.x) - G.dep) * 180) / Math.PI;
        v = ((((v + 180) % 360) + 360) % 360) - 180;
        const pas = e.shiftKey ? 15 : 90, q = Math.round(v / pas) * pas; if (e.shiftKey || Math.abs(v - q) < 2.5) v = q;
        a.angle = Math.round(v * 10) / 10;
      }
      G.bouge = true; draw();
    },
    fin() { const G = geste; geste = null; if (G?.bouge) { saveStep(G.avant); layers(); draw(); } },
    survol(sx, sy) {
      const p = poignee(sx, sy, 12), t = p ? null : sous(sx, sy), a = t?.a || null;
      studio?.curseur(p ? (p.type === "tour" ? "grab" : "nwse-resize") : a ? "move" : "");
      if (survole?.a !== a) { survole = a ? { a, face: t.face } : null; studio?.request(); }
    },
    double(sx, sy) { const t = sous(sx, sy); if (!t?.a) return false; root().querySelector("[data-bind=text]")?.select(); return true; },
    touche(e) {
      const a = active(); if (!a) return false;
      if (e.key === "Escape") { index = -1; layers(); studio?.request(); return true; }
      if (e.key === "Delete" || e.key === "Backspace") { action("delete"); return true; }
      if (!e.key.startsWith("Arrow") || a.verrou) return false;
      saveStep(); const n = e.shiftKey ? 10 : 1;
      if (e.key === "ArrowLeft") a.x = borne(a.x - n, 0, 900); if (e.key === "ArrowRight") a.x = borne(a.x + n, 0, 900);
      if (e.key === "ArrowUp") a.y = borne(a.y - n, 0, 1200); if (e.key === "ArrowDown") a.y = borne(a.y + n, 0, 1200);
      layers(); draw(); return true;
    },
  };

  // ---------------------------------------------------------------- interface
  function shell() {
    return heading("Atelier", "Un seul vêtement, travaillé à plat ou en volume. Posez vos visuels directement sur le tissu.") + '<section id="atelier"></section>';
  }
  const pastille = (k, titre, valeur, cache) => `<label ${cache ? "hidden" : ""} data-zone="${k}"><span>${titre}</span><input type="color" data-bind="${k}" value="${esc(valeur)}"></label>`;
  const curseur = (k, l, min, max, pas, v, unite = "") => `<label>${l}<span class="reglette"><input type="range" min="${min}" max="${max}" step="${pas}" data-bind="${k}" value="${esc(v)}"><output>${esc(v)}${unite}</output></span></label>`;
  function couleurs() {
    const col = d.collarColor || d.color, m = d.model;
    return pastille("sleeveColor", "Manches", d.sleeveColor || d.color, !manches()) + pastille("collarColor", manches() ? (m === "Hoodie" ? "Capuche" : "Col") : "Ceinture", col) +
      pastille("ribColor", "Bords-côtes", d.ribColor || d.color, !["Sweat", "Hoodie", "Jogging"].includes(m)) + pastille("cordColor", "Cordon", d.cordColor || col, !["Hoodie", "Jogging", "Short"].includes(m));
  }
  /** État des boutons sans reconstruire la page. */
  function barre() {
    if (!root()) return;
    for (const f of Object.keys(FACES)) { const b = root().querySelector(`[data-tool=${f}]`); b.classList.toggle("primary", side === f); b.hidden = !manches() && (f === "left" || f === "right"); b.dataset.nombre = calques(f).length || ""; }
    root().querySelector("[data-tool=plan]").setAttribute("aria-pressed", String(!mode3d));
    root().querySelector("[data-tool=volume]").setAttribute("aria-pressed", String(mode3d));
    root().querySelector("[data-spin]").hidden = !mode3d;
    root().querySelector("button[data-pan]").hidden = !mode3d;
    root().querySelector("[data-tool=grille]").hidden = mode3d;
    root().querySelector("[data-tool=grille]").setAttribute("aria-pressed", String(grille));
    root().classList.toggle("plein", plein);
    document.body.classList.toggle("atelier-plein", plein);
    root().querySelector("[data-tool=plein]").textContent = plein ? "Quitter le plein écran" : "Plein écran";
    root().querySelector("[data-tool=undo]").disabled = !stack.length;
    root().querySelector("[data-tool=redo]").disabled = !future.length;
  }
  async function enregistrer() {
    const owner = user.id;
    if (!d.name.trim()) { $("[data-bind=name]").focus(); throw Error("Nommez votre projet."); }
    if (!$("[data-bind=hex]").reportValidity()) return false;
    if (JSON.stringify(d).length > 3900000) throw Error("Projet trop lourd. Retirez ou réduisez une image.");
    busy = true; root().inert = true;
    try {
      const ecrire = (cle) => rpc("r2_manage", { op: "saveDesign", payload: { ...cle, name: d.name, data: d } });
      // Le projet d'un produit porte l'identifiant de ce produit : un seul projet par vêtement, même à deux.
      const unique = !ref.id && d.produit?.id;
      const r = !unique ? await ecrire(ref) : await ecrire({ id: unique }).catch(async (e) => {
        const pris = await rpc("r2_manage", { op: "design", payload: { id: unique } }).catch(() => null);
        if (pris?.data && !pris.archived) throw Error("Un projet existe déjà pour ce vêtement. Actualisez la page puis utilisez « Modifier dans l’Atelier ».");
        if (state.designs.some((x) => x.id === unique)) throw e;
        return ecrire({});
      });
      if (user?.id !== owner) return false;
      ref = { id: r.id, version: r.version }; changed = false; clearTimeout(minuterie); brouillon("delete").catch(() => {});
      state.designs = [r, ...state.designs.filter((x) => x.id !== r.id)];
      mount();
      toast(document.body.hasAttribute("data-essai") ? "Projet local enregistré." : "Brouillon partagé enregistré.");
    } finally { busy = false; if (root()) root().inert = false; }
    return true;
  }
  // ---------------------------------------------------------------- vêtements déjà en boutique
  const article = () => d.produit && items.find((x) => x.id === d.produit.id);
  const coloris = (p) => (p.colors?.length ? p.colors : [{ id: null, name: p.color || "", hex: "#ffffff", main: true }]);
  /** Bandeau d'une création rattachée à un produit : toutes les mises à jour vont vers cette même fiche. */
  function lien() {
    const p = article(); if (!p) return "";
    const l = coloris(p);
    return `<div class="box pad studio-row lien-boutique"><strong>Produit existant · ${esc(p.name)}</strong>${l.length > 1 ? `<select id="tonArticle" aria-label="Coloris à reprendre">${l.map((c) => opt(c.id, c.name, d.produit.ton)).join("")}</select>` : ""}${(Immersion.config(p.id, { models: {} }).preset !== "plain" ? cmd("origineArticle", "Motifs d’origine") : "") + cmd("rechargerArticle", "Repartir du rendu en boutique") + cmd("actualiser", "Actualiser le produit 3D", "primary")}</div>`;
  }
  async function reglages3d() {
    try { return await Immersion.read(true); }
    catch (e) { if (!/absente/.test(e.message)) throw e; return { models: {}, rev: 0, absente: true }; }
  }
  /** Reprend le vêtement 3D d'une fiche : coupe, couleurs, matière et motifs d'origine, chacun sur son calque. */
  async function reprendreArticle(id, ton, neuf = false, origine = false) {
    const p = items.find((x) => x.id === id), owner = user.id, debut = epoch;
    if (!p) throw Error("Choisissez un vêtement de la boutique.");
    // la création jamais enregistrée de cet appareil garde tous ses calques : elle passe avant tout
    const local = !neuf && !changed && !ref.id ? await brouillon("get").catch(() => null) : null;
    if (local && !local.ref?.id && valide(local.d) && (local.d.name || "").trim().toLowerCase() === p.name.trim().toLowerCase() && root() && epoch === debut) {
      reset({ ...local.d, produit: { id, ton: (coloris(p).find((c) => c.main) || coloris(p)[0]).id } }); mark(); mount();
      return toast("Création de cet appareil retrouvée avec tous ses calques. Enregistrez-la pour la garder.");
    }
    if ((changed || (!ref.id && (await brouillon("get").catch(() => null)))) && !(await ask("Remplacer la création en cours ?", "Elle n’est pas enregistrée et sera remplacée par « " + p.name + " ».", "Remplacer"))) return;
    const libre = () => root() && user?.id === owner && epoch === debut;
    const etat = $("#studioState"); if (etat) etat.textContent = "Lecture du vêtement…";
    try {
      // un projet déjà rattaché à cette fiche garde ses calques : il est rouvert plutôt que recréé
      if (!neuf) for (const x of [...state.designs.filter((x) => x.id === id), ...state.designs.filter((x) => x.id !== id && x.name === p.name)]) {
        const obj = await rpc("r2_manage", { op: "design", payload: { id: x.id } });
        if (!libre()) return;
        if (obj?.data?.produit?.id !== id) continue;
        const { data } = moderniser(obj.data);
        if (!valide(data)) continue;
        await brouillon("delete").catch(() => {});
        reset(data, { id: x.id, version: obj.version }); mount();
        return toast("Projet Atelier de « " + p.name + " » rouvert avec tous ses calques.");
      }
      const regles = origine ? { models: {} } : await reglages3d(), m = Immersion.config(id, regles), l = coloris(p), t = l.find((c) => c.id === ton) || l.find((c) => c.main) || l[0], o = Immersion.options(p, t, m);
      const art = m.custom ? await rpc("rn_scene_art", { pid: id, editing: true }) : null, { originaux, importe, aplati } = await import("./images/scene/origine.js");
      const s = art?.studio, obj = { ...blank(), name: p.name, model: s?.model || "T-shirt", color: o.color, colorName: t.name || "", produit: { id, ton: t.id } };
      let f = s ? { ...(await aplati(art.front, "front", s.effect)), ...(await aplati(art.back, "back", s.effect)) } : originaux(m.preset, o.ink);
      if (!s && art?.front) f.front = await importe(art.front, "front");
      if (!s && art?.back) f.back = await importe(art.back, "back");
      if (s) {
        for (const [a, b] of [["sleeve", "sleeveColor"], ["collar", "collarColor"], ["rib", "ribColor"], ["cord", "cordColor"]]) if (s[a]) obj[b] = s[a];
        obj.studio = Object.fromEntries(["light", "effect", "exposure", "fabric", "chine", "lavage", "angle", "contraste"].filter((k) => s[k] !== undefined).map((k) => [k, s[k]]));
      }
      for (const k of Object.keys(FACES)) if (f[k]?.length) obj[k] = f[k].map((a) => ({ angle: 0, opacity: 100, ...a }));
      if (!libre()) return;
      if (!valide(obj)) throw Error("Les motifs de ce vêtement sont illisibles. Rien n’a été modifié.");
      const ici = ref; reset(obj, neuf && ici.id && d.produit?.id === id ? ici : {});
      side = obj.back.length > obj.front.length ? "back" : "front"; mark(); mount(); if (side === "back") studio?.tourner(side);
      const n = Object.keys(FACES).reduce((q, k) => q + calques(k).length, 0);
      toast(n ? n + " calque" + (n > 1 ? "s" : "") + " repris de « " + p.name + " »." + (s ? " Ce rendu avait été aplati : un calque par face et par technique." : "") : "« " + p.name + " » n’a pas de motif séparé, seulement des photos. Le vêtement est ouvert sans marquage : importez le visuel d’origine.");
    } finally { if (etat?.isConnected && etat.textContent === "Lecture du vêtement…") etat.textContent = changed ? "Modifications locales" : ref.id ? "Version " + ref.version : "Nouveau projet"; }
  }
  /** Met à jour la 3D de la fiche d'origine. La fiche, ses prix, ses stocks et ses photos ne changent pas. */
  async function actualiser() {
    const p = article(), doc = d, owner = user.id;
    if (!p) throw Error("Ce produit n’existe plus.");
    const regles = await reglages3d();
    if (regles.absente) throw Error("La 3D personnalisée n’est pas encore activée dans Supabase. Enregistrez le projet : tous ses calques seront gardés. Voir docs/PUBLIER-GITHUB.md.");
    const m = Immersion.config(p.id, regles), l = coloris(p), t = l.find((c) => c.id === d.produit.ton), suit = m.mode === "cloth" && t?.hex.toLowerCase() === d.color.toLowerCase(), avis = [];
    if (l.length > 1 && m.mode === "ink") avis.push("Les " + l.length + " coloris auront la même encre dans la vue 3D.");
    if (l.length > 1 && !suit && m.mode === "cloth") avis.push("Les " + l.length + " coloris auront le même tissu dans la vue 3D.");
    if (!m.custom && m.preset !== "plain") avis.push("L’imprimé animé d’origine sera remplacé par cette version. Vous pourrez le remettre depuis Vitrine 3D, menu Imprimé.");
    if (!(await ask("Actualiser « " + p.name + " » ?", ["La vue 3D de ce produit sera mise à jour" + (p.active ? " pour les clients" : "") + ". Aucune nouvelle fiche n’est créée et le projet est enregistré.", ...avis].join(" "), "Actualiser"))) return;
    if (!(await enregistrer())) return;
    await charger();
    const { secours, ...art } = await motifs();
    if (!root() || d !== doc || user?.id !== owner) return;
    busy = true; root().inert = true;
    try {
      const { simplifie } = await SceneAdmin.transmettre({ enabled: true, preset: "plain", mode: suit ? "cloth" : "fixed", color: d.color, custom: true, ...art, pid: p.id, hero: regles.hero || null, motion: regles.motion, brush: regles.brush }, secours, regles.rev);
      toast("« " + p.name + " » est à jour en 3D" + (simplifie ? ", en version simplifiée." : "."));
    } finally { busy = false; if (root()) root().inert = false; }
  }
  const publication = (fenetre) => (fichePrete?.fenetre === fenetre ? fichePrete.doc : null);
  /** Garde le projet complet d'une création publiée, rattaché à sa fiche. Un seul projet par produit. */
  async function archiver(doc, p) {
    if (!doc || !p) return;
    const autre = doc.produit && doc.produit.id !== p.id, ici = doc === d, cle = ici && !autre ? ref : {};
    const data = { ...copie(doc), name: (doc.name || p.name).trim().slice(0, 100), produit: { id: p.id, ton: (coloris(p).find((c) => c.main) || coloris(p)[0]).id } };
    if (JSON.stringify(data).length > 3900000) throw Error("projet trop lourd");
    const ecrire = (k) => rpc("r2_manage", { op: "saveDesign", payload: { ...k, name: data.name, data } });
    const connu = state.designs.find((x) => x.id === p.id);
    const r = cle.id ? await ecrire(cle) : connu ? await ecrire({ id: connu.id, version: connu.version }) : await ecrire({ id: p.id }).catch(() => ecrire({}));
    state.designs = [r, ...state.designs.filter((x) => x.id !== r.id)];
    if (doc === d) { d.name = data.name; d.produit = data.produit; ref = { id: r.id, version: r.version }; changed = false; clearTimeout(minuterie); brouillon("delete").catch(() => {}); if (root()) mount(); }
    return r;
  }
  /** Ouvre une fiche depuis une autre page de l'administration. */
  function ouvrirArticle(id) {
    if (root()) return reprendreArticle(id).catch((e) => toast(e.message, true));
    attendu = id; location.hash = "atelier";
  }

  function mount() {
    if (!root()) return;
    const s = settings(), essai = document.body.hasAttribute("data-essai");
    if (!manches() && (side === "left" || side === "right")) { side = "front"; index = -1; }
    root().innerHTML = `<div class="box pad studio-row projets"><select id="models" aria-label="Projets"><option value="">${essai ? "Mes projets locaux" : "Vos projets partagés"}</option>${state.designs.map((x) => opt(x.id, x.name + " · v" + x.version, ref.id)).join("")}</select>
 ${cmd("open", "Ouvrir") + cmd("new", "Nouveau") + cmd("clone", "Dupliquer") + cmd("archive", "Archiver") + cmd("save", "Enregistrer", "primary")}
 <span class="reprise-article"><select id="articles" aria-label="Vêtement de la boutique"><option value="">Vêtements de la boutique</option>${items.map((x) => opt(x.id, x.name, d.produit?.id)).join("")}</select>${cmd("article", "Modifier dans l’Atelier")}</span>
 <small id="studioState" role="status">${changed ? "Modifications locales" : ref.id ? "Version " + ref.version : "Nouveau projet"}</small></div>
 <div id="reprise" class="box pad studio-row" hidden></div>
 ${lien()}
 <div class="workbench">
 <div class="box pad stack volet">
 <small>01 &nbsp; / &nbsp; LA PIÈCE</small>
 ${control("name", "Nom du projet", d.name, "text", 'maxlength=100 placeholder="Nom de la pièce"')}
 <label>Coupe<select data-bind="model">${options(Object.keys(models), d.model)}</select></label>
 <div class="studio-row">${control("color", "Tissu", d.color, "color") + control("hex", "Code HEX", d.color, "text", "maxlength=7")}</div>
 <div class="studio-row">${["#171719", "#F8F8F8", "#CBC3B4", "#8E9196", "#464E41", "#222D42", "#85232D", "#D9B44A"].map((k) => `<button type="button" class="pigment" data-tool="${k}" style="background:${k}" aria-label="${k}"></button>`).join("")}</div>
 <div class="zones" id="zones">${couleurs()}</div>
 ${cmd("resetColors", "Tout assortir au tissu")}
 <details open><summary>Matière</summary><div class="stack">
 <label>Tissu<select data-bind="fabric">${options(TISSUS, matiere())}</select></label>
 ${curseur("chine", "Chiné", 0, 1, 0.05, d.studio?.chine || 0)}${curseur("lavage", "Délavage", 0, 1, 0.05, d.studio?.lavage || 0)}</div></details>
 <details><summary>Fabrication</summary><div class="stack">
 ${control("colorName", "Nom du coloris", d.colorName, "text", "maxlength=70")}
 <label>Notes de fabrication<textarea data-bind="notes" placeholder="Matière, grammage, coupe, mesures, placement…" maxlength="3000">${esc(d.notes)}</textarea></label></div></details>
 <small>Maquette de présentation. Validez les dimensions et couleurs sur un échantillon avant fabrication.</small></div>
 <div class="box stage"><div class="studio-row studio-bar"><div class="switch3d" role="group" aria-label="Affichage"><button type="button" data-tool="plan" aria-pressed="true">2D</button><button type="button" data-tool="volume" aria-pressed="false">3D</button></div>
 <div class="studio-row faces" role="group" aria-label="Face à travailler">${Object.entries(FACES).map(([f, t]) => cmd(f, t)).join("")}</div>
 <div class="studio-row">${cmd("undo", "Annuler") + cmd("redo", "Rétablir") + cmd("plein", "Plein écran")}</div></div>
 <div id="rn-studio" class="volume" ${classique ? "hidden" : ""}>
  <div class="rn-stage" role="group" aria-label="Vêtement. Glissez un visuel pour le déplacer, le fond pour tourner. Molette pour zoomer. Au clavier : flèches, plus, moins, Début, Suppr."></div>
  <span class="rn-status" role="status">Chargement du vêtement…</span>
  <div class="studio-row tools3d"><button type="button" data-spin>Rotation</button><button type="button" data-pan aria-pressed="false">Déplacer</button>${cmd("grille", "Grille 5 cm")}<button type="button" data-minus aria-label="Dézoomer">−</button><span data-zoom>100 %</span><button type="button" data-plus aria-label="Zoomer">+</button><button type="button" data-reset>Recentrer</button></div>
 </div>
 <canvas ${classique ? "" : "hidden"} id="piece" width="900" height="1200" aria-label="Maquette simplifiée du vêtement. Utilisez les réglages X et Y pour déplacer un élément au clavier."></canvas>
 <div class="studio-options" ${classique ? "hidden" : ""}>
  <label>Lumière<select data-bind="light">${options(LUMIERES, s.light)}</select></label>
  ${curseur("angle", "Orientation", -180, 180, 5, s.angle || 0, "°")}${curseur("contraste", "Contraste", 0, 1, 0.05, s.contraste ?? 0.5)}${curseur("exposure", "Intensité", 0.5, 1.7, 0.05, s.exposure)}
  ${control("bg", "Fond", s.bg, "color")}
 </div>
 </div>
 <div class="box pad stack volet"><small>02 &nbsp; / &nbsp; LE MARQUAGE</small>
 <div class="studio-row">${cmd("text", "+ Texte") + cmd("logo", "+ Logo RONDEAU") + cmd("import", "+ Image")}</div>
 <input id="motif" hidden type="file" accept="image/png,image/webp,image/jpeg">
 <label>Technique par défaut<select data-bind="effect">${options(TECHNIQUES, s.effect)}</select></label>
 <div id="layers" class="stack"></div>
 <div class="stack atelier-send"><small>03 &nbsp; / &nbsp; LA BOUTIQUE</small>
 ${cmd("product", d.produit ? "Créer une autre fiche produit" : "Préparer la fiche produit")}
 ${cmd("transfer", "Transférer en vitrine 3D", "primary")}
 <small>La fiche reçoit les photos de la création. La vitrine reçoit le vêtement 3D. Aucun envoi automatique.</small></div>
 <div class="stack atelier-export"><small>04 &nbsp; / &nbsp; LES EXPORTS</small><div class="studio-row">
  <select aria-label="Vue à exporter" id="vuePNG">${options({ vue: "Vue actuelle", devant: "Devant", dos: "Dos", biais: "Trois quarts", profil: "Profil droit", gauche: "Profil gauche", planche: "Planche 4 vues" }, vue)}</select>
  <select aria-label="Définition" id="taillePNG">${options({ 2400: "HD · 1800 × 2400", 4096: "4K · 3072 × 4096", 6000: "6K · 4500 × 6000" }, taille)}</select>
  <label class="check"><input type="checkbox" id="fondPNG" ${fondTransparent ? "checked" : ""}>Fond transparent</label>
  ${cmd("png3d", "Exporter l’image", "primary")}</div>
 <div class="studio-row">${cmd("png", "PNG 2D") + cmd("motif", "Motif transparent") + cmd("impression", "Fichier d’impression 300 dpi") + cmd("sheet", "Fiche PDF / Imprimer")}</div></div></div></div>`;
    ecouter();
    barre(); layers(); draw(); proposer();
    if (attendu) { const id = attendu; attendu = null; reprendreArticle(id).catch((e) => toast(e.message, true)); }
    document.fonts?.ready.then(() => { if (root()) { envoye = {}; draw(); } });
  }
  const REGLAGES = ["light", "exposure", "bg", "effect", "fabric", "chine", "lavage", "angle", "contraste"];
  function ecouter() {
    const R = root();
    R.onclick = (e) => { const b = e.target.closest("[data-tool]"); if (b) action(b.dataset.tool).catch((err) => toast(err.message, true)); };
    R.onfocusin = (e) => { if (e.target.dataset.bind || e.target.dataset.cm) saisie = { champ: e.target, avant: shot() }; };
    R.oninput = (e) => {
      const t = e.target, k = t.dataset.bind || t.dataset.cm;
      if (!k) return;
      if (saisie?.champ !== t) saisie = { champ: t, avant: shot() };
      if (!saisie.note) { saveStep(saisie.avant); saisie.note = true; barre(); }
      mark();
      if (t.dataset.cm) {
        const a = active(), v = parseFloat(t.value.replace(",", ".")); if (!a || !Number.isFinite(v)) return;
        if (k === "w") a.w = borne(v * 10, 10, 870); if (k === "x") a.x = borne(450 + v * 10, 0, 900); if (k === "y") a.y = borne(haut() + v * 10, 0, 1200);
        const r = R.querySelector(`#layers [data-bind=${k}]`); if (r) r.value = a[k];
        draw(); return;
      }
      // les réglages de l'image et de la matière portent sur la pièce, le reste sur le calque choisi
      if (REGLAGES.includes(k) && !(k === "angle" && t.closest("#layers"))) {
        d.studio = { ...d.studio, [k]: t.type === "range" ? +t.value : t.value };
        if (t.nextElementSibling?.tagName === "OUTPUT") t.nextElementSibling.textContent = t.value + (k === "angle" ? "°" : "");
        draw(); return;
      }
      if (k === "hex") {
        const h = "#" + t.value.replace(/^#/, "");
        t.setCustomValidity(hex.test(h) ? "" : "6 chiffres hexadécimaux");
        if (!hex.test(h)) return;
        d.color = h; $("[data-bind=color]").value = h;
      } else if (["name", "color", "colorName", "notes", "model", "sleeveColor", "collarColor", "ribColor", "cordColor"].includes(k)) {
        d[k] = t.value;
        if (k === "model") {
          if (!manches() && (side === "left" || side === "right")) { side = "front"; index = -1; studio?.tourner(side); }
          R.querySelector("[data-bind=fabric]").value = matiere(); layers(); barre();
        }
        if (k === "color") $("[data-bind=hex]").value = d.color;
      } else if (active()) {
        const a = active(); a[k] = t.type === "range" ? +t.value : t.value;
        if (k === "tech" && !t.value) delete a.tech;
        if (k === "motif") { if (!t.value) { delete a.motif; delete a.pas; } layers(); }
        const n = R.querySelector(`#layers [data-cm=${k}]`); if (n) n.value = (k === "w" ? a.w / 10 : k === "x" ? (a.x - 450) / 10 : (a.y - haut()) / 10).toFixed(1);
        if (t.nextElementSibling?.tagName === "OUTPUT") t.nextElementSibling.textContent = t.value;
      }
      if (["hex", "color", "model", "collarColor"].includes(k)) $("#zones").innerHTML = k === "collarColor" ? $("#zones").innerHTML : couleurs();
      if (k === "collarColor" && !d.cordColor) R.querySelector("[data-bind=cordColor]").value = d.collarColor;
      if (!["name", "notes", "colorName"].includes(k)) draw();
    };
    R.onchange = (e) => {
      const t = e.target; if (t.dataset.bind) saisie = null;
      if (t.id === "vuePNG") vue = t.value; if (t.id === "taillePNG") taille = t.value; if (t.id === "fondPNG") fondTransparent = t.checked;
      if (t.id === "placement" && t.value) placer(t.value);
      if (["text", "font", "tech"].includes(t.dataset.bind)) layers();
      if (t.dataset.bind === "hex") t.reportValidity();
      if (t.dataset.nom !== undefined) { const a = calques()[+t.dataset.nom]; if (a) { saveStep(); a.label = t.value.slice(0, 40); layers(); } }
    };
    R.onkeydown = (e) => {
      const champ = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !["range", "checkbox", "color"].includes(e.target.type), c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (e.key === "Escape" && plein && !active() && !e.defaultPrevented) { action("plein"); return; }
      const f = c && k === "s" ? "save" : c && !champ && k === "z" ? (e.shiftKey ? "redo" : "undo") : c && !champ && k === "y" ? "redo" : c && !champ && k === "d" && active() ? "copy" : null;
      if (f) { e.preventDefault(); action(f).catch((err) => toast(err.message, true)); }
    };
    $("#motif").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) await importer(f); };
    const scene = R.querySelector(".stage");
    scene.ondragover = (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); scene.classList.add("depot"); } };
    scene.ondragleave = (e) => { if (!scene.contains(e.relatedTarget)) scene.classList.remove("depot"); };
    scene.ondrop = async (e) => {
      const f = e.dataTransfer.files[0]; scene.classList.remove("depot"); if (!f) return;
      e.preventDefault();
      const r = R.querySelector(".rn-stage").getBoundingClientRect(), t = studio?.toucher(e.clientX - r.left, e.clientY - r.top);
      if (t?.face) { side = t.face; index = -1; barre(); }
      await importer(f, t?.face ? { x: Math.round(t.x), y: Math.round(t.y) } : {});
    };
    const L = $("#layers");
    L.ondragstart = (e) => { const c = e.target.closest?.("[data-calque]"); if (c) e.dataTransfer.setData("text/rondeau", c.dataset.calque); };
    L.ondragover = (e) => { if ([...e.dataTransfer.types].includes("text/rondeau")) e.preventDefault(); };
    L.ondrop = (e) => {
      const c = e.target.closest("[data-calque]"), i = parseInt(e.dataTransfer.getData("text/rondeau")); if (!c || !Number.isInteger(i)) return;
      e.preventDefault(); e.stopPropagation(); const l = calques(), j = +c.dataset.calque; if (i === j || !l[i]) return;
      saveStep(); const [a] = l.splice(i, 1); l.splice(j, 0, a); index = j; layers(); draw();
    };
    if (classique) saisirMaquette();
  }
  function saisirMaquette() {
    const canvas = $("#piece"); let moving;
    const point = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) * 900) / r.width, ((e.clientY - r.top) * 1200) / r.height]; };
    canvas.onpointerdown = (e) => {
      const [x, y] = point(e), found = calques().findLastIndex((a) => !a.cache && !a.verrou && dedans(a, x, y, 7));
      if (found < 0) return;
      index = found; saveStep(); moving = [x - active().x, y - active().y]; canvas.setPointerCapture(e.pointerId); layers(); draw();
    };
    canvas.onpointermove = (e) => { if (!moving || !active()) return; const [x, y] = point(e); active().x = Math.round(borne(x - moving[0], 0, 900)); active().y = Math.round(borne(y - moving[1], 0, 1200)); draw(); };
    canvas.onlostpointercapture = canvas.onpointerup = () => { if (moving) { moving = null; layers(); } };
  }
  // Placements courants de l'atelier textile, en unités du patron.
  function placements() {
    if (side === "left" || side === "right") return { haut: ["Haut de manche", 450, 320, 80], ...(/^T/.test(d.model) ? {} : { bas: ["Avant-bras", 450, 600, 70] }) };
    if (!manches()) { const y = haut(), s = side === "front" ? 1 : -1; return { gauche: ["Cuisse gauche", 450 + 145 * s, y + 250, 90], droite: ["Cuisse droite", 450 - 145 * s, y + 250, 90], ...(d.model === "Jogging" ? { bas: ["Bas de jambe", 450 + 125 * s, y + 740, 70] } : {}) }; }
    // la capuche rabattue couvre la nuque : les marquages du hoodie descendent d'autant
    const c = d.model === "Hoodie" ? (side === "front" ? 60 : 130) : 0;
    return side === "front" ? { coeur: ["Cœur", 543, 385 + c, 90], centre: ["Poitrine", 450, 410 + c, 280], ventre: ["Grand format", 450, 500, 360] } : { nuque: [c ? "Sous la capuche" : "Nuque", 450, 262 + c, 80], haut: ["Haut du dos", 450, 350 + c, 300], grand: ["Grand dos", 450, 500 + c / 2, 380] };
  }
  function placer(k) {
    const p = placements()[k], a = active(); if (!p || !a) return;
    saveStep(); [a.x, a.y, a.w] = p.slice(1); a.angle = 0; layers(); draw();
  }
  function layers() {
    if (!$("#layers")) return;
    const l = calques(), a = active(), nom = (x) => x.label || x.text || "Texte";
    barre();
    $("#layers").innerHTML = `<small>${FACES[side].toUpperCase()} · ${l.length} ÉLÉMENT(S)</small><div class="pile">${l.map((x, i) => `<div class="calque ${i === index ? "actif" : ""} ${x.cache ? "cache" : ""}" data-calque="${i}" draggable="true">${x.src ? `<img alt="" src="${esc(x.src)}" ${x.negative ? 'class="inverse"' : ""}>` : `<i style="color:${esc(x.ink)}">T</i>`}${cmd("layer" + i, esc(nom(x)), "nom")}${cmd("oeil" + i, x.cache ? "Afficher" : "Masquer", "mini")}${cmd("verrou" + i, x.verrou ? "Libérer" : "Verrouiller", "mini")}</div>`).reverse().join("")}</div>`;
    if (!a) {
      $("#layers").innerHTML += `<p>Ajoutez un visuel, puis glissez-le sur la pièce. Vous pouvez aussi déposer une image directement sur le vêtement.</p>`;
      return;
    }
    const dim = (k, l, min, max, v) => `<label>${l}<span class="reglette"><input type="range" min="${min}" max="${max}" step="1" data-bind="${k}" value="${esc(a[k])}"><input type="number" step="0.1" data-cm="${k}" value="${v.toFixed(1)}" aria-label="${l} en centimètres"><b>cm</b></span></label>`;
    $("#layers").innerHTML += `<div class="reglages stack">` +
      (a.src ? "" : control("text", "Texte", a.text, "text", "maxlength=60") + `<div class="studio-row"><label>Police<select data-bind="font">${options(fonts, a.font)}</select></label>${control("ink", "Encre", a.ink, "color")}</div>` + curseur("esp", "Interlettrage", -10, 80, 1, a.esp || 0) + curseur("arc", "Arc", -360, 360, 5, a.arc || 0)) +
      `<div class="studio-row"><label>Technique<select data-bind="tech">${opt("", "Par défaut", a.tech || "") + options(TECHNIQUES, a.tech || "")}</select></label>
       <label>Placement<select id="placement"><option value="">Choisir…</option>${Object.entries(placements()).map(([k, p]) => opt(k, p[0], "")).join("")}</select></label></div>` +
      dim("w", "Largeur", 20, 870, a.w / 10) + dim("x", "Position X", 0, 900, (a.x - 450) / 10) + dim("y", "Position Y", 0, 1200, (a.y - haut()) / 10) +
      curseur("angle", "Rotation", -180, 180, 1, a.angle) + curseur("opacity", "Opacité", 5, 100, 1, a.opacity) + curseur("etire", "Hauteur en %", 30, 200, 1, a.etire ?? 100) +
      `<label>Répétition<select data-bind="motif">${options({ "": "Unique", grille: "Grille", decale: "Quinconce" }, a.motif || "")}</select></label>` + (a.motif ? curseur("pas", "Espacement", 0, 400, 5, a.pas ?? 50) : "") +
      `<label>Nom du calque<input data-nom="${index}" value="${esc(nom(a))}" maxlength="40"></label><div class="studio-row">` +
      (a.src ? cmd("invert", "Inverser le contraste", a.negative ? "primary" : "") + cmd("detourer", "Retirer le fond uni", a.detoure ? "primary" : "") + cmd("teinter", a.teinte ? "Couleurs d’origine" : "Une seule encre") + (a.teinte ? control("teinte", "Encre", a.teinte, "color") : "") + (a.detoure ? curseur("seuil", "Tolérance du fond", 1, 90, 1, a.seuil ?? 8) : "") : "") +
      cmd("miroir", "Miroir", a.miroir ? "primary" : "") + cmd("center", "Centrer") + cmd("up", "Avancer") + cmd("down", "Reculer") + cmd("copy", "Copier") + cmd("reverse", "Copier sur l’autre face") + cmd("delete", "Supprimer") + "</div></div>";
  }
  function add(extra) {
    const l = (d[side] ||= []);
    if (l.length >= 24) throw Error("24 calques maximum par face.");
    const avant = shot(), p = Object.values(placements())[manches() && side === "front" ? 1 : 0];
    index = l.push({ x: p[1], y: p[2], w: Math.min(210, p[3]), angle: 0, opacity: 100, ...extra }) - 1;
    saveStep(avant); layers(); draw();
  }
  async function importer(f, ou = {}) {
    const start = epoch;
    try {
      validateFile(f);
      const b = await createImageBitmap(f);
      let url;
      for (const n of [2400, 1800, 1400, 1000]) {
        const r = Math.min(1, n / Math.max(b.width, b.height)), c = makeCanvas(Math.max(1, Math.round(b.width * r)), Math.max(1, Math.round(b.height * r))), g = c.getContext("2d");
        g.imageSmoothingQuality = "high"; g.drawImage(b, 0, 0, c.width, c.height); url = c.toDataURL("image/webp", 0.94);
        if (url.length <= 1400000) break;
      }
      b.close();
      if (url.length + JSON.stringify(d).length > 3900000) throw Error("Image trop lourde pour le projet. Réduisez-la.");
      if (start === epoch) add({ src: url, label: f.name.slice(0, 40), ...ou });
    } catch (err) { toast(err.message, true); }
  }
  document.addEventListener?.("paste", (e) => {
    const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith("image/"));
    if (root() && f && !busy) { e.preventDefault(); importer(f); }
  });
  function selection(g) {
    const a = active(); if (!a || a.cache) return;
    const h = height(a);
    g.save(); g.translate(a.x, a.y); g.rotate((a.angle * Math.PI) / 180); g.setLineDash([9, 7]); g.lineWidth = 2; g.strokeStyle = "#3483ff"; g.strokeRect(-a.w / 2 - 7, -h / 2 - 7, a.w + 14, h + 14); g.restore();
  }

  // ---------------------------------------------------------------- sorties
  function telecharger(blob, nom) {
    if (!blob) throw Error("Export interrompu.");
    const a = document.createElement("a");
    a.download = nom; a.href = URL.createObjectURL(blob); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  const enBlob = (c, type = "image/png", q) => new Promise((ok) => c.toBlob(ok, type, q));
  /** Inscrit la résolution physique dans le PNG : les logiciels d'impression retrouvent les vraies dimensions. */
  async function enPNG(c, dpi) {
    const b = await enBlob(c); if (!b) throw Error("Export interrompu.");
    const src = new Uint8Array(await b.arrayBuffer()), bloc = new Uint8Array(21), v = new DataView(bloc.buffer), ppm = Math.round(dpi / 0.0254);
    v.setUint32(0, 9); bloc.set([112, 72, 89, 115], 4); v.setUint32(8, ppm); v.setUint32(12, ppm); bloc[16] = 1;
    let crc = ~0; for (let i = 4; i < 17; i++) { crc ^= bloc[i]; for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); }
    v.setUint32(17, ~crc >>> 0);
    return new Blob([src.slice(0, 33), bloc, src.slice(33)], { type: "image/png" });
  }
  /** Prépare la scène en pleine définition, exécute le travail, puis rend la main à l'écran. */
  async function enScene(travail, k = 3.4) {
    const doc = d, ctrl = run, r = await (task ??= creer());
    if (!r) throw Error("Chargement en cours.");
    await charger();
    if (ctrl?.signal.aborted || d !== doc || !root()) return null;
    await r.update($("#rn-studio"), settings(), prints(k, true), null);
    if (ctrl?.signal.aborted || d !== doc) return null;
    try { return await travail(r); } finally { envoye = {}; draw(); }
  }
  const nomFichier = (x) => "RONDEAU-" + (d.name || d.model).normalize("NFD").replace(/[^\w]+/g, "-").slice(0, 40) + "-" + x + ".png";
  // Motifs aplatis sans les données de travail (notes, nom, calques, caméra).
  async function motifs() {
    const { emballer } = await import("./images/scene/studio.js"), s = settings(), k = 1.5;
    const parts = Object.fromEntries(Object.keys(FACES).map((f) => [f, peindre(f, k)]));
    const manche = !!(parts.left || parts.right), tech = Object.keys(FACES).flatMap((f) => (parts[f] ? calques(f).filter((a) => !a.cache).map(technique) : [])), uni = new Set(tech).size < 2 ? tech[0] || "impression" : null;
    const base = { model: d.model, light: ["doux", "face", "gauche", "droite"].includes(s.light) ? s.light : "doux", exposure: s.exposure, sleeve: manches() ? d.sleeveColor || null : null, collar: d.collarColor || null };
    const encoder = (canvas) => {
      const large = canvas.width / canvas.height > 2;
      for (const h of [1800, 1440, 1200, 960, 720, 480]) {
        const H = Math.min(h, canvas.height), c = makeCanvas(Math.round((canvas.width * H) / canvas.height), H); c.getContext("2d").drawImage(canvas, 0, 0, c.width, H);
        const url = c.toDataURL("image/webp", large ? 0.93 : 0.95);
        if (url.startsWith("data:image/webp;base64,") && url.length <= 560000) return url;
      }
      throw Error("Motif trop lourd pour la vitrine. Simplifiez les images.");
    };
    const vide = makeCanvas(900, 1200), simple = [parts.front, parts.back].map((p) => encoder(p?.encre || vide)), reduit = ["impression", "broderie", "flocage"];
    const ancien = { front: simple[0], back: simple[1], studio: { ...base, effect: reduit.includes(uni) ? uni : "impression" } };
    // Les réglages récents ne partent que s'ils servent : une création simple reste lisible par la migration 04.
    const plus = {}, st = d.studio || {};
    if (d.ribColor) plus.rib = d.ribColor; if (d.cordColor) plus.cord = d.cordColor;
    if (st.fabric && st.fabric !== (/^T-shirt/.test(d.model) ? "jersey" : "molleton")) plus.fabric = st.fabric;
    for (const [c, f] of [["chine", 0], ["lavage", 0], ["angle", 0], ["contraste", 0.5]]) if (st[c] !== undefined && st[c] !== f) plus[c] = st[c];
    const planche = manche || !uni;
    if (!planche && !Object.keys(plus).length && reduit.includes(uni) && s.light === base.light) return ancien;
    const [front, back] = planche ? [encoder(emballer([parts.front, parts.left])), encoder(emballer([parts.back, parts.right]))] : simple;
    return { front, back, studio: { ...base, light: s.light, effect: uni || "impression", ...plus }, secours: ancien };
  }
  async function toShop(aller = true) {
    const doc = d, owner = user.id;
    if (!Object.keys(FACES).some((f) => calques(f).some((a) => !a.cache)) && !(await ask("Transférer un vêtement uni ?", "Aucun visuel n’est posé sur cette création.", "Continuer"))) return;
    if (aller && !(await enregistrer())) return;
    await charger();
    const m = await motifs();
    if (!root() || d !== doc || user?.id !== owner) return;
    SceneAdmin.preparer({ name: d.name || d.model, color: d.color, ...m, doc }, owner);
    if (d.produit) SceneAdmin.renommer(d.produit.id);
    if (aller) location.hash = "scene";
  }
  async function produit() {
    const doc = d, owner = user.id;
    let photos;
    if (classique) photos = [["devant", draw("front", "export")], ["dos", draw("back", "export")]];
    else photos = await enScene((r) => ["devant", "dos", "biais", "biaisdos"].map((v) => [v, r.photo(v, 1350, 1800, { fond: "#f1f1ef" })]));
    if (!photos) return;
    const list = [];
    for (const [nom, c] of photos) { const b = await enBlob(c, "image/jpeg", 0.92); if (!b) throw Error("Export impossible."); list.push(new File([b], nom + ".jpg", { type: "image/jpeg" })); }
    if (!classique) await toShop(false);
    if (!root() || d !== doc || user?.id !== owner) return;
    const info = { name: d.name || d.model, categoryId: state.categories.find((c) => c.name === (manches() ? "Hauts" : "Bas"))?.id };
    // En démo, la fiche est créée dans cet onglet seulement.
    if (typeof ficheEssai === "function") return ficheEssai({ ...info, hex: d.color, colorName: d.colorName || d.color, material: TISSUS[matiere()] }, list);
    openProduct(info);
    fichePrete = { fenetre: editing, doc };
    tones[0].hex = d.color; tones[0].name = d.colorName || d.color; drawTone(0); attach(list);
  }
  async function fiche() {
    const vues = classique ? [draw("front", "export"), draw("back", "export")] : await enScene((r) => ["devant", "dos"].map((v) => r.photo(v, 1200, 1600, { fond: "#ffffff" })));
    if (!vues) return;
    $("#printStudio")?.remove();
    const sheet = document.createElement("section"), ici = side;
    const lignes = Object.keys(FACES).flatMap((f) => { side = f; const h = haut(); return calques(f).filter((a) => !a.cache).map((a) => `<tr><td>${FACES[f]}</td><td>${esc(a.label || a.text || "Texte")}</td><td>${TECHNIQUES[technique(a)]}</td><td>${nombre(a.w)} × ${nombre(height(a))} cm</td><td>${Math.abs(a.x - 450) < 0.6 ? "centré" : nombre(Math.abs(a.x - 450)) + " cm " + (a.x > 450 ? "à droite" : "à gauche")}</td><td>${nombre(a.y - height(a) / 2 - h)} cm</td><td>${nombre(a.angle * 10)}°</td><td>${esc(a.src ? a.teinte || "Fichier" : a.ink)}</td></tr>`); }).join("");
    side = ici;
    const zones = [["Tissu", d.color], manches() && ["Manches", d.sleeveColor || d.color], [manches() ? (d.model === "Hoodie" ? "Capuche" : "Col") : "Ceinture", d.collarColor || d.color], ["Sweat", "Hoodie", "Jogging"].includes(d.model) && ["Bords-côtes", d.ribColor || d.color], ["Hoodie", "Jogging", "Short"].includes(d.model) && ["Cordon", d.cordColor || d.collarColor || d.color]].filter(Boolean);
    sheet.id = "printStudio";
    sheet.innerHTML = `<h1>RONDEAU · ${esc(d.name || d.model)}</h1><p>${esc(d.model)} · ${TISSUS[matiere()]} · ${esc(d.colorName)}</p><div class="vues"></div><p>${zones.map(([n, c]) => `<span class="puce" style="background:${esc(c)}"></span>${n} ${esc(c)}`).join(" &nbsp; ")}</p>${lignes ? `<table><thead><tr><th>Face</th><th>Visuel</th><th>Technique</th><th>Dimensions</th><th>Axe (vu de face)</th><th>Sous ${manches() ? "l’encolure / l’épaule" : "la ceinture"}</th><th>Rotation</th><th>Encre</th></tr></thead><tbody>${lignes}</tbody></table>` : ""}<p style="white-space:pre-wrap">${esc(d.notes)}</p><p>Maquette indicative · dimensions à valider sur échantillon</p>`;
    sheet.querySelector(".vues").append(...vues);
    document.body.append(sheet); window.print(); sheet.remove();
  }

  // Rendu V2 d’origine pour les navigateurs sans décodage WebP.
  function drawClassic(face = side, mode = "edit") {
    const canvas = mode === "edit" ? $("#piece") : document.createElement("canvas");
    if (!canvas) return;
    canvas.width = 900;
    canvas.height = 1200;
    const g = canvas.getContext("2d");
    g.lineJoin = "round";
    const front = face === "front",
      hood = d.model === "Hoodie",
      jog = d.model === "Jogging",
      short = d.model === "Short";
    const outline = new Path2D(models[d.model]);
    const stroke = (path, fill = null, color = "#1114", w = 3) => {
      const p = typeof path === "string" ? new Path2D(path) : path;
      if (fill) {
        g.fillStyle = fill;
        g.fill(p);
      }
      g.strokeStyle = color;
      g.lineWidth = w;
      g.stroke(p);
    };
    if (mode !== "motif") {
      g.fillStyle = "#F0F0EE";
      g.fillRect(0, 0, 900, 1200);
      const grad = g.createLinearGradient(180, 0, 720, 28);
      for (let [t, k] of [
        [0, "#0002"],
        [0.12, "#fff2"],
        [0.24, "#0001"],
        [0.47, "#ffffff0d"],
        [0.76, "#0001"],
        [0.9, "#fff1"],
        [1, "#0002"],
      ])
        grad.addColorStop(t, k);
      g.save();
      g.shadowColor = "#1113";
      g.shadowBlur = 42;
      g.shadowOffsetY = 25;
      stroke(outline, d.color);
      g.restore();
      stroke(outline, grad);
      g.save();
      g.clip(outline);
      if (jog || short) {
        let y = jog ? 178 : 348;
        stroke(
          `M170 ${y} Q450 ${y - 32} 730 ${y} M450 ${y - 14}v300 M220 ${y + 145}l99 -149 M680 ${y + 145}l-99 -149`,
        );
        if (!front) stroke(`M490 ${y + 35}h138v118l-69 30-69-30Z`);
        stroke(jog ? "M224 1014H420 M480 1014H680" : "M130 825L423 858 M477 858L770 825");
      } else {
        stroke(
          hood
            ? "M219 978Q450 1000 681 978 M210 340 Q280 485 242 610 M690 340 Q620 485 658 610"
            : "M220 955Q450 973 680 955 M221 228 Q267 374 248 500 M679 228 Q633 374 652 500",
        );
        if (hood && front) stroke("M332 708H568Q576 812 635 837V941H265V837Q324 812 332 708Z", "#00000009");
        if (!hood) {
          stroke(front ? "M338 180 C332 342 568 342 562 180Z" : "M338 180Q450 290 562 180Z", "#0003");
          stroke(front ? "M318 185C311 365 589 365 582 185" : "M318 185Q450 320 582 185", null, "#1114", 7);
        }
      }
      g.restore();
      if (hood && front) {
        stroke("M450 334 Q240 261 337 158 Q450 15 563 158 Q660 261 450 334Z", d.color);
        stroke("M352 218 Q450 146 548 218 L450 331Z", "#0005");
        stroke("M416 324L403 459 M484 324L497 459", null, "#ddd", 7);
      }
    }
    g.save();
    g.clip(outline);
    paintLayers(g, face);
    g.restore();
    if (hood && !front && mode !== "motif") {
      stroke("M306 268 Q284 60 450 98 Q616 60 594 268 Q570 435 450 465 Q330 435 306 268Z", d.color);
      stroke("M450 100V463");
    }
    if (mode === "edit") selection(g);
    return canvas;
  }
  async function action(k) {
    if (!user || !state || busy) return;
    if (k === "volume" || k === "plan") {
      const next = k === "volume"; if (mode3d === next) return;
      if (next && classique) throw Error("La 3D est indisponible sur cet appareil.");
      mode3d = next; barre(); sync3d((next && d.studio?.camera) || { spin: SPIN[side] }); return;
    }
    if (k === "plein") { plein = !plein; barre(); studio?.request(); return; }
    if (k === "grille") { grille = !grille; barre(); studio?.request(); return; }
    if (k === "resetColors") { saveStep(); for (const c of ["sleeveColor", "collarColor", "ribColor", "cordColor"]) delete d[c]; $("#zones").innerHTML = couleurs(); barre(); draw(); return; }
    if (k === "reprendre") { if (changed && !(await ask("Reprendre l’ancienne création ?", "La création affichée sera remplacée.", "Reprendre"))) return; const b = await brouillon("get"); if (b && valide(b.d)) { reset(b.d, b.ref || {}); changed = true; mount(); } return; }
    if (k === "oublier") { await brouillon("delete"); $("#reprise").hidden = true; if (changed) mark(); return; }
    if (k === "png3d") {
      if (classique) return action("png");
      const H = +taille, W = H * 0.75, fond = fondTransparent ? null : settings().bg, v = vue;
      const c = await enScene((r) => (v === "planche" ? r.planche(W / 2, H / 2, { fond }) : r.photo(v, W, H, { fond })));
      if (c) telecharger(await enBlob(c), nomFichier("3D-" + v + "-" + c.width + "x" + c.height));
      return;
    }
    if (k === "transfer") return toShop();
    if (k === "article") return reprendreArticle($("#articles").value);
    if (k === "rechargerArticle") return reprendreArticle(d.produit.id, $("#tonArticle")?.value || d.produit.ton, true);
    if (k === "origineArticle") return reprendreArticle(d.produit.id, $("#tonArticle")?.value || d.produit.ton, true, true);
    if (k === "actualiser") return actualiser();
    if (k === "product") return produit();
    if (k === "sheet") return fiche();
    if (k === "png") {
      const f = side; let c;
      if (classique) { await charger(); c = draw(f, "export"); } else c = await enScene((r) => r.photo(f, 1800, 2400));
      if (c) telecharger(await enBlob(c), nomFichier(f)); return;
    }
    if (k === "motif") { await charger(); const c = makeCanvas(2700, 3600), g = c.getContext("2d"); g.scale(3, 3); paintLayers(g, side); telecharger(await enPNG(c, 76.2), nomFichier(side + "-motif")); return; }
    if (k === "impression") {
      // fichier recadré sur le marquage, à l'échelle 1 et 300 points par pouce
      await charger(); const l = calques().filter((a) => !a.cache); if (!l.length) throw Error("Ajoutez d’abord un visuel sur cette face.");
      const b = [900, 1200, 0, 0];
      if (l.some((a) => a.motif)) b.splice(0, 4, 0, 0, 900, 1200);
      else for (const a of l) { const r = (a.angle * Math.PI) / 180, h = height(a), X = (Math.abs(a.w * Math.cos(r)) + Math.abs(h * Math.sin(r))) / 2 + 3, Y = (Math.abs(a.w * Math.sin(r)) + Math.abs(h * Math.cos(r))) / 2 + 3; b[0] = Math.min(b[0], a.x - X); b[1] = Math.min(b[1], a.y - Y); b[2] = Math.max(b[2], a.x + X); b[3] = Math.max(b[3], a.y + Y); }
      const w = b[2] - b[0], h = b[3] - b[1], k300 = 300 / 25.4, e = Math.min(k300, 9000 / Math.max(w, h)), c = makeCanvas(Math.round(w * e), Math.round(h * e)), g = c.getContext("2d");
      g.scale(e, e); g.translate(-b[0], -b[1]); g.imageSmoothingQuality = "high"; paintLayers(g, side);
      telecharger(await enPNG(c, e * 25.4), nomFichier(`${side}-impression-${nombre(w)}x${nombre(h)}cm`));
      if (e < k300 - 0.01) toast(`Marquage très grand : fichier à ${Math.round(e * 25.4)} dpi.`);
      return;
    }
    if (k === "import") return $("#motif").click();
    const sombre = parseInt(d.color.slice(1, 3), 16) < 120;
    if (k === "text") return add({ text: "RONDEAU", font: "Inter", ink: sombre ? "#FFFFFF" : "#111111" });
    if (k === "logo") return add({ src: "images/wordmark.webp", label: "RONDEAU", negative: sombre, detoure: true, seuil: 45 });
    if (k === "undo") return restore(stack, future);
    if (k === "redo") return restore(future, stack);
    if (Object.hasOwn(FACES, k)) {
      side = k; index = calques().length - 1; layers();
      if (classique) draw(); else if (studio) { poseVoulue = null; studio.tourner(k); draw(); } else sync3d({ spin: SPIN[k] });
      return;
    }
    const n = /^(layer|oeil|verrou)(\d+)$/.exec(k);
    if (n) {
      const a = calques()[+n[2]]; if (!a) return;
      if (n[1] === "layer") index = +n[2]; else { saveStep(); const c = n[1] === "oeil" ? "cache" : "verrou"; if (a[c]) delete a[c]; else a[c] = true; }
      layers(); draw(); studio?.request(); return;
    }
    if (hex.test(k)) { saveStep(); d.color = k; $("[data-bind=color]").value = k; $("[data-bind=hex]").value = k; $("#zones").innerHTML = couleurs(); barre(); draw(); return; }
    const owner = user.id, api = (op, payload) => rpc("r2_manage", { op, payload });
    if (["new", "open", "archive"].includes(k) && changed && !(await ask("Quitter la création ?", "Les modifications locales ne sont pas enregistrées.", "Continuer"))) return;
    if (k === "new") { await brouillon("delete").catch(() => {}); reset(); mount(); return; }
    if (k === "clone") { ref = {}; delete d.produit; d.name = (d.name + " (copie)").slice(0, 100); mark(); mount(); return; }
    if (k === "open" || k === "archive") {
      const id = $("#models").value, meta = state.designs.find((x) => x.id === id);
      if (!meta) throw Error("Sélectionnez un projet.");
      if (k === "archive") {
        if (!(await ask("Archiver cette création ?", meta.name, "Archiver"))) return;
        await api("archive", { id, version: meta.version });
        if (user?.id !== owner) return;
        state.designs = state.designs.filter((x) => x.id !== id);
        if (ref.id === id) reset();
      } else {
        const obj = await api("design", { id });
        if (user?.id !== owner) return;
        await document.fonts?.ready;
        const { data, notes } = moderniser(obj?.data);
        if (!valide(data)) throw Error("Ce projet contient des éléments illisibles. Il n’a pas été modifié dans la base.");
        await brouillon("delete").catch(() => {});
        reset(data, { id, version: obj.version });
        if (notes.length) toast("Ancienne création adaptée : " + notes.join(", ") + ". L’original reste intact tant que vous n’enregistrez pas.");
      }
      mount(); return;
    }
    if (k === "save") { await enregistrer(); return; }
    const a = active(), arr = calques();
    if (!a) return;
    saveStep();
    if (k === "delete") { arr.splice(index, 1); index = arr.length - 1; }
    if (k === "invert") a.negative = !a.negative;
    if (k === "detourer") a.detoure = !a.detoure;
    if (k === "teinter") { if (a.teinte) delete a.teinte; else a.teinte = sombre ? "#ffffff" : "#111111"; }
    if (k === "miroir") a.miroir = !a.miroir;
    if (k === "center") a.x = 450;
    if (k === "copy" && arr.length < 24) index = arr.push({ ...a, y: Math.min(1200, a.y + 60) }) - 1;
    if (k === "reverse") {
      const f = { front: "back", back: "front", left: "right", right: "left" }[side], other = (d[f] ||= []);
      if (other.length < 24) { other.push({ ...a }); toast("Copié sur l’autre face."); }
    }
    if (k === "up" || k === "down") { arr.splice(index, 1); index = borne(index + (k === "up" ? 1 : -1), 0, arr.length); arr.splice(index, 0, a); }
    layers(); draw();
  }
  return { shell, mount, ouvrirArticle, publication, archiver, reset, pause, moderniser, dirty: () => changed };
})();
