// Stage the complete static website with the same URL paths as GitHub Pages.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const domainRouting = require('./domain-routing.cjs');
domainRouting.checkVercelRoutes();
const output = path.resolve(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') {
  throw new Error('Static output must be the workspace dist directory');
}
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

const entries = [
  'index.html', 'style.css', 'brand.css', 'hero.css', 'video-hero.css', 'production.css', 'portfolio.css', 'i18n.css',
  'robots.txt', 'sitemap.xml', 'seo',
  'about', 'contact', 'divisions', 'events',
  'production', 'assets', 'data', 'frames/hero-video', 'js', 'public'
];
for (const entry of entries) {
  fs.cpSync(path.join(root, entry), path.join(output, entry), { recursive: true });
}
// Keep deployment metadata and links current without rebuilding authored content.
for (const page of domainRouting.pages) {
  const file = page + 'index.html';
  const absolute = path.join(output, file);
  fs.writeFileSync(absolute, domainRouting.withDomains(fs.readFileSync(absolute, 'utf8'), file));
}
domainRouting.writeMetadata(output);
console.log('Staged complete static website in dist/');
