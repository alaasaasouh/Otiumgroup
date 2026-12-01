# Domain routing

All pages remain in the same repository and Vercel project. No server framework or runtime dependency is added.

| Host | Root page | Canonical root |
| --- | --- | --- |
| `otium.group`, `www.otium.group`, `otiumgroup.vercel.app` | Group homepage | `https://www.otium.group/` |
| `otium.productions`, `www.otium.productions` | Existing Production page | `https://otium.productions/` |
| `otium.events`, `www.otium.events` | Existing Events page | `https://www.otium.events/` |

The existing Vercel dashboard redirects from `otium.group` to `www.otium.group` and from `otium.events` to `www.otium.events` remain responsible for those redirects. Group navigation links directly to `https://www.otium.group/`. Events navigation retains its existing `https://otium.events/` destination. The repository adds no redirects.

## Configuration and generation

`data/domains.js` is the shared Node/browser configuration. `scripts/domain-routing.cjs` uses it to normalize page links, canonical and Open Graph URLs, and generate routing and sitemap files. Run:

```text
npm run configure:domains
npm run build:vercel
```

Commit generated `vercel.json`, all six HTML pages, `robots.txt`, `sitemap.xml` and `seo/` together with the configuration. Vercel reads its configuration before the build; the build checks for stale routing and stops with an actionable error instead of silently using it.

The ordered `routes` rules match only exact configured hostnames, rewriting `/` and `/index.html` to an existing division HTML file before the explicit filesystem handler. Requests retain their query strings and visible URLs. Stylesheets, scripts, fonts, images, frames, portfolio posters and player bundles continue through normal static lookup. Unknown paths keep their 404 response.

Existing `/production/`, `/production/index.html`, `/events/`, `/events/index.html`, and all other page directory/index paths remain available on every hostname. There is no catch-all page rewrite. Navigation points to the designated domain, while page-local anchors retain their fragments. Contact links retain their inquiry type.

Each domain's public `/robots.txt` and `/sitemap.xml` use its canonical origin. The division responses are rewritten to static files under `seo/`. Each sitemap contains URLs only for that canonical host; the group sitemap lists Home, About, Companies and Contact. Legacy division pages advertise their division root canonical.

## Languages

The shared domain script loads before `js/i18n.js`. Website links between the exact configured HTTPS origins receive `?lang=en`, `?lang=fr` or `?lang=ar`, keeping other parameters and fragments. The query takes precedence over the destination origin's saved language. Arabic retains the existing RTL implementation. Other sites, downloads, mail links and local anchors keep their existing behavior. The original same-origin language propagation also supports local and GitHub Pages previews.

## Local validation

On Windows PowerShell, use `npm.cmd` if the execution policy prevents invoking `npm.ps1`.

```powershell
npm.cmd run build:vercel
$env:SITE_DIRECTORY = 'dist'
node scripts/serve.cjs
```

In another terminal, run `npm run test:domains` and the existing asset, loading, navigation, client-content, translation, hero and portfolio checks. `node scripts/check-contact.cjs` intercepts every form delivery request; it sends no emails. `node scripts/check-production-opening.cjs` checks the division slideshows and format carousels.

The domain test checks seven isolated browser origins at desktop/mobile sizes in all three languages, domain roots and index aliases, existing page URLs, asset responses, domain-specific SEO, query and fragment retention, refreshes, menus, footer and company links, inquiry preselection, and no-JavaScript navigation. It initializes the lazy Mux player at the Production root. The existing portfolio suite separately checks actual remote Mux playback, which needs network access.

Local tests forward each configured hostname to the preview with its original Host header. They model the committed routing rules and do not validate Vercel's implementation, DNS, HTTPS certificates, CDN behavior or dashboard redirects.

## After deployment

Run `npm run test:domains:live` and `npm run test:deployment` after the approved push and completed Vercel deployment. The live domain suite uses the actual seven origins without local interception and checks both existing apex-to-www 308 redirects. Also verify public sitemaps and actual media playback from the deployed custom domains. No DNS, mail or dashboard change is required by this implementation.

## Group domain and legacy hostname

