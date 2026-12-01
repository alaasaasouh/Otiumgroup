/* Domain navigation and SEO without regenerating page content or layouts. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const domains = require('../data/domains.js');
const root = path.resolve(__dirname, '..');
const pages = ['', 'about/', 'divisions/', 'production/', 'events/', 'contact/'];
const neutralOrigin = 'https://source.invalid';
const xml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const canonicalOrigin = domain => domain.canonicalOrigin || domain.origin;
const hosts = domain => [...new Set([...domain.hosts, new URL(domain.origin).hostname, new URL(canonicalOrigin(domain)).hostname])];
const domainForPage = page => Object.values(domains).find(domain => domain.page === page) || domains.group;
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function vercelRoutes() {
  const routes = [];
  for (const domain of Object.values(domains).filter(domain => domain.page)) {
    for (const host of hosts(domain)) {
      const has = [{ type: 'host', value: '^' + escapeRegex(host) + '$' }];
      routes.push({ src: '^/(?:index\\.html)?$', has, dest: '/' + domain.page + 'index.html' });
      routes.push({ src: '^/(sitemap\\.xml|robots\\.txt)$', has, dest: '/seo/' + domain.page + '$1' });
    }
  }
  // Explicitly run custom-host matches BEFORE the normal static-file lookup.
  routes.push({ handle: 'filesystem' });
  return routes;
}

function checkVercelRoutes() {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  for (const key of ['rewrites', 'redirects', 'headers', 'cleanUrls', 'trailingSlash']) {
    assert.equal(config[key], undefined, 'Conflicting Vercel routing property: ' + key);
  }
  assert.deepEqual(config.routes, vercelRoutes(), 'Run npm run configure:domains to synchronize Vercel routes with data/domains.js');
}

function withDomains(html, file) {
  const page = file.replace(/index\.html$/, '');
  const domain = domainForPage(page);
  const canonical = new URL(domain === domains.group ? page : '/', canonicalOrigin(domain) + '/').href;
  const base = page ? '../' : '';
  const knownHosts = new Set(Object.values(domains).flatMap(hosts));
  html = html.replace(/(<a\b[^>]*\bhref=")([^"]*)(")/g, (match, before, raw, after) => {
    if (!raw || raw.startsWith('#')) return match;
    let url;
    try { url = new URL(raw.replaceAll('&amp;', '&'), new URL(file, neutralOrigin + '/')); }
    catch { return match; }
    if (url.origin !== neutralOrigin && (url.protocol !== 'https:' || url.port || !knownHosts.has(url.hostname))) return match;
    let targetPage = url.pathname.slice(1).replace(/index\.html$/, '');
    if (targetPage && !targetPage.endsWith('/')) targetPage += '/';
    if (!pages.includes(targetPage)) return match;
    let target = domainForPage(targetPage);
    // On already-normalized absolute division roots, retain the division identity.
    if (!targetPage && url.origin !== neutralOrigin) {
      target = Object.values(domains).find(item => hosts(item).includes(url.hostname)) || target;
    }
    const destination = new URL(target === domains.group ? targetPage : '/', target.origin + '/');
    destination.search = url.search;
    destination.hash = url.hash;
    return before + xml(destination.href) + after;
  });
  if (!html.includes('data/domains.js')) {
    html = html.replace('<script defer src="' + base + 'data/site.js"></script>',
      '<script defer src="' + base + 'data/domains.js"></script><script defer src="' + base + 'data/site.js"></script>');
  }
  html = html.replace(/<link rel="canonical"[^>]*>/g, '').replace(/<meta property="og:url"[^>]*>/g, '');
  html = html.replace('</head>', '<link rel="canonical" href="' + xml(canonical) + '"><meta property="og:url" content="' + xml(canonical) + '"></head>');
  html = html.replace(/(<meta property="og:image" content=")[^"]*assets\/images\/([^"]+)(">)/,
    (_, before, image, after) => before + xml(new URL('assets/images/' + image, canonicalOrigin(domain) + '/').href) + after);
  return html;
}

function writeMetadata(outputRoot = root) {
  for (const domain of Object.values(domains)) {
    const directory = domain === domains.group ? outputRoot : path.join(outputRoot, 'seo', domain.page);
    fs.mkdirSync(directory, { recursive: true });
    const origin = canonicalOrigin(domain) + '/';
    const locations = domain === domains.group
      ? pages.filter(page => domainForPage(page) === domains.group).map(page => new URL(page, origin).href)
      : [new URL('/', origin).href];
    fs.writeFileSync(path.join(directory, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + locations.map(url => '  <url><loc>' + xml(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
    fs.writeFileSync(path.join(directory, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + new URL('sitemap.xml', origin).href + '\n');
  }
}

function configure() {
  for (const page of pages) {
    const file = page + 'index.html';
    const absolute = path.join(root, file);
    fs.writeFileSync(absolute, withDomains(fs.readFileSync(absolute, 'utf8'), file));
  }
  const configFile = path.join(root, 'vercel.json');
  const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  config.routes = vercelRoutes();
  fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n');
  writeMetadata();
  checkVercelRoutes();
  console.log('Configured shared domain navigation, host-first Vercel routing, canonical URLs and per-domain sitemaps.');
}

module.exports = { domains, pages, hosts, canonicalOrigin, domainForPage, vercelRoutes, checkVercelRoutes, withDomains, writeMetadata, configure };
