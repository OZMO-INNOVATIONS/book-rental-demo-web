/**
 * PageRent Persistent Client Store (localStorage)
 * Holds Cart, Wishlist, Active Rentals, Rental History, Theme, Language & User Auth
 */
window.AppStore = (() => {
  const STORAGE_KEY = "pagerent_state_v1";

  const now = Date.now();
  const dayMs = 86400000;

  const defaultState = {
    theme: "light",
    lang: "en",
    user: {
      signedIn: true,
      name: "Aarav Menon",
      email: "aarav@reader.example.com",
      planId: "standard"
    },
    cart: [
      { bookId: "bk-01", days: 14, qty: 1 }
    ],
    wishlist: ["bk-02", "bk-03"],
    customReviews: {},
    rentals: [
      {
        id: "rnt-401",
        bookId: "bk-05",
        days: 14,
        rentedAt: now - 9 * dayMs,
        dueAt: now + 5 * dayMs,
        returnScheduled: false,
        returnSlot: null
      },
      {
        id: "rnt-402",
        bookId: "bk-08",
        days: 30,
        rentedAt: now - 27 * dayMs,
        dueAt: now + 2 * dayMs,
        returnScheduled: false,
        returnSlot: null
      }
    ],
    history: [
      { id: "his-101", bookId: "bk-04", returnedAt: now - 14 * dayMs, days: 14 },
      { id: "his-102", bookId: "bk-07", returnedAt: now - 38 * dayMs, days: 7 }
    ]
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  let state = load();
  const listeners = new Set();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
    listeners.forEach((fn) => fn(state));
  }

  return {
    get: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    setTheme(theme) {
      state.theme = theme;
      document.documentElement.setAttribute("data-theme", theme);
      save();
    },
    toggleTheme() {
      this.setTheme(state.theme === "dark" ? "light" : "dark");
    },
    setLang(lang) {
      state.lang = lang === "ml" ? "ml" : "en";
      document.documentElement.setAttribute("lang", state.lang);
      save();
    },
    toggleLang() {
      this.setLang(state.lang === "en" ? "ml" : "en");
    },
    toggleWishlist(bookId) {
      const idx = state.wishlist.indexOf(bookId);
      if (idx >= 0) {
        state.wishlist.splice(idx, 1);
        save();
        return false;
      }
      state.wishlist.push(bookId);
      save();
      return true;
    },
    addToCart(bookId, days = 14) {
      const existing = state.cart.find((item) => item.bookId === bookId);
      if (existing) {
        existing.days = days;
      } else {
        state.cart.push({ bookId, days, qty: 1 });
      }
      save();
    },
    updateCartDays(bookId, days) {
      const existing = state.cart.find((item) => item.bookId === bookId);
      if (existing) {
        existing.days = Number(days);
        save();
      }
    },
    removeFromCart(bookId) {
      state.cart = state.cart.filter((item) => item.bookId !== bookId);
      save();
    },
    completeCheckout() {
      const created = state.cart.map((item, idx) => ({
        id: `rnt-${Date.now()}-${idx}`,
        bookId: item.bookId,
        days: item.days,
        rentedAt: Date.now(),
        dueAt: Date.now() + item.days * dayMs,
        returnScheduled: false,
        returnSlot: null
      }));
      state.rentals = [...created, ...state.rentals];
      state.cart = [];
      save();
      return created;
    },
    scheduleReturn(rentalId, slotText) {
      const r = state.rentals.find((item) => item.id === rentalId);
      if (r) {
        r.returnScheduled = true;
        r.returnSlot = slotText;
        save();
      }
    },
    markReturned(rentalId) {
      const idx = state.rentals.findIndex((item) => item.id === rentalId);
      if (idx >= 0) {
        const [removed] = state.rentals.splice(idx, 1);
        state.history.unshift({
          id: `his-${Date.now()}`,
          bookId: removed.bookId,
          returnedAt: Date.now(),
          days: removed.days
        });
        save();
      }
    },
    signIn(name, email) {
      state.user = { ...state.user, signedIn: true, name: name || "Reader", email };
      save();
    },
    signOut() {
      state.user = { ...state.user, signedIn: false };
      save();
    },
    selectPlan(planId) {
      state.user.planId = planId;
      save();
    },
    addReview(bookId, user, rating, comment) {
      if (!state.customReviews) state.customReviews = {};
      if (!state.customReviews[bookId]) state.customReviews[bookId] = [];
      state.customReviews[bookId].unshift({
        user: user || state.user.name || "Reader",
        rating: Number(rating) || 5,
        comment
      });
      save();
    }
  };
})();
