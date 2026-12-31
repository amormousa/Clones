# Clone Society (`clonesociety.club`)

An underground electronic music collective & event platform built with vanilla HTML, CSS, and JavaScript.

## Features

- **Home View**: Hero section with event search, stats (`9 SHOWS`, `3 CITIES`, `2 COUNTRIES`), interactive 3-card poster fan, **Next Show** announcement, **Previous Shows** carousel, dotted world map (`Cairo`, `Antalya`, `Ankara`), live set preview modal, and an interactive **Calendar** (`Monthly` / `Weekly`).
- **Events View (`WHAT'S ON.`)**: Unified search bar with `WHEN` (`Any time`, `Upcoming`, `Past`) and `CITY` filters, **Upcoming** (`Get invitation`) and **Past Shows** archive.
- **Clone Pass Registration (`Register`)**:
  - Connected to **Formspree** (`https://formspree.io/f/xeaknkdb`) via AJAX `fetch`.
  - Submits form data first, then runs **Email** (format, domain typo suggestion, disposable domain block, duplicate check), **Mobile Number**, **Password + Confirm Password**, and **6-digit OTP** verification.
- **Clone Pass Member Access**: Sign in with a Clone ID (e.g. `CLONE-028`) or registered email to view status and past RSVPs.
- **Scroll-Driven Neon Background**: 4-stage neon emblem where each letter/tube lights up sequentially on scroll with a `2s` gradual transition, paired with drifting crimson ambient glow and floating particles.

## Project Files

- `index.html` — Multi-view layout (`Home`, `Events`, `About`, `Feedback`, `Register`) and modals
- `styles.css` — Dark crimson neon theme, responsive grids, and `2s` neon animations
- `app.js` — Event data, calendar, dotted world map canvas, Formspree + validation/OTP logic, and scroll-driven animations
- `server.py` — Optional local Python server (`http://127.0.0.1:8765`)
- `assets/` — Custom event posters and live-set artwork

## Run Locally

```bash
python server.py
```
### addd/
Then open `http://127.0.0.1:8765` in your browser (or open `index.html` directly).
