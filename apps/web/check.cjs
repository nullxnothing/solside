const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const html = fs.readFileSync('dist/index.html', 'utf8');
const offline = fs.readFileSync('Solside.html', 'utf8');
const assets = (source) =>
  source.match(/(?:assets\/)?[\w-]+\.[a-f0-9]{16}\.(?:webp|woff2|css|js|mp4)/g) ?? [];
const one = (ext) => {
  const matches = assets(html).filter((file) => file.endsWith(ext));
  assert.equal(matches.length, 1);
  return matches[0];
};
const css = one('.css'),
  js = one('.js');
const resources = new Set([...assets(html), ...assets(fs.readFileSync('dist/' + css, 'utf8'))]);
const sizes = new Map();
for (const file of resources) {
  const data = fs.readFileSync('dist/' + file);
  assert.equal(createHash('sha256').update(data).digest('hex').slice(0, 16), file.split('.')[1]);
  sizes.set(file, data.length);
}
const sum = (pattern) =>
  [...sizes].reduce((n, [file, size]) => n + (pattern.test(file) ? size : 0), 0);
const fonts = sum(/woff2$/);
const bytes =
  Buffer.byteLength(html) +
  sum(/^(?!assets\/city-|.*\.mp4$)/) +
  Math.max(...[...sizes].map(([file, size]) => (file.startsWith('assets/city-') ? size : 0)));
console.log({ bytes, js: sizes.get(js), css: sizes.get(css), fonts });
assert(
  bytes <= 300 * 1024 && sizes.get(js) <= 6144 && sizes.get(css) <= 16384 && fonts <= 48 * 1024,
);
const clip = html.includes('<video');
if (clip) {
  assert(html.includes('preload="none"') && html.includes('Recorded gameplay'));
  assert(sizes.get(one('.mp4')) <= 6 * 1024 * 1024);
  assert(offline.includes('data:video/mp4;base64,'));
}
assert.equal(resources.size, clip ? 11 : 9);
assert(!/assets\/|src="enhance|href="site\./.test(offline));
const canonical = '<link rel="canonical" href="https://solside.city/">';
assert(html.includes(canonical));
const image = html.match(/property="og:image" content="https:\/\/solside\.city\/([^"]+)"/)?.[1];
assert(image && resources.has(image) && image.startsWith('assets/city-2172.'));
const shipped = fs.readdirSync('dist', { recursive: true, withFileTypes: true });
for (const file of shipped) {
  const relative = path.relative('dist', path.join(file.parentPath, file.name)).replaceAll('\\', '/');
  assert(!file.isSymbolicLink() && (resources.has(relative) || relative === 'index.html' ||
    (file.isDirectory() && relative === 'assets') || /^assets\/(Jersey10|IBMPlexMono|Inter)-OFL\.txt$/.test(relative)),
    'Unexpected public file: ' + relative);
}
const repoLink = 'href="https://github.com/nullxnothing/solside"';
const socialLink = 'href="https://x.com/solsidecity"';
for (const source of [offline, html.replace(canonical, '')]) {
  assert(source.includes(repoLink));
  assert.equal(source.split(socialLink).length - 1, 2);
  const page = source.replace(repoLink, '').replaceAll(socialLink, '');
  assert(!/\s(src|href)="(?:https?:)?\/\//i.test(page));
  assert(!/nullxnothing|github\.com|localhost|127\.0\.0\.1|\.local\/|launcher\.toml/i.test(page));
  assert(page.includes('In development') && page.includes('DEMO'));
  assert.equal(page.match(/data-tab="/g)?.length, 3);
  assert(!page.includes('$</button>'));
}
console.log('Static build checks passed.');
