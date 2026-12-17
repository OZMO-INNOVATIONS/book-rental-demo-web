/**
 * PageRent Motion & Interaction Engine
 * - Native normal browser scrolling (no scroll hijacking)
 * - Preloader (first visit per session, non-blocking)
 * - IntersectionObserver scroll reveals & animated stat counters
 * - Button ripple effect
 */
window.PageRentMotion = (() => {
  const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initPreloader() {
    const el = document.getElementById("preloader");
    if (!el) return;
    if (sessionStorage.getItem("pagerent_seen_preloader") || prefersReduced()) {
      el.classList.add("is-done");
      return;
    }
    sessionStorage.setItem("pagerent_seen_preloader", "1");
    setTimeout(() => {
      el.classList.add("is-done");
    }, 450);
  }

  function initButtonEffects() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn");
      if (!btn || prefersReduced()) return;
      const circle = document.createElement("span");
      circle.className = "btn-ripple";
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - r.left - size / 2}px`;
      circle.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 600);
    });
  }

  function initScrollRevealsAndCounters() {
    const reveals = document.querySelectorAll("[data-reveal]");
    const counters = document.querySelectorAll("[data-counter]");

    if (prefersReduced()) {
      reveals.forEach((el) => el.setAttribute("data-reveal", "visible"));
      counters.forEach((el) => {
        el.textContent = el.dataset.counter + (el.dataset.suffix || "");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.hasAttribute("data-reveal")) {
            const delay = Number(el.dataset.delay || 0);
            setTimeout(() => el.setAttribute("data-reveal", "visible"), delay);
          }
          if (el.hasAttribute("data-counter") && !el.dataset.counted) {
            el.dataset.counted = "1";
            const target = Number(el.dataset.counter || 0);
            const suffix = el.dataset.suffix || "";
            const start = performance.now();
            const dur = 1000;
            function step(now) {
              const p = Math.min(1, (now - start) / dur);
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = Math.round(target * eased).toLocaleString() + suffix;
              if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
          }
          observer.unobserve(el);
        });
      },
      { threshold: 0.12 }
    );

    reveals.forEach((el) => observer.observe(el));
    counters.forEach((el) => observer.observe(el));

    // Optional GSAP ScrollTrigger parallax without altering native scroll
    try {
      if (window.gsap && window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        window.gsap.utils.toArray(".parallax-soft").forEach((layer) => {
          window.gsap.to(layer, {
            y: -22,
            ease: "none",
            scrollTrigger: { trigger: layer, scrub: true }
          });
        });
      }
    } catch {
      /* Safe native fallback */
    }
  }

  function initNavbarScroll() {
    const nav = document.querySelector(".navbar");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initAll() {
    initPreloader();
    initNavbarScroll();
    initScrollRevealsAndCounters();
    initButtonEffects();
  }

  return { initAll };
})();
