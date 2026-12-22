// Intro: plays once per visit (per browser tab), can be skipped.
(function () {
  const intro = document.getElementById("intro");
  if (!intro) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = sessionStorage.getItem("introSeen") === "1"; } catch (e) {}

  function finish() {
    document.dispatchEvent(new Event("intro:done"));
    intro.classList.add("is-done");
    document.body.classList.remove("is-intro");
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
  }

  if (reduced || seen) {
    intro.remove();
    document.dispatchEvent(new Event("intro:done"));
    return;
  }

  document.body.classList.add("is-intro");
  const timer = setTimeout(finish, 2500);
  intro.querySelector(".intro__skip").addEventListener("click", () => {
    clearTimeout(timer);
    finish();
  });
})();

// Fade project rows in as they scroll into view.
(function () {
  const rows = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    rows.forEach((r) => r.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  rows.forEach((r) => io.observe(r));
})();

// Artworks: lay them out in columns so they read left to right in order,
// always adding the next piece to the shortest column (a simple masonry).
(function () {
  const grid = document.querySelector(".art__grid");
  if (!grid) return;
  const items = [...grid.querySelectorAll("img")];
  let current = 0;

  function columnsFor(width) {
    if (width < 560) return 2;
    if (width < 900) return 3;
    return 4;
  }

  function layout() {
    const n = columnsFor(grid.clientWidth || window.innerWidth);
    if (n === current) return;
    current = n;
    const cols = [];
    const heights = [];
    grid.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const col = document.createElement("div");
      col.className = "art__col";
      grid.appendChild(col);
      cols.push(col);
      heights.push(0);
    }
    items.forEach((img) => {
      const ratio = (img.getAttribute("height") || 1) / (img.getAttribute("width") || 1);
      let k = 0;
      for (let i = 1; i < n; i++) if (heights[i] < heights[k] - 0.05) k = i;
      cols[k].appendChild(img);
      heights[k] += ratio + 0.1;
    });
  }

  // Give each piece its own small, fixed tilt and nudge so the wall looks hand-pinned.
  const tilts = [-7, 5, -3, 8, -6, 3, -8, 6, 2.5, -4, 7, -2];
  items.forEach((img, i) => {
    img.style.setProperty("--r", tilts[i % tilts.length] + "deg");
    img.style.setProperty("--x", ((i * 37) % 29 - 14) + "px");
    img.style.setProperty("--y", ((i * 23) % 21 - 10) + "px");
  });

  layout();
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(layout, 150); });
})();

// Artworks: click to open full screen over a blurred background, click again (or press Esc) to close.
(function () {
  const arts = document.querySelectorAll(".art__grid img, .more__grid img");
  if (!arts.length) return;

  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Artwork, full screen. Click or press Escape to close.");
  const big = document.createElement("img");
  box.appendChild(big);
  document.body.appendChild(box);

  let lastFocus = null;

  function open(img) {
    lastFocus = img;
    big.src = img.dataset.full || img.currentSrc || img.src;
    big.alt = img.alt;
    box.classList.add("is-open");
    document.body.classList.add("is-lightbox");
    box.tabIndex = -1;
    box.focus();
  }

  function close() {
    box.classList.remove("is-open");
    document.body.classList.remove("is-lightbox");
    if (lastFocus) lastFocus.focus();
  }

  arts.forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.addEventListener("click", () => open(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
    });
  });
  box.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && box.classList.contains("is-open")) close();
  });
})();

