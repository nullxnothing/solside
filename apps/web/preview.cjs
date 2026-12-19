const fs = require('node:fs');
const http = require('node:http');
const phone = require('../phone/preview.cjs');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
const port = Number(process.env.PORT ?? process.argv[3] ?? 4173);
// The private local registry contains the public mint and creator for the preview.
const registry = path.resolve(__dirname, '../../addresses.json');
if (!process.env.SOLSIDE_MINT && !process.env.SOLSIDE_CREATOR && fs.existsSync(registry)) {
  const { ca, devwallet } = JSON.parse(fs.readFileSync(registry, 'utf8'));
  process.env.SOLSIDE_MINT = ca;
  process.env.SOLSIDE_CREATOR = devwallet;
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};
const allowed =
  /^\/(?:index\.html|(?:site\.[a-f0-9]{16}\.css|enhance\.[a-f0-9]{16}\.js)|assets\/(?:phone\.[a-f0-9]{16}\.mp4|[\w-]+\.[a-f0-9]{16}\.(?:webp|woff2)|[\w-]+-OFL\.txt))$/;
http
  .createServer((req, res) => {
    const file = req.url.split('?')[0] || '/';
    const route = file === '/' ? '/index.html' : file;
    if (
      !['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host) ||
      !['HEAD', 'GET'].includes(req.method)
    ) {
      res.writeHead(404).end();
      return;
    }
    if (route === '/api/ca') return require('./api/ca.js')(req, res);
    if (route === '/phone' || route.startsWith('/phone/')) return phone(req, res, route);
    if (!allowed.test(route)) return res.writeHead(404).end();
    fs.readFile(path.join(root, route), (err, data) => {
      if (err) {
        res.writeHead(404).end();
        return;
      }
      const range = route.endsWith('.mp4') && req.headers.range;
      const headers = {
        'Content-Type': types[path.extname(route)],
        'Content-Length': data.length,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy':
          "default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        'Cache-Control': route.endsWith('.html') ? 'no-cache' : 'private, max-age=3600',
      };
      if (route.endsWith('.mp4')) headers['Accept-Ranges'] = 'bytes';
      if (range) {
        const parts = /^bytes=(\d+)-(\d*)$/.exec(range);
        const first = Number(parts?.[1]);
        const last = Math.min(data.length - 1, Number(parts?.[2] || data.length - 1));
        if (!(first <= last)) return res.writeHead(416, { 'Content-Range': 'bytes */' + data.length }).end();
        headers['Content-Range'] = 'bytes ' + first + '-' + last + '/' + data.length;
        data = data.subarray(first, last + 1);
      }
      res.writeHead(range ? 206 : 200, { ...headers, 'Content-Length': data.length });
      res.end(data);
    });
  })
  .listen(port, '127.0.0.1', () => console.log('Solside preview on 127.0.0.1 port ' + port));
