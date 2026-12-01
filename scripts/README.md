# Script guide

Run scripts from the repository root. Keeping these helpers together preserves their relative paths.

| Task | Scripts |
| --- | --- |
| Local preview | `serve.cjs` (`npm run dev`) |
| Remove generated builds and previews | `clean.cjs` (`npm run clean`); preserves sources, dependencies and archives |
| Production player and portfolio build | `build-player.cjs`, `build-production.cjs` (`npm run build`) |
| Vercel output | `build-site.cjs` (`npm run build:vercel` builds and stages the complete site) |
| Page authoring | `render-pages.cjs`, `client-pages.cjs`, `home-intro-markup.cjs`, `production-portfolio.cjs`, `portfolio-component.cjs` |
| Domain routing, navigation and hosting metadata | `domain-routing.cjs`, `configure-domain.cjs` (`npm run configure:domains`); configuration in `data/domains.js` |
| Domain routing and cross-domain language checks | `check-domains.cjs` (`npm run test:domains`, or `npm run test:domains:live` after deployment); `domain-test-utils.cjs` maps browser origins to local output |
| Localization markup and checks | `localization-markup.cjs`, `check-translations.cjs` (`npm run test:i18n`) |
| Current assets and fonts | `prepare-assets.cjs`, `prepare-fonts.cjs` |
| Current homepage photo animation | `build-client-hero-frames.cjs` |
| Original Production media inspection/posters | `inspect-production-sources.cjs`, `prepare-production-posters.cjs` |
| Local asset, loading, animation, and navigation checks | `check-assets.cjs`, `check-loading.cjs`, `check-hero.cjs`, `check-navigation.cjs` |
| Responsive layout/slideshow checks | `check-client-content.cjs`, `check-production-opening.cjs` |
| Real Mux playback and recovery checks | `check-portfolio.cjs`, `check-player-recovery.cjs` |
| Live deployments | `check-deployment.cjs` (`npm run test:deployment`); optional URL argument checks one host |

HTTP-based checks require `npm run dev` in another terminal. Browser checks use Playwright Core and installed Chrome. Screenshots and reports go to ignored `preview/`.

To test production output, build first, then launch `serve.cjs` with `SITE_DIRECTORY=dist`. The preview applies the project's hostname rules before static files. Domain tests retain real HTTPS browser origins while forwarding requests locally; they do not contact the production domains. TLS, Vercel routing and the existing Events redirect require live deployment checks. See [domain routing](../docs/DOMAIN-ROUTING.md).

Media authoring helpers require the local source originals and optional Sharp/FFmpeg installations. Normal builds and runtime do not require those originals or media tools.

The London microphone and coastal dinner hero images are saved in `src/hero-images/`, with their
prompts and source records in `edits.json`. The client originals remain unchanged.
Run `node scripts/prepare-assets.cjs hero` to rebuild only the London fallback
posters, then `node scripts/build-client-hero-frames.cjs` to rebuild the desktop
and phone animation. The microphone has a horizontal furry head on a vertical
stand. The dinner scene is geographically anonymous, with no people or faces;
it no longer depicts Raouché. Phone crops keep the microphone and table visible.
Other image keys can also be passed to `prepare-assets.cjs`;
omitting keys rebuilds all selected photos.

`concept-content.cjs` is authoring-only input for the legacy layout stage. The final
portfolio uses `data/portfolio.js`; concept data is excluded from deployment.
The superseded About/story modules, original portal-frame extractor and obsolete
brand-layout check were removed on 18 November 2026. Git history retains them.

The obsolete concept-site check and YouTube thumbnail downloader are preserved under `_archive/cleanup-2026-10-05/scripts/`. They are no longer active commands.
