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
| Current homepage video animation | `build-video-hero.cjs` (`npm run prepare:hero`); markup in `home-video-hero.cjs` |
| Original Production media inspection/posters | `inspect-production-sources.cjs`, `prepare-production-posters.cjs` |
| Local asset, loading, animation, and navigation checks | `check-assets.cjs`, `check-loading.cjs`, `check-hero.cjs`, `check-navigation.cjs` |
| Responsive layout/slideshow checks | `check-client-content.cjs`, `check-production-opening.cjs` |
| Real Mux playback and recovery checks | `check-portfolio.cjs`, `check-player-recovery.cjs` |
| Live deployments | `check-deployment.cjs` (`npm run test:deployment`); optional URL argument checks one host |

HTTP-based checks require `npm run dev` in another terminal. Browser checks use Playwright Core and installed Chrome. Screenshots and reports go to ignored `preview/`.

The hero, loading, content and asset checks also accept `TEST_BASE_URL` to test
an existing static preview, such as `http://127.0.0.1:5500/`. The test browser
ignores Live Server's development reload socket so writing screenshots does not
restart the page during a check. `npm run test:hero:preview` covers short windows,
real wheel input, centered persistent copy and the Our Story button.

To test production output, build first, then launch `serve.cjs` with `SITE_DIRECTORY=dist`. The preview applies the project's hostname rules before static files. Domain tests retain real HTTPS browser origins while forwarding requests locally; they do not contact the production domains. TLS, Vercel routing and the existing Events redirect require live deployment checks. See [domain routing](../docs/DOMAIN-ROUTING.md).

Media authoring helpers require the local source originals and optional Sharp/FFmpeg installations. Normal builds and runtime do not require those originals or media tools.

The current homepage uses the supplied MP4, preserved in
`_archive/cleanup-2026-12-13/source/69ea3564db144475a78fc54c80a03e60.mp4`, processed locally
with Node, FFmpeg and Sharp. `npm run prepare:hero` creates 120 desktop WebP frames
and 120 portrait crops under `frames/hero-video/`, independent fallback posters,
the sequence manifest and local GSAP/ScrollTrigger/Lenis scripts. The source MP4
is unchanged and the local archive is excluded from Git and deployments. Pass an
alternative source to `node scripts/build-video-hero.cjs "path/to/source.mp4"` on
another machine; the source and optional media tools are unnecessary for normal builds.
No CDN or media authoring tools are required at runtime. Run
`node scripts/render-pages.cjs --home-only` after changing the hero markup.
Only the original centered headline, introduction and Our Story button sit over
the film throughout a 300svh desktop / 260svh phone scroll range. There are no
extra scrolling captions, counters, marquees or scroll prompts. Reduced motion, data saving,
and failed first frames use the independent static poster. Short preview windows
keep the animation: the opening can scroll to fit its text before the stage pins.
Compressed frames preload with four requests at a time; decoded canvas images
are limited to 30 on desktop and 24 on phones. Language selection can reveal
the page while the remaining frames finish loading.

The previous photo animation, its builder and review notes are preserved in
`_archive/cleanup-2026-12-13/` and Git history before this update (`e3d3f73`).
The edited London microphone and coastal dinner source images remain in
`src/hero-images/`, with prompts and source records in `edits.json`; original client
photography remains intact. `prepare-assets.cjs` can rebuild those older photo
assets, but the current video posters come from `npm run prepare:hero`.

`concept-content.cjs` is authoring-only input for the legacy layout stage. The final
portfolio uses `data/portfolio.js`; concept data is excluded from deployment.
The superseded About/story modules, original portal-frame extractor and obsolete
brand-layout check were removed on 18 November 2026. Git history retains them.

The obsolete concept-site check and YouTube thumbnail downloader are preserved under `_archive/cleanup-2026-10-05/scripts/`. They are no longer active commands.
