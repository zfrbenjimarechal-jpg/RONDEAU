Client.count();
rpc("rn_catalogue")
  .then(({ site, zones }) => {
    const email = document.getElementById("email");
    if (/^[^\s?&#@]+@[^\s?&#@]+$/.test(site.contact || "")) {
      const a = document.createElement("a");
      a.textContent = site.contact;
      a.href = "mailto:" + encodeURIComponent(site.contact).replace("%40", "@");
      email.replaceChildren(a);
    }
    document.getElementById("address").textContent = [site.address, site.phone].filter(Boolean).join(" · ");
    const price = (v) =>
      new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(v / 100);
    const details = (zones || []).map((z) =>
      [
        z.name,
        z.countries.join(", "),
        price(z.fee),
        z.free_from != null ? "offerte dès " + price(z.free_from) : "",
        z.eta,
      ]
        .filter(Boolean)
        .join(" · "),
    );
    if (site.shipping || details.length)
      document.getElementById("zones").textContent = [site.shipping, ...details].filter(Boolean).join(" / ");
  })
  .catch(() => {});
