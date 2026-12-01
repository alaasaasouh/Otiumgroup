/* Keep browser origins real while serving configured domains from local output.
 * Dashboard redirects, TLS and Vercel's routing engine are not simulated. */
const http = require('node:http');
const { domains, hosts } = require('./domain-routing.cjs');
const configuredHosts = new Set(Object.values(domains).flatMap(hosts));

async function mapDomainsToLocal(context) {
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.protocol !== 'https:' || !configuredHosts.has(url.hostname) || url.port) return route.continue();
    const headers = { ...(await request.allHeaders()), host: url.host };
    delete headers['accept-encoding'];
    delete headers.connection;
    const response = await new Promise((resolve, reject) => {
      const local = http.request({ hostname: '127.0.0.1', port: Number(process.env.TEST_PORT || 4173), path: url.pathname + url.search, method: request.method(), headers }, res => {
        const chunks = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => resolve({ status: res.statusCode, headers: Object.fromEntries(Object.entries(res.headers)
          .filter(([key, value]) => value !== undefined && !['connection', 'transfer-encoding', 'content-length'].includes(key))
          .map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : String(value)])), body: Buffer.concat(chunks) }));
        res.on('error', reject);
      });
      local.on('error', reject);
      local.end(request.postDataBuffer() || undefined);
    });
    await route.fulfill(response);
  });
}

function isHomeUrl(value, base) {
  const url = new URL(value);
  const local = new URL(base);
  return (url.origin === local.origin && [local.pathname, new URL('index.html', local).pathname].includes(url.pathname)) ||
    (url.origin === domains.group.origin && ['/', '/index.html'].includes(url.pathname));
}

function requestSite(context, value) {
  const url = new URL(value);
  if (url.protocol === 'https:' && configuredHosts.has(url.hostname) && !url.port) {
    return context.request.get('http://127.0.0.1:' + (process.env.TEST_PORT || 4173) + url.pathname + url.search, { headers: { host: url.host } });
  }
  return context.request.get(value);
}

module.exports = { mapDomainsToLocal, isHomeUrl, configuredHosts, requestSite };
