# Depthward

A tower-defence game in one HTML file: `public/index.html`.

- `public/` is the live game (page, home-screen icons, manifest). Cloudflare publishes this folder on every push to `main`.
- `tests/` holds browser checks (Playwright): `node tests/menu-test.js all`, `node tests/feat.js "$PWD/public/index.html"`, `node tests/fin.js "$PWD/public/index.html"`.

Pushing to `main` publishes the game automatically (Cloudflare is connected to this repository).
