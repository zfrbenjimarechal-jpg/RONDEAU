"use strict";
let ARTICLES = [],
  SITE = {},
  CATEGORIES = [],
  COLLECTIONS = [],
  loaded = false;
const ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "Unique"];
const routeCat = (c) =>
  ["Hauts", "Bas", "Accessoires"].includes(c.name) ? c.name.toLowerCase() : "categorie-" + c.id;
const routeCollection = (c) => "collection-" + c.id;
const discounted = (price, percent) =>
  Math.round((Math.round(price * 100) * (10000 - Math.round(percent * 100))) / 10000) / 100;
function compareSizes(a, b) {
  const rank = (s) => (ORDER.includes(s) ? ORDER.indexOf(s) : ORDER.length);
  return rank(a) - rank(b) || a.localeCompare(b, "fr", { numeric: true });
}
function importCatalogue(doc) {
  SITE = doc.site || {};
  CATEGORIES = doc.categories;
  COLLECTIONS = doc.collections;
  ARTICLES = doc.products
    .filter((p) => p.active === true && !p.removed)
    .map((p) => {
      const full = Number(p.price);
      // Lecture transitoire d'une réponse V1.3. Les écritures admin exigent la V1.4.
      const colors = (
        p.colors?.length
          ? p.colors
          : [{ id: p.id, name: p.color, hex: "#999999", main: true, images: p.images, stock: p.stock }]
      ).map((c) => ({
        colorId: c.id,
        couleur: c.name,
        hex: /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#999999",
        main: c.main,
        photos: c.images || [],
        stock: c.stock,
        offered: Object.keys(c.stock).sort(compareSizes),
        tailles: Object.keys(c.stock)
          .filter((k) => c.stock[k] > 0)
          .sort(compareSizes),
      }));
      return {
        id: p.id,
        nom: p.name,
        categorie: p.category,
        initial: full,
        prix: Math.min(full, Number(p.sale ?? full), discounted(full, doc.discount || 0)),
        nouveau: p.fresh,
        description: p.description,
        matiere: p.material,
        entretien: p.care,
        colors,
        ...(colors.find((c) => c.main) || colors[0]),
      };
    });
}
// Une ligne de panier correspond toujours à un identifiant précis, jamais à une position dans la liste.
function variant(product, id) {
  const color = product?.colors.find((c) => c.colorId === id);
  return color ? { ...product, ...color } : null;
}
const variantLine = (line) => variant(item(line.id), line.colorId ?? line.id);
const productHash = (a) => "#article/" + a.id + "?couleur=" + a.colorId;
const compatible = (c, o) =>
  (!o.dispo || c.tailles.length > 0) &&
  (!o.color.length || o.color.includes(c.couleur)) &&
  (!o.size.length || o.size.some((s) => c.tailles.includes(s)));
const featuredCollections = () =>
  COLLECTIONS.filter((c) => c.featured).sort((a, b) => Number(!!b.signature) - Number(!!a.signature));
