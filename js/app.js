/**
 * PageRent Core Application Controller
 * Hydrates shared navigation, footer, modals, i18n, 3D book cards, and page logic.
 */
window.PageRentApp = (() => {
  const cfg = () => window.SITE_CONFIG;
  const store = () => window.AppStore;
  const catalog = () => window.CATALOG_DATA;

  function t(key) {
    const lang = store().get().lang || "en";
    return (window.I18N[lang] && window.I18N[lang][key]) || window.I18N.en[key] || key;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    let stack = document.querySelector(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    stack.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function statusBadge(status) {
    const map = {
      Available: { cls: "badge--available", key: "status_available" },
      Rented: { cls: "badge--rented", key: "status_rented" },
      Reserved: { cls: "badge--reserved", key: "status_reserved" }
    };
    const info = map[status] || map.Available;
    return `<span class="badge ${info.cls}">${escapeHtml(t(info.key))}</span>`;
  }

  function bookTitle(book) {
    return store().get().lang === "ml" && book.titleMl ? book.titleMl : book.title;
  }

  function render3DBookMarkup(book, { large = false, showInner = true } = {}) {
    return `
      <div class="scene-3d">
        <div class="book3d ${large ? "book3d--lg" : ""}" style="--book-spine:${escapeHtml(book.spineColor)}" data-book-3d="${escapeHtml(book.id)}" tabindex="0" role="button" aria-label="Toggle 3D preview of ${escapeHtml(book.title)}">
          <div class="book3d__back"></div>
          <div class="book3d__top"></div>
          <div class="book3d__pages"></div>
          <div class="book3d__spine">${escapeHtml(book.author)}</div>
          ${showInner ? `
            <div class="book3d__inner">
              <div>
                <span class="eyebrow" style="font-size:0.62rem;margin-bottom:0.35rem">${escapeHtml(book.genre)}</span>
                <h4>${escapeHtml(bookTitle(book))}</h4>
                <p>${escapeHtml(book.synopsis)}</p>
              </div>
              <div style="font-size:0.7rem;color:#6c6960;display:flex;justify-content:space-between;border-top:1px solid #e7e1d5;padding-top:0.5rem">
                <span>${book.pages} pages</span>
                <span>★ ${book.rating}</span>
              </div>
            </div>
          ` : ""}
          <div class="book3d__cover">
            <img src="${escapeHtml(book.coverImage)}" alt="Hardcover edition of ${escapeHtml(book.title)} by ${escapeHtml(book.author)}" loading="lazy" />
          </div>
        </div>
      </div>
    `;
  }

  function renderBookCard(book) {
    const wish = store().get().wishlist.includes(book.id);
    const cur = cfg().currencySymbol;
    return `
      <article class="book-card" data-reveal>
        <div class="book-card__stage">
          <button class="book-card__wishlist" type="button" data-wish-btn="${escapeHtml(book.id)}" aria-pressed="${wish}" aria-label="Toggle wishlist for ${escapeHtml(book.title)}">
            ${wish ? "♥" : "♡"}
          </button>
          ${render3DBookMarkup(book)}
        </div>
        <div class="book-card__meta">
          ${statusBadge(book.status)}
          <span style="font-size:var(--text-xs);color:var(--text-muted)">★ ${book.rating} (${book.reviewCount})</span>
        </div>
        <h3 class="book-card__title">
          <a href="book.html?slug=${encodeURIComponent(book.slug)}" class="link-underline">${escapeHtml(bookTitle(book))}</a>
        </h3>
        <p class="book-card__author">${escapeHtml(book.author)} · ${escapeHtml(book.language)}</p>
        <div class="book-card__footer">
          <div class="book-card__price">${cur}${book.rates[7]} <span>/ 7 days</span></div>
          <div style="display:flex;gap:0.4rem">
            <button type="button" class="btn btn--ghost btn--sm" data-quick-view="${escapeHtml(book.id)}">${escapeHtml(t("quick_view"))}</button>
            <a href="book.html?slug=${encodeURIComponent(book.slug)}" class="btn btn--primary btn--sm">${escapeHtml(t("rent_now"))}</a>
          </div>
        </div>
      </article>
    `;
  }

  function injectChrome(activePage) {
    const c = cfg();
    const s = store().get();
    document.title = document.title.replace(/PageRent/g, c.brandName);

    const navLinks = [
      { id: "home", href: "index.html", key: "nav_home" },
      { id: "browse", href: "browse.html", key: "nav_browse" },
      { id: "pricing", href: "pricing.html", key: "nav_pricing" },
      { id: "dashboard", href: "dashboard.html", key: "nav_dashboard" },
      { id: "about", href: "about.html", key: "nav_about" },
      { id: "contact", href: "contact.html", key: "nav_contact" }
    ];

    const headerTarget = document.getElementById("site-header");
    if (headerTarget) {
      headerTarget.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to content</a>
        <header class="navbar" role="banner">
          <div class="container navbar__inner">
            <a href="index.html" class="brand" aria-label="${escapeHtml(c.brandName)} Home">
              <span class="brand__mark" aria-hidden="true">${escapeHtml(c.brandMonogram)}</span>
              <span>${escapeHtml(c.brandName)}</span>
            </a>

            <nav class="nav-links" aria-label="Primary navigation">
              ${navLinks
                .map(
                  (l) =>
                    `<a href="${l.href}" ${activePage === l.id ? 'aria-current="page"' : ""}>${escapeHtml(t(l.key))}</a>`
                )
                .join("")}
            </nav>

            <div class="nav-actions">
              <button type="button" class="icon-btn" id="lang-toggle" aria-label="Switch language between English and Malayalam">
                ${s.lang === "en" ? "EN / മ" : "ML / En"}
              </button>
              <button type="button" class="icon-btn" id="theme-toggle" aria-label="Toggle light or dark mode">
                ${s.theme === "dark" ? "☀" : "☾"}
              </button>
              <a href="checkout.html" class="icon-btn" aria-label="Rental Cart">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                <span class="cart-badge" id="nav-cart-count" data-count="${s.cart.length}">${s.cart.length || ""}</span>
              </a>
              <button type="button" class="btn btn--primary btn--sm nav-desktop-only" id="auth-open-btn">
                ${s.user.signedIn ? escapeHtml(s.user.name.split(" ")[0]) : escapeHtml(t("nav_signin"))}
              </button>
              <button type="button" class="icon-btn nav-menu-toggle" id="mobile-menu-open" aria-label="Open navigation menu" aria-expanded="false">
                ☰
              </button>
            </div>
          </div>
        </header>

        <div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
          <div class="mobile-drawer__panel" role="dialog" aria-label="Mobile Navigation">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="brand"><span class="brand__mark">${escapeHtml(c.brandMonogram)}</span>${escapeHtml(c.brandName)}</span>
              <button type="button" class="icon-btn" id="mobile-menu-close" aria-label="Close menu">✕</button>
            </div>
            <nav class="mobile-drawer__links" aria-label="Mobile links">
              ${navLinks
                .map(
                  (l) =>
                    `<a href="${l.href}" ${activePage === l.id ? 'aria-current="page"' : ""}>${escapeHtml(t(l.key))} <span>→</span></a>`
                )
                .join("")}
              <a href="faq.html" ${activePage === "faq" ? 'aria-current="page"' : ""}>${escapeHtml(t("nav_faq"))} <span>→</span></a>
            </nav>
            <div style="margin-top:auto;display:flex;flex-direction:column;gap:0.75rem">
              <button type="button" class="btn btn--primary btn--full" id="drawer-auth-btn">
                ${s.user.signedIn ? `Signed in as ${escapeHtml(s.user.name)}` : escapeHtml(t("nav_signin"))}
              </button>
            </div>
          </div>
        </div>

        <nav class="mobile-bottom-bar" aria-label="Mobile bottom navigation">
          <a href="index.html" ${activePage === "home" ? 'aria-current="page"' : ""}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            <span>${escapeHtml(t("nav_home"))}</span>
          </a>
          <a href="browse.html" ${activePage === "browse" ? 'aria-current="page"' : ""}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
            <span>${escapeHtml(t("nav_browse"))}</span>
          </a>
          <a href="pricing.html" ${activePage === "pricing" ? 'aria-current="page"' : ""}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <span>${escapeHtml(t("nav_pricing"))}</span>
          </a>
          <a href="dashboard.html" ${activePage === "dashboard" ? 'aria-current="page"' : ""}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="3"/><path d="M9 3v18"/></svg>
            <span>${escapeHtml(t("nav_dashboard"))}</span>
          </a>
          <a href="checkout.html" ${activePage === "checkout" ? 'aria-current="page"' : ""}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <span>Cart (${s.cart.length})</span>
          </a>
        </nav>
      `;
    }

    const footerTarget = document.getElementById("site-footer");
    if (footerTarget) {
      footerTarget.innerHTML = `
        <footer class="footer" role="contentinfo">
          <div class="container">
            <div class="footer__grid">
              <div>
                <a href="index.html" class="brand" style="margin-bottom:0.85rem">
                  <span class="brand__mark" aria-hidden="true">${escapeHtml(c.brandMonogram)}</span>
                  <span>${escapeHtml(c.brandName)}</span>
                </a>
                <p style="font-size:var(--text-sm);max-width:320px">${escapeHtml(s.lang === "ml" ? c.taglineMl : c.description)}</p>
                <div class="social-row" aria-label="Social Links">
                  ${c.social
                    .map(
                      (sc) => `<a href="${escapeHtml(sc.href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(sc.label)}">${escapeHtml(sc.label.slice(0, 2))}</a>`
                    )
                    .join("")}
                </div>
              </div>

              <div>
                <p class="footer__heading">${escapeHtml(t("footer_explore"))}</p>
                <ul class="footer__links">
                  <li><a href="browse.html" class="link-underline">Browse Books</a></li>
                  <li><a href="pricing.html" class="link-underline">Membership Plans</a></li>
                  <li><a href="dashboard.html" class="link-underline">My Library</a></li>
                  <li><a href="about.html" class="link-underline">About Our Studio</a></li>
                </ul>
              </div>

              <div>
                <p class="footer__heading">${escapeHtml(t("footer_support"))}</p>
                <ul class="footer__links">
                  <li><a href="faq.html" class="link-underline">Help & FAQ</a></li>
                  <li><a href="contact.html" class="link-underline">Contact Concierge</a></li>
                  <li><a href="mailto:${escapeHtml(c.contact.email)}">${escapeHtml(c.contact.email)}</a></li>
                  <li><span style="font-size:var(--text-sm);color:var(--text-muted)">${escapeHtml(c.contact.phone)}</span></li>
                </ul>
              </div>

              <div>
                <p class="footer__heading">${escapeHtml(t("footer_legal"))}</p>
                <ul class="footer__links">
                  <li><a href="faq.html#damage" class="link-underline">Book Care & Terms</a></li>
                  <li><a href="faq.html#late" class="link-underline">Late Fee Policy</a></li>
                  <li><a href="contact.html" class="link-underline">Privacy & Data</a></li>
                </ul>
              </div>
            </div>

            <div class="footer__bottom">
              <span>© ${new Date().getFullYear()} ${escapeHtml(c.brandName)}. All rights reserved.</span>
              <a href="${escapeHtml(c.poweredBy.url)}" target="_blank" rel="noopener noreferrer" class="ozmo-credit">
                <span class="ozmo-credit__dot" aria-hidden="true"></span>
                <span>${escapeHtml(c.poweredBy.label)}</span>
              </a>
            </div>
          </div>
        </footer>
      `;
    }

    ensureModals();
    bindChromeEvents(activePage);
  }

  function ensureModals() {
    if (!document.getElementById("auth-modal")) {
      const authModal = document.createElement("div");
      authModal.id = "auth-modal";
      authModal.className = "modal";
      authModal.setAttribute("aria-hidden", "true");
      authModal.innerHTML = `
        <div class="modal__dialog modal__dialog--narrow" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
          <button type="button" class="modal__close" data-close-modal="auth-modal" aria-label="Close sign in dialog">✕</button>
          <span class="eyebrow">Member Access</span>
          <h3 id="auth-modal-title" style="margin:0.5rem 0 0.5rem">Welcome to ${escapeHtml(cfg().brandName)}</h3>
          <p style="font-size:var(--text-sm);margin-bottom:1.25rem">Sign in or create an account to track active rentals, schedules, and reading lists.</p>
          <form id="auth-form" style="display:flex;flex-direction:column;gap:1rem">
            <label class="field">
              <span class="field__label">Full Name</span>
              <input class="input" name="name" type="text" placeholder="Aarav Menon" required />
            </label>
            <label class="field">
              <span class="field__label">Email Address</span>
              <input class="input" name="email" type="email" placeholder="aarav@reader.example.com" required />
            </label>
            <label class="field">
              <span class="field__label">Password</span>
              <input class="input" name="password" type="password" placeholder="••••••••" required />
            </label>
            <button type="submit" class="btn btn--primary btn--full">Continue to Library</button>
          </form>
        </div>
      `;
      document.body.appendChild(authModal);
    }

    if (!document.getElementById("quickview-modal")) {
      const qvModal = document.createElement("div");
      qvModal.id = "quickview-modal";
      qvModal.className = "modal";
      qvModal.setAttribute("aria-hidden", "true");
      qvModal.innerHTML = `
        <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="qv-title">
          <button type="button" class="modal__close" data-close-modal="quickview-modal" aria-label="Close quick view">✕</button>
          <div id="qv-body"></div>
        </div>
      `;
      document.body.appendChild(qvModal);
    }
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
  }

  function bindChromeEvents(activePage) {
    document.getElementById("theme-toggle")?.addEventListener("click", () => {
      store().toggleTheme();
      injectChrome(activePage);
      showToast(`Switched to ${store().get().theme} theme`);
    });

    document.getElementById("lang-toggle")?.addEventListener("click", () => {
      store().toggleLang();
      location.reload();
    });

    const drawer = document.getElementById("mobile-drawer");
    document.getElementById("mobile-menu-open")?.addEventListener("click", () => {
      drawer?.classList.add("is-open");
      drawer?.setAttribute("aria-hidden", "false");
    });
    document.getElementById("mobile-menu-close")?.addEventListener("click", () => {
      drawer?.classList.remove("is-open");
      drawer?.setAttribute("aria-hidden", "true");
    });
    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer) {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
      }
    });

    document.getElementById("auth-open-btn")?.addEventListener("click", () => openModal("auth-modal"));
    document.getElementById("drawer-auth-btn")?.addEventListener("click", () => {
      drawer?.classList.remove("is-open");
      openModal("auth-modal");
    });

    // Global click delegation for modals, 3D book flip, wishlist, quick-view
    if (!document.body.dataset.delegated) {
      document.body.dataset.delegated = "1";
      document.addEventListener("click", (e) => {
        const closeBtn = e.target.closest("[data-close-modal]");
        if (closeBtn) {
          closeModal(closeBtn.dataset.closeModal);
          return;
        }
        if (e.target.classList.contains("modal")) {
          e.target.classList.remove("is-open");
          e.target.setAttribute("aria-hidden", "true");
          return;
        }

        const wishBtn = e.target.closest("[data-wish-btn]");
        if (wishBtn) {
          const added = store().toggleWishlist(wishBtn.dataset.wishBtn);
          wishBtn.setAttribute("aria-pressed", String(added));
          wishBtn.textContent = added ? "♥" : "♡";
          showToast(added ? "Added to your reading wishlist" : "Removed from wishlist");
          return;
        }

        const qvBtn = e.target.closest("[data-quick-view]");
        if (qvBtn) {
          openQuickView(qvBtn.dataset.quickView);
          return;
        }

        const book3d = e.target.closest("[data-book-3d]");
        if (book3d && !e.target.closest("a, button")) {
          book3d.classList.toggle("is-open");
        }
      });

      document.addEventListener("submit", (e) => {
        if (e.target.id === "auth-form") {
          e.preventDefault();
          const fd = new FormData(e.target);
          store().signIn(fd.get("name"), fd.get("email"));
          closeModal("auth-modal");
          showToast(`Welcome back, ${fd.get("name")}`);
          const btn = document.getElementById("auth-open-btn");
          if (btn) btn.textContent = String(fd.get("name")).split(" ")[0];
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          document.querySelectorAll(".modal.is-open").forEach((m) => closeModal(m.id));
        }
      });
    }

    store().subscribe((st) => {
      const badge = document.getElementById("nav-cart-count");
      if (badge) {
        badge.dataset.count = String(st.cart.length);
        badge.textContent = st.cart.length ? String(st.cart.length) : "";
      }
    });
  }

  function openQuickView(bookId) {
    const book = catalog().books.find((b) => b.id === bookId);
    const body = document.getElementById("qv-body");
    if (!book || !body) return;
    const cur = cfg().currencySymbol;
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:2rem;align-items:center">
        <div style="display:grid;place-items:center;padding:1.5rem;background:var(--bg-secondary);border-radius:var(--radius-lg)">
          ${render3DBookMarkup(book, { large: false })}
          <small style="margin-top:1rem;color:var(--text-muted)">Click book to open synopsis</small>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.85rem">
          ${statusBadge(book.status)}
          <h3 id="qv-title">${escapeHtml(bookTitle(book))}</h3>
          <p style="color:var(--text-muted)">by ${escapeHtml(book.author)} · ${book.pages} pages · ${escapeHtml(book.language)}</p>
          <p style="font-size:var(--text-sm)">${escapeHtml(book.synopsis)}</p>
          <div style="font-weight:700;font-size:1.15rem">${cur}${book.rates[7]} <span style="font-weight:400;font-size:var(--text-sm);color:var(--text-muted)">for 7 days · ${cur}${book.rates[30]} / month</span></div>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;margin-top:0.5rem">
            <button type="button" class="btn btn--primary" id="qv-rent-btn">Add 14-Day Rental</button>
            <a href="book.html?slug=${encodeURIComponent(book.slug)}" class="btn btn--ghost">Full Details</a>
          </div>
        </div>
      </div>
    `;
    document.getElementById("qv-rent-btn")?.addEventListener("click", () => {
      store().addToCart(book.id, 14);
      closeModal("quickview-modal");
      showToast(`Added "${book.title}" (14 days) to cart`);
    });
    openModal("quickview-modal");
  }

  function translateDOM() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
  }

  /* =========================================================================
     Page Controllers
     ========================================================================= */
  function initHomePage() {
    const heroFallback = document.getElementById("hero-book-fallback");
    if (heroFallback) {
      heroFallback.innerHTML = render3DBookMarkup(catalog().books[0], { large: true });
    }
    const heroStage = document.getElementById("hero-three-stage");
    window.PageRent3D?.initHeroBook(heroStage);

    // Featured 3D Carousel
    const carouselTrack = document.getElementById("featured-carousel-track");
    if (carouselTrack) {
      const featured = catalog().books.filter((b) => b.featured);
      carouselTrack.innerHTML = featured
        .map(
          (b) => `
          <div class="carousel3d__slide">
            ${render3DBookMarkup(b)}
            <div>
              ${statusBadge(b.status)}
              <h3 style="font-size:1.15rem;margin-top:0.6rem"><a href="book.html?slug=${encodeURIComponent(b.slug)}" class="link-underline">${escapeHtml(bookTitle(b))}</a></h3>
              <p style="font-size:var(--text-xs);color:var(--text-muted);margin-top:0.2rem">${escapeHtml(b.author)}</p>
            </div>
            <div style="width:100%;display:flex;justify-content:space-between;align-items:center;padding-top:0.65rem;border-top:1px solid var(--border-subtle)">
              <strong>${cfg().currencySymbol}${b.rates[7]}<small style="font-weight:400;color:var(--text-muted)"> /7d</small></strong>
              <button type="button" class="btn btn--ghost btn--sm" data-quick-view="${escapeHtml(b.id)}">Inspect</button>
            </div>
          </div>
        `
        )
        .join("");

      document.getElementById("carousel-prev")?.addEventListener("click", () => {
        carouselTrack.scrollBy({ left: -330, behavior: "smooth" });
      });
      document.getElementById("carousel-next")?.addEventListener("click", () => {
        carouselTrack.scrollBy({ left: 330, behavior: "smooth" });
      });
    }

    // Categories
    const catGrid = document.getElementById("categories-grid");
    if (catGrid) {
      catGrid.innerHTML = catalog()
        .categories.map(
          (cat) => `
          <a href="browse.html?genre=${encodeURIComponent(cat.name)}" class="category-card" data-reveal>
            <span class="badge badge--gold" style="width:fit-content">${escapeHtml(cat.count)}</span>
            <div>
              <h3 style="font-size:1.25rem;margin-bottom:0.3rem">${escapeHtml(cat.name)}</h3>
              <p style="font-size:var(--text-xs)">${escapeHtml(cat.note)}</p>
            </div>
          </a>
        `
        )
        .join("");
    }

    // Scroll-driven Floating Bookshelf
    const shelfFallback = document.getElementById("shelf-fallback-grid");
    if (shelfFallback) {
      shelfFallback.innerHTML = catalog()
        .books.slice(0, 4)
        .map((b) => render3DBookMarkup(b, { showInner: false }))
        .join("");
    }
    window.PageRent3D?.initBookshelfScene(document.getElementById("shelf-three-stage"), catalog().books);

    // How it works (5 animated steps)
    const stepsGrid = document.getElementById("how-steps-grid");
    if (stepsGrid) {
      stepsGrid.innerHTML = catalog()
        .howItWorks.map(
          (s, idx) => `
          <div class="step-card ${idx === 0 ? "is-active" : ""}" data-reveal data-delay="${idx * 70}" data-step-card="${idx}">
            <div class="step-card__num">${escapeHtml(s.step)}</div>
            <h3 style="font-size:1.25rem">${escapeHtml(s.title)}</h3>
            <p style="font-size:var(--text-sm)">${escapeHtml(s.desc)}</p>
          </div>
        `
        )
        .join("");

      let activeIdx = 0;
      setInterval(() => {
        const cards = stepsGrid.querySelectorAll(".step-card");
        if (!cards.length) return;
        cards.forEach((c) => c.classList.remove("is-active"));
        activeIdx = (activeIdx + 1) % cards.length;
        cards[activeIdx].classList.add("is-active");
      }, 2600);
    }

    // Pricing preview
    renderPricingCards("home-pricing-grid");

    // Testimonials
    const testGrid = document.getElementById("testimonials-grid");
    if (testGrid) {
      testGrid.innerHTML = catalog()
        .testimonials.map(
          (item) => `
          <article class="testimonial-card" data-reveal>
            <blockquote>“${escapeHtml(item.quote)}”</blockquote>
            <div>
              <strong style="display:block;font-size:var(--text-sm)">${escapeHtml(item.author)}</strong>
              <span style="font-size:var(--text-xs);color:var(--text-muted)">${escapeHtml(item.role)}</span>
            </div>
          </article>
        `
        )
        .join("");
    }

    // FAQ preview
    renderFaqList("home-faq-list", catalog().faqs.slice(0, 4));

    // Newsletter form
    document.getElementById("newsletter-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      showToast("Welcome to The Sunday Folio. Your first reading list is on its way.");
    });
  }

  function renderPricingCards(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const cur = cfg().currencySymbol;
    const lang = store().get().lang;
    el.innerHTML = cfg()
      .plans.map(
        (plan) => `
        <article class="plan-card ${plan.featured ? "plan-card--featured" : ""}" data-reveal>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3 style="font-size:1.5rem">${escapeHtml(lang === "ml" ? plan.nameMl : plan.name)}</h3>
            ${plan.featured ? '<span class="badge badge--gold">Most Popular</span>' : ""}
          </div>
          <p style="font-size:var(--text-sm)">${escapeHtml(plan.description)}</p>
          <div class="plan-card__price">${cur}${plan.monthlyPrice} <span>/ month</span></div>
          <p style="font-size:var(--text-xs);font-weight:600;color:var(--accent)">${escapeHtml(lang === "ml" ? plan.booksAtATimeMl : plan.booksAtATime)}</p>
          <ul class="plan-card__features">
            ${plan.features.map((f) => `<li><span style="color:var(--emerald)">✓</span><span>${escapeHtml(f)}</span></li>`).join("")}
          </ul>
          <button type="button" class="btn ${plan.featured ? "btn--accent" : "btn--primary"} btn--full" data-select-plan="${escapeHtml(plan.id)}">
            Choose ${escapeHtml(plan.name)}
          </button>
        </article>
      `
      )
      .join("");

    el.querySelectorAll("[data-select-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store().selectPlan(btn.dataset.selectPlan);
        showToast(`Selected ${btn.dataset.selectPlan.toUpperCase()} membership plan`);
      });
    });
  }

  function renderFaqList(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = items
      .map(
        (f) => `
        <details class="faq-item" id="${f.category.toLowerCase().includes("late") ? "late" : f.category.toLowerCase().includes("damage") ? "damage" : ""}">
          <summary>
            <span>${escapeHtml(f.q)}</span>
            <span class="faq-item__icon" aria-hidden="true">+</span>
          </summary>
          <div class="faq-item__body">${escapeHtml(f.a)}</div>
        </details>
      `
      )
      .join("");
  }

  function initBrowsePage() {
    const grid = document.getElementById("browse-grid");
    const countEl = document.getElementById("browse-count");
    const chipsEl = document.getElementById("genre-chips");
    const searchInput = document.getElementById("filter-search");
    const genreSel = document.getElementById("filter-genre");
    const authorSel = document.getElementById("filter-author");
    const langSel = document.getElementById("filter-language");
    const statusSel = document.getElementById("filter-status");
    const sortSel = document.getElementById("filter-sort");
    if (!grid) return;

    const books = catalog().books;
    const genres = [...new Set(books.map((b) => b.genre))];
    genres.forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g;
      opt.textContent = g;
      genreSel.appendChild(opt);
    });

    const authors = [...new Set(books.map((b) => b.author))].sort();
    authors.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a;
      opt.textContent = a;
      authorSel?.appendChild(opt);
    });

    const params = new URLSearchParams(location.search);
    if (params.get("genre")) genreSel.value = params.get("genre");

    function renderChips() {
      if (!chipsEl) return;
      const active = genreSel.value;
      const list = ["all", ...genres];
      chipsEl.innerHTML = list
        .map(
          (g) =>
            `<button type="button" class="chip ${active === g ? "is-active" : ""}" data-chip-genre="${escapeHtml(g)}">${g === "all" ? `All (${books.length})` : escapeHtml(g)}</button>`
        )
        .join("");

      chipsEl.querySelectorAll("[data-chip-genre]").forEach((btn) => {
        btn.addEventListener("click", () => {
          genreSel.value = btn.dataset.chipGenre;
          applyFilters();
        });
      });
    }

    function applyFilters() {
      renderChips();
      const q = searchInput.value.trim().toLowerCase();
      const g = genreSel.value;
      const au = authorSel ? authorSel.value : "all";
      const l = langSel.value;
      const st = statusSel.value;
      const sort = sortSel.value;

      let filtered = books.filter((b) => {
        const hay = `${b.title} ${b.titleMl} ${b.author} ${b.genre}`.toLowerCase();
        if (q && !hay.includes(q)) return false;
        if (g !== "all" && b.genre !== g) return false;
        if (au !== "all" && b.author !== au) return false;
        if (l !== "all" && b.language !== l) return false;
        if (st === "rating-4.9") {
          if (b.rating < 4.9) return false;
        } else if (st !== "all" && b.status !== st) {
          return false;
        }
        return true;
      });

      if (sort === "rating") filtered.sort((a, b) => b.rating - a.rating);
      else if (sort === "price-asc") filtered.sort((a, b) => a.rates[7] - b.rates[7]);
      else if (sort === "newest") filtered.sort((a, b) => b.year - a.year);

      countEl.textContent = `Showing ${filtered.length} curated ${filtered.length === 1 ? "edition" : "editions"}`;
      grid.innerHTML = filtered.length
        ? filtered.map(renderBookCard).join("")
        : `<div class="card" style="grid-column:1/-1;text-align:center;padding:3rem"><h3>No matching editions found</h3><p style="margin:0.5rem 0 1.25rem">Try clearing a filter or searching by author name.</p><button type="button" class="btn btn--ghost btn--sm" id="reset-filters-btn">Reset All Filters</button></div>`;

      document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
        searchInput.value = "";
        genreSel.value = "all";
        if (authorSel) authorSel.value = "all";
        langSel.value = "all";
        statusSel.value = "all";
        applyFilters();
      });

      grid.querySelectorAll("[data-reveal]").forEach((el) => el.setAttribute("data-reveal", "visible"));
    }

    [searchInput, genreSel, authorSel, langSel, statusSel, sortSel].forEach((ctrl) =>
      ctrl?.addEventListener("input", applyFilters)
    );
    applyFilters();
  }

  function initBookDetailsPage() {
    const root = document.getElementById("book-detail-root");
    if (!root) return;

    const params = new URLSearchParams(location.search);
    const slug = params.get("slug");
    const book = catalog().books.find((b) => b.slug === slug) || catalog().books[0];
    const cur = cfg().currencySymbol;
    let selectedDays = 14;
    let deliveryFee = 0;

    // Inject schema.org Book JSON-LD
    const schemaScript = document.createElement("script");
    schemaScript.type = "application/ld+json";
    schemaScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Book",
      name: book.title,
      author: { "@type": "Person", name: book.author },
      isbn: book.isbn,
      numberOfPages: book.pages,
      inLanguage: book.language,
      publisher: { "@type": "Organization", name: book.publisher },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: book.rating,
        reviewCount: book.reviewCount
      }
    });
    document.head.appendChild(schemaScript);

    const wish = store().get().wishlist.includes(book.id);

    root.innerHTML = `
      <div style="margin-bottom:1.5rem">
        <a href="browse.html" class="link-underline" style="font-size:var(--text-sm);color:var(--text-muted)">← Back to Catalog</a>
      </div>
      <div class="book-detail-layout">
        <div class="book-viewer-card">
          ${render3DBookMarkup(book, { large: true })}
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center">
            <button type="button" class="btn btn--ghost btn--sm" id="detail-flip-btn">Flip Cover Open / Close</button>
          </div>
          <p style="font-size:var(--text-xs);color:var(--text-muted);text-align:center">ISBN ${escapeHtml(book.isbn)} · ${book.pages} pages · ${escapeHtml(book.publisher)} (${book.year})</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:1.35rem">
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
            ${statusBadge(book.status)}
            <span class="badge badge--gold">${escapeHtml(book.genre)}</span>
            <span style="font-size:var(--text-sm);color:var(--text-muted)">★ ${book.rating} (${book.reviewCount} reviews)</span>
          </div>

          <div>
            <h1>${escapeHtml(bookTitle(book))}</h1>
            <p class="lead" style="margin-top:0.4rem">by <strong>${escapeHtml(book.author)}</strong> · ${escapeHtml(book.language)} Edition</p>
          </div>

          <p>${escapeHtml(book.synopsis)}</p>

          <div>
            <span class="field__label" style="display:block;margin-bottom:0.65rem">Select Rental Duration</span>
            <div class="duration-grid" role="group" aria-label="Rental duration">
              ${[7, 14, 30]
                .map(
                  (d) => `
                  <button type="button" class="duration-pill" data-duration="${d}" aria-pressed="${d === selectedDays}">
                    <span>${d} Days</span>
                    <small style="color:var(--text-muted);font-weight:400">${cur}${book.rates[d]}</small>
                  </button>
                `
                )
                .join("")}
            </div>
          </div>

          <div class="calculator-box">
            <div style="display:flex;justify-content:space-between;font-size:var(--text-sm)">
              <span>Edition Rental (<span id="calc-days">14</span> days)</span>
              <strong id="calc-base">${cur}${book.rates[14]}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:var(--text-sm)">
              <span>Archival Sleeve & Doorstep Delivery</span>
              <span style="color:var(--emerald);font-weight:600">Complimentary</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding-top:0.75rem;border-top:1px solid var(--border-subtle);font-size:1.15rem">
              <strong>Total Rental</strong>
              <strong id="calc-total">${cur}${book.rates[14] + deliveryFee}</strong>
            </div>
          </div>

          <div style="display:flex;gap:0.85rem;flex-wrap:wrap">
            <button type="button" class="btn btn--primary btn--magnetic" id="detail-rent-btn" style="flex:1 1 200px">
              ${escapeHtml(t("rent_now"))} · <span id="btn-price">${cur}${book.rates[14]}</span>
            </button>
            <button type="button" class="btn btn--ghost" data-wish-btn="${escapeHtml(book.id)}" aria-pressed="${wish}">
              ${wish ? "♥ Wishlisted" : "♡ Add to Wishlist"}
            </button>
          </div>

          <div style="margin-top:1.5rem;padding-top:1.5rem;border-top:1px solid var(--border-subtle)">
            <h3 style="margin-bottom:1rem">Reader Reviews</h3>
            <div id="detail-reviews" style="display:flex;flex-direction:column;gap:0.85rem"></div>
            <form id="review-form" class="card" style="margin-top:1.25rem;display:grid;gap:0.85rem">
              <h4 style="font-size:1rem">Add Your Review</h4>
              <div style="display:grid;grid-template-columns:1fr auto;gap:0.75rem">
                <input class="input" name="user" placeholder="Your name" required />
                <select class="select" name="rating" aria-label="Rating">
                  <option value="5">★★★★★ (5)</option>
                  <option value="4">★★★★☆ (4)</option>
                  <option value="3">★★★☆☆ (3)</option>
                </select>
              </div>
              <textarea class="textarea" name="comment" style="min-height:80px" placeholder="Share your thoughts on this edition..." required></textarea>
              <button type="submit" class="btn btn--ghost btn--sm" style="justify-self:start">Post Review</button>
            </form>
          </div>
        </div>
      </div>
    `;

    document.getElementById("detail-flip-btn")?.addEventListener("click", () => {
      root.querySelector(".book3d")?.classList.toggle("is-open");
    });

    function renderReviews() {
      const box = document.getElementById("detail-reviews");
      if (!box) return;
      const custom = (store().get().customReviews && store().get().customReviews[book.id]) || [];
      const allReviews = [...custom, ...book.reviews];
      box.innerHTML = allReviews.length
        ? allReviews
            .map(
              (r) => `
              <div class="card" style="padding:1rem 1.25rem">
                <div style="display:flex;justify-content:space-between;margin-bottom:0.35rem">
                  <strong>${escapeHtml(r.user)}</strong>
                  <span style="color:var(--accent)">${"★".repeat(r.rating)}</span>
                </div>
                <p style="font-size:var(--text-sm)">${escapeHtml(r.comment)}</p>
              </div>
            `
            )
            .join("")
        : '<p style="font-size:var(--text-sm)">No reader reviews yet for this edition. Be the first to review!</p>';
    }
    renderReviews();

    document.getElementById("review-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      store().addReview(book.id, fd.get("user"), fd.get("rating"), fd.get("comment"));
      e.target.reset();
      renderReviews();
      showToast("Thank you! Your review has been published.");
    });

    root.querySelectorAll("[data-duration]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedDays = Number(btn.dataset.duration);
        root.querySelectorAll("[data-duration]").forEach((b) =>
          b.setAttribute("aria-pressed", String(Number(b.dataset.duration) === selectedDays))
        );
        const price = book.rates[selectedDays];
        document.getElementById("calc-days").textContent = String(selectedDays);
        document.getElementById("calc-base").textContent = `${cur}${price}`;
        document.getElementById("calc-total").textContent = `${cur}${price + deliveryFee}`;
        document.getElementById("btn-price").textContent = `${cur}${price}`;
      });
    });

    document.getElementById("detail-rent-btn")?.addEventListener("click", () => {
      store().addToCart(book.id, selectedDays);
      showToast(`Added "${book.title}" (${selectedDays} days) to your rental bag`);
      setTimeout(() => {
        location.href = "checkout.html";
      }, 650);
    });
  }

  function initPricingPage() {
    renderPricingCards("pricing-plans-grid");
    renderFaqList("pricing-faq-list", catalog().faqs);
  }

  function initCheckoutPage() {
    const root = document.getElementById("checkout-root");
    if (!root) return;
    let step = 1;

    function render() {
      const state = store().get();
      const cur = cfg().currencySymbol;
      const items = state.cart
        .map((c) => ({ ...c, book: catalog().books.find((b) => b.id === c.bookId) }))
        .filter((i) => i.book);

      const total = items.reduce((sum, i) => sum + (i.book.rates[i.days] || i.book.rates[14]), 0);

      root.innerHTML = `
        <div class="stepper" role="tablist" aria-label="Checkout Steps">
          <div class="stepper__item ${step === 1 ? "is-active" : step > 1 ? "is-done" : ""}">1. Review Bag</div>
          <div class="stepper__item ${step === 2 ? "is-active" : step > 2 ? "is-done" : ""}">2. Delivery & Slot</div>
          <div class="stepper__item ${step === 3 ? "is-active" : step > 3 ? "is-done" : ""}">3. Payment</div>
          <div class="stepper__item ${step === 4 ? "is-active" : ""}">4. Confirmed</div>
        </div>

        ${
          step === 4
            ? `
            <div class="card" style="text-align:center;padding:3rem 1.5rem;max-width:620px;margin-inline:auto">
              <span class="badge badge--available" style="margin-bottom:1rem">Dispatched to Studio</span>
              <h2>Your books are being prepared.</h2>
              <p style="margin:0.85rem auto 1.75rem;max-width:440px">Your UV-sanitized editions have been added to your Library Dashboard with live return countdowns.</p>
              <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap">
                <a href="dashboard.html" class="btn btn--primary">Open My Library</a>
                <a href="browse.html" class="btn btn--ghost">Browse More</a>
              </div>
            </div>
          `
            : items.length === 0
            ? `
            <div class="card" style="text-align:center;padding:3rem">
              <h3>Your rental bag is empty</h3>
              <p style="margin:0.5rem 0 1.5rem">Explore our curated 3D collection to pick your next read.</p>
              <a href="browse.html" class="btn btn--primary">Browse Books</a>
            </div>
          `
            : `
            <div class="checkout-layout">
              <div class="card">
                ${
                  step === 1
                    ? `
                    <h3 style="margin-bottom:1.25rem">Selected Editions (${items.length})</h3>
                    <div style="display:flex;flex-direction:column;gap:1rem">
                      ${items
                        .map(
                          (it) => `
                          <div style="display:flex;gap:1rem;align-items:center;justify-content:space-between;flex-wrap:wrap;padding-bottom:1rem;border-bottom:1px solid var(--border-subtle)">
                            <div style="display:flex;gap:1rem;align-items:center">
                              <img src="${escapeHtml(it.book.coverImage)}" alt="" style="width:58px;height:82px;border-radius:8px;object-fit:cover" />
                              <div>
                                <strong>${escapeHtml(bookTitle(it.book))}</strong>
                                <p style="font-size:var(--text-xs)">${escapeHtml(it.book.author)}</p>
                              </div>
                            </div>
                            <div style="display:flex;align-items:center;gap:0.65rem">
                              <select class="select" style="width:auto;min-height:44px" data-cart-days="${escapeHtml(it.book.id)}" aria-label="Rental duration">
                                ${[7, 14, 30].map((d) => `<option value="${d}" ${it.days === d ? "selected" : ""}>${d} Days (${cur}${it.book.rates[d]})</option>`).join("")}
                              </select>
                              <button type="button" class="btn btn--ghost btn--sm" data-remove-cart="${escapeHtml(it.book.id)}">Remove</button>
                            </div>
                          </div>
                        `
                        )
                        .join("")}
                    </div>
                    <div style="margin-top:1.5rem;display:flex;justify-content:flex-end">
                      <button type="button" class="btn btn--primary" id="to-step-2">Continue to Delivery →</button>
                    </div>
                  `
                    : step === 2
                    ? `
                    <h3 style="margin-bottom:1.25rem">Delivery Address & Slot</h3>
                    <form id="delivery-form" style="display:grid;gap:1rem">
                      <label class="field"><span class="field__label">Recipient Name</span><input class="input" required value="${escapeHtml(state.user.name)}" /></label>
                      <label class="field"><span class="field__label">Street Address</span><input class="input" required placeholder="12 Marine Drive, Ernakulam" /></label>
                      <label class="field"><span class="field__label">Preferred Courier Slot</span>
                        <select class="select"><option>Tomorrow · Morning (9 AM – 12 PM)</option><option>Tomorrow · Evening (4 PM – 7 PM)</option></select>
                      </label>
                      <div style="display:flex;justify-content:space-between;gap:0.75rem;margin-top:0.5rem">
                        <button type="button" class="btn btn--ghost" id="back-step-1">← Back</button>
                        <button type="submit" class="btn btn--primary">Continue to Payment →</button>
                      </div>
                    </form>
                  `
                    : `
                    <h3 style="margin-bottom:1.25rem">Payment Method (Mock Demo)</h3>
                    <form id="payment-form" style="display:grid;gap:1rem">
                      <label class="field"><span class="field__label">UPI ID or Card Number</span><input class="input" required value="4242 •••• •••• 4242" /></label>
                      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
                        <label class="field"><span class="field__label">Expiry</span><input class="input" required value="08/29" /></label>
                        <label class="field"><span class="field__label">CVV</span><input class="input" required value="412" /></label>
                      </div>
                      <div style="display:flex;justify-content:space-between;gap:0.75rem;margin-top:0.5rem">
                        <button type="button" class="btn btn--ghost" id="back-step-2">← Back</button>
                        <button type="submit" class="btn btn--accent">Confirm Rental (${cur}${total})</button>
                      </div>
                    </form>
                  `
                }
              </div>

              <aside class="card" style="background:var(--bg-secondary)">
                <h3 style="margin-bottom:1rem">Order Summary</h3>
                <div style="display:flex;flex-direction:column;gap:0.65rem;font-size:var(--text-sm)">
                  <div style="display:flex;justify-content:space-between"><span>Books (${items.length})</span><span>${cur}${total}</span></div>
                  <div style="display:flex;justify-content:space-between"><span>Linen Sleeve & Delivery</span><span style="color:var(--emerald)">Free</span></div>
                  <div style="display:flex;justify-content:space-between;padding-top:0.75rem;border-top:1px solid var(--border-subtle);font-size:1.1rem">
                    <strong>Total</strong><strong>${cur}${total}</strong>
                  </div>
                </div>
              </aside>
            </div>
          `
        }
      `;

      root.querySelectorAll("[data-cart-days]").forEach((sel) =>
        sel.addEventListener("change", () => {
          store().updateCartDays(sel.dataset.cartDays, sel.value);
          render();
        })
      );
      root.querySelectorAll("[data-remove-cart]").forEach((btn) =>
        btn.addEventListener("click", () => {
          store().removeFromCart(btn.dataset.removeCart);
          render();
        })
      );
      document.getElementById("to-step-2")?.addEventListener("click", () => { step = 2; render(); });
      document.getElementById("back-step-1")?.addEventListener("click", () => { step = 1; render(); });
      document.getElementById("back-step-2")?.addEventListener("click", () => { step = 2; render(); });
      document.getElementById("delivery-form")?.addEventListener("submit", (e) => { e.preventDefault(); step = 3; render(); });
      document.getElementById("payment-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        store().completeCheckout();
        step = 4;
        render();
      });
    }
    render();
  }

  function initDashboardPage() {
    const root = document.getElementById("dashboard-root");
    if (!root) return;

    function formatCountdown(dueAt) {
      const diff = dueAt - Date.now();
      if (diff <= 0) return "Due Today";
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      return `${days}d ${hrs}h ${mins}m left`;
    }

    function render() {
      const st = store().get();
      const books = catalog().books;
      const dueSoon = st.rentals.filter((r) => r.dueAt - Date.now() <= 3 * 86400000);

      root.innerHTML = `
        ${
          dueSoon.length
            ? `<div class="card" style="margin-bottom:1.5rem;border-color:var(--accent-border);background:var(--accent-soft);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem">
                <div>
                  <strong>Return Reminder</strong>
                  <p style="font-size:var(--text-sm)">${dueSoon.length} rented ${dueSoon.length === 1 ? "edition is" : "editions are"} due within 3 days. Schedule complimentary courier pickup anytime.</p>
                </div>
                <span class="badge badge--reserved">Action Suggested</span>
              </div>`
            : ""
        }

        <div class="dashboard-grid">
          <div class="card"><span class="field__label">Active Rentals</span><h2 style="margin-top:0.4rem">${st.rentals.length}</h2></div>
          <div class="card"><span class="field__label">Membership Tier</span><h2 style="margin-top:0.4rem;text-transform:capitalize">${escapeHtml(st.user.planId)}</h2></div>
          <div class="card"><span class="field__label">Wishlist Saved</span><h2 style="margin-top:0.4rem">${st.wishlist.length}</h2></div>
        </div>

        <h3 style="margin-bottom:1rem">Current Rentals & Live Countdowns</h3>
        <div style="display:flex;flex-direction:column;gap:1rem;margin-bottom:2.5rem">
          ${
            st.rentals.length
              ? st.rentals
                  .map((r) => {
                    const b = books.find((x) => x.id === r.bookId) || books[0];
                    return `
                    <div class="rental-row">
                      <img src="${escapeHtml(b.coverImage)}" alt="" style="width:60px;height:86px;border-radius:8px;object-fit:cover" />
                      <div>
                        <h4><a href="book.html?slug=${encodeURIComponent(b.slug)}" class="link-underline">${escapeHtml(bookTitle(b))}</a></h4>
                        <p style="font-size:var(--text-sm)">${escapeHtml(b.author)} · ${r.days}-day rental</p>
                        <div style="margin-top:0.45rem;display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center">
                          <span class="badge badge--gold" data-countdown="${r.dueAt}">${formatCountdown(r.dueAt)}</span>
                          ${r.returnScheduled ? `<span class="badge badge--available">Pickup: ${escapeHtml(r.returnSlot)}</span>` : ""}
                        </div>
                      </div>
                      <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
                        ${
                          !r.returnScheduled
                            ? `<button type="button" class="btn btn--primary btn--sm" data-sched-return="${escapeHtml(r.id)}">Schedule Return</button>`
                            : `<button type="button" class="btn btn--ghost btn--sm" data-mark-returned="${escapeHtml(r.id)}">Complete Handover</button>`
                        }
                      </div>
                    </div>
                  `;
                  })
                  .join("")
              : '<div class="card"><p>No active rentals right now. <a href="browse.html" class="link-underline">Browse books</a></p></div>'
          }
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.5rem">
          <div class="card">
            <h3 style="margin-bottom:0.75rem">Saved Wishlist</h3>
            ${
              st.wishlist.length
                ? `<ul style="display:flex;flex-direction:column;gap:0.65rem">${st.wishlist
                    .map((id) => books.find((b) => b.id === id))
                    .filter(Boolean)
                    .map(
                      (b) => `<li style="display:flex;justify-content:space-between;align-items:center">
                        <a href="book.html?slug=${encodeURIComponent(b.slug)}" class="link-underline">${escapeHtml(bookTitle(b))}</a>
                        <button type="button" class="btn btn--ghost btn--sm" data-wish-btn="${escapeHtml(b.id)}">Remove</button>
                      </li>`
                    )
                    .join("")}</ul>`
                : "<p>Your wishlist is empty.</p>"
            }
          </div>

          <div class="card">
            <h3 style="margin-bottom:0.75rem">Late Fee & Grace Policy</h3>
            <p style="font-size:var(--text-sm);margin-bottom:0.75rem">Every member gets a complimentary <strong>3-day grace window</strong>. Beyond grace, fees are ${cfg().currencySymbol}${cfg().lateFeePerDay}/day (₹0 on Premium).</p>
            <h4 style="font-size:1rem;margin:1rem 0 0.5rem">Recent Returns (${st.history.length})</h4>
            <ul style="display:flex;flex-direction:column;gap:0.4rem;font-size:var(--text-sm);color:var(--text-secondary)">
              ${st.history
                .slice(0, 4)
                .map((h) => {
                  const b = books.find((x) => x.id === h.bookId);
                  return b ? `<li>✓ ${escapeHtml(bookTitle(b))} (${h.days}d)</li>` : "";
                })
                .join("")}
            </ul>
          </div>
        </div>
      `;

      root.querySelectorAll("[data-sched-return]").forEach((btn) =>
        btn.addEventListener("click", () => {
          store().scheduleReturn(btn.dataset.schedReturn, "Tomorrow · 10 AM – 1 PM");
          showToast("Return pickup scheduled for tomorrow morning");
          render();
        })
      );
      root.querySelectorAll("[data-mark-returned]").forEach((btn) =>
        btn.addEventListener("click", () => {
          store().markReturned(btn.dataset.markReturned);
          showToast("Book returned and archived in history");
          render();
        })
      );
    }

    render();
    setInterval(() => {
      root.querySelectorAll("[data-countdown]").forEach((el) => {
        el.textContent = formatCountdown(Number(el.dataset.countdown));
      });
    }, 30000);
  }

  function initFaqPage() {
    renderFaqList("faq-all-list", catalog().faqs);
  }

  function initContactPage() {
    document.getElementById("contact-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      showToast("Message received. Our librarian concierge will reply within 4 business hours.");
    });
  }

  function boot() {
    const st = store().get();
    document.documentElement.setAttribute("data-theme", st.theme);
    document.documentElement.setAttribute("lang", st.lang);

    const page = document.body.dataset.page || "home";
    injectChrome(page);
    translateDOM();

    if (page === "home") initHomePage();
    else if (page === "browse") initBrowsePage();
    else if (page === "book") initBookDetailsPage();
    else if (page === "pricing") initPricingPage();
    else if (page === "checkout") initCheckoutPage();
    else if (page === "dashboard") initDashboardPage();
    else if (page === "faq") initFaqPage();
    else if (page === "contact") initContactPage();

    window.PageRentMotion?.initAll();
  }

  return { boot };
})();

document.addEventListener("DOMContentLoaded", () => {
  window.PageRentApp.boot();
});
