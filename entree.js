// Les tracés proviennent du mot-symbole du pied de page, sans police de substitution.
(() => {
  const logo = document.querySelector(".sig-mot");
  if (!logo || !window.matchMedia || !logo.animate || document.prerendering) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || (location.hash && location.hash !== "#accueil") || location.search) return;
  try {
    if (sessionStorage.getItem("rn-intro")) return;
    sessionStorage.setItem("rn-intro", "1");
  } catch { return; }

  const layer = document.createElement("button");
  layer.type = "button";
  layer.id = "rn-entree";
  layer.setAttribute("aria-label", "Passer l’introduction RONDEAU");
  const ctrl = new AbortController();
  const end = () => { ctrl.abort(); layer.remove(); };
  const timer = setTimeout(end, 2420);
  ctrl.signal.onabort = () => clearTimeout(timer);
  layer.onclick = end;
  const opts = {signal:ctrl.signal};
  window.addEventListener("keydown",end,opts);
  window.addEventListener("hashchange",end,opts);
  window.addEventListener("pagehide",end,opts);
  motion.addEventListener("change",end,opts);
  const mark = logo.querySelector(".sig-trait path").cloneNode(true);
  const word = logo.cloneNode(true);
  word.querySelector(".sig-trait").remove();
  word.querySelectorAll("[class]").forEach(el => el.removeAttribute("class"));
  word.removeAttribute("class");
  word.setAttribute("aria-hidden","true");
  // Les soies du pinceau progressent à des vitesses légèrement différentes.
  const strokes = Array.from({length:110},(_,i)=>{
    const y = 8*i-40;
    const jitter = Math.sin(i*17)*55;
    return `<path d="M-250 ${y+55} Q1800 ${y-60} 4750 ${y+jitter*.5}" stroke-width="${10+i%6}" style="animation-delay:${475+jitter+(i%7)*10}ms"/>`;
  }).join("");
  layer.innerHTML = `<svg aria-hidden="true" viewBox="-390 -390 780 780" fill="currentColor"></svg>`;
  layer.firstChild.append(mark);
  word.insertAdjacentHTML("afterbegin",`<defs><mask id="rn-brush" maskUnits="userSpaceOnUse" x="-100" y="-100" width="4600" height="950"><g stroke="white" fill="none">${strokes}</g></mask></defs>`);
  const paint = document.createElementNS("http://www.w3.org/2000/svg","g");
  paint.setAttribute("mask","url(#rn-brush)");
  paint.append(...word.querySelectorAll(":scope > g"));
  word.append(paint);
  layer.append(word);
  document.body.append(layer);
})();
