# Otium Group

Static HTML/CSS/JavaScript website with a lazy-loaded React/Mux video player for Production projects.

Live: [Otium Group](https://www.otium.group/) · [Productions](https://otium.productions/) · [Events](https://www.otium.events/). The Vercel hostname and GitHub Pages remain available for backward compatibility. Production deploys from `main`.

## Local development

Run `npm ci` for a fresh checkout, then `npm run dev`. Open http://127.0.0.1:4173. The committed pages and player bundle can be previewed without rebuilding.

Run `npm run clean` to remove generated `dist/` and `preview/` files. Build output
and screenshots are recreated when needed. Sources, dependencies and original
client files are preserved; see the [folder guide](docs/FOLDER-GUIDE.md).

## Editing

| Content | Source |
| --- | --- |
| Approved client text, story and company copy | `scripts/client-content.json`, `scripts/document-content.cjs`, `scripts/document-pages.cjs` |
| Shared page shell and markup | `scripts/render-pages.cjs` |
| Production slideshow | `scripts/production-portfolio.cjs` |
| Video titles, categories, posters, Mux IDs | `data/portfolio.js` |
| Contact configuration | `data/site.js` |
| Language screen | `scripts/home-intro-markup.cjs`, `js/home-intro.js`, `hero.css` |
| Scroll-driven video hero | `scripts/home-video-hero.cjs`, `js/hero.js`, `video-hero.css`, `data/hero-video.js` |
| French and Arabic translations | `data/translations.js`, `js/i18n.js`, `i18n.css` |
| Shared and page styling | Root CSS files |
| Video player source | `src/otium-video-player.jsx` |

Run `npm run build` after editing the player or Production portfolio. For page-copy changes, run `node scripts/render-pages.cjs` (optionally `--home-only` or `--production-only`), then run `npm run configure:domains` to refresh navigation, canonical URLs and sitemaps using `data/domains.js`.

The complete client Word document is mapped to the site in
[the content update guide](docs/CLIENT-CONTENT-UPDATE.md). After changing its French
or Arabic source translations, run `node scripts/sync-client-translations.cjs`.
Use `npm run test:client-content` to verify every document paragraph and the Our
Story dialog in all languages. Use `npm run test:navigation` to follow homepage
company cards and navigation links on desktop and mobile in all three languages.

English, professional French, and Modern Standard Arabic are available across the site, with saved language selection and Arabic right-to-left layouts. See the [translation and rollback guide](docs/TRANSLATIONS.md). The contact form is configured to send inquiries to info@otium.group through FormSubmit; the new recipient must be activated after deployment. Sending replies from this address requires access to its mailbox. See [contact setup](docs/CONTACT.md).

## Checks

With the local server running: `npm run test:assets`, `npm run test:loading`, `npm run test:navigation`, `npm run test:i18n`, and `npm run test:portfolio`. Run `npm run test:hero` for scroll animation checks and `npm run test:deployment` to check both live sites after publishing the current branch. Browser checks require Chrome.

## Deployment

GitHub Pages serves the committed root files. Keep `index.html`, `.nojekyll`, the generated player, and the current animation's `frames/hero-video/` paths intact.

Vercel runs `npm run build:vercel` and publishes `dist/`. Its output must not be `public/`: that folder contains Production posters only. The staging script keeps development tools, documentation, originals, and dependencies out of the Vercel output.

Domain configuration lives in `data/domains.js`. Vercel serves the Production and Events pages at their custom domain roots using host rules before filesystem lookup, while all existing page paths remain available. Navigation carries the selected language between domains. The Events canonical uses `www` to match its existing dashboard redirect. See [domain routing](docs/DOMAIN-ROUTING.md) for local checks, deployment checks and the future group-domain change.

`dist/` and `preview/` are generated and ignored. Original media, superseded assets, and the presentation are kept in the local-only `_archive/`; back that folder up separately. Do not manually upload ignored folders.

See the [folder guide](docs/FOLDER-GUIDE.md), [current documentation](docs/README.md), and [script guide](scripts/README.md).

The approved earthy logo and its audit records are documented in the
[brand handover](docs/brand/README.md). Keep track of releases in the
[change log](docs/CHANGELOG.md); [rollback instructions](docs/ROLLBACK.md) identify
the previous source commit and the dated local backup.
