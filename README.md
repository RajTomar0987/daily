# Dailyvine

This repository contains the **React + Vite SPA** for Dailyvine.

## App structure

The application lives in:

- `src/`
- `public/`
- `index.html`
- `vite.config.js`
- `package.json`

Run it with:

```bash
npm install
npm run dev
```

Build it with:

```bash
npm run build
```

Preview the production SPA locally with:

```bash
npm run preview
```

## Routing

Dailyvine uses React Router as the single source of truth for all app navigation.

- use route paths such as `/home`, `/movies`, `/anime`, `/tvshows`, `/search`, `/login`, `/signup`, `/profile`, and `/watchlist`
- do not add standalone page-specific `.html` files
- keep navigation inside the SPA with `Link`, `NavLink`, or `navigate()`
