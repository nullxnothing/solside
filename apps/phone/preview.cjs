// This study exists only in the loopback preview. No capture is copied to dist.
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const privateRoot = path.resolve(__dirname, '../../.local/phone');
const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/study.css', ['study.css', 'text/css']],
  ['/study.mjs', ['study.mjs', 'text/javascript']],
  ['/views.mjs', ['views.mjs', 'text/javascript']],
  ['/projection.mjs', ['projection.mjs', 'text/javascript']],
  ['/controls.mjs', ['controls.mjs', 'text/javascript']],
  ['/pages.mjs', ['../web/src/pages.mjs', 'text/javascript']],
  ['/theme.css', ['../web/src/theme.css', 'text/css']],
  ['/assets/twins.webp', ['../web/assets/twins.webp', 'image/webp']],
  ['/assets/city-1080.webp', ['../web/assets/city-1080.webp', 'image/webp']],
  ...['body', 'mono', 'display'].map((face) => [
    '/assets/' + face + '.woff2',
    ['../web/assets/' + face + '.woff2', 'font/woff2'],
  ]),
]);
const expected = '9d29bc67d863ae0d8183dfba8f3f11cb8b4f22685eabc96e7840831f919e3b33';
let video;
async function capture() {
  if (video) return video;
  const file = path.join(privateRoot, 'drive.mp4');
  const stat = await fs.lstat(file);
  if (!stat.isFile() || stat.size !== 10008440) throw Error('Missing original');
  const data = await fs.readFile(file);
  if (createHash('sha256').update(data).digest('hex') !== expected) throw Error('Capture mismatch');
  video = data;
  return video;
}
async function readTrack() {
  const file = path.join(privateRoot, 'track.json');
  const stat = await fs.lstat(file);
  if (!stat.isFile() || stat.size > 65000) throw Error('Missing track');
  const { digest, start, anchor, fps, frames } = JSON.parse(await fs.readFile(file, 'utf8'));
  if (
    digest !== expected ||
    start !== 80 ||
    anchor !== 310 ||
    fps !== 20 ||
    frames.length !== 441 ||
    !frames.every(
      (q) =>
        Array.isArray(q) &&
        q.length === 4 &&
        q.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)),
    )
  )
    throw Error('Invalid track');
  return Buffer.from(JSON.stringify({ start, anchor, fps, frames }));
}
module.exports = async function phone(req, res, route) {
  if (route === '/phone') return res.writeHead(302, { Location: '/phone/' }).end();
  const key = route.slice(6);
  if (['cross-site', 'same-site'].includes(req.headers['sec-fetch-site']) && key !== '/')
    return res.writeHead(403).end();
  const headers = {
    'Cache-Control': 'no-store',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy':
      "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  };
  try {
    if (key === '/drive.mp4') {
      const bytes = await capture();
      headers['Content-Type'] = 'video/mp4';
      headers['Accept-Ranges'] = 'bytes';
      if (req.headers.range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        const from = match?.[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match?.[2]));
        const to =
          match?.[1] && match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
        if (!match || !(from <= to))
          return res
            .writeHead(416, { ...headers, 'Content-Range': 'bytes */' + bytes.length })
            .end();
        headers['Content-Range'] = 'bytes ' + from + '-' + to + '/' + bytes.length;
        return res
          .writeHead(206, { ...headers, 'Content-Length': to - from + 1 })
          .end(bytes.subarray(from, to + 1));
      }
      return res.writeHead(200, { ...headers, 'Content-Length': bytes.length }).end(bytes);
    }
    if (key === '/track.json') {
      const track = await readTrack();
      return res.writeHead(200, { ...headers, 'Content-Type': 'application/json' }).end(track);
    }
    const item = routes.get(key);
    if (!item) return res.writeHead(404).end();
    const [name, type] = item;
    const bytes = await fs.readFile(path.resolve(__dirname, name));
    res
      .writeHead(200, { ...headers, 'Content-Type': type, 'Content-Length': bytes.length })
      .end(bytes);
  } catch {
    res.writeHead(404, headers).end();
  }
};
