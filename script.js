// Paste your Formspree form URL here (for example "https://formspree.io/f/abcdwxyz").
// Until it is set, the enquiry form opens the visitor's email app instead.
const FORM_ENDPOINT = "";
const EMAIL = "info.samsadana@gmail.com";

document.getElementById("year").textContent = new Date().getFullYear();

// Cinematic reveal on scroll — sections rise in, grid items stagger
// threshold 0: very tall sections (journal 50 posts) can never reach 8% visibility, so any-pixel intersection is required or they stay invisible
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = ("IntersectionObserver" in window && !reduceMotion) ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0, rootMargin: "0px 0px -6% 0px" }) : null;

function watchReveal(el, delay) {
  el.classList.add("reveal");
  if (delay) el.style.transitionDelay = delay + "ms";
  if (io) io.observe(el); else el.classList.add("in");
}
document.querySelectorAll("section .wrap, .gallery-block, .post, .cta-band .wrap, .offer-row, .site-footer .wrap").forEach((el) => watchReveal(el));

// Staggered children: photo grids, cards, stats, badges, lists
document.querySelectorAll(".strip, .mosaic, .cards, .stats, .months, .badges, .reasons, .checks, .wall, .bleed-grid, .trio, .pillars").forEach((group) => {
  const fadeOnly = group.classList.contains("mosaic");
  Array.from(group.children).forEach((child, i) => {
    if (fadeOnly) child.classList.add("fade-only");
    if (child.tagName === "IMG" || child.querySelector("img")) child.classList.add("img-reveal");
    watchReveal(child, Math.min(i, 5) * 45);
  });
});

document.querySelectorAll("section .wrap > .eyebrow, section .wrap > h2, .quote-band .quote, .collage > img, .collage .over").forEach((el, i) => watchReveal(el, (i % 3) * 90));

// Hero entrance
// Splash: the whole opening — hold plus fade — takes two seconds
const splashEl = document.getElementById("splash");
if (splashEl) {
  setTimeout(() => {
    splashEl.classList.add("done");
    setTimeout(() => splashEl.remove(), 550);
  }, 1500);
}

const heroIn = () => document.body.classList.add("hero-in");
if (splashEl && !reduceMotion) setTimeout(heroIn, 1450);
else if (document.readyState !== "loading") heroIn();
else document.addEventListener("DOMContentLoaded", heroIn);
setTimeout(heroIn, 2600);

// Header state + gold scroll progress
const header = document.querySelector(".site-header");
const progress = document.createElement("div");
progress.id = "scroll-progress";
document.body.appendChild(progress);

// Parallax on the hero film only — photographs are never scaled or cropped (Samar, 2026-12-14)
const pEls = (reduceMotion || !window.matchMedia("(pointer: fine)").matches) ? [] :
  Array.from(document.querySelectorAll(".hero video"));
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  if (header) header.classList.toggle("scrolled", y > 40);
  const h = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
  pEls.forEach((img) => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const shift = (r.top + r.height / 2 - innerHeight / 2) * -0.08;
    img.style.transform = "translateY(" + shift.toFixed(1) + "px) scale(1.12)";
  });
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Stats count-up
const statIO = ("IntersectionObserver" in window && !reduceMotion) ? new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    statIO.unobserve(e.target);
    const el = e.target, m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!m) return;
    const target = parseFloat(m[1]), suffix = m[2], decimals = (m[1].split(".")[1] || "").length;
    const t0 = performance.now(), dur = 1900;
    (function tick(t) {
      const p = Math.min((t - t0) / dur, 1), ease = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * ease).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: 0.25 }) : null;
document.querySelectorAll(".stat b").forEach((el) => { if (statIO) statIO.observe(el); });

