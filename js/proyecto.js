{
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll ---------- */
  if (!calm && window.Lenis) new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.95 });

  /* ---------- Título a todo el ancho ---------- */
  const title = $("#titulo");
  const text = title.textContent.trim();
  title.setAttribute("aria-label", text);
  title.innerHTML = text
    .split(" ")
    .map(
      (w) =>
        `<span class="pal" aria-hidden="true">${[...w].map((c) => `<i style="--w:60">${c}</i>`).join("")}</span>`,
    )
    .join(" ");
  const letters = $$("i", title);
  const fitTitle = () => {
    const wide = innerWidth > 760;
    title.style.whiteSpace = wide ? "nowrap" : "normal";
    title.style.fontSize = "100px";
    const base = wide
      ? $$(".pal", title).reduce((a, w) => a + w.offsetWidth, 0) + (text.split(" ").length - 1) * 26
      : Math.max(...$$(".pal", title).map((w) => w.offsetWidth));
    title.style.fontSize = Math.min((97 * title.clientWidth) / base, innerHeight * 0.44) + "px";
  };
  const restTitle = () => letters.forEach((l) => l.style.setProperty("--w", 100));
  for (const l of letters) l.style.setProperty("--w", 100);
  title.classList.add("quieto");
  const ready = () => {
    fitTitle();
    title.classList.remove("quieto");
  };
  document.fonts.load("900 40px Anybody").then(ready, ready);
  addEventListener("resize", fitTitle);
  title.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const near = letters.map((l) => {
      const q = l.getBoundingClientRect();
      return Math.exp(-(((e.clientX - q.left - q.width / 2) / (innerWidth * 0.12)) ** 2));
    });
    const mean = near.reduce((a, n) => a + n, 0) / near.length;
    letters.forEach((l, i) =>
      l.style.setProperty("--w", Math.max(55, Math.min(150, 100 + 60 * (near[i] - mean))).toFixed(1)),
    );
  });
  title.addEventListener("pointerleave", restTitle);

  /* ---------- Botones ---------- */
  const label = (el, value) => {
    el.setAttribute("aria-label", value);
    el.innerHTML = `<span class="lab" aria-hidden="true">${[...value]
      .map((c, i) => `<i style="--i:${i}">${c}</i>`)
      .join("")}</span>`;
  };
  for (const el of $$(".links a")) {
    el.classList.add("btn");
    label(el, el.textContent.trim());
    const ink = (e) => {
      const q = el.getBoundingClientRect();
      el.style.setProperty("--x", e.clientX - q.left + "px");
      el.style.setProperty("--y", e.clientY - q.top + "px");
      el.style.setProperty("--d", 2.1 * Math.hypot(q.width, q.height) + "px");
    };
    el.addEventListener("pointerenter", ink);
    el.addEventListener("pointerleave", ink);
  }
  for (const el of $$(".top a")) {
    el.classList.add("roll");
    label(el, el.textContent.trim());
  }

  /* ---------- Antes y después ---------- */
  for (const w of $$(".wipe")) {
    const range = $("input", w);
    const cut = (v) => w.style.setProperty("--cut", v + "%");
    range.addEventListener("input", () => cut(range.value));
    w.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const q = w.getBoundingClientRect();
      range.value = ((e.clientX - q.left) / q.width) * 100;
      cut(range.value);
    });
  }

  /* ---------- Vídeos ---------- */
  const watch = new IntersectionObserver(
    (list) => {
      for (const { target, isIntersecting } of list)
        if (isIntersecting && !calm) target.play().catch(() => {});
        else target.pause();
    },
    { threshold: 0.25 },
  );
  for (const v of $$("[data-play]")) {
    v.controls = calm;
    watch.observe(v);
  }

  /* ---------- Entrada de textos e imágenes ---------- */
  if (!calm) {
    const enter = new IntersectionObserver(
      (list) => {
        for (const e of list)
          if (e.isIntersecting) {
            e.target.classList.add("in");
            enter.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of $$("main h2, main .par > *, main dl > *, main .grid > img")) {
      if (el.parentElement.closest(".rise")) continue;
      el.classList.add("rise");
      enter.observe(el);
    }
  }
}
