// Exercise the running loopback preview. The private reference and local proof never go to dist.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { project, framing, width, height, lightSamples } from '../apps/phone/projection.mjs';

const url = 'http://127.0.0.1:4173/phone/';
const out = '.local/phone/check';
await mkdir(out, { recursive: true });
const clip = url + 'drive.mp4';
const track = await (await fetch(url + 'track.json')).json();
assert.equal(track.frames.length, 441);
assert.equal((await fetch(url + 'preview.cjs')).status, 404);
assert.equal((await fetch(url + '%2e%2e%2f.local/paths.md')).status, 404);
assert.equal((await fetch(clip, { method: 'POST' })).status, 404);
for (const origin of ['cross-site', 'same-site']) {
  assert.equal((await fetch(clip, { headers: { 'sec-fetch-site': origin } })).status, 403);
}
for (const range of ['bytes=0-15', 'bytes=-16', 'bytes=10008424-']) {
  const res = await fetch(clip, { headers: { range } });
  assert.equal(res.status, 206);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('cross-origin-resource-policy'), 'same-origin');
  assert.equal((await res.arrayBuffer()).byteLength, 16);
}
assert.equal((await fetch(clip, { headers: { range: 'bytes=10008440-' } })).status, 416);

const sizes = [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
];
for (const [w, h] of sizes) {
  for (const close of [false, true]) {
    const { left, top, scale } = framing(w, h - (w <= 768 ? 97 : 69), close);
    for (const quad of track.frames) {
      const m = project(quad);
      [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
      ].forEach(([x, y], i) => {
        const [u, v] = quad[i];
        const d = m[3] * x + m[7] * y + 1;
        assert.ok(Math.abs((m[0] * x + m[4] * y + m[12]) / d - u) < 1e-5);
        assert.ok(Math.abs((m[1] * x + m[5] * y + m[13]) / d - v) < 1e-5);
        assert.ok(u * scale + left >= 0 && u * scale + left <= w);
        assert.ok(v * scale + top >= 0 && v * scale + top <= h - (w <= 768 ? 97 : 69));
      });
    }
  }
}
console.log(
  'Allowlist, private video ranges and 441 tracked quadrilaterals verified in both framings.',
);
const browser = await chromium.launch(
  process.env.SOLSIDE_CHROME ? { executablePath: process.env.SOLSIDE_CHROME } : {},
);
const errors = [];
try {
  for (const [w, h] of sizes) {
    const mobile = w < 768;
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      deviceScaleFactor: w === 390 ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(6000);
    page.on('request', (req) => {
      if (!req.url().startsWith(url)) errors.push('Off-route request');
    });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    const startOnHome = w === 1440 || w === 390;
    const res = await page.goto(startOnHome ? url + '?view=home' : url);
    assert.ok(res.ok() && res.headers()['content-security-policy'].includes("media-src 'self'"));
    await page.waitForSelector('#screen');
    if (startOnHome) {
      assert.ok(await page.locator('#home').isVisible());
      await page.locator('#home [data-open="0"]').click();
    }
    await page.evaluate(() => document.fonts.ready);
    const click = (selector) =>
      mobile ? page.locator(selector).tap() : page.locator(selector).click();
    const key = (k) => page.keyboard.press(k);
    const visible = (id) => page.locator(id).isVisible();
    const value = (id) => page.locator(id).innerText();
    const snap = async (name) => {
      if ([390, 1440].includes(w))
        await page.screenshot({
          path: out + '/' + name + '-' + w + '.png',
          animations: 'disabled',
        });
    };
    async function fit() {
      const issues = await page.evaluate(() => {
        const glass = document.querySelector('#screen');
        const r = glass.getBoundingClientRect();
        const main = document.querySelector('main').getBoundingClientRect();
        const bad = [
          ...document.querySelectorAll(
            '#app,.pane,#content,.hero,.review,.details,.field,.row,nav,footer,button',
          ),
        ]
          .filter(
            (el) =>
              el.offsetHeight &&
              (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1),
          )
          .map((el) => el.className || el.id || el.tagName);
        if (glass.offsetWidth !== 345 || glass.offsetHeight !== 603) bad.push('logical viewport');
        if (r.top < 0 || r.bottom > main.bottom || r.left < 0 || r.right > main.right)
          bad.push('glass');
        const viewport = document.querySelector('main');
        if (viewport.scrollLeft || viewport.scrollTop) bad.push('shifted recording');
        if (
          document.documentElement.scrollWidth > innerWidth ||
          document.documentElement.scrollHeight > innerHeight
        )
          bad.push('overflow');
        return bad;
      });
      assert.deepEqual(issues, [], w + ' ' + JSON.stringify(issues));
    }
    // Compare the three tint maps with samples from the actual decoded frame.
    // Pixel reads stay in the test. The player only draws into its canvases.
    async function checkGlass(time) {
      const m = project(track.frames[Math.round(time * track.fps) - track.start]);
      const samples = [
        lightSamples(m, 60, 96, 2),
        lightSamples(m, 176, 292, 4),
        lightSamples(m, 488, 72, 2),
      ];
      const result = await page.evaluate((points) => {
        const film = document.querySelector('#film');
        const scratch = document.createElement('canvas');
        scratch.width = scratch.height = 1;
        const ctx = scratch.getContext('2d', { willReadFrequently: true });
        const nodes = Array.from(document.querySelectorAll('canvas.light'));
        const rgb = [];
        let difference = 0;
        nodes.forEach((canvas, i) => {
          const tint = canvas.getContext('2d').getImageData(0, 0, 2, canvas.height).data;
          points[i].forEach(([x, y], j) => {
            ctx.drawImage(film, x, y, 8, 8, 0, 0, 1, 1);
            const ref = ctx.getImageData(0, 0, 1, 1).data;
            for (let c = 0; c < 3; c++) {
              rgb.push(tint[j * 4 + c]);
              difference = Math.max(difference, Math.abs(tint[j * 4 + c] - ref[c]));
            }
          });
        });
        return { difference, range: Math.max(...rgb) - Math.min(...rgb), count: nodes.length };
      }, samples);
      assert.equal(result.count, 3);
      assert.ok(result.range > 30 && result.difference < 12, JSON.stringify({ time, result }));
    }
    await fit();
    if (w === 1440) await checkGlass(15.5);
    assert.equal(await value('#title'), 'Wallet');
    assert.ok(
      await page.locator('video').evaluate((v) => v.paused && v.muted && v.currentTime === 15.5),
    );
    await snap('wallet');
    await click('#bezel');
    assert.ok(await visible('#home'));
    const grid = await page.locator('#home').evaluate((el) => {
      const cells = [...el.querySelectorAll('[data-icon], [data-open]')];
      return cells.map((tile) => [
        tile.dataset.icon || tile.getAttribute('aria-label'),
        tile.parentElement.offsetTop,
        tile.offsetLeft,
      ]);
    });
    assert.deepEqual(
      grid.map(([name]) => name),
      [
        'telegram',
        'camera',
        'phone',
        'Open Wallet',
        'Open Trade',
        'Open Launch',
        'magic-eden',
        'assistant',
        'settings',
      ],
    );
    assert.equal(new Set(grid.map(([, y]) => y)).size, 3);
    assert.equal(new Set(grid.map(([, , x]) => x)).size, 3);
    assert.equal(await page.locator('#home button:visible').count(), 3);
    assert.match(await value('.brand'), /Mockup on recorded gameplay/);
    await snap('home');
    await click('#compare');
    assert.ok(!(await visible('#screen')));
    await snap('original');
    await click('#compare');
    if (mobile) {
      await click('#home [data-open="2"]');
      await click('#play');
      await page.waitForFunction(() => document.querySelector('video').currentTime > 15.85);
      await click('#homeKey');
      await page.waitForSelector('#home');
      assert.equal(await value('#caption'), 'Launch');
      await fit();
    }
    await click('#home [data-open="1"]');
    assert.equal(await value('#title'), 'Trade');
    await fit();
    await snap('trade');
    await click('.action');
    await fit();
    assert.match(await value('#content'), /0.101 SOL/);
    await key('Escape');
    await key('ArrowRight');
    assert.equal(await value('#title'), 'Launch');
    await fit();
    await snap('launch');
    await key('Enter');
    assert.match(await value('#content'), /Unpublished/);
    await fit();
    await key('Escape');
    await key('Escape');
    assert.equal(await value('#caption'), 'Launch');
    await key('ArrowRight');
    assert.equal(await value('#caption'), 'Wallet');
    await key('Enter');
    await key('ArrowDown');
    await key('Enter');
    assert.match(await value('#content'), /To rio/);
    await fit();
    await snap('receipt');
    await click('.action');
    assert.match(await value('.selected'), /To rio/);
    await click('#close');
    await fit();
    if (w === 1440) {
      await click('#play');
      await page.waitForFunction(() => document.querySelector('video').currentTime > 16);
      await click('#play');
      assert.ok(await page.locator('video').evaluate((v) => v.paused));
      for (const time of [4.25, 8.25, 21.25, 25.8]) {
        await page.locator('video').evaluate(
          (v, t) =>
            new Promise((resolve) => {
              v.addEventListener('seeked', () => resolve(), { once: true });
              v.currentTime = t;
            }),
          time,
        );
        await fit();
        const pos = await page
          .locator('#screen')
          .evaluate((el) => new DOMMatrix(el.style.transform).m41);
        assert.ok(
          Math.abs(pos - track.frames[Math.round(time * track.fps) - track.start][0][0]) < 0.1,
        );
        await checkGlass(time);
      }
      await click('#play');
      await page.waitForFunction(() => document.querySelector('video').currentTime < 6);
      await click('#homeKey');
      await page.waitForFunction(
        () =>
          document.querySelector('video').paused &&
          document.querySelector('video').currentTime === 15.5,
      );
      assert.ok(await visible('#screen'));
      await page.waitForSelector('#home');
      await click('#home [data-open="2"]');
      assert.equal(await value('#title'), 'Launch');
      await page.evaluate(() => {
        const pad = { mapping: 'standard', buttons: [], axes: [0, 0] };
        Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] });
        pad.buttons[15] = { pressed: true };
        window.dispatchEvent(new Event('gamepadconnected'));
      });
      await page.waitForFunction(() => document.querySelector('#title').textContent === 'Wallet');
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      assert.equal(await value('#title'), 'Wallet');
    }
    if (w === 390) {
      // Inspect just the new UI at the design raster, leaving the captured status strip clear.
      for (const [i, app] of ['wallet', 'trade', 'launch'].entries()) {
        const box = await page.evaluate((index) => {
          document.querySelector('#film').hidden = true;
          document.querySelectorAll('.light').forEach((el) => (el.hidden = true));
          document.querySelector('#app').style.filter = 'none';
          document.querySelector('nav').children[index].click();
          document.querySelector('#scene').style.transform = 'none';
          const surface = document.querySelector('#screen');
          surface.style.transform = 'none';
          surface.style.filter = 'none';
          const { x, y, width, height } = surface.getBoundingClientRect();
          return [x, y, width, height];
        }, i);
        assert.deepEqual(box, [0, 0, width, height]);
        const data = await page.screenshot({
          path: out + '/' + app + '-surface.png',
          clip: { x: 0, y: 0, width, height },
          animations: 'disabled',
        });
        assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [690, 1206]);
      }
    }
    assert.deepEqual(errors, []);
    console.log(w + ' x ' + h + ' passed');
    await page.close();
  }
  for (const asset of ['track.json', 'drive.mp4']) {
    const fallback = await browser.newPage();
    await fallback.route('**/' + asset, (route) => route.abort());
    await fallback.goto(url);
    await fallback.getByText(/capture is unavailable/).waitFor({ timeout: 5000 });
    assert.equal(await fallback.locator('button:enabled:visible').count(), 0);
    await fallback.close();
  }
  console.log(
    'Missing track and missing video fail closed. No external requests or console errors in normal flows.',
  );
} finally {
  await browser.close();
}