// Hero film: self-hosted MP4 (images/hero.mp4), muted loop
const heroVideo = document.querySelector(".hero video");
if (heroVideo) {
  if (reduceMotion) { heroVideo.removeAttribute("autoplay"); heroVideo.pause(); }
  else {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    try { heroVideo.volume = 0; } catch (e) {}
    heroVideo.setAttribute("muted", "");
    heroVideo.playsInline = true;
    const tryPlay = () => { const p = heroVideo.play(); if (p) p.catch(() => {}); };
    tryPlay();
    heroVideo.addEventListener("loadedmetadata", tryPlay, { once: true });
    const heroMotion = document.querySelector(".hero-motion");
    if (heroMotion) heroVideo.addEventListener("playing", () => {
      heroMotion.classList.add("gone");
      setTimeout(() => heroMotion.remove(), 1000);
    }, { once: true });
    heroVideo.addEventListener("canplay", tryPlay, { once: true });
    const unlock = () => { tryPlay(); window.removeEventListener("pointerdown", unlock); window.removeEventListener("touchstart", unlock); };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) tryPlay(); else heroVideo.pause(); });
      }, { threshold: 0.05 }).observe(heroVideo);
    }
  }
}

// Gentle parallax on wide photos — the image drifts inside its frame as you scroll
const pxEls = document.querySelectorAll(".page-photo, .bleed-wide");
if (pxEls.length && !reduceMotion) {
  let ticking = false;
  const drift = () => {
    pxEls.forEach((img) => {
      const r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -0.5..0.5
      img.style.objectPosition = "50% " + (50 - p * 22) + "%";
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
  drift();
}

// Marquee band after the hero (homepage)
const hero = document.querySelector(".hero");
if (hero) {
  const words = ["Toronto", "Weddings", "Proposals", "Jaggo Nights", "Birthdays", "Anniversaries", "Events & Celebrations"];
  const seq = words.map((w) => "<span>" + w + "</span><i>◆</i>").join("");
  const band = document.createElement("div");
  band.className = "marquee";
  band.setAttribute("aria-hidden", "true");
  band.innerHTML = '<div class="marquee-track">' + seq + seq + "</div>";
  (document.getElementById("pinScroll") || hero).insertAdjacentElement("afterend", band);
}

// Back to top
const toTop = document.createElement("button");
toTop.id = "to-top";
toTop.setAttribute("aria-label", "Back to top");
toTop.textContent = "↑";
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
document.body.appendChild(toTop);
window.addEventListener("scroll", () => toTop.classList.toggle("show", window.scrollY > 700), { passive: true });

// Mobile menu
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "Close" : "Menu";
  });
}

// Lightbox for portfolio images
const box = document.getElementById("lightbox");
document.querySelectorAll(".mosaic img").forEach((im) => {
  im.addEventListener("click", () => {
    box.querySelector("img").src = im.dataset.full || im.src;
    box.querySelector("img").alt = im.alt;
    box.classList.add("open");
  });
});
if (box) {
  box.addEventListener("click", () => box.classList.remove("open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") box.classList.remove("open"); });
}

// Enquiry form
const form = document.getElementById("inquiry-form");
if (form) {
  const params = new URLSearchParams(location.search);
  const preset = params.get("date");
  if (preset && /^\d{4}-\d{2}-\d{2}$/.test(preset)) form.wedding_date.value = preset;

  const status = document.getElementById("form-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.email.value || !form.email.checkValidity()) {
      status.textContent = "Please add a valid email so Sam can reply.";
      form.email.focus();
      return;
    }
    const data = new FormData(form);
    const subject = `Enquiry: ${data.get("wedding_date") || "date to confirm"}${data.get("venue") ? ", " + data.get("venue") : ""}`;

    if (!FORM_ENDPOINT) {
      const lines = [];
      for (const [k, v] of data.entries()) if (v && k !== "_gotcha") lines.push(`${k.replace("_", " ")}: ${v}`);
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      return;
    }

    data.append("_subject", subject);
    status.textContent = "Sending...";
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      form.reset();
      status.textContent = "Thank you. Sam will reply personally, usually within 48 hours.";
    } catch {
      status.textContent = `Something went wrong. Please email ${EMAIL} directly.`;
    }
  });
}

