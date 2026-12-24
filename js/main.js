{
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = matchMedia("(min-width: 861px)");
  const small = matchMedia("(max-width: 760px)");

  // Acercamiento suave que dura lo mismo en pantallas de 60, 120 o 144 Hz
  const ease = (from, to, speed, dt) => from + (to - from) * (1 - Math.exp(-speed * dt));

  /* ---------- Scroll ---------- */
  const lenis =
    !calm && window.Lenis
      ? new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: { duration: 1.4 } })
      : null;
  let y = scrollY;
  let lastMove = 0;
  addEventListener("scroll", () => (lastMove = performance.now()), { passive: true });

  /* ---------- Nombre: las letras se ensanchan cerca del ratón ---------- */
  const h1 = $("#name");
  const words = $$("b", h1);
  for (const w of words) w.innerHTML = [...w.textContent].map((c) => `<i>${c}</i>`).join("");
  const letters = $$("i", h1).map((el, i) => ({
    el,
    mid: 0,
    size: 1,
    now: calm ? 100 : 55,
    goal: 100,
    up: 0,
    rise: 0,
    wait: i * 0.045,
  }));
  let pointer = null;
  let nameSeen = true;

  const paintName = () => {
    for (const l of letters) {
      l.el.style.fontVariationSettings = `"wdth" ${l.now.toFixed(2)}`;
      l.el.style.transform = l.up > 0.0005 ? `translate3d(0,${(-l.up).toFixed(4)}em,0)` : "";
    }
  };
  const fitName = () => {
    const keep = letters.map((l) => l.now);
    for (const l of letters) l.now = 100;
    paintName();
    h1.style.fontSize = "";
    for (const w of words) w.style.fontSize = w.style.width = "";
    if (small.matches) {
      for (const w of words) {
        w.style.width = "max-content";
        w.style.fontSize = "100px";
        w.style.fontSize = (99 * h1.clientWidth) / w.offsetWidth + "px";
      }
    } else {
      h1.style.fontSize = "100px";
      const sum = words.reduce((a, w) => a + w.scrollWidth, 0);
      h1.style.fontSize = Math.min((95 * h1.clientWidth) / sum, innerHeight * 0.42) + "px";
    }
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      l.mid = r.left + r.width / 2;
      l.size = r.width;
    }
    letters.forEach((l, i) => (l.now = keep[i]));
    paintName();
  };
  // Cuanto más cerca está el ratón, más se ensancha y sube la letra. Al tocar el nombre, el efecto es completo.
  const aimName = () => {
    // en pantalla estrecha el nombre va en dos líneas y cada palabra se reparte su propio ancho
    const lines = small.matches ? words.map((w) => letters.filter((l) => w.contains(l.el))) : [letters];
    for (const line of lines) {
      let force = 0;
      if (pointer) {
        const box = (small.matches ? line[0].el.parentElement : h1).getBoundingClientRect();
        const away = Math.max(box.top - pointer.y, pointer.y - box.bottom, 0);
        force = clamp(1 - away / (small.matches ? box.height * 0.8 : innerHeight * 0.45));
      }
      const reach = innerWidth * (small.matches ? 0.2 : 0.11);
      const near = line.map((l) => (force ? Math.exp(-(((l.mid - pointer.x) / reach) ** 2)) * force : 0));
      const want = near.map((n) => 1 + 1.5 * n);
      // lo que gana una letra lo ceden las demás: el nombre ocupa siempre lo mismo
      const total = line.reduce((a, l) => a + l.size, 0);
      const k = total / line.reduce((a, l, i) => a + l.size * want[i], 0);
      line.forEach((l, i) => {
        l.goal = clamp(100 * k * want[i], 50, 150);
        l.rise = near[i] * 0.16;
      });
    }
  };
  const moveName = (dt) => {
    if (!nameSeen) return;
    let changed = false;
    for (const l of letters) {
      if (l.wait > 0) {
        l.wait -= dt;
        continue;
      }
      if (Math.abs(l.goal - l.now) < 0.05 && Math.abs(l.rise - l.up) < 0.0005) continue;
      l.now = ease(l.now, l.goal, 8, dt);
      l.up = ease(l.up, l.rise, 8, dt);
      changed = true;
    }
    if (changed) paintName();
  };
  const hero = h1.parentElement;
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointer = { x: e.clientX, y: e.clientY };
    aimName();
  });
  hero.addEventListener("pointerleave", () => {
    pointer = null;
    aimName();
  });

  /* ---------- Índice: el fondo toma el color del proyecto señalado ---------- */
  const idx = $("#web");
  const items = $$("a", idx);
  // Al señalar un proyecto se abre su web en directo. Solo hay una viva a la vez, para no cargar el equipo.
  const peek = $("#peek");
  let wait;
  let shown = null;
  const look = (a) => {
    if (innerWidth <= 900 || a === shown) return;
    shown = a;
    clearTimeout(wait);
    const view = a.dataset.view;
    peek.classList.toggle("none", !view || !idx.matches(":hover, :focus-within"));
    const offset = a.offsetTop + a.offsetHeight / 2 - idx.offsetHeight / 2;
    peek.style.setProperty("--py", offset * 0.45 + "px");
    for (const old of peek.children) old.classList.remove("ready");
    wait = setTimeout(() => {
      if (!view || peek.classList.contains("none")) return peek.replaceChildren();
      const still = new Image();
      still.src = a.dataset.still || view;
      still.alt = "";
      still.className = "ready";
      peek.style.setProperty("--s", peek.clientWidth / 1440);
      peek.replaceChildren(still);
      if (!a.dataset.still) return;
      // la web real solo se abre si te quedas mirando
      wait = setTimeout(() => {
        const f = document.createElement("iframe");
        f.tabIndex = -1;
        f.addEventListener("load", () => setTimeout(() => f.classList.add("ready"), 400));
        f.src = view;
        peek.append(f);
      }, 900);
    }, 60);
  };
  idx.addEventListener("pointerleave", () => {
    shown = null;
    clearTimeout(wait);
    peek.classList.add("none");
    wait = setTimeout(() => peek.replaceChildren(), 500);
  });
  const pick = (a) => {
    for (const o of items) o.classList.toggle("on", o === a);
    idx.style.setProperty("--ibg", a.dataset.bg);
    idx.style.setProperty("--ifg", a.dataset.fg);
    look(a);
  };
  for (const a of items)
    for (const ev of ["pointerenter", "pointermove", "focus"]) a.addEventListener(ev, () => pick(a));
  pick(items[0]);
  shown = null;

  /* ---------- Franjas apiladas, galería lateral y fotos ---------- */
  const bands = $$(".deck > section").map((el) => ({ el, mark: el.previousElementSibling, top: 0, p: -1 }));
  for (const b of bands) while (!b.mark.classList.contains("at")) b.mark = b.mark.previousElementSibling;
  const gr = $("#grafico");
  const strip = $("#strip");
  const drift = $$(".open img, .wall img").map((el) => ({
    el,
    box: el.parentElement,
    top: 0,
    h: 0,
    last: null,
  }));
  let grTop = 0;
  let run = 0;
  const pageTop = (el) => el.getBoundingClientRect().top + scrollY;

  const measure = () => {
    for (const b of bands) {
      b.el.style.setProperty("--stick", Math.min(0, innerHeight - b.el.offsetHeight) + "px");
      b.p = -1;
    }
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
    }
    for (const b of bands) b.top = pageTop(b.mark);
    grTop = pageTop(gr);
    for (const d of drift) {
      d.top = pageTop(d.box);
      d.h = d.box.offsetHeight;
      d.last = null;
    }
    lenis?.resize();
  };

  const place = () => {
    const vh = innerHeight;
    if (run) strip.style.transform = `translate3d(${-clamp(y - grTop, 0, run)}px,0,0)`;
    if (calm) return;
    if (wide.matches)
      for (let i = 0; i < bands.length - 1; i++) {
        const b = bands[i];
        const p = clamp(1 - (bands[i + 1].top - y) / vh);
        if (p === b.p) continue;
        b.p = p;
        b.el.style.setProperty("--p", p.toFixed(4));
      }
    for (const d of drift) {
      const t = (d.top + d.h / 2 - y - vh / 2) / (vh + d.h);
      if (Math.abs(t) > 0.62 || t === d.last) continue;
      d.last = t;
      d.el.style.transform = `translate3d(0,${(t * -10).toFixed(3)}%,0) scale(1.14)`;
    }
  };

  const move = (dir) => {
    const step = dir * innerWidth * 0.5;
    if (run && lenis) lenis.scrollTo(clamp(y + step, grTop, grTop + run), { duration: 1.1 });
    else
      (run ? window : strip).scrollBy({ [run ? "top" : "left"]: step, behavior: calm ? "auto" : "smooth" });
  };
  $("#prev").addEventListener("click", () => move(-1));
  $("#next").addEventListener("click", () => move(1));
  strip.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  });

  /* ---------- Webs en directo ----------
     Primero se ve una imagen de la web, sin espera. La web real entra encima cuando paras en ella,
     y las que quedan tapadas o lejos se apagan para que el scroll vaya suelto. */
  const lives = $$("[data-live]").map((el) => ({ el, frame: null, blocked: false, last: 0 }));
  const inView = new Set();
  // una franja está tapada cuando la siguiente ya ocupa casi toda la pantalla
  const covered = (el) => {
    const over = bands[bands.findIndex((b) => b.el.contains(el)) + 1];
    return !!over && over.el.getBoundingClientRect().top < innerHeight * 0.1;
  };
  const drop = (l) => {
    l.el.classList.remove("ready");
    l.frame?.remove();
    l.frame = null;
  };
  const mount = (l) => {
    const f = document.createElement("iframe");
    f.addEventListener("load", () =>
      // un respiro para que la web se dibuje antes de sustituir a la imagen
      setTimeout(() => l.frame === f && l.el.classList.add("ready"), +l.el.dataset.wait || 900),
    );
    f.src = l.el.dataset.live;
    f.tabIndex = -1;
    f.setAttribute("aria-hidden", "true");
    l.frame = f;
    l.el.append(f);
  };
  const feed = () => {
    const now = performance.now();
    if (document.hidden || now - lastMove < 260) return;
    let fresh = false;
    for (const l of lives) {
      const on = inView.has(l.el) && !covered(l.el);
      l.el.classList.toggle("far", !on);
      if (on) l.last = now;
      if (on && !l.frame && !l.blocked && !fresh) {
        mount(l);
        fresh = true;
      }
    }
    // solo se guardan las tres últimas; el resto se cierra y queda su imagen
    const open = lives.filter((l) => l.frame).sort((a, b) => b.last - a.last);
    for (const l of open.slice(3)) if (l.last !== now) drop(l);
  };
  const near = new IntersectionObserver(
    (list) => {
      for (const { target, isIntersecting } of list) inView[isIntersecting ? "add" : "delete"](target);
    },
    { threshold: 0.3 },
  );
  const scale = new ResizeObserver((list) => {
    for (const { target: el } of list) if (el.clientWidth) el.style.setProperty("--s", el.clientWidth / 1440);
  });
  for (const l of lives) {
    near.observe(l.el);
    scale.observe(l.el);
  }
  document.addEventListener("securitypolicyviolation", (e) => {
    if (e.effectiveDirective !== "frame-src") return;
    for (const l of lives)
      if (l.el.dataset.live.startsWith(e.blockedURI)) {
        l.blocked = true;
        drop(l);
      }
  });

  /* ---------- 3D: vídeo, cortina y abanico ---------- */
  const film = $("#film");
  if (calm) film.controls = true;
  else {
    new IntersectionObserver(([e]) => inView[e.isIntersecting ? "add" : "delete"](film), {
      threshold: 0.2,
    }).observe(film);
    // también se para cuando otra franja lo tapa
    setInterval(() => {
      const on = inView.has(film) && !covered(film) && !document.hidden;
      if (on && film.paused && !film.dataset.wait) {
        film.dataset.wait = "1";
        film
          .play()
          .catch(() => {})
          .finally(() => delete film.dataset.wait);
      } else if (!on && !film.paused) film.pause();
    }, 250);
  }
  for (const w of $$(".wipe"))
    w.addEventListener("pointermove", (e) => {
      const q = w.getBoundingClientRect();
      w.style.setProperty("--cut", clamp((e.clientX - q.left) / q.width) * 100 + "%");
    });
  const fan = $$("#fan button");
  for (const b of fan) {
    const open = () => fan.forEach((o) => o.classList.toggle("sel", o === b));
    b.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && open());
    b.addEventListener("focus", open);
    b.addEventListener("click", open);
  }

  /* ---------- Botones ---------- */
  const label = (el, text) => {
    el.setAttribute("aria-label", text);
    el.innerHTML =
      '<span class="lab" aria-hidden="true">' +
      [...text].map((c, i) => `<i style="--i:${i}">${c}</i>`).join("") +
      "</span>";
  };
  const magnets = [];
  for (const el of $$(".links a, .links button, .nav button")) {
    el.classList.add("btn");
    label(el, el.textContent.trim());
    if (!mouse) continue;
    const m = { el, x: 0, y: 0, gx: 0, gy: 0 };
    magnets.push(m);
    const read = (e) => {
      const q = el.getBoundingClientRect();
      return { q, dx: e.clientX - (q.left - m.x), dy: e.clientY - (q.top - m.y) };
    };
    const ink = (e) => {
      const { q, dx, dy } = read(e);
      el.style.setProperty("--x", dx + "px");
      el.style.setProperty("--y", dy + "px");
      el.style.setProperty("--d", 2.1 * Math.hypot(q.width, q.height) + "px");
    };
    el.addEventListener("pointerenter", ink);
    el.addEventListener("pointerleave", (e) => {
      ink(e);
      m.gx = m.gy = 0;
    });
    if (!calm)
      el.addEventListener("pointermove", (e) => {
        const { q, dx, dy } = read(e);
        m.gx = (dx - q.width / 2) * 0.16;
        m.gy = (dy - q.height / 2) * 0.32;
      });
  }
  const pull = (dt) => {
    for (const m of magnets) {
      if (Math.abs(m.gx - m.x) + Math.abs(m.gy - m.y) < 0.02) continue;
      m.x = ease(m.x, m.gx, 9, dt);
      m.y = ease(m.y, m.gy, 9, dt);
      m.el.style.transform = `translate3d(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px,0)`;
    }
  };
  for (const el of $$(".top a")) {
    el.classList.add("roll");
    label(el, el.textContent.trim());
  }

  const sound = $("#sound");
  film.addEventListener("volumechange", () => label(sound, film.muted ? "Activar sonido" : "Quitar sonido"));
  sound.addEventListener("click", () => {
    film.muted = !film.muted;
    film.play().catch(() => {});
  });
  $("#full").addEventListener("click", () =>
    film.requestFullscreen ? film.requestFullscreen().catch(() => {}) : film.webkitEnterFullscreen?.(),
  );

  const copy = $("#copy");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("jaimeamayasanchez02@gmail.com");
      label(copy, "Correo copiado");
    } catch {
      label(copy, "Selecciónalo arriba");
    }
    setTimeout(() => label(copy, "Copiar correo"), 2200);
  });

  /* ---------- Entrada de textos e imágenes: solo se desplazan, nunca se ocultan ---------- */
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
    const groups =
      ".case > *, .th .txt > *, .th .two > *, .nr .txt > *, .four article > *, .me > div, .vid > *, .end > *";
    for (const el of $$(groups)) {
      el.classList.add("rise");
      el.style.setProperty("--n", [...el.parentElement.children].indexOf(el) % 3);
      enter.observe(el);
    }
  }

  /* ---------- Un único bucle para todo el movimiento ---------- */
  new IntersectionObserver(([e]) => {
    nameSeen = e.isIntersecting;
    if (nameSeen) wake();
  }).observe(h1);
  let before = performance.now();
  let until = 0;
  let awake = false;
  const wake = (ms = 900) => {
    until = Math.max(until, performance.now() + ms);
    if (awake) return;
    awake = true;
    before = performance.now();
    lenis?.raf(before); // pone en hora el scroll suave tras el descanso
    requestAnimationFrame(frame);
  };
  const frame = (now) => {
    const dt = clamp((now - before) / 1000, 0, 0.05);
    before = now;
    lenis?.raf(now);
    y = scrollY;
    place();
    moveName(dt);
    pull(dt);
    // cuando no se mueve nada, el bucle se para y el equipo descansa
    const opening =
      nameSeen &&
      letters.some(
        (l) =>
          l.wait > 0 || Math.abs(l.goal - l.now) >= 0.05 || (l.up !== 0 && Math.abs(l.rise - l.up) >= 0.0005),
      );
    if (lenis?.isScrolling || opening) until = Math.max(until, now + 300);
    if (now < until) requestAnimationFrame(frame);
    else awake = false;
  };
  for (const ev of [
    "wheel",
    "scroll",
    "touchmove",
    "pointermove",
    "pointerout",
    "keydown",
    "click",
    "resize",
  ])
    addEventListener(ev, () => wake(), { passive: true, capture: true });

  const all = () => {
    fitName();
    measure();
    aimName();
  };
  let later;
  const soon = () => {
    clearTimeout(later);
    later = setTimeout(all, 80);
  };
  all();
  addEventListener("resize", soon);
  addEventListener("load", all);
  document.fonts.load("900 40px Anybody").then(all, () => {});
  const grew = new ResizeObserver(() => {
    clearTimeout(later);
    later = setTimeout(measure, 80);
  });
  grew.observe($("main"));
  wake(3000);
  setInterval(feed, 250);
}
