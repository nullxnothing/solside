import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { project, framing, width, height, lightSamples } from '../apps/phone/projection.mjs';
import { initial, transition, gamepadKey, appCount } from '../apps/phone/controls.mjs';
import { appBody } from '../apps/phone/views.mjs';
import { pages } from '../apps/web/src/pages.mjs';
import { FixtureEconomy, bay } from '../packages/economy/fixture.mjs';

const corners = [
  [0, 0],
  [width, 0],
  [width, height],
  [0, height],
];
function mapped(m, x, y) {
  const w = m[3] * x + m[7] * y + m[15];
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
}
test('the projective transform pins all four corners at 345 x 603, including the near edge', () => {
  assert.deepEqual([width * 2, height * 2], [690, 1206]);
  for (const quad of [
    corners,
    [
      [1072, 234],
      [1462, 212],
      [1490, 901],
      [1079, 889],
    ],
    [
      [80, 3],
      [420, 50],
      [505, 665],
      [20, 590],
    ],
  ]) {
    const matrix = project(quad);
    corners.forEach(([x, y], i) => {
      const actual = mapped(matrix, x, y);
      actual.forEach((v, axis) => assert.ok(Math.abs(v - quad[i][axis]) < 1e-6));
    });
  }
  assert.throws(() =>
    project([
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
    ]),
  );
});

test('lighting comes from both wallpaper margins and follows the same perspective', () => {
  const m = project([
    [1072, 234],
    [1462, 212],
    [1490, 901],
    [1079, 889],
  ]);
  const expected = [84, 132].flatMap((y) =>
    [10, 335].map((x) => mapped(m, x, y).map((v) => Math.round(v) - 4)),
  );
  assert.deepEqual(lightSamples(m, 60, 96, 2), expected);
  for (const [x, y] of lightSamples(project(corners), 176, 292, 4)) {
    assert.ok(x + 8 <= 20 || x >= width - 20);
    assert.ok(y >= 176 && y + 8 <= 468);
  }
});

test('normal and close-up leave the measured glass inside the visible frame', () => {
  const bounds = [
    [1060, 205],
    [1492, 925],
  ];
  for (const [w, h] of [
    [320, 548],
    [390, 747],
    [768, 928],
    [1280, 651],
    [1440, 831],
    [2560, 1011],
  ]) {
    for (const close of [false, true]) {
      const { left, top, scale } = framing(w, h, close);
      for (const [x, y] of bounds) {
        assert.ok(
          left + scale * x >= 0 &&
            left + scale * x <= w &&
            top + scale * y >= 0 &&
            top + scale * y <= h,
        );
      }
    }
  }
});

test('home, nested review, comparison and back retain the intended cursor', () => {
  assert.equal(pages.length, appCount);
  const run = (state, ...keys) => keys.reduce(transition, state);
  const receipt = run(initial, 'up', 'select');
  assert.equal(receipt.row, 2);
  assert.equal(receipt.mode, 'detail');
  assert.deepEqual(run(receipt, 'compare', 'right', 'select', 'back'), receipt);
  assert.deepEqual(run(receipt, 'back', 'down'), initial);
  const home = run(receipt, 'back', 'back');
  assert.equal(home.mode, 'home');
  assert.equal(run(home, 'left', 'select').app, 2);
  assert.deepEqual(run(home, 'right', 'right', 'right', 'select'), initial);
  for (let app = 0; app < appCount; app++) {
    const start = { ...initial, app };
    assert.deepEqual(run(start, 'select', 'back'), start);
    assert.deepEqual(run(start, 'select', 'home', 'select'), start);
  }
});

test('standard gamepad, D-pad and stick use the same actions with a neutral zone', () => {
  for (const [id, key] of [
    [0, 'select'],
    [1, 'back'],
    [12, 'up'],
    [13, 'down'],
    [14, 'left'],
    [15, 'right'],
  ]) {
    const pad = { mapping: 'standard', buttons: { [id]: { pressed: true } }, axes: [] };
    assert.equal(gamepadKey(pad), key);
    assert.equal(gamepadKey({ ...pad, mapping: '' }), null);
  }
  const stick = (axes) => gamepadKey({ mapping: 'standard', buttons: [], axes });
  assert.equal(stick([-0.59, 0.59]), null);
  assert.equal(stick([-0.9, 0.7]), 'left');
  assert.equal(stick([0, 0.9]), 'down');
  assert.equal(gamepadKey(null), null);
});

test('the three sample screens agree with the local fixture without submitting anything', () => {
  const e = new FixtureEconomy();
  e.provision('player');
  const amount = (n) => String(n / 1e9) + ' SOL';
  const swap = e.review('player', 'quote', { kind: 'swap', to: bay.ticker, lamports: 100_000_000 });
  const draft = e.review('player', 'draft', { kind: 'launch', to: bay.ticker, lamports: 0 });
  assert.equal(pages[0].big, (e.balance('player').lamports / 1e9).toFixed(2) + ' SOL');
  assert.equal(pages[1].big, (swap.lamports / 1e9).toFixed(2) + ' SOL');
  assert.equal(pages[1].rows[1][2], swap.result.amount + ' ' + swap.result.asset);
  assert.equal(pages[2].big, draft.result.draft.name);
  for (const [app, receipt] of [
    [1, swap],
    [2, draft],
  ]) {
    const detail = appBody({ ...initial, mode: 'detail', app }, pages[app]);
    assert.ok(detail.includes(amount(receipt.fee)) && detail.includes(amount(receipt.total)));
    assert.equal(e.receipt('player', receipt.id).state, 'review');
  }
});
test('only the reviewed phone reel and poster may enter either build', () => {
  const dist = new URL('../apps/web/dist/', import.meta.url);
  const names = readdirSync(dist, { recursive: true });
  const files = names.map(name => name.replaceAll('\\', '/'));
  const reel = 'assets/phone.5bd356c2130cf88c.mp4';
  const poster = 'assets/phone.10d53aae0bd1f7fb.webp';
  assert.deepEqual(files.filter(name => /phone|track|drive|\.mp4/i.test(name)).sort(),
    files.includes(reel) ? [poster, reel] : []);
  const published = names.filter((name) => /\.(?:html|css|js)$/.test(name));
  for (const name of [...published, '../Solside.html']) {
    assert.doesNotMatch(
      readFileSync(new URL(name, dist), 'utf8'),
      /drive\.mp4|track\.json|study\.mjs|\/phone\//,
    );
  }
  const embedded = [...readFileSync(new URL('../Solside.html', dist), 'utf8')
    .matchAll(/data:video\/mp4;base64,([A-Za-z0-9+/=]+)/g)].map(match => match[1]);
  assert.deepEqual(embedded, files.includes(reel) ? [readFileSync(new URL(reel, dist), 'base64')] : []);
});
