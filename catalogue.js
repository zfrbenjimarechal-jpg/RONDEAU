"use strict";
let ARTICLES = [],
  SITE = {},
  CATEGORIES = [],
  COLLECTIONS = [],
  loaded = false;
const ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "Unique"];
const routeCat = (c) =>
  ["Hauts", "Bas", "Accessoires"].includes(c.name) ? c.name.toLowerCase() : "categorie-" + c.id;
const routeCollection = (c) => "collection-" + c.id;
const discounted = (price, percent) =>
  Math.round((Math.round(price * 100) * (10000 - Math.round(percent * 100))) / 10000) / 100;
function importCatalogue(doc) {
  SITE = doc.site || {};
  CATEGORIES = doc.categories;
  COLLECTIONS = doc.collections;
  ARTICLES = doc.products
    .filter((p) => p.active === true && !p.removed)
    .map((p) => {
      const full = Number(p.price);
      return {
        id: p.id,
        nom: p.name,
        categorie: p.category,
        couleur: p.color,
        initial: full,
        prix: Math.min(full, Number(p.sale ?? full), discounted(full, doc.discount || 0)),
        tailles: Object.keys(p.stock)
          .filter((k) => p.stock[k] > 0)
          .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)),
        stock: p.stock,
        nouveau: p.fresh,
        photos: p.images,
        description: p.description,
        matiere: p.material,
        entretien: p.care,
      };
    });
}