// Lamp: pull the cord (drag it down, click it, or press Enter) to switch the light theme on and off.
(function () {
  const lamp = document.getElementById("lamp");
  const pull = document.getElementById("lampPull");
  if (!lamp || !pull) return;
  const root = document.documentElement;
  const hang = lamp.querySelector(".lamp__hang");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sync() {
    const on = root.dataset.theme === "light";
    pull.setAttribute("aria-pressed", String(on));
    pull.setAttribute("aria-label", on ? "Pull the cord to turn the light off" : "Pull the cord to turn the light on");
  }
  sync();

  // hang the bulb from its slot in the header, so KRUTHIN, bulb, menu and HOOGAR are evenly spaced
  const spot = document.querySelector(".top__lamp");
  function place() {
    if (!spot) return;
    const r = spot.getBoundingClientRect();
    lamp.style.left = Math.round(r.left + window.scrollX) + "px";
  }
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  if (document.fonts) document.fonts.ready.then(place);

  function ready() { lamp.classList.add("is-ready"); }
  if (document.getElementById("intro")) {
    document.addEventListener("intro:done", () => setTimeout(ready, 350), { once: true });
  } else {
    setTimeout(ready, 250);
  }

  // carry the theme to the other pages of the site (needed when the files are opened straight from disk,
  // where some browsers keep localStorage separate for every file)
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (/^(#|mailto:|tel:|https?:|\/\/)/i.test(href)) return;
    const url = new URL(a.href);
    url.searchParams.set("theme", root.dataset.theme === "light" ? "light" : "dark");
    a.href = url.href;
  });

  function setTheme(next) {
    const bulb = lamp.querySelector(".lamp__bulb").getBoundingClientRect();
    const cx = bulb.left + bulb.width / 2;
    const cy = bulb.top + bulb.height * 0.6;
    const r = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    root.style.setProperty("--cx", cx + "px");
    root.style.setProperty("--cy", cy + "px");
    root.style.setProperty("--cr", r + "px");
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      sync();
    };
    if (document.startViewTransition && !reduced) {
      document.startViewTransition(apply);
    } else {
      root.classList.add("theme-fade");
      apply();
      setTimeout(() => root.classList.remove("theme-fade"), 800);
    }
  }

  function release(distance) {
    pull.style.setProperty("--pull", distance + "px");
    pull.style.transform = "";
    pull.classList.remove("is-snap");
    void pull.offsetWidth;
    pull.classList.add("is-snap");
    hang.classList.remove("is-swing");
    void hang.offsetWidth;
    hang.classList.add("is-swing");
    setTheme(root.dataset.theme === "light" ? "dark" : "light");
  }

  let startY = null;
  let moved = 0;
  let dragged = false;

  pull.addEventListener("pointerdown", (e) => {
    startY = e.clientY;
    moved = 0;
    dragged = false;
    pull.setPointerCapture(e.pointerId);
    pull.classList.remove("is-snap");
  });
  pull.addEventListener("pointermove", (e) => {
    if (startY === null) return;
    moved = Math.max(0, Math.min(90, e.clientY - startY));
    if (moved > 4) dragged = true;
    pull.style.transform = "translateY(" + moved + "px)";
  });
  pull.addEventListener("pointerup", () => {
    if (startY === null) return;
    startY = null;
    if (!dragged || moved > 30) {
      release(dragged ? moved : 46);
    } else {
      pull.style.setProperty("--pull", moved + "px");
      pull.style.transform = "";
      pull.classList.remove("is-snap");
      void pull.offsetWidth;
      pull.classList.add("is-snap");
    }
  });
  pull.addEventListener("pointercancel", () => { startY = null; pull.style.transform = ""; });
  pull.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); release(46); }
  });
})();

// Home page menu: pinned in place, so it doesn't move while the page scrolls.
(function () {
  const nav = document.querySelector(".top__nav[data-pin]");
  if (!nav) return;
  const slot = document.createElement("span");
  slot.className = "top__nav-slot";
  slot.setAttribute("aria-hidden", "true");
  nav.parentNode.insertBefore(slot, nav);
  function place() {
    nav.classList.remove("is-pinned");
    nav.style.top = nav.style.left = "";
    slot.style.display = "none";
    const r = nav.getBoundingClientRect();
    slot.style.display = "";
    slot.style.width = r.width + "px";
    slot.style.height = r.height + "px";
    nav.style.top = Math.round(r.top + window.scrollY) + "px";
    nav.style.left = Math.round(r.left + window.scrollX) + "px";
    nav.classList.add("is-pinned");
  }
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  if (document.fonts) document.fonts.ready.then(place);
})();

