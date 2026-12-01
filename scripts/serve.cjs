/* Optional local preview: node scripts/serve.cjs */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const siteRoot = path.resolve(root, process.env.SITE_DIRECTORY || '.');
if (siteRoot !== root && siteRoot !== path.join(root, 'dist')) throw new Error('Preview directory must be the repository or dist');
const routes = require('../vercel.json').routes || [];
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ttf':'font/ttf', '.txt':'text/plain', '.xml':'application/xml' };
types['.woff2']='font/woff2';
http.createServer((req,res) => {
  let file;
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const hostname = new URL('http://' + req.headers.host).hostname;
    // Model only this project's static Vercel rules. This is a local preview,
    // not a substitute for verifying routing on Vercel after deployment.
    for (const route of routes) {
      if (route.handle === 'filesystem') break;
      if (!route.has.every(condition => condition.type === 'host' && new RegExp(condition.value).test(hostname))) continue;
      if (new RegExp(route.src).test(pathname)) {
        pathname = pathname.replace(new RegExp(route.src), route.dest);
        break;
      }
    }
    file = path.resolve(siteRoot, '.' + pathname);
    if (file !== siteRoot && !file.startsWith(siteRoot + path.sep)) throw new Error('Invalid path');
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
  } catch { res.writeHead(400); res.end('Invalid request'); return; }
  fs.readFile(file, (error,data) => {
    if (error) { res.writeHead(404, {'Content-Type':'text/plain'}); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache'});
    res.end(data);
  });
}).listen(Number(process.env.PORT || 4173),'127.0.0.1',()=>console.log('Otium preview: http://127.0.0.1:' + (process.env.PORT || 4173) + ' (' + siteRoot + ')'));