The official group origin is `https://www.otium.group`. Its apex variant and `otiumgroup.vercel.app` remain in `group.hosts`, preserving language propagation and recognition of old links. All three group hosts use the existing homepage through normal static lookup; no new group rewrite is needed. The legacy Vercel hostname keeps serving existing page paths, with canonical metadata and navigation pointing to the official domains. To change an origin later, update `data/domains.js`, run `npm run configure:domains`, rebuild and test.

## Initial division-domain implementation review

The initial division-domain implementation was committed and pushed as `69c9238`. The following inventory and validation record describe that initial change, before the group-domain migration.

| Area | Files |
| --- | --- |
| Host routing and shared configuration | `vercel.json`, new `data/domains.js`, new `scripts/domain-routing.cjs` |
| Existing pages: navigation and URL metadata only | `index.html`, `about/index.html`, `contact/index.html`, `divisions/index.html`, `production/index.html`, `events/index.html` |
| Cross-domain language propagation | `js/i18n.js` |
| Sitemap and crawler metadata | `robots.txt`, `sitemap.xml`; new `seo/production/robots.txt`, `seo/production/sitemap.xml`, `seo/events/robots.txt`, `seo/events/sitemap.xml` |
| Build, generation and preview | `package.json`, `scripts/build-site.cjs`, `scripts/configure-domain.cjs`, `scripts/render-pages.cjs`, `scripts/serve.cjs` |
| Automated checks | New `scripts/check-domains.cjs`, new `scripts/domain-test-utils.cjs`; updated `scripts/check-navigation.cjs`, `scripts/check-translations.cjs`, `scripts/check-client-content.cjs` |
| Documentation | `README.md`, `scripts/README.md`, new `docs/DOMAIN-ROUTING.md`, `docs/CLIENT-CONTENT-UPDATE.md`, `docs/PERFORMANCE-UPDATE.md`, `docs/PRODUCTION-OPENING.md` |

No stylesheet, translation catalog, image, font, animation frame, player source/bundle, portfolio data or contact configuration changed. Comparing each page against Git HEAD confirmed that its markup differs only in navigation addresses, the shared domain script and canonical/Open Graph URL metadata.

### Completed local validation

| Command/check | Result |
| --- | --- |
| `npm run build:vercel` | Passed; final output matches all six committed-source HTML pages |
| `npm run test:domains` | Passed; five browser origins, desktop/mobile, three languages, root routing, legacy paths, assets, canonical metadata, sitemaps, queries, fragments and reloads |
| `npm run test:assets` | Passed; all six pages and 290 animation frames |
| `npm run test:client-content` | Passed; 65/65 source paragraphs, translations, responsive layouts and story dialog |
| `npm run test:loading` | Passed; language picker, loading/failure behavior, reduced motion, data saving and no-JavaScript fallback |
| `npm run test:hero` | Passed; forward/reverse animation, sticky positioning, 1440/390/320px layouts and fallback |
| `npm run test:navigation` | Passed; mouse, tap, keyboard, Back, menus, footer, all website links, anchors and language retention |
| `npm run test:i18n` | Passed; all languages/RTL, layouts, validation/downloads, saved selection, restricted storage, translated video controls and rollback |
| `npm run test:portfolio` | Passed; all eight films at desktop, playback at 768/390/320px, controls, close/unmount and lazy-import cancellation |
| `node scripts/check-contact.cjs` | Passed; all languages, delivery payloads and success/error states; all requests intercepted, no emails sent |
| `node scripts/check-production-opening.cjs` | Passed; both slideshows and service carousels in three languages at 1440/768/390/320px |
| Direct `/index.html?lang=ar` browser checks on all five origins | Passed; correct page, Arabic RTL and refresh |
| Actual Mux streaming at both Production root hostnames | Passed using locally served pages and the public Mux service; root URL, RTL and close/unmount retained |
| JavaScript syntax, `git diff --check`, repeatable generation, source/build comparison | Passed |

The first remote-playback attempt was blocked by sandbox network restrictions; the complete media and multilingual suites subsequently passed with network access. A loading-suite timing failure under concurrent browser load passed on rerun. The restricted-storage navigation assertion was updated to wait for the destination document to finish loading before inspecting its language.

`test:domains:live` and `test:deployment` remain pending until an approved push and completed Vercel deployment. Actual Vercel rule precedence, HTTPS, CDN behavior and the existing Events 308 redirect are not established by these local tests. No manual DNS, email or Vercel dashboard changes are required by the implementation.
