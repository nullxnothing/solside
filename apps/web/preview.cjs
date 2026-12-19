const fs = require('node:fs');
const http = require('node:http');
const phone = require('../phone/preview.cjs');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
const port = Number(process.env.PORT ?? process.argv[3] ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};
const allowed =
  /^\/(?:index\.html|(?:site\.[a-f0-9]{16}\.css|enhance\.[a-f0-9]{16}\.js)|assets\/(?:[\w-]+\.[a-f0-9]{16}\.(?:webp|woff2)|[\w-]+-OFL\.txt))$/;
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
    if (route === '/phone' || route.startsWith('/phone/')) return phone(req, res, route);
    if (!allowed.test(route)) return res.writeHead(404).end();
    fs.readFile(path.join(root, route), (err, data) => {
      if (err) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, {
        'Content-Type': types[path.extname(route)],
        'Content-Length': data.length,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        'Cache-Control': route.endsWith('.html') ? 'no-cache' : 'private, max-age=3600',
      });
      res.end(data);
    });
  })
  .listen(port, '127.0.0.1', () => console.log('Solside preview on 127.0.0.1 port ' + port));
