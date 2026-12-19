// Run against the local preview with Playwright installed at the repository root.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  fs = require('node:fs');
const sizes = [320, 375, 390, 430, 640, 720, 721, 768, 1024, 1280, 1440, 1920, 2560];
(async () => {
  const root = 'http://127.0.0.1:' + Number(process.env.SOLSIDE_PREVIEW_PORT || 4173) + '/';
  const browser = await chromium.launch(
    process.env.SOLSIDE_CHROME ? { executablePath: process.env.SOLSIDE_CHROME } : {},
  );
  fs.mkdirSync('qa-output', { recursive: true });
  try {
    for (const w of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width: w, height: 844 } });
      const ca = '1'.repeat(44);
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: {
          writeText: async value => { window.copiedAddress = value; },
        } });
      });
      await page.route('**/api/ca', route => route.fulfill({ json: { state: 'live', ca } }));
      await page.goto(root);
      await page.locator('#copy').waitFor({ state: 'visible', timeout: 4000 });
      assert.equal(await page.locator('#copy').textContent(), ca);
      assert.equal(await page.locator('#pump').getAttribute('href'), 'https://pump.fun/coin/' + ca);
      await page.locator('#copy').click();
      assert.equal(await page.evaluate(() => window.copiedAddress), ca);
      assert.equal(await page.locator('#status').textContent(), 'Copied');
      assert(await page.locator('#copy').evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length === 1;
      }));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.close();
    }
    for (const w of sizes) {
      const page = await browser.newPage({
        viewport: { width: w, height: w < 700 ? 844 : w < 1024 ? 1024 : w < 1440 ? 768 : 900 },
        isMobile: w <= 720,
        hasTouch: w <= 720,
        reducedMotion: 'reduce',
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      const external = [];
      page.on('request', (request) => {
        if (!request.url().startsWith(root)) external.push(request.url());
      });
      const res = await page.goto(root);
      assert(res.ok() && res.headers()['content-security-policy'].includes("default-src 'none'"));
      assert(!res.headers()['content-security-policy'].includes('unsafe-inline'));
      assert.equal(await page.locator('[style], style, script:not([src])').count(), 0);
      await page.evaluate(() => document.fonts.ready);
      const check = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        ok: [...document.images].every((im) => im.naturalWidth > 0),
        fonts: [...document.fonts].filter((f) => f.status === 'loaded').length,
        edge: document.querySelector('h1').getBoundingClientRect().right,
      }));
      assert(
        check.width <= w && check.ok && check.edge <= w && check.fonts >= 3,
        JSON.stringify({ w, check }),
      );
      if ([1440, 390].includes(w))
        await page.screenshot({ path: 'qa-output/Solside-' + w + '.png', fullPage: true });
      if ([320, 390, 768, 1440].includes(w)) {
        await page.locator('[data-access]').click();
        assert(await page.locator('dialog').isVisible());
        await page.keyboard.press('Escape');
        assert(!(await page.locator('dialog').isVisible()));
        assert(await page.locator('[data-access]').evaluate((el) => el === document.activeElement));
        await page.locator('[data-access]').click();
        assert.equal(await page.locator('dialog .primary').getAttribute('href'), 'https://github.com/nullxnothing/solside');
        await page.locator('dialog a[href="#faq"]').click();
        assert(!(await page.locator('dialog').isVisible()));
        assert.equal(new URL(page.url()).hash, '#faq');
        await page.locator('.radio').click();
        await page.locator('.radio[aria-pressed=true]').waitFor({ timeout: 2500 });
        await page.locator('.radio').click();
        await page.locator('.radio[aria-pressed=false]').waitFor({ timeout: 2500 });
        if (w < 721) {
          await page.locator('.menu').click();
          await page.keyboard.press('Escape');
          assert(await page.locator('.menu').evaluate((el) => el === document.activeElement));
          await page.locator('.menu').click();
          await page.locator('nav a[href="#phone"]').click();
          assert(!(await page.locator('nav').isVisible()));
        } else await page.locator('.intro .primary').click();
        for (const i of [2, 1, 0]) {
          await page.locator('[data-tab]').nth(i).click();
          assert(await page.locator('#view' + i).isVisible());
          assert.equal(await page.locator('#view' + i + ' li').count(), 3);
        }
        await page.keyboard.press('ArrowRight');
        assert(await page.locator('#view1').isVisible());
        await page.locator('summary').first().click();
        assert(await page.locator('details p').first().isVisible());
        await page.locator('#tag').fill('bay');
        await page.locator('#start').click();
        for (let i = 0; i < 3; i++) {
          const hint = (await page.locator('#cue').innerText()).toLowerCase();
          const roads = page.locator('[data-road]');
          const [a, b] = (await roads.allTextContents()).map(s => hint.lastIndexOf(s.toLowerCase()));
          await roads.nth(a > b ? 0 : 1).click();
        }
        assert.match(await page.locator('#cue').innerText(), /^BAY finished in /);
        assert.match(await page.locator('#caller').innerText(), /clean run/i);
        assert.equal(await page.locator('.taken').count(), 3);
        await page.locator('#start').click();
        assert.equal(await page.locator('.taken').count(), 0);
        assert(await page.evaluate(() => document.getAnimations().length === 0));
      }
      assert.deepEqual(external, []);
      const visit = await page.evaluate(() => {
        const all = performance.getEntriesByType('resource');
        return {
          cities: all.filter((r) => r.name.includes('/city-')).length,
          bytes: all
            .concat(performance.getEntriesByType('navigation'))
            .reduce((n, r) => n + r.decodedBodySize, 0),
        };
      });
      assert(visit.cities === 1 && visit.bytes <= 300 * 1024, JSON.stringify(visit));
      assert.deepEqual(errors, []);
      await page.close();
      console.log(w + ' px passed, ' + visit.bytes + ' decoded bytes');
    }
    for (const name of [
      '.env',
      'src/Home.jsx',
      '../package.json',
      'assets/../../package.json',
      '%2e%2e/addresses.json',
      'missing',
    ]) {
      assert.equal((await fetch(root + name)).status, 404);
    }
    assert.equal((await fetch(root, { method: 'POST' })).status, 404);
    // Effective CSS viewport of a 1440 x 900 display at 200% browser zoom.
    const zoom = await browser.newPage({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });
    await zoom.goto(root);
    await zoom.locator('[data-access]').focus();
    await zoom.keyboard.press('Enter');
    await zoom.keyboard.press('Escape');
    await zoom.locator('.primary').first().focus();
    await zoom.keyboard.press('Enter');
    await zoom.locator('[data-tab]').first().focus();
    await zoom.keyboard.press('ArrowLeft');
    assert(await zoom.locator('#view2').isVisible());
    await zoom.locator('summary').last().focus();
    await zoom.keyboard.press('Space');
    assert(await zoom.locator('details p').last().isVisible());
    assert.equal(await zoom.locator('footer a[rel="noreferrer"]').getAttribute('href'), 'https://x.com/solsidecity');
    await zoom.locator('footer a[href="#city"]').focus();
    await zoom.keyboard.press('Enter');
    assert.equal(new URL(zoom.url()).hash, '#city');
    assert(await zoom.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await zoom.close();
    for (const width of [320, 390, 720, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.route('**/*.woff2', (r) => r.abort());
      await p.route('**/*.webp', async (r) => {
        await new Promise((resolve) => setTimeout(resolve, 180));
        await r.continue();
      });
      await p.addInitScript(() => {
        window.AudioContext = class {
          constructor() {
            throw Error('Audio blocked');
          }
        };
      });
      await p.goto(root);
      await p.evaluate(() => document.fonts.ready);
      assert(await p.locator('h1').isVisible());
      await p.keyboard.press('Tab');
      assert(await p.locator('.skip').evaluate((el) => el === document.activeElement));
      await p.locator('.radio').click();
      assert.equal(await p.locator('.radio').innerText(), 'Audio unavailable');
      assert(await p.locator('.radio').isDisabled());
      for (const tab of await p.locator('[data-tab]').all()) {
        await tab.click();
        const fits = await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll('.brand,.primary:not([hidden]),.phone,.choices button,h1')].every(
              (el) => el.scrollWidth <= el.clientWidth + 1,
            ),
        );
        assert(fits, 'Fallback layout at ' + width);
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
    const offline = await browser.newPage({ offline: true });
    if (process.argv[2]) {
      await offline.goto(pathToFileURL(path.resolve(process.argv[2])).href);
      assert.equal(await offline.locator('h1').innerText(), 'solside.city');
      assert.equal(await offline.locator('[data-tab]').count(), 3);
      assert(await offline.evaluate(() => [...document.images].every((im) => im.naturalWidth > 0)));
      console.log('Original offline reference opened');
    }
    await offline.goto(pathToFileURL(path.resolve('Solside.html')).href);
    await offline.locator('[data-tab]').last().click();
    assert(await offline.locator('#view2').isVisible());
    assert(await offline.evaluate(() => [...document.images].every((im) => im.naturalWidth > 0)));
    await offline.close();
    console.log(
      'Offline preview, fallback fonts, delayed art, blocked audio and server boundaries passed',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
