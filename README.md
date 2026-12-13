# NoArt.

> Gemälde aus Code.

A minimalist gallery for three of the fourteen generative landscapes of [Living Canvas](https://livingcanvas.cedricseidel.workers.dev). Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, just clean and fast web standards.

---

## Live Preview

[paul-cs-seidel.github.io/NoArt./](https://paul-cs-seidel.github.io/NoArt./)

---

## Features

- **Hero section** with a ping-pong video loop that respects `prefers-reduced-motion`
- **Gallery** showcasing artwork with parallax scroll effects
- **About** section with key figures
- **Location** Kassel with Google Maps that loads only after a click
- **Contact form** that sends mail through a small Cloudflare Worker
- **Dark / Light theme** toggle with `localStorage` persistence and `prefers-color-scheme` detection
- **Scroll animations** using `IntersectionObserver` (fade-up, fade-left, fade-right, parallax)
- **Mobile navigation** with hamburger menu, overlay, and focus trap
- **Legal overlays** (Impressum & Datenschutz) with full keyboard accessibility and focus trap
- **Accessible** — semantic HTML, ARIA roles, keyboard-navigable modals
- **Responsive** — mobile-first layout that works across all screen sizes

---

## Project Structure

```
NoArt./
├── index.html              # Main entry point
├── LICENSE
├── worker/                 # Cloudflare Worker that mails the contact form
└── src/
    ├── assets/
    │   ├── fonts/
    │   ├── icons/
    │   │   ├── icon-192.svg
    │   │   └── icon-512.svg
    │   ├── images/
    │   │   ├── portrait.jpg
    │   │   └── paintings/
    │   └── videos/
    ├── css/
    │   ├── styles.css      # Aggregator — imports all modules
    │   ├── base.css        # Design tokens, reset, global keyframes
    │   ├── layout.css      # Grid, flex containers, section wrappers
    │   ├── components.css  # Navbar, buttons, forms, cards, modals
    │   ├── sections.css    # Hero, gallery, about, location, contact, footer
    │   ├── themes.css      # Dark / light theme overrides
    │   └── responsive.css  # Breakpoint-specific overrides
    └── js/
        ├── main.js         # Entry point — bootstraps all modules
        ├── animations.js   # Hero fade-in & video ping-pong loop
        ├── contact.js      # Contact form validation & fetch submit
        ├── legal.js        # Impressum / Datenschutz overlay logic
        ├── map.js          # Loads Google Maps on click
        ├── navigation.js   # Navbar scroll state, smooth scroll, mobile menu
        ├── performance.js  # Visibility-change animation pause
        ├── scroll.js       # IntersectionObserver scroll effects & parallax
        └── theme.js        # Dark / light theme toggle & persistence
```

---

## Getting Started

No build step required. Open `index.html` directly in a browser or serve it with any static file server:

```bash
# Python
python3 -m http.server 8080

# Node.js (npx)
npx serve .
```

Then open [http://localhost:8080](http://localhost:8080).

### Contact form

The form posts to the Worker in `worker/`, which checks the input and mails it through Cloudflare Email Sending. It only answers requests from the live site.

```bash
node --test "worker/*.test.mjs"
npx wrangler deploy --cwd worker
```

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Markup     | HTML5 (semantic)                  |
| Styling    | CSS3 (custom properties, `@import`) |
| Scripting  | Vanilla JS (ES Modules)           |
| Typography | [Host Grotesk](https://fonts.google.com/specimen/Host+Grotesk) self-hosted ([SIL OFL](src/assets/fonts/OFL.txt)) |
| Images     | Living Canvas paintings as WebP, local portrait, self-hosted hero video from Pexels |

---

## CSS Architecture

Styles are split into purpose-specific modules and aggregated via `@import` in `styles.css`:

| File             | Responsibility                                         |
|------------------|--------------------------------------------------------|
| `base.css`       | Design tokens (CSS custom properties), reset, keyframes |
| `layout.css`     | Page layout, section structure, grid/flex containers   |
| `components.css` | Reusable UI components (navbar, buttons, forms, cards) |
| `sections.css`   | Section-specific styles (hero, gallery, about, …)     |
| `themes.css`     | `[data-theme="dark"]` and `[data-theme="light"]` overrides |
| `responsive.css` | Responsive breakpoints for mobile, tablet, desktop    |

---

## JavaScript Modules

All modules are pure ES modules with no external dependencies. `main.js` imports and initialises each one after `DOMContentLoaded`.

| Module           | Responsibility                                              |
|------------------|-------------------------------------------------------------|
| `navigation.js`  | Navbar scroll class, smooth anchor scroll, mobile drawer   |
| `scroll.js`      | `IntersectionObserver` for scroll animations and parallax  |
| `animations.js`  | Hero title fade-in, video ping-pong loop                   |
| `theme.js`       | Theme toggle, `localStorage` persistence, system preference |
| `contact.js`     | Form validation, `fetch` submit, status feedback           |
| `legal.js`       | Modal open/close, focus trap, `Escape` key handler         |
| `map.js`         | Loads the Google Maps iframe only after a click             |
| `performance.js` | Pause CSS animations when tab is hidden                    |

---

## Accessibility

- Semantic landmarks (`<nav>`, `<main>`, `<footer>`)
- All interactive elements are keyboard accessible
- Modal overlays trap focus and restore it on close
- `aria-hidden`, `aria-expanded`, `aria-modal`, `role="dialog"` used correctly
- `prefers-reduced-motion` respected in video and parallax
- `prefers-color-scheme` detected for initial theme

---

## License

[MIT](LICENSE) — © 2026 NoArt.
