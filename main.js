/* Alquimia v2 — minimal IIFE entry point */
(function () {
  "use strict";

  const $  = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  function initSplash() {
    const splash = $("[data-splash]");
    if (!splash) return;
    const hide = () => splash.classList.add("is-out");
    if (document.readyState === "complete") setTimeout(hide, 500);
    else window.addEventListener("load", () => setTimeout(hide, 400));
    setTimeout(hide, 3500);
  }

  function initNav() {
    const nav = $("[data-nav]");
    if (!nav) return;
    const onScroll = () => {
      if (window.scrollY > 30) nav.classList.add("is-scrolled");
      else nav.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const toggle = $("[data-nav-toggle]", nav);
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-menu-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      $$("a", nav).forEach(a => {
        a.addEventListener("click", () => {
          nav.classList.remove("is-menu-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function initSmoothScroll() {
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      const navH = ($("[data-nav]") || {}).offsetHeight || 72;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - navH - 12,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  function initReveals() {
    const targets = $$("[data-reveal]");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window)) {
      targets.forEach(el => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
    targets.forEach(el => io.observe(el));
    // safety net
    setTimeout(() => {
      $$("[data-reveal]:not(.is-visible)").forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  function initYear() {
    const y = $("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  }

  function initStagger() {
    if (!window.gsap || !window.ScrollTrigger) return;
    try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
    // Service items: stagger
    const items = $$(".service-item");
    if (items.length) {
      gsap.set(items, { opacity: 0, y: 14 });
      ScrollTrigger.batch(items, {
        start: "top 90%",
        onEnter: batch => gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.5, ease: "power3.out",
          stagger: 0.045, overwrite: true
        })
      });
    }
    // Track rows
    const rows = $$(".track-row:not(.track-head)");
    if (rows.length) {
      gsap.set(rows, { opacity: 0, x: -8 });
      ScrollTrigger.batch(rows, {
        start: "top 92%",
        onEnter: batch => gsap.to(batch, {
          opacity: 1, x: 0, duration: 0.5, ease: "power3.out",
          stagger: 0.04, overwrite: true
        })
      });
    }
    // Client logos
    const clients = $$(".client");
    if (clients.length) {
      gsap.set(clients, { opacity: 0, y: 12 });
      ScrollTrigger.batch(clients, {
        start: "top 92%",
        onEnter: batch => gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.5, ease: "power3.out",
          stagger: 0.05, overwrite: true
        })
      });
    }
  }

  function boot() {
    safe(initSplash, "initSplash");
    safe(initNav, "initNav");
    safe(initSmoothScroll, "initSmoothScroll");
    safe(initReveals, "initReveals");
    safe(initYear, "initYear");
    safe(initStagger, "initStagger");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
