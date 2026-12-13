/* Local checks against built output with genuine, isolated browser origins.
 * This does not verify Vercel's live router, certificates or dashboard redirects. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright-core');
const { domains, pages, hosts, canonicalOrigin, withDomains, checkVercelRoutes } = require('./domain-routing.cjs');
const { mapDomainsToLocal, configuredHosts } = require('./domain-test-utils.cjs');
const root = path.resolve(__dirname, '..');
const config = require('../vercel.json');
const live = process.argv.includes('--live');
const port = Number(process.env.TEST_PORT || 4173);
const marker = { group: 'class="home-scroll"', production: 'data-client-paragraph="28"', events: 'data-client-paragraph="51"' };

function rewrite(hostname, pathname) {
  for (const route of config.routes) {
    if (route.handle === 'filesystem') return pathname;
    if (route.has.every(item => item.type === 'host' && new RegExp(item.value).test(hostname)) && new RegExp(route.src).test(pathname)) {
      return pathname.replace(new RegExp(route.src), route.dest);
    }
  }
  return pathname;
}

function get(hostname, pathname) {
  return new Promise((resolve, reject) => {
    const request = http.get({ hostname: '127.0.0.1', port, path: pathname, headers: { host: hostname } }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks).toString() }));
      response.on('error', reject);
    });
    request.on('error', reject);
  });
}

async function checkStaticRoutes() {
  checkVercelRoutes();
  assert.equal(config.routes.at(-1).handle, 'filesystem');
  assert(!config.routes.some(route => route.status || route.headers?.Location), 'These routing rules must not add redirects');
  for (const [key, domain] of Object.entries(domains)) {
    for (const host of hosts(domain)) {
      for (const pathname of ['/', '/index.html']) {
        assert.equal(rewrite(host, pathname), key === 'group' ? pathname : '/' + domain.page + 'index.html');
        const response = await get(host, pathname + '?lang=ar');
        assert.equal(response.status, 200, host + pathname);
        assert(response.body.includes(marker[key]), 'Wrong root page on ' + host + pathname);
        assert(response.body.includes('href="' + canonicalOrigin(domain) + '/"'), 'Missing canonical on ' + host);
        assert.equal(response.headers.location, undefined);
      }
      for (const page of pages) {
        if (!page) continue;
        for (const suffix of ['', 'index.html']) {
          const pathname = '/' + page + suffix;
          assert.equal(rewrite(host, pathname), pathname, 'Legacy page must retain its path');
          const response = await get(host, pathname + '?lang=fr');
          assert.equal(response.status, 200, host + pathname);
          assert(response.body.includes('<main id="main"'), 'Legacy page missing on ' + host + pathname);
        }
      }
      const sitemap = await get(host, '/sitemap.xml');
      const robots = await get(host, '/robots.txt');
      assert.equal(sitemap.status, 200);
      assert.equal(robots.status, 200);
      const locations = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
      assert.equal(locations.length, key === 'group' ? 4 : 1);
      assert(locations.every(url => new URL(url).origin === canonicalOrigin(domain)), host + ' cross-host sitemap');
      assert(robots.body.includes('Sitemap: ' + canonicalOrigin(domain) + '/sitemap.xml'));
      assert.equal((await get(host, '/not-a-real-page/')).status, 404, 'Unknown paths must not silently become a homepage');
      for (const asset of ['/style.css', '/data/domains.js', '/js/i18n.js', '/js/generated/otium-video-player.js', '/assets/fonts/dm-sans-normal-latin.woff2', '/frames/hero-video/frame_0120.webp', '/frames/hero-video/mobile/frame_0120.webp']) {
        assert.equal(rewrite(host, asset), asset);
        assert.equal((await get(host, asset)).status, 200, host + asset);
      }
    }
  }
  for (const hostname of ['localhost', 'otium.events.example.com', 'wwwXotium.events', 'otiumXproductions']) {
    assert.equal(rewrite(hostname, '/'), '/', 'Only exact configured hosts may rewrite');
  }
  for (const page of pages) {
    const file = page + 'index.html';
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.equal(withDomains(html, file), html, 'Domain normalization must be repeatable: ' + file);
  }
  console.log('Host precedence, exact host matches, legacy URLs, per-host SEO, assets and missing-page responses passed locally.');
}

async function checkBrowser() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const errors = [];
  const failures = [];
  try {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', hasTouch: width === 390 });
      context.setDefaultTimeout(30000);
      if (!live) await mapDomainsToLocal(context);
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (configuredHosts.has(new URL(response.url()).hostname) && response.status() >= 400) failures.push(response.status() + ' ' + response.url()); });
      page.on('requestfailed', request => { if (configuredHosts.has(new URL(request.url()).hostname) && request.failure()?.errorText !== 'net::ERR_ABORTED') failures.push(request.url()); });
      async function ready(language) {
        if (await page.locator('.home-intro').count()) await page.locator('[data-language="' + language + '"]').click();
        await page.waitForFunction(value => window.OtiumI18n?.language === value, language);
        assert.equal(await page.locator('html').getAttribute('lang'), language);
        assert.equal(await page.locator('html').getAttribute('dir'), language === 'ar' ? 'rtl' : 'ltr');
        assert(await page.locator('h1').isVisible());
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Responsive overflow');
        const links = await page.locator('a[href]').evaluateAll((items, hosts) => items.filter(link => !link.getAttribute('href').startsWith('#') && hosts.includes(link.hostname)).map(link => link.href), [...configuredHosts]);
        assert(links.every(link => new URL(link).searchParams.get('lang') === language), 'Every website link must carry the selected language');
      }
      async function follow(selector, expected, language, mobile = false) {
        if (mobile) await page.locator('.menu-toggle').click();
        const link = page.locator(selector).first();
        const url = new URL(await link.getAttribute('href'), page.url());
        assert.equal(url.origin, domains[expected].origin);
        assert.equal(url.pathname, '/');
        assert.equal(url.searchParams.get('lang'), language);
        await link.click();
        await page.waitForURL(value => hosts(domains[expected]).includes(value.hostname) && value.pathname === url.pathname && value.search === url.search);
        await ready(language);
        assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'false');
      }
      for (const language of ['en', 'fr', 'ar']) {
        for (const [key, domain] of Object.entries(domains)) {
          for (const host of hosts(domain)) {
            const url = 'https://' + host + '/?lang=' + language;
            const response = await page.goto(url);
            assert.equal(response.status(), 200);
            let redirects = 0;
            for (let request = response.request(); request.redirectedFrom(); request = request.redirectedFrom()) redirects++;
            const canonicalHost = new URL(canonicalOrigin(domain)).hostname;
            const redirectedApex = live && canonicalHost.startsWith('www.') && host === canonicalHost.slice(4);
            assert.equal(redirects, redirectedApex ? 1 : 0, 'Unexpected redirect chain on ' + host);
            if (redirectedApex) assert.equal((await response.request().redirectedFrom().response()).status(), 308);
            assert.equal(new URL(page.url()).hostname, redirectedApex ? canonicalHost : host);
            await ready(language);
            assert.equal(new URL(page.url()).pathname, '/');
            assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), canonicalOrigin(domain) + '/');
            assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), canonicalOrigin(domain) + '/');
            assert.equal(await page.locator(key === 'group' ? '.home-scroll' : '[data-client-paragraph="' + (key === 'production' ? 28 : 51) + '"]').count(), 1);
            await page.locator('img').evaluateAll(images => images.forEach(image => image.loading = 'eager'));
            await page.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
            await page.evaluate(() => document.fonts.ready);
            assert(await page.evaluate(() => [...document.styleSheets].some(sheet => sheet.href?.includes('/style.css'))));
            await page.reload();
            await ready(language);
          }
        }
        await page.goto(domains.group.origin + '/?lang=' + language);
        await ready(language);
        const navigation = width === 390 ? '.mobile-menu nav' : '.desktop-nav';
        await follow(navigation + ' a[href^="' + domains.production.origin + '/"]', 'production', language, width === 390);
        await follow(navigation + ' a[href^="' + domains.events.origin + '/"]', 'events', language, width === 390);
        await follow('.footer-nav a[href^="' + domains.group.origin + '/?"]', 'group', language);
        await follow('.home-company-card--production', 'production', language);
        // A Production inquiry must retain its form selector and language.
        const inquiry = page.locator('a[href*="type=Productions"]').first();
        assert.equal(new URL(await inquiry.getAttribute('href')).searchParams.get('lang'), language);
        await inquiry.click();
        await page.waitForURL(url => url.origin === domains.group.origin && url.pathname === '/contact/');
        await ready(language);
        assert.equal(await page.locator('#type').inputValue(), 'Productions');
        await page.goto(domains.production.origin + '/?lang=' + language + '#work');
        await ready(language);
        assert.equal(new URL(page.url()).hash, '#work');
        assert.equal(await page.locator('#work').count(), 1);
        await page.reload();
        await ready(language);
        assert.equal(new URL(page.url()).hash, '#work');
        if (width === 1440 && language === 'en') {
          const playbackId = await page.evaluate(() => window.OTIUM_PORTFOLIO[0].muxPlaybackId);
          await page.locator('.portfolio-open').first().click();
          await page.waitForSelector('mux-player');
          assert.equal(await page.locator('mux-player').getAttribute('playback-id'), playbackId);
          await page.locator('.portfolio-close').click();
          assert.equal(await page.locator('mux-player').count(), 0);
        }
      }
      // Language changes must replace the propagated query and preserve other URL parts.
      await page.goto(domains.production.origin + '/?lang=ar');
      await page.locator('[data-language-select]').first().selectOption('fr');
      await follow('.footer-nav a[href^="' + domains.events.origin + '/"]', 'events', 'fr');
      await page.evaluate(() => {
        for (const [id, href] of [['known-test', 'https://www.otium.events/?type=Events#capabilities'], ['external-test', 'https://otium.events.example.com/'], ['port-test', 'https://otium.events:8443/']]) {
          const link = document.createElement('a'); link.id = id; link.href = href; document.body.append(link);
        }
        window.OtiumI18n.translate();
      });
      const known = new URL(await page.locator('#known-test').getAttribute('href'));
      assert.equal(known.searchParams.get('type'), 'Events');
      assert.deepEqual(known.searchParams.getAll('lang'), ['fr']);
      assert.equal(known.hash, '#capabilities');
      for (const id of ['external-test', 'port-test']) assert.equal(new URL(await page.locator('#' + id).getAttribute('href')).searchParams.get('lang'), null);
      await context.close();
      console.log(width + 'px: all ' + configuredHosts.size + ' browser origins, three languages/RTL, reloads, assets, cross-domain menus/footer/cards, inquiries and anchored links passed.');
    }
    const plain = await browser.newContext({ javaScriptEnabled: false });
    if (!live) await mapDomainsToLocal(plain);
    const page = await plain.newPage();
    for (const domain of Object.values(domains)) {
      await page.goto(domain.origin + '/');
      assert(await page.locator('h1').isVisible());
      if (domain.page) await page.locator('.desktop-nav a[href="' + domains.group.origin + '/"]').click();
      assert.equal(new URL(page.url()).origin, domains.group.origin);
    }
    await plain.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(failures, []);
    console.log('No-JavaScript navigation and lazy player initialization at the Production root passed; no site asset failures or uncaught JavaScript errors.');
  } finally { await browser.close(); }
}

(async () => {
  console.log(live ? 'LIVE domain verification: contacting deployed domains (no forms are submitted).' : 'LOCAL domain verification: configured browser origins are served from local output.');
  if (!live) await checkStaticRoutes();
  await checkBrowser();
})().catch(error => { console.error(error); process.exitCode = 1; });
