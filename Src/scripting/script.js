/* Nimish Agrawal portfolio: interactions (no libraries) */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Split headline text into animated letters ---------- */
  $$(".split").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    let i = 0;
    words.forEach((w, wi) => {
      const word = document.createElement("span");
      word.className = "word";
      [...w].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "char";
        c.textContent = ch;
        c.style.transitionDelay = `${i++ * 0.035}s`;
        word.appendChild(c);
      });
      el.appendChild(word);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------- Loader ---------- */
  const loader = $(".loader");
  const startHero = () => {
    $$(".hero .split").forEach((el, idx) => setTimeout(() => el.classList.add("in"), idx * 180));
  };
  if (reduce || !loader) {
    loader && loader.remove();
    startHero();
  } else {
    document.body.classList.add("is-loading");
    const num = $("#loaderNum");
    const t0 = performance.now();
    const dur = 1300;
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      num.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * 100)).padStart(2, "0");
      if (p < 1) return requestAnimationFrame(tick);
      loader.classList.add("done");
      document.body.classList.remove("is-loading");
      setTimeout(startHero, 250);
      setTimeout(() => loader.remove(), 1100);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  const groups = new Map();
  $$(".reveal, .job, .process li").forEach((el) => {
    const key = el.parentElement;
    const n = groups.get(key) || 0;
    groups.set(key, n + 1);
    el.style.setProperty("--d", `${Math.min(n, 6) * 0.08}s`);
    io.observe(el);
  });
  // Contact heading letters
  const splitIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); splitIO.unobserve(e.target); }
    });
  }, { threshold: 0.3 });
  $$(".contact .split").forEach((el) => splitIO.observe(el));

  /* ---------- Count-up numbers ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const to = parseFloat(el.dataset.to);
      const dec = parseInt(el.dataset.dec || "0", 10);
      countIO.unobserve(el);
      if (reduce) { el.textContent = to.toFixed(dec); return; }
      const t0 = performance.now();
      const dur = 1800;
      const step = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = (to * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$(".count").forEach((el) => countIO.observe(el));

  /* ---------- Scroll: progress bar, nav state, timeline fill ---------- */
  const progress = $(".progress");
  const nav = $(".nav");
  const timeline = $(".timeline");
  const fill = $(".timeline__fill");
  let lastY = 0;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle("scrolled", y > 40);
    nav.classList.toggle("hidden", y > lastY && y > 500);
    lastY = y;
    if (timeline && !reduce) {
      const r = timeline.getBoundingClientRect();
      const p = (innerHeight * 0.6 - r.top) / r.height;
      fill.style.transform = `scaleY(${Math.max(0, Math.min(1, p))})`;
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Viewfinder timecode ---------- */
  const tc = $("#timecode");
  if (tc && !reduce) {
    const start = performance.now();
    const pad = (n) => String(n).padStart(2, "0");
    setInterval(() => {
      const ms = performance.now() - start;
      const s = Math.floor(ms / 1000);
      tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(Math.floor((ms % 1000) / 41.67))}`;
    }, 42);
  }

  /* ---------- Instagram embeds: load on tap, or when scrolled into view on mobile ---------- */
  const loadEmbed = (phone) => {
    if (phone.dataset.loaded) return;
    phone.dataset.loaded = "1";
    const iframe = document.createElement("iframe");
    iframe.src = phone.dataset.embed;
    iframe.title = "Instagram post by Nimish Agrawal";
    iframe.loading = "lazy";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.setAttribute("scrolling", "no");
    const screen = $(".phone__screen", phone);
    screen.innerHTML = "";
    screen.appendChild(iframe);
  };
  $$(".phone").forEach((phone) => {
    $(".phone__placeholder", phone).addEventListener("click", () => loadEmbed(phone));
  });
  const embedIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { loadEmbed(e.target); embedIO.unobserve(e.target); }
    });
  }, { rootMargin: "200px" });
  $$(".phone").forEach((p) => embedIO.observe(p));

  if (reduce || !finePointer) return; // pointer effects below are desktop-only

  /* ---------- Custom cursor ---------- */
  document.body.classList.add("has-cursor");
  const cursor = $(".cursor");
  const dot = $(".cursor-dot");
  const label = $(".cursor__label");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  window.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
  });
  const follow = () => {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(follow);
  };
  follow();
  $$("a, button, .phone__placeholder, .tags span").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      if (el.dataset.cursor) { label.textContent = el.dataset.cursor; cursor.classList.add("is-label"); }
      else cursor.classList.add("is-hover");
    });
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover", "is-label"));
  });
  $$(".phone__placeholder").forEach((el) => {
    el.addEventListener("mouseenter", () => { label.textContent = "Play"; cursor.classList.remove("is-hover"); cursor.classList.add("is-label"); });
  });
  document.addEventListener("mouseleave", () => { cursor.style.opacity = 0; dot.style.opacity = 0; });
  document.addEventListener("mouseenter", () => { cursor.style.opacity = 1; dot.style.opacity = 1; });

  /* ---------- Magnetic buttons ---------- */
  $$(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  /* ---------- 3D tilt ---------- */
  $$(".tilt").forEach((el) => {
    const max = el.classList.contains("phone") ? 8 : 6;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  /* ---------- Spotlight glow follows the mouse ---------- */
  $$(".spotlight").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Hero glow parallax ---------- */
  const glow = $(".hero .hero__glow");
  const heroVisual = $(".hero__visual");
  window.addEventListener("mousemove", (e) => {
    const x = (e.clientX / innerWidth - 0.5);
    const y = (e.clientY / innerHeight - 0.5);
    if (heroVisual) heroVisual.style.translate = `${x * -18}px ${y * -18}px`;
    if (glow) glow.style.translate = `${x * 60}px ${y * 60}px`;
  });
})();
