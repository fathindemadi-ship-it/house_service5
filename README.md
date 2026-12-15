# Hearth & Hand Home Services — Demo Storefront

A modern, lightweight, responsive **B2C service-booking website** for *Hearth & Hand Home Services*, an on-demand home maintenance and repair platform. Fixed-price services, an interactive booking drawer with date & time-slot selection, a Home Care Journal, and a local demo admin panel — all in vanilla HTML/CSS/JS with **no frameworks, no bundlers, no build step**.

> **Demo notice** — this project is a front-end demonstration. The admin login is simulated in the browser (a prominent disclaimer is shown on the login screen and dashboard), and bookings are not dispatched. All data lives in `localStorage`.

---

## Contents

- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [Features](#features)
- [Demo admin panel](#demo-admin-panel)
- [Data & seeding](#data--seeding)
- [3D hero motion (WebGPU / WebGL)](#3d-hero-motion-webgpu--webgl)
- [Accessibility & performance notes](#accessibility--performance-notes)
- [Deployment](#deployment)
  - [Vercel](#vercel)
  - [Netlify](#netlify)
  - [GitHub Pages](#github-pages)

---

## Quick start

**Option A — open directly.** Double-click `index.html`. All scripts are classic `<script defer>` files (no ES modules), so `file://` works without CORS errors.

**Option B — any static server** (recommended, mirrors production):

```bash
# Python
python3 -m http.server 8080

# or Node
npx serve .
```

Then open `http://localhost:8080`. `admin.html` is linked from the header, footer, and legal bar.

---

## Project structure

```
.
├── index.html          # Public landing page
├── admin.html          # Demo admin dashboard (login + CRUD)
├── css/
│   └── style.css       # Full design system + component + admin styles
├── js/
│   ├── store.js        # localStorage data layer: seeds, CRUD, booking queue, pub/sub
│   ├── motion.js       # Three.js hero sculpture (WebGPU → WebGL → static fallback)
│   ├── app.js          # Public page: nav, filters, booking drawer, journal, toasts
│   └── admin.js        # Admin: login gate, service/journal CRUD, reset demo
├── vercel.json         # Vercel static config (cleanUrls)
├── netlify.toml        # Netlify static config + security headers
├── .nojekyll           # Bypasses Jekyll on GitHub Pages
└── README.md
```

All asset paths are **strictly relative** (`./css/style.css`, `./js/app.js`, `./admin.html`) so the site works when opened locally *and* on a GitHub Pages subpath.

---

## Features

**Public landing page (`index.html`)**

- Sticky header with custom SVG logo, nav, booking-queue counter, and terracotta **Book a Pro** CTA.
- Hero with scroll-reactive 3D sculpture (Three.js) + floating live-booking preview card.
- Trust-pillar bento grid: Upfront Flat Pricing · Vetted & Insured Pros · 30-Day Service Guarantee.
- “How it works” — 3-step booking flow (Choose Service → Pick Time Slot → Relax).
- Service catalog seeded with 4 realistic packages, filterable by category (Climate/AC, Plumbing, Electrical, Deep Clean).
- **Booking drawer**: service picker, date picker, 2-hour arrival-window slot grid (deterministic “fully booked” slots), contact details, fixed-price summary, booking queue, confirmation with demo reference codes.
- Home Care Journal — 3 seeded articles in an editorial grid with a modal reader.
- Homeowner testimonials with a visible **“demonstration testimonials”** disclaimer badge.
- Footer with dispatch contact, hours, demo address, and admin link.

**States** — the service grid, journal list, booking drawer, and admin tables all have explicit loading (skeleton shimmer), empty, and error (blocked-storage) states. Forms show inline validation errors; actions confirm via toasts.

---

## Demo admin panel

Open `admin.html` (linked in the header/footer of the storefront).

| Field | Value |
| --- | --- |
| Email | `admin@hearthandhand.demo` |
| Password | `homepro2026` |

The login screen includes a **“Fill demo credentials”** button, and both the login page and dashboard carry a prominent banner explaining that this is **not production-secure authentication** — it is a client-side demo gate only.

Capabilities:

- **Service CRUD** — title, category, flat price, estimated duration, badge, short description, “what’s included” bullets, accent color.
- **Journal CRUD** — title, category, date, read time, summary, full content.
- **Reset Demo Data** — restores the original seed catalog/articles and clears the booking queue.
- Responsive tables that collapse into touch-friendly stacked cards on mobile.

---

## Data & seeding

- First visit automatically seeds realistic data into `localStorage` (keys `hh_services_v1`, `hh_posts_v1`, `hh_queue_v1`, flag `hh_seeded_v1`).
- Seeded services: *Split AC Deep Chemical Wash*, *Emergency Leak & Pipe Repair*, *Electrical Panel & Outlet Safety Check*, *Full-Home Eco Deep Clean*.
- Seeded articles: *How Often Should You Clean Your AC Filter?*, *5 Early Warning Signs of Hidden Pipe Leaks*, *Seasonal Home Maintenance Checklist*.
- If `localStorage` is blocked (private mode with storage disabled, sandboxed iframe), every dependent UI shows a clear error state with a retry instead of failing silently.

---

## 3D hero motion (WebGPU / WebGL)

`js/motion.js` renders an architectural sculpture — interlocking modular home blocks on a plinth, orbited by brass-and-ceramic kinetic rings — that gently rotates and shifts depth with scroll progress and pointer position.

Renderer selection, best-first:

1. **WebGPU** — when `navigator.gpu` reports a real adapter, the `three.webgpu.js` build is imported at runtime from a CDN and used with `WebGPURenderer`.
2. **WebGL** — otherwise the classic Three.js UMD build is injected from the CDN as a single `<script>` tag and used with `WebGLRenderer` (no npm; exactly one Three.js instance ever loads).
3. **Static fallback** — a hand-drawn SVG illustration stays visible whenever 3D can’t run (no WebGPU *and* no WebGL, CDN blocked, or `prefers-reduced-motion: reduce` is set — in which case all scroll-linked motion is disabled).

Performance: pixel ratio capped at 2, event listeners only store targets (all easing happens in the single rAF loop), and the loop pauses when the hero is off-screen or the tab is hidden. The canvas never intercepts clicks (`pointer-events: none`).

> Three.js and Google Fonts load from public CDNs. Without internet the page still renders fully — the hero simply shows the SVG fallback and system fonts.

---

## Accessibility & performance notes

- Semantic HTML5 throughout (`header`, `nav`, `main`, `section`, `article`, `footer`), skip-link, `aria-live` regions, labeled dialogs with Escape/backdrop closing and focus restoration.
- WCAG AA color contrast: ink (`#0F1B36`) on cream (`#F5EFE6`) ≈ 13.6:1; terracotta buttons use ink text (≈ 5.2:1); terracotta-tinted text on cream uses a darkened `#A64F35` (≈ 4.8:1).
- `prefers-reduced-motion` disables the 3D loop, reveal animations, float/pulse effects, and smooth scrolling.
- Zero external image URLs — all visuals are inline SVG; the only external requests are Google Fonts and the Three.js CDN.

---

## Deployment

The site is plain static files — **no build command on any platform**. Push the repository as-is, then pick a host below.

### Vercel

1. Push this folder to a Git repository.
2. In [Vercel](https://vercel.com/new): **Add New → Project** → import the repo.
3. Vercel auto-detects a static project. Leave **Build Command empty** and **Output Directory** as the default (root) — `vercel.json` (`cleanUrls: true`) is already included, so `/admin` serves `admin.html` without the extension.
4. Deploy. (CLI alternative: `npx vercel` from the project root.)

### Netlify

1. Push the repo to Git, then in [Netlify](https://app.netlify.com): **Add new site → Import an existing project**.
2. Netlify reads `netlify.toml`: publish directory `.` (project root), **no build command**, plus security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) on every route.
3. Deploy. (Alternatives: drag-and-drop the folder onto Netlify Drop, or `npx netlify deploy --prod`.)

### GitHub Pages

`.nojekyll` (empty) is included so GitHub serves files as-is, and all asset paths are relative so the site works at `https://<username>.github.io/<repo>/`.

1. Push the project to GitHub (files at the **repository root**).
2. In the repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **“Deploy from a branch”**.
4. Select your branch (e.g. `main`) and the **`/ (root)`** folder, then **Save**.
5. First publish takes a minute or two; the URL appears at the top of the Pages settings (`https://<username>.github.io/<repo>/`).
6. Every subsequent push to that branch redeploys automatically.

> Tip: for the cleanest URLs on Pages you can also deploy via a GitHub Action (e.g. `actions/upload-pages-artifact`), but “Deploy from a branch” needs zero configuration with the included `.nojekyll`.

---

*Hearth & Hand Home Services — demonstration project. Bookings are simulated; nothing is dispatched or charged.*
