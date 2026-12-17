# PageRent — Luxury 3D Physical Book Rental Platform

A static **HTML5, CSS3, and lightweight Vanilla JS + Three.js** luxury digital library and physical book rental website — zero build step, zero `node_modules`, ready for instant deployment on **Vercel** via `vercel.json`.

## Features
- **Single-File Brand Configuration** (`js/config.js`): Update `brandName`, `tagline`, `currencySymbol`, `plans`, `contact`, and `poweredBy` ("Powered by Ozmo Innovations") in one place.
- **3D Experience** (`js/three-scenes.js` & `css/3d.css`):
  - **Hero**: Floating Three.js hardcover book that rotates, reacts to mouse parallax, and opens its cover & pages on scroll (with realistic CSS 3D fallback for reduced-motion/low-end/offline environments).
  - **3D Book Carousel**: Books rendered with real spine, page edges, and cover artwork; hover tilts forward, click flips the cover open to show the synopsis.
  - **Scroll-Driven Floating Bookshelf**: Camera glides smoothly along floating 3D editions as you scroll.
- **All Pages Included**:
  - `index.html` — Hero, trust badges, 3D carousel, categories, scroll-driven bookshelf, 5-step How It Works, editorial slots, pricing preview, testimonials, FAQ, newsletter.
  - `browse.html` — Search, genre/language/availability/rating filters, sorting, and Quick-View 3D modal.
  - `book.html` — Interactive 3D cover viewer, 7 / 14 / 30-day rental selector & live price calculator, wishlist, reviews, and `schema.org/Book` JSON-LD.
  - `pricing.html` — Basic, Standard, and Premium tiers + comparison table.
  - `checkout.html` — Multi-step cart, delivery slot, and mock payment flow.
  - `dashboard.html` — Current rentals with live countdowns, return reminders, return scheduling, wishlist, history, and late fee policy.
  - `about.html`, `contact.html`, `faq.html`, and `404.html`.
- **Bilingual & Theme Support**: Live **English / Malayalam (`EN / മ`)** toggle and **Light / Dark** mode toggle.

## Local Preview
Run any static server in the project root:
```bash
python3 -m http.server 3000
# or
npx serve .
```
Open `http://localhost:3000`.

## Vercel Deployment Setup
`vercel.json` is pre-configured with:
- `"cleanUrls": true` (serves `/browse`, `/pricing`, `/dashboard`, etc. cleanly without `.html`)
- `"trailingSlash": false`
- Rewrite for `/books/:slug` -> `/book.html?slug=:slug`
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and long-lived asset caching.

Deploy with Vercel CLI:
```bash
npx vercel --prod
```
Or push this repository to GitHub and import it directly in the Vercel dashboard (Framework Preset: **Other**, Build Command: *empty*, Output Directory: `.`).
# book-rental-demo-web
