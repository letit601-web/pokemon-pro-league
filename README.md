# Pokémon Pro League

Static single-page app hosted with GitHub Pages.

## Source layout

- `index.html`: page shell and app sections
- `assets/css/app.css`: presentation styles
- `assets/js/`: storage fallback, Effect DB, battle engine, input-safety helpers, app logic and mobile navigation
- `assets/sprites/`: on-demand WebP Pokémon sprites
- `assets/icons/`: app icon

## Validation

Node.js 20 or newer is recommended. No package installation is needed.

```sh
npm test
npm run validate
```

Validation checks browser-script syntax, save-shape and inline-handler input safety, and the extracted sprite files.
