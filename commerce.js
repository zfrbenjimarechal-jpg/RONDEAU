"use strict";
const Commerce = (() => {
  const label = (s) =>
    ({
      pending: "En attente",
      paid: "Payée",
      preparing: "En préparation",
      shipped: "Expédiée",
      delivered: "Livrée",
      cancelled: "Annulée",
      refunded: "Remboursée",
      partial: "Remboursement partiel",
      failed: "Tentative échouée",
    })[s] || "À vérifier";
  const address = (a) => [a.recipient, a.street, a.postal, a.city, a.country].join(" · ");
  function order(o, esc, money) {
    const q = o.snapshot;
    return `<div class="order-detail"><p>${esc(address(o.address))}</p>
 ${q.lines.map((l) => `<p>${esc(l.name)} · ${esc(l.color)} · ${esc(l.size)} × ${l.qty} — ${money((l.unit * l.qty) / 100)}</p>`).join("")}
 <p>${esc(q.zone)} · ${money(q.fee / 100)} · ${esc(q.eta)} ${q.saving ? " · Remise " + money(q.saving / 100) : ""}</p>
 ${o.refunded ? "<p>Remboursé · " + money(o.refunded / 100) + "</p>" : ""}${o.tracking ? "<p>Suivi · " + esc(o.carrier) + " " + esc(o.tracking) + "</p>" : ""}
 <ol>${o.history.map((h) => `<li>${new Date(h.at).toLocaleString("fr-FR")} · ${label(h.status)}</li>`).join("")}</ol></div>`;
  }
  return { order, label, address };
})();