// Pinned two-column photo streams (homepage).
// Counter-scroll (Samar, 2026-12-15): scrolling
// down, the LEFT column moves UP and the RIGHT
// column moves DOWN (Samar corrected direction
// 2026-12-15 with screenshot). Each column is taller than the
// viewport and travels exactly its overflow, so
// the stage stays fully covered — no empty holes
// open at either edge. Transform-only, rAF-throttled.
const pinSecs = document.querySelectorAll(".pin-scroll");
if (pinSecs.length) {
  let pinTick = false;
  const pinUpdateAll = () => {
    pinTick = false;
    const vh = window.innerHeight;
    pinSecs.forEach((sec) => {
      const colA = sec.querySelector(".pin-col.a");
      const colB = sec.querySelector(".pin-col.b");
      if (!colA || !colB) return;
      const total = sec.offsetHeight - vh;
      const p = total > 0 ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / total)) : 0;
      const travelA = Math.max(0, colA.scrollHeight - (vh - colA.offsetTop));
      const travelB = Math.max(0, colB.scrollHeight - (vh - colB.offsetTop));
      if (reduceMotion) {
        // Static, centred in each column's travel.
        colA.style.transform = "translateY(" + (-travelA / 2) + "px)";
        colB.style.transform = "translateY(" + (-travelB / 2) + "px)";
        return;
      }
      // Left: starts at 0, moves up. Right: starts
      // shifted up by its overflow, moves down to 0.
      colA.style.transform = "translateY(" + (-p * travelA) + "px)";
      colB.style.transform = "translateY(" + (-(1 - p) * travelB) + "px)";
    });
  };
  const pinQueue = () => { if (!pinTick) { pinTick = true; requestAnimationFrame(pinUpdateAll); } };
  window.addEventListener("scroll", pinQueue, { passive: true });
  window.addEventListener("resize", pinQueue);
  window.addEventListener("load", pinQueue);
  // Column height grows as lazy photos load — re-measure.
  document.querySelectorAll(".pin-col img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", pinQueue, { once: true });
  });
  pinUpdateAll();
}

// Selected-work photos sit full-frame at natural aspect — no parallax scaling, nothing cropped.

// Portfolio category filters
const filterBtns = document.querySelectorAll(".filter-btn");
if (filterBtns.length) {
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      const f = btn.dataset.filter;
      document.querySelectorAll(".gallery-block[data-category]").forEach((g) => {
        g.hidden = !(f === "all" || g.dataset.category === f);
        if (!g.hidden) { g.classList.add("in"); if (window.__replayReveal) window.__replayReveal(g); }
      });
    });
  });
}

// Hero film: skip the MP4 when data-saver is on (poster stays)
if (navigator.connection && navigator.connection.saveData) {
  const hv = document.querySelector(".hero-video");
  if (hv) hv.remove();
}

// Portfolio: gentle staggered reveal, replayed when filters change.
// No parallax, no float, no rotation (Samar, 2026-12-14).
(function () {
  const groups = document.querySelectorAll(".gallery-block .mosaic");
  if (!groups.length) return;
  const stagger = (root) => {
    root.querySelectorAll(".mosaic").forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        child.style.transitionDelay = (Math.min(i % 6, 5) * 60) + "ms";
      });
    });
  };
  const clearDelays = (root) => setTimeout(() => {
    root.querySelectorAll(".mosaic figure").forEach((f) => { f.style.transitionDelay = ""; });
  }, 1800);
  stagger(document);
  clearDelays(document);
  window.__replayReveal = (gallery) => {
    gallery.querySelectorAll(".mosaic figure").forEach((fig) => fig.classList.remove("in"));
    void gallery.offsetWidth;
    stagger(gallery);
    gallery.querySelectorAll(".mosaic figure").forEach((fig) => {
      if (io) io.observe(fig); else fig.classList.add("in");
    });
    clearDelays(gallery);
  };
})();