// Home page menu: light up the section you are reading (About, Work, Art, Contact) as you scroll.
(function () {
  const links = [...document.querySelectorAll(".top__nav[data-pin] a[href^='#']")];
  const pairs = links
    .map((a) => ({ a, sec: document.querySelector(a.getAttribute("href")) }))
    .filter((p) => p.sec);
  if (!pairs.length) return;
  let ticking = false;
  function update() {
    ticking = false;
    const line = window.innerHeight * 0.6;
    let current = pairs[0];
    pairs.forEach((p) => { if (p.sec.getBoundingClientRect().top <= line) current = p; });
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) current = pairs[pairs.length - 1];
    pairs.forEach((p) => {
      const on = p === current;
      p.a.classList.toggle("is-active", on);
      if (on) p.a.setAttribute("aria-current", "true"); else p.a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", update);
  update();
})();

// Watercolour ink cursor: a small lime dot; moving leaves soft lime and teal blots that bleed and fade,
// and a click drops a bigger splash. Only for a mouse or trackpad; touch screens keep their normal behaviour.
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  root.classList.add("has-ink");

  const dot = document.createElement("div");
  dot.className = "ink-dot";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);

  const cv = document.createElement("canvas");
  cv.className = "ink-trail";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const g = cv.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener("resize", size);

  let blots = [], mx = -100, my = -100, running = false;

  function hexRgb(c) {
    const h = c.replace("#", "").trim();
    const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(",");
  }

  function frame() {
    const light = root.dataset.theme === "light";
    const lime = hexRgb(getComputedStyle(root).getPropertyValue("--lime") || "#B5E655");
    const teal = light ? "40,130,150" : "90,200,240";
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.globalCompositeOperation = light ? "multiply" : "screen";
    blots.forEach((b) => {
      const col = b.teal ? teal : lime;
      const gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      gr.addColorStop(0, "rgba(" + col + "," + b.a.toFixed(3) + ")");
      gr.addColorStop(0.6, "rgba(" + col + "," + (b.a * 0.5).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(" + col + ",0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
      b.r += 0.35; b.a *= 0.975;
    });
    blots = blots.filter((b) => b.a > 0.01);
    if (blots.length) requestAnimationFrame(frame); else { running = false; g.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  window.addEventListener("mousemove", (e) => {
    const d = Math.hypot(e.clientX - mx, e.clientY - my);
    mx = e.clientX; my = e.clientY;
    dot.style.transform = "translate(" + mx + "px," + my + "px)";
    dot.classList.add("is-on");
    if (!reduced && d > 6 && blots.length < 160) {
      blots.push({ x: mx, y: my, r: 8 + Math.random() * 14, a: 0.35, teal: Math.random() > 0.7 });
      kick();
    }
  }, { passive: true });

  window.addEventListener("mousedown", () => {
    if (reduced) return;
    for (let i = 0; i < 9; i++) {
      blots.push({ x: mx + (Math.random() - 0.5) * 50, y: my + (Math.random() - 0.5) * 50, r: 14 + Math.random() * 30, a: 0.4, teal: i % 3 === 0 });
    }
    kick();
  });

  document.addEventListener("mouseleave", () => dot.classList.remove("is-on"));
  document.addEventListener("mouseenter", () => dot.classList.add("is-on"));
})();

// Playful contact: hovering "Say hello" drops the character on his rope and scribbles under the heading;
// a click sends a paper plane flying before the email opens.
(function () {
  const contact = document.querySelector(".contact");
  const zone = document.getElementById("hello");
  if (!contact || !zone) return;
  const btn = zone.querySelector(".hello__btn");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t;
  const on = () => { clearTimeout(t); contact.classList.add("is-hello"); };
  const off = () => { clearTimeout(t); t = setTimeout(() => contact.classList.remove("is-hello"), 250); };
  zone.addEventListener("pointerenter", on);
  zone.addEventListener("pointerleave", off);
  btn.addEventListener("focus", on);
  btn.addEventListener("blur", off);

  // phones and tablets have no hover: play it once when the section scrolls into view
  if (!window.matchMedia("(hover: hover)").matches && "IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { contact.classList.add("is-hello"); } else { contact.classList.remove("is-hello"); } });
    }, { threshold: 0.6 });
    seen.observe(contact);
  }

  btn.addEventListener("click", () => {
    if (reduced) return;
    const r = btn.getBoundingClientRect();
    const pl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    pl.setAttribute("viewBox", "0 0 40 40");
    pl.setAttribute("class", "hello-plane");
    pl.setAttribute("aria-hidden", "true");
    pl.innerHTML = '<path d="M2 20 L38 4 L28 36 L20 24 Z" fill="#ECECE4" stroke="#0F1A14" stroke-width="2" stroke-linejoin="round"/><path d="M20 24 L38 4" stroke="#0F1A14" stroke-width="2"/>';
    document.body.appendChild(pl);
    const x0 = r.left + r.width / 2 - 21, y0 = r.top - 10, t0 = performance.now();
    function fly(now) {
      const k = (now - t0) / 1300;
      if (k >= 1) { pl.remove(); return; }
      const x = x0 + k * innerWidth * 0.55 + Math.sin(k * 9) * 30;
      const y = y0 - k * innerHeight * 0.75;
      pl.style.transform = "translate(" + x + "px," + y + "px) rotate(" + (-20 + Math.cos(k * 9) * 20) + "deg)";
      pl.style.opacity = String(1 - k * k);
      requestAnimationFrame(fly);
    }
    requestAnimationFrame(fly);
  });
})();
