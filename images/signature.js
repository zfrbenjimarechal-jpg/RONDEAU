/* Signature X3. Les contours et les centres viennent du dessin RONDEAU.
   Le SVG reste lisible seul, y compris sans animation ou hors connexion. */
(() => {
  const foot = document.querySelector("footer.signature");
  if (!foot || !window.IntersectionObserver || !foot.animate || !window.matchMedia) return;

  const area = foot.querySelector(".sig-marque");
  const mark = area.querySelector(".sig-trait");
  const letters = Array.from(area.querySelectorAll("[data-lettre]"));
  const names = letters.map((el) => el.dataset.lettre);
  const centers = letters.map((el) => el.dataset.centre.split(" ").map(Number));
  const width = area.querySelector("svg").viewBox.baseVal.width;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const home = names.indexOf("O");
  const cycle = [home, names.indexOf("D"), names.indexOf("U")];
  const ease = "cubic-bezier(.2,.8,.2,1)";
  let current = home,
    visible = false,
    playing = false;
  let flight = null,
    timer = null,
    pending = null;

  function place(i) {
    letters[current].classList.remove("sig-remplace");
    current = i;
    letters[i].classList.add("sig-remplace");
    mark.setAttribute("transform", "translate(" + centers[i].join(" ") + ")");
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || flight) return;
    timer = setTimeout(() => {
      const next = cycle[(cycle.indexOf(current) + 1) % cycle.length];
      jump(next);
    }, 2700);
  }

  function move(frames, duration) {
    flight = mark.animate(frames, { duration });
    flight.onfinish = () => {
      flight = null;
      const next = pending;
      pending = null;
      if (next !== null && next !== current) jump(next);
      else schedule();
    };
  }

  function jump(index) {
    if (!playing) return;
    clearTimeout(timer);
    if (flight) {
      // Une seule cible en attente, même si on traverse toutes les lettres.
      pending = index;
      return;
    }
    if (index === current) return schedule();
    const [x0, y0] = centers[current];
    const [x1, y1] = centers[index];
    const direction = Math.sign(x1 - x0);
    const height = Math.min(524, 400 + Math.abs(x1 - x0) * 0.095);
    // Le navigateur interpole les transformations dans le repère du SVG.
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24,
        k = t * t * (3 - 2 * t);
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k - 4 * height * t * (1 - t);
      const s = 1 - 0.37 * Math.sin(Math.PI * t);
      return { transform: `translate(${x}px,${y}px) rotate(${direction * 360 * k}deg) scale(${s})` };
    });
    place(index);
    move(frames, 590);
  }

  function sync() {
    const active = visible && !document.hidden && !reduced.matches;
    if (reduced.matches) {
      foot.querySelectorAll(".foot-top nav").forEach(el => el.getAnimations().forEach(a => a.cancel()));
    }
    if (playing === active) return;
    playing = active;
    area.classList.toggle("sig-animee", playing);
    if (!playing) {
      clearTimeout(timer);
      pending = null;
      if (flight) flight.onfinish = null;
      flight = null;
      for (const el of [mark, ...letters]) el.getAnimations().forEach((a) => a.cancel());
      place(home);
      return;
    }
    letters.forEach((el, i) => {
      if (i !== home)
        el.animate(
          [
            { transform: "translateY(38%) rotate(6deg)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 600, delay: i * 44, easing: ease, fill: "backwards" },
        );
    });
    const [x, y] = centers[home];
    move(
      [
        {
          transform: `translate(${x + 500}px,${y - 275}px) rotate(165deg) scale(.5)`,
          opacity: 0,
          easing: ease,
        },
        { transform: `translate(${x}px,${y + 24}px) rotate(-8deg) scale(.97)`, opacity: 1, offset: 0.74 },
        { transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 },
      ],
      860,
    );
  }

  function target(e) {
    if (!playing) return;
    const box = area.getBoundingClientRect();
    const x = (width * (e.clientX - box.left)) / box.width;
    const i = centers.reduce(
      (best, c, j) => (Math.abs(c[0] - x) < Math.abs(centers[best][0] - x) ? j : best),
      0,
    );
    if (i !== (pending ?? current)) jump(i);
  }
  area.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") target(e);
  });
  area.addEventListener("pointerdown", target, { passive: true });

  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === area) {
        visible = entry.isIntersecting;
        sync();
      } else if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        if (!reduced.matches) {
          foot
            .querySelectorAll(".foot-top nav")
            .forEach((el, i) =>
              el.animate([{ transform: "translateY(12px)" }, { transform: "none" }], {
                easing: ease,
                delay: i * 60,
                duration: 530,
                fill: "backwards",
              }),
            );
        }
      }
    }
  });
  observer.observe(area);
  observer.observe(foot.querySelector(".foot-top"));
})();
