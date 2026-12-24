{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Nombre: cada letra se ensancha al acercar el ratón y las demás le dejan sitio
  const h1 = document.getElementById("name"),
    words = [...h1.querySelectorAll("b")],
    small = matchMedia("(max-width: 760px)");
  for (const w of words) w.innerHTML = [...w.textContent].map((c) => `<i>${c}</i>`).join("");
  const letters = [...h1.querySelectorAll("i")];
  let mid = [];
  const widths = (x) => {
    const want = letters.map((l, i) =>
      x == null ? 100 : 62 + 88 * Math.exp(-(((mid[i] - x) / (innerWidth * 0.13)) ** 2)),
    );
    const k = 100 / (want.reduce((a, b) => a + b, 0) / want.length);
    letters.forEach((l, i) => {
      l.style.fontStretch = Math.max(50, Math.min(150, want[i] * k)).toFixed(1) + "%";
    });
  };
  const fit = () => {
    widths(null);
    h1.style.fontSize = "";
    if (small.matches)
      for (const w of words) {
        w.style.width = "max-content";
        w.style.fontSize = "100px";
        w.style.fontSize = ((100 * h1.clientWidth) / w.offsetWidth) * 0.99 + "px";
      }
    else {
      for (const w of words) {
        w.style.fontSize = "";
        w.style.width = "";
      }
      h1.style.fontSize = "100px";
      const sum = words.reduce((a, w) => a + w.scrollWidth, 0);
      h1.style.fontSize = Math.min(((100 * h1.clientWidth) / sum) * 0.955, innerHeight * 0.42) + "px";
    }
    mid = letters.map((l) => {
      const r = l.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  };
  let aim = null,
    now = null,
    busy = false;
  const flow = () => {
    now += (aim - now) * 0.14;
    widths(now);
    if (Math.abs(aim - now) > 0.5) requestAnimationFrame(flow);
    else busy = false;
  };
  if (!calm && matchMedia("(hover: hover)").matches)
    h1.parentElement.addEventListener("pointermove", (e) => {
      if (small.matches) return;
      aim = e.clientX;
      now ??= aim;
      if (!busy) {
        busy = true;
        requestAnimationFrame(flow);
      }
    });

  // Índice: el fondo y la imagen toman los del proyecto señalado
  const idx = document.getElementById("web"),
    items = [...idx.querySelectorAll("a")];
  const pick = (a) => {
    for (const o of items) o.classList.toggle("on", o === a);
    idx.style.setProperty("--ibg", a.dataset.bg);
    idx.style.setProperty("--ifg", a.dataset.fg);
  };
  for (const a of items) for (const ev of ["pointerenter", "focus"]) a.addEventListener(ev, () => pick(a));
  pick(items[0]);

  // Proyectos apilados: cada franja se queda fija cuando se ve entera y la siguiente la tapa
  const bands = [...document.querySelectorAll(".deck > section")];
  const gr = document.getElementById("grafico");
  const strip = document.getElementById("strip");
  const wide = matchMedia("(min-width: 861px)");
  let run = 0;
  const slide = () => {
    if (run)
      strip.style.transform = `translateX(${-Math.min(run, Math.max(0, -gr.getBoundingClientRect().top))}px)`;
  };
  const layout = () => {
    for (const b of bands) b.style.setProperty("--stick", Math.min(0, innerHeight - b.offsetHeight) + "px");
    const pin = wide.matches && !calm;
    gr.classList.toggle("pin", pin);
    run = 0;
    strip.style.transform = "";
    if (pin) {
      run = Math.max(
        0,
        strip.scrollWidth - gr.clientWidth + 2 * parseFloat(getComputedStyle(gr).paddingLeft),
      );
      gr.style.setProperty("--run", innerHeight + run + "px");
      slide();
    }
  };
  addEventListener("scroll", slide, { passive: true });
  const all = () => {
    fit();
    layout();
  };
  all();
  addEventListener("resize", all);
  addEventListener("load", all);
  document.fonts.load("900 40px Anybody").then(all, () => {});
  const grew = new ResizeObserver(layout);
  grew.observe(strip);
  for (const b of bands) grew.observe(b);
  const move = (dir) =>
    (run ? window : strip).scrollBy({
      [run ? "top" : "left"]: dir * innerWidth * 0.5,
      behavior: calm ? "auto" : "smooth",
    });
  document.getElementById("prev").addEventListener("click", () => move(-1));
  document.getElementById("next").addEventListener("click", () => move(1));
  strip.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      move(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  // Webs en directo: se cargan al acercarse y se quitan al alejarse, para que la página vaya ligera.
  // Las de GitHub Pages se comprueban antes; si una no está publicada, su hueco no aparece.
  const answers = new Map();
  const online = (url) => {
    if (!url.includes(".github.io/")) return Promise.resolve("si");
    if (!answers.has(url))
      answers.set(
        url,
        fetch(url).then(
          (r) => (r.ok ? "si" : "no"),
          () => "bloqueada",
        ),
      );
    return answers.get(url);
  };
  const frames = [...document.querySelectorAll("[data-live]")];
  const note = (el) => {
    el.innerHTML = "<p>La web se ve aquí en directo en GitHub Pages</p>";
    el.dataset.note = "1";
  };
  const show = async (el) => {
    const url = el.dataset.live;
    const state = await online(url);
    if (state === "no") return el.classList.add("off");
    if (state === "bloqueada") return note(el);
    if (!el.near || el.dataset.note || el.firstElementChild) return;
    const f = document.createElement("iframe");
    f.src = url;
    f.tabIndex = -1;
    f.setAttribute("aria-hidden", "true");
    el.append(f);
  };
  document.addEventListener("securitypolicyviolation", (e) => {
    if (e.effectiveDirective !== "frame-src") return;
    for (const el of frames) if (el.dataset.live.startsWith(e.blockedURI)) note(el);
  });
  const nearby = new IntersectionObserver(
    (list) => {
      for (const { target: el, isIntersecting } of list) {
        el.near = isIntersecting;
        if (isIntersecting) show(el);
        else if (!el.dataset.note) el.replaceChildren();
      }
    },
    { rootMargin: "60% 0px" },
  );
  const scale = new ResizeObserver((list) => {
    for (const { target: el } of list) {
      const w = parseFloat(getComputedStyle(el).getPropertyValue("--w"));
      if (el.clientWidth) el.style.setProperty("--s", el.clientWidth / w);
    }
  });
  for (const el of frames) {
    nearby.observe(el);
    scale.observe(el);
  }
  for (const a of document.querySelectorAll("[data-if]"))
    online(a.dataset.if).then((s) => (a.hidden = s !== "si"));

  // Botones
  const label = (el, text) => {
    el.setAttribute("aria-label", text);
    el.innerHTML =
      '<span class="lab" aria-hidden="true">' +
      [...text].map((c, i) => `<i style="--i:${i}">${c}</i>`).join("") +
      "</span>";
  };
  const mouse = matchMedia("(hover: hover)").matches;
  for (const el of document.querySelectorAll(".links a, .links button, .nav button")) {
    el.classList.add("btn");
    label(el, el.textContent.trim());
    if (!mouse) continue;
    const ink = (e) => {
      const q = el.getBoundingClientRect(),
        x = e.clientX - q.left,
        y = e.clientY - q.top;
      el.style.setProperty("--x", x + "px");
      el.style.setProperty("--y", y + "px");
      el.style.setProperty("--d", 2.1 * Math.hypot(q.width, q.height) + "px");
    };
    el.addEventListener("pointerenter", ink);
    el.addEventListener("pointerleave", (e) => {
      ink(e);
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    });
    if (!calm)
      el.addEventListener("pointermove", (e) => {
        const q = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - q.left - q.width / 2) * 0.12 + "px");
        el.style.setProperty("--my", (e.clientY - q.top - q.height / 2) * 0.25 + "px");
      });
  }
  for (const el of document.querySelectorAll(".top a")) {
    el.classList.add("roll");
    label(el, el.textContent.trim());
  }

  const copy = document.getElementById("copy");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("jaimeamayasanchez02@gmail.com");
      label(copy, "Correo copiado");
    } catch {
      label(copy, "Selecciónalo arriba");
    }
    setTimeout(() => {
      label(copy, "Copiar correo");
    }, 2200);
  });
}
