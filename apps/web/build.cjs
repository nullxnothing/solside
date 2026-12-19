const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const es = require('esbuild');
const get = (file) => fs.readFileSync(file, 'utf8');
const digest = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);

// The browser only receives static markup. Never overwrite a local render script.
const result = es.buildSync({
  entryPoints: ['src/Home.jsx'],
  platform: 'node',
  bundle: true,
  packages: 'external',
  write: false,
  jsx: 'automatic',
  format: 'cjs',
});
const scratch = fs.mkdtempSync('.render-');
const render = path.join(scratch, 'page.cjs');
let html;
try {
  fs.writeFileSync(render, result.outputFiles[0].contents, { flag: 'wx' });
  html = '<!doctype html>' + require(path.resolve(render)).default;
} finally {
  fs.rmSync(render, { force: true });
  fs.rmdirSync(scratch);
}
const css = es.transformSync(get('src/theme.css') + '\n' + get('src/site.css'), {
  loader: 'css', minify: true,
}).code;
const js = es.transformSync(get('src/enhance.js'), {
  minify: true, target: 'es2020', format: 'iife',
}).code;
const assetPattern = /assets\/[\w-]+\.(webp|woff2)/g;
const standalone = html
  .replace(/ srcset="[^"]*"/gi, '')
  .replace(/<link rel="preload"[^>]*>/gi, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script src="enhance.js"[^>]*><\/script>/, () => '<script>' + js + '</script>')
  .replace(
    assetPattern,
    (name, ext) =>
      'data:' +
      (ext === 'webp' ? 'image/webp' : 'font/woff2') +
      ';base64,' +
      fs.readFileSync(name).toString('base64'),
  );
fs.writeFileSync('Solside.html', standalone);

fs.mkdirSync('dist/assets', { recursive: true });
const published = new Set();
function publish(name, data) {
  const target = name.replace(/(\.[^.]+)$/, '.' + digest(data) + '$1');
  published.add(target);
  fs.writeFileSync('dist/' + target, data);
  return target;
}
const files = new Map();
for (const name of fs.readdirSync('assets')) {
  const file = 'assets/' + name;
  if (name.endsWith('-OFL.txt')) fs.copyFileSync(file, 'dist/' + file);
  else if (/\.(webp|woff2)$/.test(name)) files.set(file, publish(file, fs.readFileSync(file)));
}
const resolveAssets = (source) =>
  source.replace(assetPattern, (name) => {
    if (!files.has(name)) throw Error('Missing asset ' + name);
    return files.get(name);
  });
const sheet = publish('site.css', resolveAssets(css));
const script = publish('enhance.js', js);
const origin = 'https://solside.city/';
const metadata = [
  '<link rel="canonical" href="' + origin + '">',
  '<meta property="og:url" content="' + origin + '">',
  '<meta property="og:image" content="' + origin + files.get('assets/city-2172.webp') + '">',
  '<meta property="og:image:alt" content="A gold coupe by the Solside waterfront at night">',
].join('');
fs.writeFileSync(
  'dist/index.html',
  resolveAssets(html).replace('site.css', sheet).replace('enhance.js', script)
    .replace('</head>', metadata + '</head>'),
);
// Retire only our old generated names after the new index is in place.
for (const prefix of ['', 'assets/']) {
  for (const file of fs.readdirSync('dist/' + prefix)) {
    const target = prefix + file;
    if (!/^(?:site|enhance|city-\d+|body|mono|display|twins)\.[a-f0-9]{16}\.(?:css|js|woff2|webp)$/.test(file)) continue;
    if (!published.has(target)) fs.unlinkSync('dist/' + target);
  }
}
