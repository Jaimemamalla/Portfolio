{
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = matchMedia("(min-width: 861px)");
  const small = matchMedia("(max-width: 760px)");

  const ease = (from, to, speed, dt) => from + (to - from) * (1 - Math.exp(-speed * dt));

  /* ---------- Idioma ---------- */
  const english = document.documentElement.lang === "en";
  const t = (es, en) => (english ? en : es);
  const root = t("", "../");

  /* ---------- Scroll ---------- */
  const lenis =
    !calm && window.Lenis
      ? new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: { duration: 1.4 } })
      : null;
  let y = scrollY;

  /* ---------- Nombre ---------- */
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
      h1.style.fontSize =
        Math.min(((innerWidth < 1000 ? 89 : 95) * h1.clientWidth) / sum, innerHeight * 0.42) + "px";
    }
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      l.mid = r.left + r.width / 2;
      l.size = r.width;
    }
    letters.forEach((l, i) => (l.now = keep[i]));
    paintName();
  };
  const aimName = () => {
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

  /* ---------- Índice ---------- */
  const idx = $("#web");
  const items = $$("a", idx);
  const peek = $("#peek");
  let wait;
  let shown = null;
  const look = (a) => {
    if (innerWidth <= 900 || a === shown) return;
    shown = a;
    clearTimeout(wait);
    const { clip, image } = a.dataset;
    peek.classList.toggle("none", !(clip || image) || !idx.matches(":hover, :focus-within"));
    const offset = a.offsetTop + a.offsetHeight / 2 - idx.offsetHeight / 2;
    peek.style.setProperty("--py", offset * 0.45 + "px");
    wait = setTimeout(() => {
      if (peek.classList.contains("none")) return peek.replaceChildren();
      const el = document.createElement(clip ? "video" : "img");
      if (clip) {
        el.poster = `${root}img/vista-${clip}.webp`;
        el.muted = el.loop = el.playsInline = true;
        el.src = `${root}video/web-${clip}.mp4`;
        if (!calm) el.play().catch(() => {});
      } else {
        el.src = image;
        el.alt = "";
        el.className = "ready";
      }
      peek.replaceChildren(el);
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
  const drift = $$(".open img").map((el) => ({
    el,
    box: el.parentElement,
    top: 0,
    h: 0,
    last: null,
  }));
  const rails = $$(".riel").map((box) => ({
    box,
    el: box.firstElementChild,
    dir: +box.dataset.dir,
    top: 0,
    h: 0,
    run: 0,
    last: null,
  }));
  let grTop = 0;
  let run = 0;
  const PACE = 0.3;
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
      gr.style.setProperty("--run", innerHeight + run * PACE + "px");
    }
    for (const b of bands) b.top = pageTop(b.mark);
    grTop = pageTop(gr);
    for (const m of marks) m.top = pageTop(m.el);
    for (const d of drift) {
      d.top = pageTop(d.box);
      d.h = d.box.offsetHeight;
      d.last = null;
    }
    for (const r of rails) {
      r.top = pageTop(r.box);
      r.h = r.box.offsetHeight;
      r.run = Math.max(0, r.el.offsetWidth - r.box.clientWidth);
      r.last = null;
    }
    lenis?.resize();
  };

  const place = () => {
    const vh = innerHeight;
    if (run) strip.style.transform = `translate3d(${-clamp((y - grTop) / PACE, 0, run)}px,0,0)`;
    if (calm) return;
    if (wide.matches)
      for (let i = 0; i < bands.length - 1; i++) {
        const b = bands[i];
        if (b.el.parentElement !== bands[i + 1].el.parentElement) continue;
        const p = clamp(1 - (bands[i + 1].top - y) / vh);
        if (p === b.p) continue;
        b.p = p;
        b.el.style.setProperty("--p", p.toFixed(4));
      }
    for (const r of rails) {
      const t = clamp((y + vh - r.top) / (vh + r.h));
      if (t === r.last) continue;
      r.last = t;
      r.el.style.transform = `translate3d(${(-r.run * (r.dir > 0 ? t : 1 - t)).toFixed(1)}px,0,0)`;
    }
    for (const d of drift) {
      const t = (d.top + d.h / 2 - y - vh / 2) / (vh + d.h);
      if (Math.abs(t) > 0.62 || t === d.last) continue;
      d.last = t;
      d.el.style.transform = `translate3d(0,${(t * -10).toFixed(3)}%,0) scale(1.14)`;
    }
  };

  const move = (dir) => {
    const step = dir * innerWidth * 0.5 * (run ? PACE : 1);
    if (run && lenis) lenis.scrollTo(clamp(y + step, grTop, grTop + run * PACE), { duration: 1.1 });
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

  /* ---------- Previews de las webs ---------- */
  const covered = (el) => {
    const at = bands.findIndex((b) => b.el.contains(el));
    const over = at < 0 ? null : bands[at + 1];
    return (
      !!over &&
      over.el.parentElement === bands[at].el.parentElement &&
      over.el.getBoundingClientRect().top < innerHeight * 0.1
    );
  };
  const clips = $$("[data-play], #film");
  const inView = new Set();
  const seen = new IntersectionObserver(
    (list) => {
      for (const e of list) inView[e.isIntersecting ? "add" : "delete"](e.target);
    },
    { threshold: 0.25 },
  );
  const soonSeen = new IntersectionObserver(
    (list) => {
      for (const e of list)
        if (e.isIntersecting) {
          e.target.preload = "auto";
          soonSeen.unobserve(e.target);
        }
    },
    { rootMargin: "130% 0px" },
  );
  for (const v of clips) {
    seen.observe(v);
    soonSeen.observe(v);
    if (calm) v.controls = v.id === "film";
  }
  const playSeen = () => {
    for (const v of clips) {
      const on = inView.has(v) && !covered(v) && !document.hidden && !viewer.open;
      if (on && v.paused && !v.dataset.wait) {
        v.dataset.wait = "1";
        v.play()
          .catch(() => {})
          .finally(() => delete v.dataset.wait);
      } else if (!on && !v.paused) v.pause();
    }
  };
  if (!calm) setInterval(playSeen, 200);

  /* ---------- Visor de fotos y vídeos ---------- */
  const viewer = $("#visor");
  {
    const box = $(".caja", viewer);
    const title = $(".tit", viewer);
    const minis = $(".tira", viewer);
    const hand = $(".mano", viewer);
    const out = $(".fuera", viewer);
    const photos = $$("[data-photo]");
    const words = { marca: t("Pieza", "Piece"), thub: t("Pantalla", "Screen") };
    const films = $$("[data-video]");
    const curve = "cubic-bezier(.16,1,.3,1)";
    let group = photos;
    let at = 0;
    let frame = null;
    let shutting = false;
    const thumb = (el) => $("img", el) || $("img", el.parentElement);
    const fit = (f) => {
      const w = Math.min(box.clientWidth, box.clientHeight * f.ratio);
      const hgt = w / f.ratio;
      f.el.style.cssText = `width:${w}px;height:${hgt}px;margin:${-hgt / 2}px 0 0 ${-w / 2}px`;
    };
    const build = (item) => {
      const pic = thumb(item);
      const f = {
        el: document.createElement("div"),
        ratio: pic.getAttribute("width") / pic.getAttribute("height"),
      };
      if (item.dataset.video && f.ratio > 1) f.ratio = 16 / 9;
      f.el.className = "marco";
      const m = new Image();
      m.src = pic.src;
      m.alt = pic.alt || item.dataset.title || "";
      m.draggable = false;
      f.el.append(m);
      fit(f);
      box.append(f.el);
      return f;
    };
    const playIn = (f, item) => {
      if (!item.dataset.video || f !== frame) return;
      const v = document.createElement("iframe");
      v.allow = "autoplay; fullscreen; picture-in-picture";
      v.allowFullscreen = true;
      v.referrerPolicy = "strict-origin-when-cross-origin";
      v.title = item.dataset.title;
      v.addEventListener("load", () => v.classList.add("ready"));
      v.src = item.dataset.video;
      f.el.append(v);
    };
    // IMPORTANTE: si el navegador bloquea el reproductor, se queda la imagen con el botón de abrir aparte
    document.addEventListener("securitypolicyviolation", (e) => {
      if (/frame|child/.test(e.effectiveDirective)) $("iframe", box)?.remove();
    });
    const tell = (item) => {
      viewer.style.setProperty("--vb", item.dataset.tone);
      viewer.style.setProperty("--vf", item.dataset.ink);
      $(".cuenta", viewer).textContent =
        `${item.dataset.video ? t("Vídeo", "Video") : words[item.dataset.photo] || t("Foto", "Photo")} ${at + 1} ${t("de", "of")} ${group.length}`;
      const name = item.dataset.title || "";
      let n = 0;
      title.hidden = !name;
      title.setAttribute("aria-label", name);
      title.innerHTML = name
        .split(" ")
        .map(
          (w) => `<b aria-hidden="true">${[...w].map((c) => `<i style="--i:${n++}">${c}</i>`).join("")}</b>`,
        )
        .join(" ");
      const pie = $(".pie", viewer);
      pie.hidden = !name;
      pie.textContent = name && ($("small", item)?.textContent || "Reel vertical para redes");
      out.hidden = !item.dataset.video;
      out.style.display = item.dataset.video ? "" : "none";
      if (item.dataset.video) out.href = item.dataset.video;
      box.classList.toggle("foto-on", !item.dataset.video);
      hand.classList.remove("on");
      [...minis.children].forEach((b, i) => {
        b.setAttribute("aria-current", i === at);
        if (i === at)
          minis.scrollTo({
            left: b.offsetLeft - minis.clientWidth / 2 + 40,
            behavior: calm ? "auto" : "smooth",
          });
      });
    };
    const show = (i) => {
      const next = (i + group.length) % group.length;
      if (next === at || shutting) return;
      const dir = i > at ? 1 : -1;
      const old = frame;
      at = next;
      const item = group[at];
      const f = (frame = build(item));
      tell(item);
      $("iframe", old.el)?.remove();
      for (const el of [...box.children]) if (el !== f.el && el !== old.el) el.remove();
      if (calm) {
        old.el.remove();
        return playIn(f, item);
      }
      const time = { duration: 850, easing: curve };
      old.el.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: `translateX(${-dir * 16}%) scale(.9)`, opacity: 0 },
        ],
        { ...time, duration: 520, fill: "forwards" },
      ).onfinish = () => old.el.remove();
      f.el.animate(
        [
          {
            transform: `translateX(${dir * 34}%)`,
            clipPath: dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)",
          },
          { transform: "none", clipPath: "inset(0 0 0 0)" },
        ],
        time,
      ).onfinish = () => playIn(f, item);
      $("img", f.el).animate([{ transform: "scale(1.25)" }, { transform: "none" }], time);
    };
    const fly = (from, f) => {
      const a = from.getBoundingClientRect();
      const b = f.el.getBoundingClientRect();
      const s = Math.max(a.width / b.width, a.height / b.height);
      const ix = Math.max(0, (b.width * s - a.width) / 2 / s);
      const iy = Math.max(0, (b.height * s - a.height) / 2 / s);
      return {
        transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${s})`,
        clipPath: `inset(${iy}px ${ix}px)`,
      };
    };
    const rest = { transform: "none", clipPath: "inset(0px 0px)" };
    const parts = () => [$(".cab", viewer), $(".datos", viewer), minis];
    const openViewer = (item) => {
      group = item.dataset.video ? films : photos.filter((p) => p.dataset.photo === item.dataset.photo);
      at = group.indexOf(item);
      shutting = false;
      viewer.classList.toggle("solo", !item.dataset.video);
      minis.replaceChildren(
        ...group.map((g, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.setAttribute(
            "aria-label",
            g.dataset.title ? t("Ver ", "View ") + g.dataset.title : t("Ver foto ", "View photo ") + (i + 1),
          );
          const m = new Image();
          m.src = thumb(g).src;
          m.alt = "";
          b.append(m);
          b.addEventListener("click", () => show(i));
          return b;
        }),
      );
      box.replaceChildren();
      const start = thumb(item);
      viewer.showModal();
      lenis?.stop();
      const f = (frame = build(item));
      tell(item);
      if (calm) return playIn(f, item);
      viewer.animate([{ backgroundColor: "transparent" }, { backgroundColor: item.dataset.tone }], {
        duration: 450,
        easing: "ease-out",
      });
      f.el.animate([fly(start, f), rest], { duration: 900, easing: curve }).onfinish = () => playIn(f, item);
      parts().forEach((p, i) =>
        p.animate(
          [
            { opacity: 0, transform: `translateY(${i ? 40 : -30}px)` },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 800,
            delay: 120 + i * 60,
            easing: curve,
            fill: "backwards",
          },
        ),
      );
    };
    const closeViewer = () => {
      if (shutting || !viewer.open) return;
      shutting = true;
      hand.classList.remove("on");
      $("iframe", box)?.remove();
      const back = thumb(group[at]);
      const r = back.getBoundingClientRect();
      if (calm) return viewer.close();
      const time = { duration: 520, easing: "cubic-bezier(.6,0,.1,1)", fill: "forwards" };
      const here = r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      const moves = [
        frame.el.animate([rest, here ? fly(back, frame) : { transform: "scale(.8)", opacity: 0 }], time),
        viewer.animate(
          [{ backgroundColor: group[at].dataset.tone }, { backgroundColor: "transparent" }],
          time,
        ),
        ...parts().map((p) => p.animate([{ opacity: 1 }, { opacity: 0 }], { ...time, duration: 220 })),
      ];
      moves[0].onfinish = () => {
        viewer.close();
        moves.forEach((m) => m.cancel());
      };
    };
    for (const el of [...photos, ...films]) el.addEventListener("click", () => openViewer(el));
    $("#todas").addEventListener("click", () => openViewer($("[data-photo=marca]")));
    $("#fotos").addEventListener("click", () => openViewer($("#foto [data-photo]")));
    $(".ant", viewer).addEventListener("click", () => show(at - 1));
    $(".sig", viewer).addEventListener("click", () => show(at + 1));
    $(".x", viewer).addEventListener("click", closeViewer);
    viewer.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeViewer();
    });
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
    viewer.addEventListener("close", () => {
      if (viewer.open) return;
      box.replaceChildren();
      lenis?.start();
    });
    addEventListener("resize", () => viewer.open && frame && fit(frame));
    let hx = 0;
    let hy = 0;
    let hgx = 0;
    let hgy = 0;
    let handLoop = 0;
    const moveHand = () => {
      hx += (hgx - hx) * 0.2;
      hy += (hgy - hy) * 0.2;
      hand.style.transform = `translate3d(${hx.toFixed(1)}px,${hy.toFixed(1)}px,0)`;
      handLoop =
        Math.abs(hgx - hx) + Math.abs(hgy - hy) > 0.2 && viewer.open ? requestAnimationFrame(moveHand) : 0;
    };
    const side = (e) => {
      const q = box.getBoundingClientRect();
      return e.clientX < q.left + q.width / 2 ? -1 : 1;
    };
    box.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || group[at].dataset.video || shutting) return;
      hgx = e.clientX;
      hgy = e.clientY;
      if (!hand.classList.contains("on")) [hx, hy] = [hgx, hgy];
      hand.textContent = side(e) < 0 ? t("Anterior", "Previous") : t("Siguiente", "Next");
      hand.classList.add("on");
      if (!handLoop) handLoop = requestAnimationFrame(moveHand);
    });
    box.addEventListener("pointerleave", () => hand.classList.remove("on"));
    let press = null;
    box.addEventListener("pointerdown", (e) => (press = { x: e.clientX, y: e.clientY }));
    box.addEventListener("pointerup", (e) => {
      if (!press) return;
      const dx = e.clientX - press.x;
      const dy = e.clientY - press.y;
      press = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
      else if (e.pointerType !== "touch" && !group[at].dataset.video) show(at + side(e));
    });
    title.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      for (const l of $$("i", title)) {
        const q = l.getBoundingClientRect();
        const d = Math.hypot(e.clientX - q.left - q.width / 2, (e.clientY - q.top - q.height / 2) * 0.8);
        l.style.setProperty("--w", (72 + 58 * Math.exp(-((d / (q.height * 0.75)) ** 2))).toFixed(1));
      }
    });
    title.addEventListener("pointerleave", () =>
      $$("i", title).forEach((l) => l.style.setProperty("--w", 72)),
    );
  }

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger");
  const menu = $("#menu");
  $$("nav a", menu).forEach((a, i) => a.style.setProperty("--n", i));
  const toggleMenu = (on) => {
    menu.classList.toggle("open-menu", on);
    menu.inert = !on;
    burger.setAttribute("aria-expanded", on);
    burger.setAttribute("aria-label", on ? t("Cerrar menú", "Close menu") : t("Abrir menú", "Open menu"));
    document.documentElement.style.overflow = on ? "hidden" : "";
    lenis?.[on ? "stop" : "start"]();
  };
  burger.addEventListener("click", () => toggleMenu(!menu.classList.contains("open-menu")));
  menu.addEventListener("click", (e) => e.target.closest("a") && toggleMenu(false), true);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open-menu")) {
      toggleMenu(false);
      burger.focus();
    }
  });
  matchMedia("(min-width: 761px)").addEventListener("change", (e) => e.matches && toggleMenu(false));

  /* ---------- Menú fijo ---------- */
  const fixed = $("#fijo");
  const marks = $$("a", fixed).map((a) => ({ a, el: $(a.getAttribute("href")) }));
  const markMenu = () => {
    const on = y > innerHeight * 0.8;
    if (fixed.inert === on) {
      fixed.classList.toggle("ver", on);
      fixed.inert = !on;
    }
    if (!on) return;
    let now = null;
    for (const m of marks) if (m.top <= y + innerHeight * 0.4) now = m;
    for (const m of marks) {
      if (m === now) m.a.setAttribute("aria-current", "true");
      else m.a.removeAttribute("aria-current");
    }
  };

  /* ---------- 3D ---------- */
  const film = $("#film");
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
  film.addEventListener("volumechange", () =>
    label(sound, film.muted ? t("Activar sonido", "Sound on") : t("Quitar sonido", "Sound off")),
  );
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
      label(copy, t("Correo copiado", "Email copied"));
    } catch {
      label(copy, t("Selecciónalo arriba", "Select it above"));
    }
    setTimeout(() => label(copy, t("Copiar correo", "Copy email")), 2200);
  });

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
    const groups =
      ".case > *, .th .txt > *, .th .two > *, .tes > p, .tes li, .mant .cols > *, .duo > article > *, .cab-marca > *, .nr .txt > *, .four article > *, .me > div, .vid > *, .end > *";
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
    lenis?.raf(before);
    requestAnimationFrame(frame);
  };
  const frame = (now) => {
    const dt = clamp((now - before) / 1000, 0, 0.05);
    before = now;
    lenis?.raf(now);
    y = scrollY;
    place();
    markMenu();
    moveName(dt);
    pull(dt);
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
}
